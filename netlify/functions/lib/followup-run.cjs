// Shared follow-up send/report logic, used by two thin handlers:
//   - followup-send-background.cjs: a Netlify BACKGROUND function (15-minute budget,
//     returns 202 at once) that cron-job.org calls once a day to send everything due.
//   - followup-cron.cjs: a normal synchronous function for ?report=1 diagnostics and a
//     capped manual catch-up (the PowerShell backup loop), so it can never time out.
//
// Keeping the loop in one place means the automated send and the manual drain can never
// drift apart.

const { putLead } = require("./leadstore.cjs");
const {
  renderEmail,
  nextDueEmail,
  nextDueWhatsApp,
  lastEmailAt,
  watDay,
  SITE,
  EMAIL_STEPS,
  PHASE2_STEPS,
  CHRISTMAS_STEP,
} = require("./followup-content.cjs");
const { sendEmail } = require("./mailer.cjs");

const NOTIFY_TO = "levi@thelevihenry.com";
const FROM_GROUP = "Levi Henry Group <levi@thelevihenry.com>";

// Read-only: how far each active lead has progressed and what is owed right now,
// without sending anything. Confirms whether the job has been delivering.
function buildReport(leads) {
  let active = 0;
  let withEmail = 0;
  let owedEmailNow = 0;
  let progressedPastEmail1 = 0;
  const nextStepDist = {};
  const furthestSentDist = {};
  const everSentDist = {}; // how many active leads have each step anywhere in emailsSent
  let whatsappDue = 0;
  for (const lead of leads) {
    if (lead.status !== "active") continue;
    active++;
    if (lead.email) withEmail++;
    const sent = lead.emailsSent || [];
    const furthest = sent.length ? Math.max(...sent) : 0;
    furthestSentDist[furthest] = (furthestSentDist[furthest] || 0) + 1;
    for (const s of sent) everSentDist[s] = (everSentDist[s] || 0) + 1;
    if (sent.some((s) => s >= 2)) progressedPastEmail1++;
    const step = lead.email ? nextDueEmail(lead) : null;
    if (step) {
      owedEmailNow++;
      nextStepDist[step.step] = (nextStepDist[step.step] || 0) + 1;
    }
    if (lead.whatsapp && nextDueWhatsApp(lead)) whatsappDue++;
  }
  return {
    mode: "report",
    totalLeads: leads.length,
    active,
    withEmail,
    owedEmailNow,
    progressedPastEmail1,
    nextStepDist,
    furthestSentDist,
    everSentDist,
    whatsappDue,
    today: (() => {
      const p = planSends(leads);
      const byStep = {};
      for (const { step } of p.send) byStep[step.step] = (byStep[step.step] || 0) + 1;
      return { dailyCap: dailyCap(), sentToday: p.sentToday, wouldSendNow: p.send.length, byStep, waitingForRoom: p.remaining };
    })(),
  };
}

// Send the next due email to each active lead (one per lead per run, so nobody gets a
// burst). Sends are sequential to respect the mail provider's rate limit. With a finite
// `cap`, stops sending after that many and reports how many emails are still owed, so a
// capped caller can loop until `remaining` is 0. Uncapped (the background function) it
// drains the whole backlog in one run.
// The SDR nurture is paused for the Black Friday sale window so warm leads get ONLY the sale
// emails, not the full-price onboarding sequence stacked on top (which confuses and annoys
// them mid-sale). Self-expiring: email sends resume automatically at this instant, matching
// the scheduled cleanup that re-enables the daily job on 1 Dec. WhatsApp-due counting and the
// report are untouched. To lift the pause early, set NURTURE_RESUME_NOW=1 in Netlify.
const NURTURE_RESUME_AT = Date.parse("2026-12-01T00:00:00Z");

// Sending runs every day under two limits (Dec 6 2026, Levi's Resend plan lapsed to the
// free tier: 100 emails a day across the WHOLE site):
//   - DAILY CAP: at most NURTURE_DAILY_CAP nurture emails per WAT day (default 60), counted
//     across runs from each lead's nurtureSentAt stamps, so a second run the same day only
//     sends what is left. The rest of the 100 stays free for opt-ins, forms, purchases.
//   - PER LEAD: never two nurture emails on the same WAT day, and at most 3 in any 7 days
//     (Levi's rule from Dec 2). Email 1 (sent at opt-in) counts toward both.
// Who goes first when the cap bites: leads still in steps 1-12, newest sign-up first, then
// year-end leads, longest since their last email first.
const DEFAULT_DAILY_CAP = 60;
const MAX_PER_7_DAYS = 7; // Dec 6: year-end emails go out daily (Levi), so no weekly limit below one a day

function dailyCap() {
  const n = Number(process.env.NURTURE_DAILY_CAP);
  return Number.isFinite(n) && n >= 0 ? n : DEFAULT_DAILY_CAP;
}

// The WAT days this lead was emailed on (nurture stamps, the opt-in email, and the
// updatedAt fallback for records from before nurtureSentAt existed).
function sendDays(lead) {
  const days = new Set((lead.nurtureSentAt || []).map((t) => watDay(Date.parse(t))));
  if ((lead.emailsSent || []).includes(1) && lead.optinAt) days.add(watDay(Date.parse(lead.optinAt)));
  const last = lastEmailAt(lead);
  if (last != null) days.add(watDay(last));
  return days;
}

function canMailToday(lead, today) {
  const days = sendDays(lead);
  if (days.has(today)) return false;
  let recent = 0;
  for (const d of days) if (today - d < 7) recent++;
  return recent < MAX_PER_7_DAYS;
}

// Levi's check inbox. Every run that sends nurture emails also sends this address one copy
// of each email that went out (rendered for this address, same subject), so a copy landing
// here means the run really sent. It is mailed even after it finishes the sequence itself.
const MONITOR_EMAIL = "sonofrengoku@gmail.com";

// Work out who gets an email right now, in send order, without sending anything. Used by
// sendDue and by the report, so the dry run matches the real one.
function planSends(leads, { cap = Infinity, now = Date.now() } = {}) {
  const today = watDay(now);
  const sentToday = leads.filter((l) =>
    (l.nurtureSentAt || []).some((t) => watDay(Date.parse(t)) === today)
  ).length;
  const budget = Math.max(0, Math.min(cap, dailyCap() - sentToday));

  const due = [];
  for (const lead of leads) {
    if (lead.status !== "active" || !lead.email) continue;
    const step = nextDueEmail(lead, now);
    if (!step || !canMailToday(lead, today)) continue;
    due.push({ lead, step });
  }
  due.sort((a, b) => {
    const pa = a.step.step <= 12 ? 0 : 1;
    const pb = b.step.step <= 12 ? 0 : 1;
    if (pa !== pb) return pa - pb;
    if (pa === 0) return Date.parse(b.lead.optinAt) - Date.parse(a.lead.optinAt);
    return (lastEmailAt(a.lead) || 0) - (lastEmailAt(b.lead) || 0);
  });
  return { send: due.slice(0, budget), remaining: Math.max(0, due.length - budget), sentToday, budget };
}

// Send today's share of nurture emails (see the limits above). `force` only lifts the old
// Black Friday pause window. `monitor` mails MONITOR_EMAIL a copy of each step sent.
async function sendDue(leads, { cap = Infinity, force = false, monitor = false } = {}) {
  let emailsSent = 0;
  const emailed = []; // addresses mailed this run, so another sequence can skip them today
  const stepsSent = new Map(); // step number -> step, for the monitor copies

  let whatsappDue = 0;
  for (const lead of leads) {
    if (lead.status === "active" && lead.whatsapp && nextDueWhatsApp(lead)) whatsappDue++;
  }

  const pausedWindow = Date.now() < NURTURE_RESUME_AT && process.env.NURTURE_RESUME_NOW !== "1";
  if (pausedWindow && !force) return { emailsSent, whatsappDue, remaining: 0, emailed };

  const { send, remaining } = planSends(leads, { cap });
  for (const { lead, step } of send) {
    const unsubUrl = `${SITE}/.netlify/functions/followup-unsub?token=${lead.unsubToken}`;
    const { subject, html } = renderEmail(step, lead, unsubUrl);
    const ok = await sendEmail({ to: lead.email, subject, html });
    await new Promise((r) => setTimeout(r, 250)); // pace bulk runs under Resend's rate limit
    if (!ok) continue;
    const at = new Date().toISOString();
    lead.emailsSent = [...new Set([...(lead.emailsSent || []), step.step])];
    lead.nurtureSentAt = [...(lead.nurtureSentAt || []), at].slice(-10);
    lead.updatedAt = at;
    try {
      await putLead(lead);
      emailsSent++;
      emailed.push(lead.email);
      stepsSent.set(step.step, step);
    } catch (e) {
      console.error("followup: could not stamp email", lead.email, e);
    }
  }

  if (monitor && stepsSent.size) await sendMonitorCopies(leads, stepsSent, emailed);

  return { emailsSent, whatsappDue, remaining, emailed };
}

// One-off catch-up: send a specific past step to every active lead who has moved PAST it
// without receiving it (they have a later step but not this one), bypassing the once-a-day
// guard. For a calendar day the scheduler skipped (e.g. the Dec 10 2026 step-18 skip, when
// GitHub fired just before and just after WAT midnight and missed the whole day between).
// Stamps emailsSent so it never double-sends, but deliberately does NOT stamp nurtureSentAt:
// a catch-up must not spend the lead's 7-in-7 weekly budget, so the next day's normal send
// can never be blocked by it. `monitor` mails the monitor inbox one copy.
async function broadcastStep(leads, { stepNum, monitor = false } = {}) {
  const all = [...EMAIL_STEPS, ...PHASE2_STEPS, CHRISTMAS_STEP].filter(Boolean);
  const step = all.find((s) => s.step === stepNum);
  if (!step) return { emailsSent: 0, emailed: [], targeted: 0, remaining: 0 };

  const targets = leads.filter(
    (l) =>
      l.status === "active" &&
      l.email &&
      !(l.emailsSent || []).includes(stepNum) &&
      (l.emailsSent || []).some((s) => s > stepNum)
  );
  let emailsSent = 0;
  const emailed = [];
  const stepsSent = new Map();
  for (const lead of targets) {
    const unsubUrl = `${SITE}/.netlify/functions/followup-unsub?token=${lead.unsubToken}`;
    const { subject, html } = renderEmail(step, lead, unsubUrl);
    const ok = await sendEmail({ to: lead.email, subject, html });
    await new Promise((r) => setTimeout(r, 250)); // pace under Resend's rate limit
    if (!ok) continue;
    const at = new Date().toISOString();
    lead.emailsSent = [...new Set([...(lead.emailsSent || []), stepNum])];
    lead.updatedAt = at; // intentionally not nurtureSentAt (see note above)
    try {
      await putLead(lead);
      emailsSent++;
      emailed.push(lead.email);
      stepsSent.set(step.step, step);
    } catch (e) {
      console.error("broadcastStep: could not stamp", lead.email, e);
    }
  }

  if (monitor && stepsSent.size) await sendMonitorCopies(leads, stepsSent, emailed);

  return { emailsSent, emailed, targeted: targets.length, remaining: targets.length - emailsSent };
}

// Resend a specific step to EVERY active lead with an email, whether or not they already
// have it, bypassing the once-a-day guard. For re-delivering an email that went out at a bad
// hour (the Dec 21 2026 announce sent at 3am by a mistaken manual trigger). Stamps NOTHING:
// emailsSent already holds the step, and nurtureSentAt is left alone so the daily sequence and
// the caps are untouched (the next day's send is never blocked by this). `monitor` mails the
// monitor inbox one copy.
async function resendStep(leads, { stepNum, monitor = false } = {}) {
  const all = [...EMAIL_STEPS, ...PHASE2_STEPS, CHRISTMAS_STEP].filter(Boolean);
  const step = all.find((s) => s.step === stepNum);
  if (!step) return { emailsSent: 0, emailed: [], targeted: 0 };

  const targets = leads.filter((l) => l.status === "active" && l.email);
  let emailsSent = 0;
  const emailed = [];
  const stepsSent = new Map();
  for (const lead of targets) {
    const unsubUrl = `${SITE}/.netlify/functions/followup-unsub?token=${lead.unsubToken}`;
    const { subject, html } = renderEmail(step, lead, unsubUrl);
    const ok = await sendEmail({ to: lead.email, subject, html });
    await new Promise((r) => setTimeout(r, 250)); // pace under Resend's rate limit
    if (!ok) continue;
    emailsSent++;
    emailed.push(lead.email);
    stepsSent.set(step.step, step);
  }

  if (monitor && stepsSent.size) await sendMonitorCopies(leads, stepsSent, emailed);

  return { emailsSent, emailed, targeted: targets.length };
}

// ONE copy per run (the highest step sent, so the year-end email when there is one), to
// save the daily email allowance. Skipped when the monitor address got a real one this run.
async function sendMonitorCopies(leads, stepsSent, emailed) {
  const own = leads.find((l) => (l.email || "").toLowerCase() === MONITOR_EMAIL) || {
    email: MONITOR_EMAIL,
    name: "",
  };
  const gotReal = emailed.some((e) => (e || "").toLowerCase() === MONITOR_EMAIL);
  const unsubUrl = own.unsubToken
    ? `${SITE}/.netlify/functions/followup-unsub?token=${own.unsubToken}`
    : SITE;
  if (gotReal) return;
  const top = [...stepsSent.values()].sort((a, b) => b.step - a.step).slice(0, 1);
  for (const step of top) {
    try {
      const { subject, html } = renderEmail(step, own, unsubUrl);
      await sendEmail({ to: MONITOR_EMAIL, subject, html });
    } catch (e) {
      console.error("followup: monitor copy failed", step.step, e);
    }
  }
}

// Nudge Levi to run today's WhatsApp follow-ups, with a direct link to the worklist.
// PAUSED Dec 6 2026 at Levi's request (he does not use them). Set NUDGE_ENABLED to true
// to bring the daily "WhatsApp follow-ups waiting" email back.
const NUDGE_ENABLED = false;
async function nudgeLevi(whatsappDue, key) {
  if (!NUDGE_ENABLED || whatsappDue <= 0 || !key) return;
  const worklist = `${SITE}/.netlify/functions/followups?key=${key}`;
  await sendEmail({
    to: NOTIFY_TO,
    from: FROM_GROUP,
    subject: `${whatsappDue} WhatsApp follow-up${
      whatsappDue === 1 ? "" : "s"
    } waiting`,
    html: `<div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;font-size:15px;color:#212c38;line-height:1.6;">
        <p>You have <strong>${whatsappDue}</strong> WhatsApp follow-up${
      whatsappDue === 1 ? "" : "s"
    } to send today.</p>
        <p><a href="${worklist}">Open the worklist</a> and tap through each one. Takes a couple of minutes.</p>
      </div>`,
  });
}

module.exports = { buildReport, sendDue, broadcastStep, resendStep, nudgeLevi, planSends, dailyCap };
