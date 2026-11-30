// Shared page script for every Build With AI sales page (the live page and any test versions).
// ===== EDIT HERE: links, prices and cutoffs for Build With AI =====
// All times are UTC. WAT is UTC+1, so 11:59:59pm WAT on Dec 5 is 22:59:59Z.
const CONFIG = {
  links: {
    early: 'https://paystack.shop/pay/build-with-ai-early',
    solo: 'https://paystack.shop/pay/build-with-ai-solo',
    duo: 'https://paystack.shop/pay/build-with-ai-duo',
    whatsappContact:
      'https://wa.me/2348165436285?text=' + encodeURIComponent('Hi Levi, I have a question about Build With AI.'),
  },
  prices: { early: 20000, solo: 30000, duo: 40000 },
  earlyBirdEnds: '2026-12-05T22:59:59Z', // last second of early bird
  eventStarts: '2026-12-12T17:00:00Z', // 6pm WAT; registration closes here
  // Testing only: set to an ISO time (e.g. '2026-12-07T10:00:00Z') to preview a phase.
  // Leave as null in production.
  now: null as string | null,
};
// ==================================================================

type Plan = 'early' | 'solo' | 'duo';
type Phase = 'early' | 'regular' | 'closed';

const fbq = (...args: unknown[]) => {
  const f = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;
  if (typeof f === 'function') f(...args);
};

const root = document.querySelector<HTMLElement>('[data-bwa]');
if (root) {
  const ebEnd = Date.parse(CONFIG.earlyBirdEnds);
  const start = Date.parse(CONFIG.eventStarts);
  const offset = CONFIG.now ? Date.parse(CONFIG.now) - Date.now() : 0;
  const now = () => Date.now() + offset;

  const phaseAt = (t: number): Phase => (t <= ebEnd ? 'early' : t < start ? 'regular' : 'closed');

  // Links: every register button reads from CONFIG.
  root.querySelectorAll<HTMLAnchorElement>('[data-buy]').forEach((a) => {
    const plan = a.dataset.buy as Plan;
    a.href = CONFIG.links[plan];
    a.addEventListener('click', () => {
      fbq('track', 'InitiateCheckout', { content_name: 'Build With AI', value: CONFIG.prices[plan], currency: 'NGN' });
    });
  });
  root.querySelectorAll<HTMLAnchorElement>('[data-whatsapp-contact]').forEach((a) => (a.href = CONFIG.links.whatsappContact));

  const sticky = root.querySelector<HTMLElement>('[data-sticky]');
  const headerCta = document.querySelector<HTMLElement>('[data-header-cta]');
  let phase: Phase | null = null;

  const applyPhase = (p: Phase) => {
    if (p === phase) return;
    phase = p;
    root.querySelectorAll<HTMLElement>('[data-phase]').forEach((el) => (el.hidden = el.dataset.phase !== p));
    root.querySelectorAll<HTMLElement>('[data-countdown]').forEach((el) => (el.hidden = p === 'closed'));
    if (headerCta) headerCta.hidden = p === 'closed';
    if (sticky) sticky.hidden = p === 'closed';
  };

  const pad = (n: number) => String(n).padStart(2, '0');
  const set = (sel: string, text: string) => root.querySelectorAll<HTMLElement>(sel).forEach((el) => (el.textContent = text));

  const tick = () => {
    const t = now();
    applyPhase(phaseAt(t));
    // Countdown to the event start.
    const s = Math.max(0, Math.floor((start - t) / 1000));
    set('[data-cd-days]', pad(Math.floor(s / 86400)));
    set('[data-cd-hours]', pad(Math.floor((s % 86400) / 3600)));
    set('[data-cd-mins]', pad(Math.floor((s % 3600) / 60)));
    if (phase === 'early') {
      // Countdown to the end of the early-bird price.
      const e = Math.max(0, Math.floor((ebEnd - t) / 1000));
      const d = Math.floor(e / 86400);
      const h = Math.floor((e % 86400) / 3600);
      const m = Math.floor((e % 3600) / 60);
      set('[data-eb-days]', pad(d));
      set('[data-eb-hours]', pad(h));
      set('[data-eb-mins]', pad(m));
      set('[data-eb-short]', `${d}d ${pad(h)}h ${pad(m)}m`);
    }
  };
  tick();
  window.setInterval(tick, 1000);

  // Mobile sticky bar: shows once the visitor has scrolled into the page, and hides
  // whenever a full set of register buttons ([data-cta-zone]) is already on screen,
  // so the same buttons never appear twice.
  const zones = root.querySelectorAll('[data-cta-zone]');
  if (sticky && 'IntersectionObserver' in window) {
    const onScreen = new Set<Element>();
    const update = () => {
      const show = window.scrollY > 320 && onScreen.size === 0;
      sticky.classList.toggle('translate-y-full', !show);
      sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
      sticky.querySelectorAll('a').forEach((a) => (show ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1')));
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target)));
      update();
    });
    zones.forEach((z) => io.observe(z));
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  fbq('track', 'ViewContent', { content_name: 'Build With AI' });
}
