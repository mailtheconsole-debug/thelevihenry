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
  SITE,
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
  let whatsappDue = 0;
  for (const lead of leads) {
    if (lead.status !== "active") continue;
    active++;
    if (lead.email) withEmail++;
    const sent = lead.emailsSent || [];
    const furthest = sent.length ? Math.max(...sent) : 0;
    furthestSentDist[furthest] = (furthestSentDist[furthest] || 0) + 1;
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
    whatsappDue,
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

// Cap: a lead gets at most 3 nurture emails a week. The sequence is front-loaded (steps on
// days 0-6 would otherwise mail every day), so we gate SENDING to three weekdays. On the
// other four days the loop sends nothing, which caps every lead at 3/week no matter where
// they are in the sequence. Days are Mon/Thu/Sat in WAT (UTC+1, no DST). The send still
// fires at whatever hour the external scheduler calls the function. Force a one-off send on
// an off day with NURTURE_SEND_NOW=1.
const SEND_WEEKDAYS_WAT = new Set([1, 4, 6]); // 0=Sun .. 6=Sat -> Mon, Thu, Sat

// Levi's check inbox. Every run that sends nurture emails also sends this address one copy
// of each email that went out (rendered for this address, same subject), so a copy landing
// here means the run really sent. It is mailed even after it finishes the sequence itself.
const MONITOR_EMAIL = "sonofrengoku@gmail.com";

function isNurtureSendDay(now = new Date()) {
  if (process.env.NURTURE_SEND_NOW === "1") return true;
  const watDay = new Date(now.getTime() + 60 * 60 * 1000).getUTCDay();
  return SEND_WEEKDAYS_WAT.has(watDay);
}

// `force` sends today even on an off day (key-gated manual push from the background
// function's ?now=1). `monitor` mails MONITOR_EMAIL a copy of each step sent this run.
async function sendDue(leads, { cap = Infinity, force = false, monitor = false } = {}) {
  let emailsSent = 0;
  let whatsappDue = 0;
  let remaining = 0;
  const emailed = []; // addresses mailed this run, so another sequence can skip them today
  const stepsSent = new Map(); // step number -> step, for the monitor copies

  const pausedWindow = Date.now() < NURTURE_RESUME_AT && process.env.NURTURE_RESUME_NOW !== "1";
  // Skip email sends during the (expired) pause window, and on any day that is not one of
  // the three weekly send days. WhatsApp follow-ups and the report are unaffected.
  const skipEmails = !force && (pausedWindow || !isNurtureSendDay());

  for (const lead of leads) {
    if (skipEmails) {
      // Still surface WhatsApp follow-ups to Levi, but send no onboarding emails.
      if (lead.status === "active" && lead.whatsapp && nextDueWhatsApp(lead)) whatsappDue++;
      continue;
    }
    if (lead.status !== "active") continue;

    const step = lead.email ? nextDueEmail(lead) : null;
    if (step) {
      if (emailsSent >= cap) {
        // Over the cap for this run: count it as still owed and move on.
        remaining++;
      } else {
        const unsubUrl = `${SITE}/.netlify/functions/followup-unsub?token=${lead.unsubToken}`;
        const { subject, html } = renderEmail(step, lead, unsubUrl);
        const ok = await sendEmail({ to: lead.email, subject, html });
        if (ok) {
          lead.emailsSent = [...new Set([...(lead.emailsSent || []), step.step])];
          lead.updatedAt = new Date().toISOString();
          try {
            await putLead(lead);
            emailsSent++;
            emailed.push(lead.email);
            stepsSent.set(step.step, step);
          } catch (e) {
            console.error("followup: could not stamp email", lead.email, e);
          }
        }
      }
    }

    if (lead.whatsapp && nextDueWhatsApp(lead)) whatsappDue++;
  }

  if (monitor && stepsSent.size) await sendMonitorCopies(leads, stepsSent, emailed);

  return { emailsSent, whatsappDue, remaining, emailed };
}

// One copy per step sent this run, skipping any step the monitor address got for real.
async function sendMonitorCopies(leads, stepsSent, emailed) {
  const own = leads.find((l) => (l.email || "").toLowerCase() === MONITOR_EMAIL) || {
    email: MONITOR_EMAIL,
    name: "",
  };
  const gotReal = emailed.some((e) => (e || "").toLowerCase() === MONITOR_EMAIL);
  const unsubUrl = own.unsubToken
    ? `${SITE}/.netlify/functions/followup-unsub?token=${own.unsubToken}`
    : SITE;
  for (const step of [...stepsSent.values()].sort((a, b) => a.step - b.step)) {
    if (gotReal && (own.emailsSent || []).includes(step.step)) continue;
    try {
      const { subject, html } = renderEmail(step, own, unsubUrl);
      await sendEmail({ to: MONITOR_EMAIL, subject, html });
    } catch (e) {
      console.error("followup: monitor copy failed", step.step, e);
    }
  }
}

// Nudge Levi to run today's WhatsApp follow-ups, with a direct link to the worklist.
async function nudgeLevi(whatsappDue, key) {
  if (whatsappDue <= 0 || !key) return;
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

module.exports = { buildReport, sendDue, nudgeLevi };
