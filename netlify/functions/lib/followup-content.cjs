// The free SDR training follow-up sequence: the email and WhatsApp copy, when each
// step is due (days after opt-in), and the helpers that render a step for one lead and
// work out which step is next. Copy is Levi's, kept word for word from
// FREE-TRAINING-FOLLOWUP.md. Lives in lib/ so Netlify does not treat it as a function.

const SITE = "https://thelevihenry.com";
const TRAINING_LINK = SITE + "/free-sdr-training/watch";
const COURSE_LINK = SITE + "/remote-sdr-training";

const esc = (s) =>
  String(s == null ? "" : s).replace(
    /[<>&]/g,
    (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c])
  );

function firstName(lead) {
  const n = String((lead && lead.name) || "").trim().split(/\s+/)[0];
  return n || "there";
}

// Emails are written as paragraphs; links are inlined so each sits exactly where Levi
// put it. {{first_name}} is the only placeholder swapped per lead.
const EMAIL_STEPS = [
  {
    step: 1,
    day: 0,
    subject: "Your training is ready, {{first_name}}",
    paras: [
      "{{first_name}},",
      `Here is the training you asked for: <a href="${TRAINING_LINK}">watch it here</a>.`,
      "Watch it from start to finish, in one sitting if you can. It runs about an hour and twenty minutes, so set aside the time. Everything you need to understand how Nigerians are getting these remote roles is in it.",
      "One ask: give it your full attention. This is the thing most people skim, and skimming is exactly why most people never move.",
      `If you already know you want more than the training, the full course with the coaching and the system is here: <a href="${COURSE_LINK}">the Remote SDR Training</a>. Watch the training first either way.`,
      "I will check in tomorrow.",
      "Levi",
    ],
  },
  {
    step: 2,
    day: 1,
    subject: "did you watch it?",
    paras: [
      "{{first_name}},",
      "Quick one. Did you watch the training yet?",
      "If you did, you already see it. These roles are real, foreign companies are hiring for them, and the thing standing between most people and the interview is one skill. Most people just never learn it.",
      `If you have not watched it, do it now before the day runs away from you: <a href="${TRAINING_LINK}">the training</a>.`,
      `And if you are already past deciding, the full course with the coaching, the skills and the system is here: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
      "Reply and tell me the one thing that stood out. I read these.",
      "Levi",
    ],
  },
  {
    step: 3,
    day: 2,
    subject: "the part the training could not cover",
    paras: [
      "{{first_name}},",
      "The training showed you the path. What it could not do in that time is walk you down it.",
      "That is what the Remote SDR Training is for. It is the coaching that keeps you from getting stuck, the skills that actually get you hired, and the full system and scripts underneath it all. You are not left to figure it out alone. That part, the coaching and the support, is what I stand behind.",
      `Here is everything in it: <a href="${COURSE_LINK}">the full course</a>.`,
      "Levi",
    ],
  },
  {
    step: 4,
    day: 3,
    subject: "the ones who already moved",
    paras: [
      "{{first_name}},",
      "Something I did not expect when I opened the academy: the messages.",
      "People who enrolled keep reaching out to tell me they are glad they did. They are still learning, no job yet, and they already feel the value from the coaching and the work. In their words, if they had not taken the step, they would not be where they are now.",
      "That is the thing about this. The skills you build here do not expire. Learn to sell yourself and sell for a company, and that pays you for the rest of your working life, in this role and in every one after it.",
      `The step is the same one they took: <a href="${COURSE_LINK}">join here</a>.`,
      "Levi",
    ],
  },
  {
    step: 5,
    day: 4,
    subject: "do the math with me",
    paras: [
      "{{first_name}},",
      "Let me put ₦60,000 next to what these roles actually pay.",
      "An SDR role with a foreign company pays a base of around $500 a month at the low end, and about $1,000 a month on average. That is base, before any commission.",
      "At today's rate, about ₦1,343 to the dollar, $500 is roughly ₦671,500 a month, and $1,000 is about ₦1,343,000 a month.",
      "Run it out. One month on the job, even at the low end, is worth more than ten times what the course costs. Over a year that base is about ₦8 million to ₦16 million.",
      "No one can promise you a job or a salary, and I will not pretend otherwise. What the course gives you is the skills and the coaching to go after this properly. The math is only to show you the size of what sits on the other side of ₦60,000.",
      `<a href="${COURSE_LINK}">See the course</a>.`,
      "Levi",
    ],
  },
  {
    step: 6,
    day: 5,
    subject: "₦60,000 is the founding price",
    paras: [
      "{{first_name}},",
      "Straight with you on the money.",
      "The course is ₦60,000 right now. That is the founding price, for the first 100 students only. After that it goes to ₦100,000, and it stays there.",
      `If you have watched the training and you know this is the move, there is no reason to pay more later for the same thing: <a href="${COURSE_LINK}">join at the founding price</a>.`,
      "Levi",
    ],
  },
  {
    step: 7,
    day: 6,
    subject: "is this for you, honestly",
    paras: [
      "{{first_name}},",
      "Last note on this from me.",
      "This works for people who will put in the reps. The coaching, the skills, the scripts, all of it only pays off if you show up and do the work. I am honest about that on purpose, because I would rather you sit this out than join expecting it to happen to you.",
      `But if you are that person, the one who will actually do it, the founding spots are still open: <a href="${COURSE_LINK}">start here</a>.`,
      "Either way, I am glad you watched. Go use it.",
      "Levi",
    ],
  },
  {
    step: 8,
    day: 9,
    subject: "you might be telling yourself you can't",
    paras: [
      "{{first_name}},",
      "I want to name the thing that stops most people right here.",
      "It is the quiet voice that says you do not have the experience, you are not technical enough, or people like you do not land these roles. I hear it from almost everyone before they start.",
      "Here is the honest answer. The whole point of the course is that you start from zero. The coaching, the skills, the scripts, they are built for someone who has never done this. You are not meant to already know it. You are meant to learn it.",
      `If that voice is the only thing in your way, this is the step past it: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
      "Levi",
    ],
  },
  {
    step: 9,
    day: 13,
    subject: "what you actually get inside",
    paras: [
      "{{first_name}},",
      "A fair question before you put down ₦60,000: what is actually in there.",
      "The coaching that walks you through it so you do not get stuck. The skills that get you hired, taught step by step. The scripts and the full system underneath, the same one the role runs on. And me, reachable, when you need a hand.",
      "That support is the part I stand behind. The rest is you showing up to do the work, and I am honest about that.",
      `See all of it here: <a href="${COURSE_LINK}">the full course</a>.`,
      "Levi",
    ],
  },
  {
    step: 10,
    day: 18,
    subject: "a month from now",
    paras: [
      "{{first_name}},",
      "Picture where you are a month from today if nothing changes.",
      "Same work, same pay, same scroll past these emails. Nothing wrong with it. It is just the same.",
      "Now picture a month from today having started. Still early, still learning, but moving, with the coaching and the skills building under you. The people who enrolled are in that second picture, and they will tell you the only difference was taking the step.",
      `The step has not moved: <a href="${COURSE_LINK}">join here</a>.`,
      "Levi",
    ],
  },
  {
    step: 11,
    day: 24,
    subject: "before the price moves",
    paras: [
      "{{first_name}},",
      "Quick and straight. The ₦60,000 is the founding price, for the first 100 students. Those spots keep filling, and once they are gone it goes to ₦100,000 and stays there.",
      "If you have watched the training and you already know this is your move, there is no reason to pay ₦40,000 more later for the exact same thing.",
      `Lock the founding price while it is open: <a href="${COURSE_LINK}">join here</a>.`,
      "Levi",
    ],
  },
  {
    step: 12,
    day: 30,
    subject: "should I stop here?",
    paras: [
      "{{first_name}},",
      "You have had the training and a few notes from me since. I will not keep crowding your inbox if this is not your thing.",
      "So this is the honest checkpoint. If the timing is wrong, or you have decided it is a no, ignore this one and I will ease off.",
      "But if you have been meaning to start and life just kept moving, this is me holding the door one more time. The founding spots are still open, and the step is the same.",
      `Here when you are ready: <a href="${COURSE_LINK}">start here</a>.`,
      "That is it from me on this. Go build something, {{first_name}}.",
      "Levi",
    ],
  },
];

// Year-end sequence (started Dec 6 2026, Levi-approved copy). Every email GIVES one useful
// thing and keeps the course to a P.S. A lead joins once they have had all of steps 1-12:
// first email 13 (the day after their last email), then the CALENDAR below, daily
// to Dec 31, everyone on the same email the same day (Levi, Dec 6). If a lead misses a date
// (daily cap, joined late) they get the latest dated email next run, never a backlog.
// Dec 24: no nurture email at all. Dec 25: every active lead gets only the Christmas email.
const PHASE2_ENTRY_GAP_DAYS = 1;
const YEAR_END_CALENDAR = [
  // DAILY from Dec 7 (Levi, Dec 6: "since it's giving not asking").
  ["2026-12-07", 14],
  ["2026-12-08", 15],
  ["2026-12-09", 16],
  ["2026-12-10", 18],
  ["2026-12-11", 19],
  ["2026-12-12", 20],
  ["2026-12-13", 21],
  ["2026-12-14", 22],
  ["2026-12-15", 23],
  ["2026-12-16", 24],
  ["2026-12-17", 25],
  ["2026-12-18", 26],
  ["2026-12-19", 27],
  ["2026-12-20", 28],
  // Dec 21-31: year-end sale push (Levi, Dec 21). Steps 200-208 replace the teaching run.
  ["2026-12-21", 200],
  ["2026-12-22", 201],
  ["2026-12-23", 202],
  // Dec 24 and Dec 25: no email at all (Levi, Dec 21: skip both, no Christmas email this run).
  ["2026-12-26", 203],
  ["2026-12-27", 204],
  ["2026-12-28", 205],
  ["2026-12-29", 206],
  ["2026-12-30", 207],
  ["2026-12-31", 208],
];
const NO_SEND_DATES = new Set(["2026-12-24", "2026-12-25"]);
const CHRISTMAS_DATE = "2026-12-25";
const CHRISTMAS_STEP = {
  step: 100,
  subject: "Merry Christmas",
  paras: ["{{first_name}},", "Merry Christmas.", "Levi"],
};

const PHASE2_STEPS = [
  {
    step: 13,
    subject: "one thing you can practice this week",
    paras: [
      "{{first_name}},",
      "I said I would ease off on the course, and I meant it. From here, I will send you something useful now and then, the kind of thing I teach inside, so you keep moving whether you join or not.",
      "Here is one for this week. Every SDR job comes down to one skill: getting a stranger to give you a few minutes of their time. You can practice that today, for free.",
      "Pick one company you would love to work for. Find out what they sell and who they sell to. Then write a short message, three or four lines, to someone there: who you are, one thing you noticed about their company, and one question. Keep it about them.",
      "Do not send it yet. Read it back and ask yourself one thing: if a stranger sent me this, would I reply? If the answer is no, rewrite it until it is yes.",
      "That little exercise is the job. Write it, read it like the other person, make it better. Do it once a day for a week and you will feel the difference.",
      "Reply and send me what you wrote if you want my eyes on it. I read these.",
      "Levi",
      `P.S. If you decide you want the coaching and the full system behind this, the course is still here: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 14,
    subject: "ten minutes before you write to anyone",
    paras: [
      "{{first_name}},",
      "Last time I gave you one exercise: write a short message to someone at a company you would love to work for. If you tried it, you probably got stuck on the part where you had to say something real about their company.",
      "That part is where the reply comes from. So here is how I do it, in about ten minutes.",
      "Go to their website and read the homepage like a customer. What do they sell, and who are they selling it to?",
      "Then find one recent thing: a new product, a new hire, a post from one of their leaders, a job they just put up. Anything that tells you what they care about right now.",
      "Last, look at the person you want to write to. What is their role, and what would make their week easier?",
      "Now write your three or four lines again with that in your hands. You will see the difference straight away. The message stops sounding like it could go to anyone.",
      "This is the same research an SDR does every day before reaching out. You are already practicing the job.",
      "Levi",
      `P.S. Inside the course I walk you through this with the scripts and the full system behind it: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 15,
    subject: "volume negates luck",
    paras: [
      "{{first_name}},",
      "There is a line I keep coming back to: volume negates luck.",
      "In this role, you will reach out to a lot of people, and a lot of them will not reply. That is normal. It happens to everyone who does this work, including the ones doing it well.",
      "The ones who win keep sending. One message a day gives you a handful of chances in a month. Ten a day gives you hundreds. You stop needing to get lucky, because the numbers do the work for you.",
      "So this week, take the message you have been practicing and do it every day. Same steps: pick a company, do your ten minutes of research, write your three or four lines, read it like the other person. One a day. Keep them in a list.",
      "By the end of the week you will have seven messages, and the seventh will be better than the first. That improvement is the skill you are building.",
      "Levi",
      `P.S. If you want the coaching to go with the reps, the course is here: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 16,
    subject: "your profile is your first sales page",
    paras: [
      "{{first_name}},",
      "Before anyone replies to you, they look you up. Usually that means your LinkedIn profile.",
      "So treat it like the first thing you are selling. Three changes you can make today.",
      "Your headline. Write the role you are going after and who you help. Something like \"Aspiring SDR | Helping B2B companies start more sales conversations\" tells people where you are headed.",
      "Your photo. Clear face, good light, plain background. A phone and a window are enough.",
      "Your about section. Three short lines: what you are learning, why sales, and what you bring from what you have done before. Customer service, teaching, retail, running a small business, all of it counts. You have been persuading people for years.",
      "Then read it back the way you read your messages: if I were hiring an SDR, would this person make me want to reply?",
      "Levi",
      `P.S. The course goes deeper on positioning yourself for these roles: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 17,
    subject: "your first week of January",
    paras: [
      "{{first_name}},",
      "The year is almost done, and a new year is a good time to start something properly. So use the quiet days now to get ready.",
      "Here is a simple plan for your first week of January.",
      "Pick ten companies you would love to work for and write them down.",
      "Do your ten minutes of research on each one.",
      "Write and send one message a day, the way you have been practicing.",
      "Tidy your profile so the people you write to see someone ready for the role.",
      "That is it. Small, daily, and in your hands. Keep it going past the first week and you will be in a very different place by March.",
      "Whatever you decide, I hope this year ends well for you and the next one is better. Thank you for reading these.",
      "Levi",
      `P.S. If you want to start the year with the coaching and the full system, the course is here: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 18,
    subject: "where these roles are actually posted",
    paras: [
      "{{first_name}},",
      "You have been practicing the skills. Now let me show you where to look for the roles themselves.",
      "Start with LinkedIn Jobs. Search \"SDR\", \"BDR\" and \"Sales Development Representative\", set the location filter to Remote, and turn on alerts so new posts come to you.",
      "Then check remote job boards like We Work Remotely and Remote OK, and the careers pages of companies you already like.",
      "When you open a post, check one thing before anything else: where they will hire from. Words like \"anywhere\", \"worldwide\", \"EMEA\" or \"Africa\" are good signs. If it says \"US only\" or asks for work authorization in a country you are not in, move on and save your energy for the next one.",
      "Next, look at the hours. A lot of these companies sell to customers in the US or UK, so they want someone who can work some of those hours. If you can, say so clearly when you apply.",
      "Last, read the job description for their words. If they say \"outbound\", \"cold calling\", \"pipeline\" or \"booking meetings\", use those same words in your profile and in your message to them. You have been learning to write about the other person. A job application is the same thing.",
      "Spend twenty minutes today setting up your searches and alerts. Save every post that fits in one list.",
      "Levi",
      `P.S. The course walks you through finding and applying for these roles with the full system: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 19,
    subject: "ask, then listen",
    paras: [
      "{{first_name}},",
      "When you are new to sales, it is tempting to talk a lot. You want to explain everything you know.",
      "The SDRs who book meetings do the opposite. They ask good questions and let the other person talk.",
      "Three questions you can use on almost any call:",
      "What are you working on right now that matters most?",
      "What is getting in the way of it?",
      "If that got fixed, what would change for you?",
      "Then listen. Write down their words. When you reply, use their words back to them. People trust someone who clearly heard them.",
      "Try it this week with anyone: a friend, a family member, someone who runs a small business near you. Ask the three questions and only listen. You will be surprised how much they tell you.",
      "Levi",
      `P.S. If you want the coaching to go with the practice, the course is here: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 20,
    subject: "when they say no",
    paras: [
      "{{first_name}},",
      "You will hear no a lot in this work. Every SDR does. What matters is what you do next.",
      "A no usually means one of three things: not now, not me, or not sure.",
      "Not now: ask when a better time would be, write it down, and follow up then.",
      "Not me: ask who the right person is. A lot of good meetings come from that one question.",
      "Not sure: ask what they would need to see to feel sure. Then answer that.",
      "Stay calm, stay friendly, and thank them either way. The way you handle a no is often what makes someone say yes later.",
      "Pick one of the three and practice your answer out loud today.",
      "Levi",
      `P.S. The course goes through objections with the scripts I use: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 21,
    subject: "the follow-up is where it happens",
    paras: [
      "{{first_name}},",
      "Here is something that surprises people: a lot of replies come after the second or third message.",
      "People are busy. Your first message gets seen and forgotten. The follow-up brings it back.",
      "A simple rhythm: send your message, wait three days, then send a short follow-up that adds one new thing, like a question, a useful link, or something you noticed. Wait a few more days and send one last friendly note. Then let it rest.",
      "Keep each follow-up short, two or three lines. Keep the tone light and make it easy to say yes.",
      "Go back to the messages you wrote over the last couple of weeks and write a follow-up for each one.",
      "Levi",
      `P.S. The full follow-up system is inside the course: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 22,
    subject: "practice out loud",
    paras: [
      "{{first_name}},",
      "Reading about sales and doing sales feel very different. The gap closes when you practice out loud.",
      "Here is how. Open the voice recorder on your phone. Pretend you are calling one of the companies on your list. Say who you are and why you are calling in one line, ask your three questions, and handle one no.",
      "Then play it back. Listen for three things. Did you sound calm? Did you talk too fast? Did you ask, then listen?",
      "It will feel strange the first time. Everyone feels that. By the third recording you will hear yourself getting better, and that is the confidence you take into a real call.",
      "Do one recording today before the holidays.",
      "Levi",
      `P.S. Inside the course, the coaching helps you fix exactly what you hear: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 23,
    subject: "what an SDR day looks like",
    paras: [
      "{{first_name}},",
      "I want you to picture the work, so here is what a normal day looks like for a remote SDR.",
      "Morning: research. You pick the companies and people you will reach out to and learn a little about each one, the ten minutes you have been practicing.",
      "Midday: outreach. Messages, emails, calls. This is the volume part.",
      "Afternoon: follow-ups and replies. You answer the people who wrote back and book meetings for the sales team.",
      "End of day: notes. You write down what you did and who to contact tomorrow.",
      "Look at that list. You have practiced almost every part of it with these emails: research, writing, opening, questions, handling no, following up. You are closer than you think.",
      "Levi",
      `P.S. When you are ready to put it all together with coaching, the course is here: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 24,
    subject: "your story in three sentences",
    paras: [
      "{{first_name}},",
      "In an interview for an SDR role, someone will ask you to tell them about yourself. Have your answer ready before they ask.",
      "Three sentences.",
      "Where you have been: what you did before and one thing you were good at.",
      "Why sales: what drew you to this work.",
      "Why you are ready: what you have done to prepare, like the practice you have been doing with these emails.",
      "Write it, say it out loud, and time it. Under a minute is perfect.",
      "This is the same skill as everything else here. You are selling, and this time the product is you.",
      "Levi",
      `P.S. The course covers interviews and positioning yourself for these roles: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 25,
    subject: "the short note when you apply",
    paras: [
      "{{first_name}},",
      "Yesterday you wrote your story in three sentences. Today, put it to work.",
      "When you apply for a remote SDR role, there is often a box for a cover letter or a short note. Treat it like one of your outreach messages.",
      "Four or five lines. Start with one thing you noticed about the company. Say in one line why you want to sell what they sell. Add the best line from your three-sentence story. Then close with a clear ask, like \"I would love fifteen minutes to show you how I would approach your outreach.\"",
      "Keep it about them, same as every message you have practiced.",
      "Write one today for a role on the list you have been saving.",
      "Levi",
      `P.S. If you want help with your applications, the coaching inside the course is here: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 26,
    subject: "before the interview",
    paras: [
      "{{first_name}},",
      "Say a company replies and wants to talk. Here is how to prepare in an hour.",
      "Learn their product well enough to explain it in two sentences to a friend.",
      "Find out who their customers are. Look at the case studies or customer logos on their website.",
      "Read the job post again and pick out the three things they care about most. Have one example from your own life for each.",
      "Prepare two questions to ask them. Good ones: \"What does a great first ninety days look like in this role?\" and \"What do your best SDRs do differently?\"",
      "Interviewers for sales roles are watching one thing the whole time: can this person sell? Showing up prepared is your first sale.",
      "Levi",
      `P.S. The course coaches you through interviews for these roles: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 27,
    subject: "the role-play they might ask for",
    paras: [
      "{{first_name}},",
      "A lot of SDR interviews include a role-play. The interviewer pretends to be a prospect, and you have a few minutes to book a meeting with them.",
      "You have already practiced most of this. Put it together like this.",
      "Open: say who you are and the company you are calling from, say why you are calling in one line, and ask for a minute of their time.",
      "Ask: two or three of your questions, then listen.",
      "Handle the no: not now, not me, or not sure. You know what to do with each one.",
      "Close: ask for a short meeting at a specific time, like \"Would Tuesday at 10am your time work for a fifteen-minute call?\"",
      "What they want to see is you staying calm, listening, and asking for the meeting.",
      "Practice the whole thing out loud with a friend playing the prospect. Do it three times.",
      "Levi",
      `P.S. If you want coaching on your role-play, the course is here: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 28,
    subject: "working US hours from Nigeria",
    paras: [
      "{{first_name}},",
      "If you land a role with an American company, part of your day will likely run into their working hours. The US East Coast is five or six hours behind Lagos, so their morning is your afternoon, and their afternoon is your evening.",
      "That is very workable if you set yourself up for it.",
      "Power: have a plan for when the light goes. An inverter, a power bank for your router, or a backup spot you can work from.",
      "Internet: keep a second option. A data plan on another network is cheap insurance for an important call.",
      "Quiet: find the corner of your home where you can take a call without noise behind you, and use earphones with a mic.",
      "Rest: if you work into the evening, protect your sleep. A tired SDR sounds tired on the phone.",
      "Sort these out before you get the job, and you will walk in ready on day one.",
      "Levi",
      `P.S. The course covers how to set yourself up for remote work: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 29,
    subject: "the tools you will use",
    paras: [
      "{{first_name}},",
      "Every SDR team runs on a few tools. Knowing what they are before you are hired makes you sound ready in an interview.",
      "A CRM: where every contact and conversation is tracked, so nobody falls through the cracks.",
      "A dialer: for making calls from your laptop, quickly and one after another.",
      "LinkedIn: for finding the right people and seeing what they care about.",
      "An email tool: for sending outreach and follow-ups in sequences, so nothing gets forgotten.",
      "You can start practicing the habit behind a CRM today. Open a spreadsheet and make five columns: company, person, what you noticed, date contacted, next step. Add the companies on your list. That is a CRM in its simplest form, and keeping it up every day is exactly what SDRs do.",
      "For my students in the Academy, I built a CRM and a dialer just for them, along with other tools, so they practice on real tools from day one.",
      "Levi",
      `P.S. The Academy CRM, dialer and the rest of the tools come with the course: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 30,
    subject: "a subject line they will open",
    paras: [
      "{{first_name}},",
      "Your message only works if it gets opened. So today, a few rules for subject lines.",
      "Short. Three to five words.",
      "Plain, like a note from a colleague. Lowercase works well.",
      "About them. Their company, their goal, or the thing you noticed.",
      "Honest. Never write \"Re:\" on a first message or promise something the email does not deliver.",
      "Examples: \"question about your new office\", \"your new sales team\", \"idea for the London launch\".",
      "Go through the messages you have written so far and give each one a subject line using these rules.",
      "Levi",
      `P.S. If you want feedback on your messages, the coaching is inside the course: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 31,
    subject: "one small rep over the holidays",
    paras: [
      "{{first_name}},",
      "The next few days are for family, food and rest, and you should enjoy them.",
      "Here is one small thing to keep the habit alive: one rep a day. One message written, one recording, or one job post saved. Ten minutes.",
      "Habits break fast over the holidays and take weeks to rebuild. Ten minutes keeps yours going, so January starts with momentum.",
      "I will not be in your inbox tomorrow. Enjoy the time with your people.",
      "Levi",
      `P.S. The course will be here when you are ready: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 32,
    subject: "look at what you have built",
    paras: [
      "{{first_name}},",
      "I hope you had a good Christmas.",
      "Take ten minutes today and look back at what you have done this month.",
      "Count the messages you have written. Find your first one and read it next to your latest. Listen to your first recording and your last one. Look at your profile and the list of roles you have saved.",
      "That is a month of real practice. You are a different candidate from the one who watched the training.",
      "Write down the one thing you got better at, and the one thing you want to work on next. Keep that note for January.",
      "Levi",
      `P.S. If you want coaching on that next thing, the course is here: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 33,
    subject: "base, commission and OTE",
    paras: [
      "{{first_name}},",
      "When you start getting offers, the pay will usually be written in three parts. Here is what they mean.",
      "Base: the fixed amount you are paid every month, whether you hit your target or not.",
      "Commission: the extra you earn for results, usually for meetings you book that turn into real sales conversations, or for deals that close.",
      "OTE, on-target earnings: base plus the commission you would earn if you hit your target. It is the number companies like to quote.",
      "When you look at an offer, look at the base first. That is what you can count on. Then ask how many SDRs on the team actually hit their target. That answer tells you how real the OTE is.",
      "Levi",
      `P.S. The course covers what to look for in these offers: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 34,
    subject: "getting paid from abroad",
    paras: [
      "{{first_name}},",
      "A practical one today: how money gets to you when you work for a company abroad.",
      "Many remote companies pay international staff through platforms like Deel or Remote. Others pay you directly as a contractor.",
      "On your side, you need somewhere to receive dollars or pounds. The one I recommend is Raenest. Grey is another good option.",
      "Set one up before you need it. Some take a few days to verify, and you do not want your first salary waiting on paperwork.",
      "When an offer comes, ask early: how and when do you pay international team members? Their answer tells you a lot about how used they are to hiring remotely.",
      "Levi",
      `P.S. If you want help preparing for your first remote role, the course is here: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 35,
    subject: "your first 30 days",
    paras: [
      "{{first_name}},",
      "Let us jump ahead. You got the role. Here is how to make the first month count.",
      "Learn the product until you can explain it simply. Ask for recordings of the best calls on the team and listen to them.",
      "Ask questions early. New people who ask are seen as serious, and waiting until you are lost costs you time.",
      "Hit your activity numbers every day: the messages, calls and follow-ups you are asked to do. Results take time, and activity is fully in your hands.",
      "Write down what works every day. By day thirty you will have your own playbook.",
      "And remember the line: volume negates luck.",
      "Levi",
      `P.S. The coaching inside the course keeps going after you land the role: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  {
    step: 36,
    subject: "the whole job on one page",
    paras: [
      "{{first_name}},",
      "Tomorrow is the last day of the year, so here is everything from this month in one place.",
      "Write about them. Every message starts with something real about the other person.",
      "Do your ten minutes of research first.",
      "Volume negates luck. One message a day, every day.",
      "Open with who you are, why you are calling, and ask for a minute.",
      "Ask, then listen.",
      "A no means not now, not me, or not sure.",
      "Follow up. The reply often comes on the second or third message.",
      "Practice out loud.",
      "Show up prepared, and treat every application like a sale.",
      "Save this email. It is the whole job on one page.",
      "Levi",
      `P.S. If you want the coaching and the full system behind all of it, the course is here: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
    ],
  },
  // Year-end sale push (Dec 21-31). Replaces the teaching emails on those days via the
  // calendar below; steps 200-208 so they never collide with the 13-36 teaching run.
  {
    step: 200,
    subject: "₦20,000 off the Remote SDR course until 31 December",
    paras: [
      "{{first_name}},",
      "The full Remote SDR Training is ₦40,000 right now. The normal price is ₦60,000. This is my year-end sale, a ₦20,000 discount, and it runs until 31 December. At 11:59pm on the 31st the price goes back to ₦60,000 on its own.",
      "You signed up for the free training because earning from a remote sales role caught your attention. This is the part where you build the skill for real: the outreach, the calls, the tools these companies use, and the coaching to go after the roles the right way.",
      "A new year is a few days out. If a different kind of 2027 is what you are after, this is a cheap place to start, and the cheapest it will be.",
      `Get it at ₦40,000 here: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
      "Levi",
    ],
  },
  {
    step: 201,
    subject: "your 2027 list, and ₦20,000 off the skill that funds it",
    paras: [
      "{{first_name}},",
      "In a few days you will write down what you want for 2027. Those lists tend to look the same every year, and by February most of them have gone quiet.",
      "They go quiet for one reason. Nothing underneath them changed. Same income, same room, same week, so the big plans have nothing to stand on.",
      "One line on the list holds up the others: more money, earned in a currency that keeps its value. Put that in place and the rest stops being a wish. The move you want to make, the help you want to send home, the room to breathe, all of it gets easier once the money is there.",
      "A remote SDR role is one of the clearest ways into that from your room in Nigeria. No degree, no years of experience, three skills you can learn.",
      `The course is ₦40,000 until the 31st, then ₦60,000: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
      "Levi",
    ],
  },
  {
    step: 202,
    subject: "₦40,000 to earn in a currency the naira cannot touch",
    paras: [
      "{{first_name}},",
      "2027 is an election year here. You already know what that season tends to do. The naira moves, prices move, and nobody can tell you with a straight face which way the country goes.",
      "You cannot control any of that. You can control one thing: whether your income rises and falls with the naira, or sits in dollars or pounds and barely feels it.",
      "That is the quiet advantage of a remote role with a US, UK, or Canadian company. You are paid in their currency, from here. When the news is heavy, your pay is not part of the story.",
      `This is the skill that gets you there, and it is ₦40,000 until the 31st: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
      "Levi",
    ],
  },
  {
    step: 203,
    subject: "what your ₦40,000 actually buys (₦20,000 off)",
    paras: [
      "{{first_name}},",
      "Fair question before you spend ₦40,000: what is inside, and is it worth it.",
      "Here is the honest version. The Remote SDR Training teaches you to do the job a remote Sales Development Rep does for an international company: find the right people, reach out so they reply, book the calls, and handle the tools these teams expect you to know. You get the lessons and the coaching to go after the roles properly.",
      "Now the number next to it. These seats pay in foreign currency, in a range that makes ₦40,000 look small inside your first month on the job. I will not promise you a role or a salary, and nobody honest will. What you get is the skill and the coaching. The rest is you going after it.",
      "At ₦40,000 instead of ₦60,000, the cost of trying is as low as it gets. The sale ends 31 December.",
      `See everything inside: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
      "Levi",
    ],
  },
  {
    step: 204,
    subject: "you can do this, and it is ₦40,000 until the 31st",
    paras: [
      "{{first_name}},",
      "The thing that stops most people from starting is a quiet belief that they are not qualified. No degree. No sales background. Not enough experience.",
      "Here is the truth about this role. It comes down to three skills: writing a message someone wants to reply to, holding a conversation on a call, and following a simple process every day. If you can do those, you can do this. The companies hiring remote SDRs care that you can do the work, and that is it.",
      "I started exactly where you are sitting. The course is the path I wish someone had handed me: the system, the scripts, and the coaching, so you are not guessing your way through it.",
      `It is ₦40,000 until the 31st: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
      "Levi",
    ],
  },
  {
    step: 205,
    subject: "earn abroad without leaving, ₦40,000 until the 31st",
    paras: [
      "{{first_name}},",
      "A lot of people your age are trying to leave. The visas, the flights, the savings spent, the starting over in a place where nobody knows your name. For some of them it works. For plenty it is years of stress for a maybe.",
      "There is a quieter door, and it is open right now. A remote role with a US, UK, or Canadian company pays you in their currency while you stay in your own home, near your own people. The same foreign income, with none of the uprooting.",
      "That is what this course points you at: the skill to get hired for one of those seats from your room in Nigeria.",
      `It is ₦40,000 until the 31st, then ₦60,000: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
      "Levi",
    ],
  },
  {
    step: 206,
    subject: "₦40,000 ends in two days: picture this time next year",
    paras: [
      "{{first_name}},",
      "Picture this same week a year from now. December 2027, winding down, you looking back at the twelve months behind you.",
      "There are two versions of it. In one, nothing moved. Same work, same pay, same quiet worry every time the prices climb. In the other, you spent the year building a skill that pays in foreign currency, and the money questions keeping you up tonight are a good deal smaller.",
      "What separates those two versions is not luck or connections. It is whether you start. A year is long enough to go from nothing to hired if you begin now and keep showing up.",
      `The course is where you begin, and it is ₦40,000 until the 31st: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
      "Levi",
    ],
  },
  {
    step: 207,
    subject: "₦40,000 closes tomorrow night, then back to ₦60,000",
    paras: [
      "{{first_name}},",
      "The year-end sale closes tomorrow, 31 December, at 11:59pm.",
      "After that the Remote SDR Training goes back to ₦60,000. Right now it is ₦40,000, a ₦20,000 discount.",
      "If you have watched the free training and you know this is the direction you want, there is no reason to pay ₦60,000 next week for the same course that is ₦40,000 today.",
      `Step in before it closes: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
      "Levi",
    ],
  },
  {
    step: 208,
    subject: "last day: ₦40,000 ends tonight, then it is ₦60,000",
    paras: [
      "{{first_name}},",
      "Today is the last day.",
      "At 11:59pm tonight the year-end sale closes and the Remote SDR Training goes back to ₦60,000. Right now it is ₦40,000.",
      "Nothing about the course changes tomorrow. The price does. This is the last stretch to start 2027 with the skill already in your hands instead of sitting on next year's list.",
      `Begin here while it is ₦40,000: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
      "See you inside,",
      "Levi",
    ],
  },
  // One-off extra urgency blast, Dec 30 evening (Levi). NOT in YEAR_END_CALENDAR: it is sent
  // as a second same-day email via ?resend=209, on top of step 207 that went out at 9am.
  {
    step: 209,
    subject: "The Discount Ends Tomorrow, then it is ₦60,000",
    paras: [
      "{{first_name}},",
      "The year-end price is almost gone.",
      "After 11:59pm tomorrow, the Remote SDR Training goes back to ₦60,000. Tonight and tomorrow are the last of the ₦40,000.",
      "If you have been telling yourself you will get to it, this is the moment that sentence runs out. The course is the same either way. The only thing that changes is what you pay, and tomorrow it is ₦20,000 more.",
      `Take it at ₦40,000 while it is still here: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
      "Levi",
    ],
  },
  // One-off final-hours blast, Dec 31 evening (Levi). NOT in YEAR_END_CALENDAR: it is sent
  // as a second same-day email via ?resend=210, on top of step 208 that went out at 9am.
  {
    step: 210,
    subject: "final reminder - ₦40,000 ends at midnight tonight",
    paras: [
      "{{first_name}},",
      "At 11:59pm tonight, the ₦40,000 price closes and the Remote SDR Training goes back to ₦60,000. That is a few hours away.",
      "This is the last reminder I will send. If you have been waiting for a reason or a sign to start, this is it.",
      "Nothing about the course changes at midnight. The price does, by ₦20,000.",
      `Step into 2027 with the skill already in your hands: <a href="${COURSE_LINK}">the Remote SDR Training</a>.`,
      "Levi",
    ],
  },
];

// WhatsApp is plain text (wa.me carries it as the prefilled message). Lines are joined
// with blank lines between them.
const WHATSAPP_STEPS = [
  {
    step: 1,
    day: 0,
    lines: [
      `Hi {{first_name}}, Levi here. Just sent your free training, you can also watch it here: ${TRAINING_LINK}`,
      "Watch it all the way through and message me when you are done. I want to hear what you think.",
      `And when you want more than the training, the full course with the coaching and the system is here: ${COURSE_LINK}`,
    ],
  },
  {
    step: 2,
    day: 1,
    lines: [
      "{{first_name}}, did you get through the training? Tell me the one thing that hit you. If anything was unclear, ask me here.",
      `And if you are ready to go deeper than the training, the full course with the coaching and the system is here: ${COURSE_LINK}`,
    ],
  },
  {
    step: 3,
    day: 3,
    lines: [
      `If you are ready to go past the training, this is the full course with the coaching, the skills and the system to actually get you there: ${COURSE_LINK}`,
      "Founding price is ₦60,000 for the first 100 students, then it goes to ₦100,000.",
    ],
  },
  {
    step: 4,
    day: 4,
    lines: [
      `{{first_name}}, quick heads up, the founding spots at ₦60,000 are filling. If you know this is your move, lock it in before the price goes to ₦100,000: ${COURSE_LINK}`,
    ],
  },
];

function daysSince(iso, now = Date.now()) {
  return Math.floor((now - new Date(iso).getTime()) / 86400000);
}

function renderEmail(step, lead, unsubUrl) {
  const fn = esc(firstName(lead));
  const subject = step.subject.replace(/\{\{first_name\}\}/g, fn);
  // Tag the course and training links so a sale traces back to this nurture email, independent
  // of Meta. Campaign stays "nurture"; utm_content carries the step so you see which email did it.
  const q = `utm_source=email&utm_medium=email&utm_campaign=nurture&utm_content=email-${step.step}`;
  const body = step.paras
    .map((p) => `<p style="margin:0 0 16px;">${p.replace(/\{\{first_name\}\}/g, fn)}</p>`)
    .join("")
    .split(COURSE_LINK).join(`${COURSE_LINK}?${q}`)
    .split(TRAINING_LINK).join(`${TRAINING_LINK}?${q}`);
  const html = `<div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;font-size:16px;line-height:1.6;color:#212c38;max-width:560px;margin:0 auto;">
  ${body}
  <hr style="border:none;border-top:1px solid #e5e1d6;margin:28px 0 12px;">
  <p style="font-size:12px;color:#8a8a84;margin:0;">You are getting this because you signed up for Levi Henry's free SDR training.${
    unsubUrl ? ` <a href="${unsubUrl}" style="color:#8a8a84;">Unsubscribe</a>.` : ""
  }</p>
</div>`;
  return { subject, html };
}

function renderWhatsApp(step, lead) {
  const fn = firstName(lead);
  // Tag the links so a sale from a nurture WhatsApp message reports back as WhatsApp.
  const q = `utm_source=whatsapp&utm_medium=dm&utm_campaign=nurture&utm_content=wa-${step.step}`;
  return step.lines
    .map((l) => l.replace(/\{\{first_name\}\}/g, fn))
    .join("\n\n")
    .split(COURSE_LINK).join(`${COURSE_LINK}?${q}`)
    .split(TRAINING_LINK).join(`${TRAINING_LINK}?${q}`);
}

// Calendar day number in WAT (UTC+1, no DST), for "same day" and "days since" checks.
function watDay(ts) {
  return Math.floor((ts + 3600000) / 86400000);
}

// When this lead was last sent a nurture email. Newer records carry nurtureSentAt; older
// ones fall back to updatedAt, which is stamped on each send.
function lastEmailAt(lead) {
  const a = lead.nurtureSentAt || [];
  if (a.length) return Date.parse(a[a.length - 1]);
  if ((lead.emailsSent || []).length) return Date.parse(lead.updatedAt || lead.optinAt);
  return null;
}

// WAT calendar date, "YYYY-MM-DD".
function watDate(ts) {
  return new Date(ts + 3600000).toISOString().slice(0, 10);
}

// The email a lead is due for now, or null. Steps 1-12 go by days since sign-up; once all
// twelve are sent, email 13, then the year-end calendar. Dec 24/25 rules apply to everyone.
function nextDueEmail(lead, now = Date.now()) {
  const sent = lead.emailsSent || [];
  const today = watDate(now);
  if (NO_SEND_DATES.has(today)) return null;
  if (today === CHRISTMAS_DATE) return sent.includes(CHRISTMAS_STEP.step) ? null : CHRISTMAS_STEP;

  const d = daysSince(lead.optinAt, now);
  for (const s of EMAIL_STEPS) if (d >= s.day && !sent.includes(s.step)) return s;
  if (!EMAIL_STEPS.every((s) => sent.includes(s.step))) return null;

  const first = PHASE2_STEPS[0];
  if (!sent.includes(first.step)) {
    const last = lastEmailAt(lead);
    if (last != null && watDay(now) - watDay(last) < PHASE2_ENTRY_GAP_DAYS) return null;
    return first;
  }
  let latest = null;
  for (const [date, step] of YEAR_END_CALENDAR) if (date <= today) latest = step;
  if (latest == null || sent.includes(latest)) return null;
  return PHASE2_STEPS.find((s) => s.step === latest) || null;
}

function nextDueWhatsApp(lead) {
  const done = lead.whatsappDone || [];
  const d = daysSince(lead.optinAt);
  for (const s of WHATSAPP_STEPS) if (d >= s.day && !done.includes(s.step)) return s;
  return null;
}

module.exports = {
  SITE,
  TRAINING_LINK,
  COURSE_LINK,
  EMAIL_STEPS,
  PHASE2_STEPS,
  YEAR_END_CALENDAR,
  CHRISTMAS_STEP,
  WHATSAPP_STEPS,
  daysSince,
  watDay,
  lastEmailAt,
  firstName,
  renderEmail,
  renderWhatsApp,
  nextDueEmail,
  nextDueWhatsApp,
};
