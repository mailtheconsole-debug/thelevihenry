// Shared page script for the Build With AI sales page.
// ===== EDIT HERE: link, price and cutoff for Build With AI =====
// One seat type: the live group class + 4 private 1-hour sessions, 12 seats.
// The class has no fixed date: it runs once all 12 seats are filled.
// When the 12th seat sells: set soldOut to true (and deactivate the Paystack page).
// Every button then turns into "All 12 seats are taken" with a WhatsApp link.
const CONFIG = {
  soldOut: false,
  links: {
    // Paystack payment page for one seat (₦50,000). Its redirect after payment must be
    // https://thelevihenry.com/build-with-ai/thank-you?plan=solo
    solo: 'https://paystack.shop/pay/build-with-ai-solo',
    whatsappContact:
      'https://wa.me/2348165436285?text=' + encodeURIComponent('Hi Levi, I have a question about Build With AI.'),
  },
  prices: { solo: 50000 },
};
// ==================================================================

type Plan = keyof typeof CONFIG.prices;
type Phase = 'open' | 'closed';

const fbq = (...args: unknown[]) => {
  const f = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;
  if (typeof f === 'function') f(...args);
};

const root = document.querySelector<HTMLElement>('[data-bwa]');
if (root) {
  // Links: every register button reads from CONFIG.
  root.querySelectorAll<HTMLAnchorElement>('[data-buy]').forEach((a) => {
    const plan = (a.dataset.buy as Plan) in CONFIG.links ? (a.dataset.buy as Plan) : 'solo';
    a.href = CONFIG.links[plan];
    a.addEventListener('click', () => {
      fbq('track', 'InitiateCheckout', { content_name: 'Build With AI', value: CONFIG.prices[plan], currency: 'NGN' });
    });
  });
  root.querySelectorAll<HTMLAnchorElement>('[data-whatsapp-contact]').forEach((a) => (a.href = CONFIG.links.whatsappContact));

  const sticky = root.querySelector<HTMLElement>('[data-sticky]');
  const headerCta = document.querySelector<HTMLElement>('[data-header-cta]');
  // Open until the seats sell out (flip CONFIG.soldOut by hand).
  const phase: Phase = CONFIG.soldOut ? 'closed' : 'open';
  root.querySelectorAll<HTMLElement>('[data-phase]').forEach((el) => (el.hidden = el.dataset.phase !== phase));
  if (headerCta) headerCta.hidden = phase === 'closed';
  if (sticky) sticky.hidden = phase === 'closed';

  // Mobile sticky bar: the price stays out of sight until the visitor has reached the
  // value stack (#pricing). After that the bar shows, except while a full set of register
  // buttons ([data-cta-zone]) is already on screen, so the same buttons never appear twice.
  const zones = root.querySelectorAll('[data-cta-zone]');
  const pricing = root.querySelector('#pricing');
  if (sticky && 'IntersectionObserver' in window) {
    const onScreen = new Set<Element>();
    let seenPricing = false;
    const update = () => {
      if (!seenPricing && pricing && pricing.getBoundingClientRect().top < window.innerHeight * 0.6) seenPricing = true;
      const show = seenPricing && window.scrollY > 320 && onScreen.size === 0;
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

  // VSL: swap the tap-to-play panel for the Bunny player only when tapped.
  root.querySelectorAll<HTMLButtonElement>('[data-vsl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.dataset.vslSrc;
      if (!src) return;
      const frame = document.createElement('iframe');
      frame.src = src;
      frame.title = 'Build With AI: what happens in the training';
      frame.allow = 'accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture';
      frame.allowFullscreen = true;
      frame.className = 'absolute inset-0 h-full w-full border-0';
      btn.replaceWith(frame);
    }, { once: true });
  });

  fbq('track', 'ViewContent', { content_name: 'Build With AI' });
}
