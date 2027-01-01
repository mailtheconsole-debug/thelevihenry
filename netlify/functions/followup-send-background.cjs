// The daily follow-up sender. A BACKGROUND function: Netlify answers the HTTP call with
// an immediate 202 and then runs this for up to 15 minutes, so a large batch of sends can
// never time out the way the old synchronous endpoint did (it hit Netlify's 10-second
// wall after ~29 sends). cron-job.org calls this once a day:
//
//   https://thelevihenry.com/.netlify/functions/followup-send-background
//   header: x-followup-key: <FOLLOWUP_KEY>
//
// For every active lead it sends the next due email (one per lead), stamps it, then emails
// Levi a short nudge listing how many WhatsApp follow-ups are waiting on the worklist.
//
// Auth: the key must arrive as ?key=<FOLLOWUP_KEY> or an x-followup-key header. A caller
// always gets the 202 (that is how background functions work), but without the key this
// does no work.

const { listLeads } = require("./lib/leadstore.cjs");
const { sendDue, broadcastStep, resendStep, nudgeLevi } = require("./lib/followup-run.cjs");
const { sendDue: sendDueMasterclass } = require("./lib/masterclass-run.cjs");

// Bundle marker: bump this when a dependency-only change (e.g. new step in
// followup-content.cjs) must be picked up, so Netlify rebundles this function
// instead of reusing a cached bundle keyed on this entry file. 2026-12-31: step 210.
const BUNDLE_REV = "2026-12-31-step210";

// PAUSED 2027-01-01 by request: course/nurture emails are paused for now. While this is
// true the daily send does no work, so the cron-job.org trigger (job 8792289, 9am WAT) can
// keep pinging harmlessly. To resume: set this to false and redeploy. Nothing else here
// changed, so the full sequence picks up exactly where it left off on resume.
const PAUSED = true;

exports.handler = async (event) => {
  const q = (event && event.queryStringParameters) || {};
  const h = (event && event.headers) || {};
  const key = q.key || h["x-followup-key"] || h["X-Followup-Key"];
  if (!process.env.FOLLOWUP_KEY || key !== process.env.FOLLOWUP_KEY) {
    console.error("followup-send-background: bad or missing key");
    return { statusCode: 401, body: "nope" };
  }

  if (PAUSED) {
    console.log("followup-send-background: PAUSED, no emails sent");
    return { statusCode: 200, body: "paused" };
  }

  let leads = [];
  try {
    leads = await listLeads();
  } catch (e) {
    console.error("followup-send-background: could not list leads", e);
    return { statusCode: 200, body: "no store" };
  }

  // ?step=N (still key-gated) is a one-off catch-up: broadcast that specific past step to
  // every active lead who moved past it without getting it (a day the scheduler skipped).
  // It does that and nothing else, and does not touch the weekly cap.
  if (q.step) {
    const stepNum = Number(q.step);
    const r = await broadcastStep(leads, { stepNum, monitor: true });
    console.log(
      `followup-send-background: broadcast step ${stepNum} -> sent ${r.emailsSent}/${r.targeted}`
    );
    return {
      statusCode: 200,
      body: `broadcast step ${stepNum}: sent ${r.emailsSent}/${r.targeted}`,
    };
  }

  // One-off: resend the Dec 21 announce (step 200) at the 9am cron run, because the first send
  // went out at 3am by a mistaken manual trigger. Gated to 2026-12-21 at/after 9am WAT, so it
  // fires once on today's scheduled run and is a no-op every other day and on any earlier call.
  // It stamps nothing, so the Dec 22+ sequence is untouched.
  const watNow = new Date(Date.now() + 3600000);
  if (watNow.toISOString().slice(0, 10) === "2026-12-21" && watNow.getUTCHours() >= 9) {
    const r = await resendStep(leads, { stepNum: 200, monitor: true });
    console.log(`followup-send-background: resent step 200 -> ${r.emailsSent}/${r.targeted}`);
  }

  // ?resend=N (still key-gated) sends step N to EVERY active lead right now, whether or not
  // they already have it, bypassing the once-a-day guard. For an off-calendar extra blast,
  // e.g. a second same-day urgency email near a deadline. Stamps nothing, so the daily
  // sequence and caps are untouched.
  if (q.resend) {
    const stepNum = Number(q.resend);
    const r = await resendStep(leads, { stepNum, monitor: true });
    console.log(`followup-send-background: resend=${stepNum} -> ${r.emailsSent}/${r.targeted}`);
    return { statusCode: 200, body: `resend ${stepNum}: ${r.emailsSent}/${r.targeted}` };
  }

  // ?now=1 (still key-gated) pushes today's due emails even on an off day. Every run also
  // mails the monitor inbox a copy of what went out.
  const force = q.now === "1" || q.now === "true";
  const { emailsSent, whatsappDue, emailed } = await sendDue(leads, { force, monitor: true });

  // Masterclass sequence (date-based). Gated internally by MASTERCLASS_SEQUENCE_LIVE, so
  // this is a no-op until that env var is set. Skips anyone already mailed this run.
  let mc = { live: false, sent: 0, wouldSend: 0 };
  try {
    mc = await sendDueMasterclass(leads, { skip: new Set(emailed) });
  } catch (e) {
    console.error("followup-send-background: masterclass pass failed", e);
  }

  await nudgeLevi(whatsappDue, process.env.FOLLOWUP_KEY);

  console.log(
    `followup-send-background: sent ${emailsSent} sdr email${
      emailsSent === 1 ? "" : "s"
    }, masterclass live=${mc.live} sent=${mc.sent} wouldSend=${mc.wouldSend || 0}, ${whatsappDue} whatsapp due`
  );
  return {
    statusCode: 200,
    body: `sdr ${emailsSent}, masterclass ${mc.sent} (live ${mc.live}), whatsapp due ${whatsappDue}`,
  };
};
