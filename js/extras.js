/* READOUT (numbers + stack) · TRUSTED BY · FOOTER · magnetic typography */
/* global gsap, ScrollTrigger */
import { $, $$, S, splitChars } from './util.js';
import { ICONS } from './icons.js';

// AI chatbot mark (custom) — bubble with a spark cut-out
ICONS.ai = 'M4 2.5h16A2.5 2.5 0 0 1 22.5 5v11a2.5 2.5 0 0 1-2.5 2.5h-8.2L6 22.5v-4H4A2.5 2.5 0 0 1 1.5 16V5A2.5 2.5 0 0 1 4 2.5zM12 5.6l1.35 3.55L16.9 10.5l-3.55 1.35L12 15.4l-1.35-3.55L7.1 10.5l3.55-1.35z';

/* Placeholder client marks — swap these for real client logos (SVG, currentColor). */
const LOGOS = [
  '<svg viewBox="0 0 200 60"><circle cx="24" cy="30" r="15" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="35" cy="19" r="5" fill="currentColor"/><text x="50" y="40" font-family="Anton" font-size="30" fill="currentColor" letter-spacing="2">ORBITAL</text></svg>',
  '<svg viewBox="0 0 200 60"><path d="M10 46 28 12l18 34z" fill="currentColor"/><text x="54" y="41" font-family="Poppins" font-weight="600" font-size="28" fill="currentColor" letter-spacing="-1">kestrel</text></svg>',
  '<svg viewBox="0 0 200 60"><rect x="8" y="14" width="32" height="32" fill="currentColor"/><rect x="18" y="24" width="12" height="12" fill="#fff"/><text x="50" y="39" font-family="Space Mono" font-weight="700" font-size="20" fill="currentColor">MONOFORM</text></svg>',
  '<svg viewBox="0 0 200 60"><text x="8" y="44" font-family="Anton" font-size="38" fill="currentColor">HAUS</text><text x="96" y="44" font-family="Anton" font-size="38" fill="none" stroke="currentColor" stroke-width="1.5">12</text><rect x="146" y="38" width="7" height="7" fill="currentColor"/></svg>',
  '<svg viewBox="0 0 200 60"><path d="M8 30h22M19 19v22" stroke="currentColor" stroke-width="5"/><text x="40" y="40" font-family="Poppins" font-weight="300" font-size="27" fill="currentColor" letter-spacing="5">LUMEN</text></svg>',
  '<svg viewBox="0 0 200 60"><path d="M8 44 22 16l10 18 8-12 14 22z" fill="currentColor"/><text x="62" y="40" font-family="Poppins" font-weight="500" font-size="24" fill="currentColor">Northpeak</text></svg>',
  '<svg viewBox="0 0 200 60"><text x="8" y="40" font-family="Space Mono" font-size="24" fill="currentColor">{syntax}</text><rect x="150" y="18" width="4" height="26" fill="currentColor"/></svg>',
  '<svg viewBox="0 0 200 60"><circle cx="22" cy="30" r="14" fill="currentColor"/><circle cx="36" cy="30" r="14" fill="none" stroke="currentColor" stroke-width="3"/><text x="58" y="40" font-family="Anton" font-size="28" fill="currentColor" letter-spacing="1">ARCADE/LABS</text></svg>',
];

const TOOLS = [
  ['typescript', 'TYPESCRIPT'], ['javascript', 'JAVASCRIPT'], ['nodedotjs', 'NODE.JS'], ['tailwindcss', 'TAILWIND CSS'],
  ['gsap', 'GSAP'], ['figma', 'FIGMA'], ['woocommerce', 'WOOCOMMERCE'], ['ai', 'OPENAI API'], [null, 'THREE.JS'], [null, 'HEADLESS CMS'],
];

const icon = (k, cls = '') => (k && ICONS[k] ? `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]}" fill-rule="evenodd"/></svg>` : '<span class="o">■</span>');

export function buildReadout() {
  // icons
  $$('.stack__ico').forEach((s) => {
    s.innerHTML = `<path d="${ICONS[s.dataset.icon]}" fill-rule="evenodd"/>`;
    s.setAttribute('aria-hidden', 'true');
  });
  // tools ticker
  const track = $('.tools__track');
  const one = TOOLS.map(([k, t]) => `<span class="tools__item">${icon(k)}${t}</span>`).join('');
  track.innerHTML = one + one;
  ticker(track, 0.5, 1);

  // counters (scrubbed by scroll)
  const counts = $$('.js-count');
  counts.forEach((el) => {
    const to = +el.dataset.to;
    if (S.reduced) { el.textContent = to; return; }
    const o = { v: 0 };
    gsap.to(o, {
      v: to, ease: 'power2.out',
      onUpdate: () => (el.textContent = Math.round(o.v)),
      scrollTrigger: { trigger: el.closest('.stats'), start: 'top 90%', end: 'top 30%', scrub: true },
    });
  });
  if (!S.reduced) {
    gsap.from('.stat', { yPercent: 30, opacity: 0, stagger: 0.12, ease: 'none', scrollTrigger: { trigger: '.stats', start: 'top 95%', end: 'top 55%', scrub: true } });
    gsap.from('.stack__row', { xPercent: -6, opacity: 0, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.stack__list', start: 'top 90%', end: 'top 45%', scrub: true } });
  }
}

export function buildTrusted() {
  $$('.marquee').forEach((m, k) => {
    const track = $('.marquee__track', m);
    const set = (k ? [...LOGOS].reverse() : LOGOS).map((l) => `<div class="logo-cell">${l}</div>`).join('');
    track.innerHTML = set + set;
    track.querySelectorAll('svg').forEach((s) => s.setAttribute('aria-hidden', 'true'));
    ticker(track, 0.6, +m.dataset.dir);
  });
  $$('.marquee').forEach((m) => m.setAttribute('aria-label', 'Client logos'));
}

/** infinite, scroll-velocity responsive ticker */
function ticker(track, speed, dir) {
  if (S.reduced) return;
  let x = 0;
  let half = track.scrollWidth / 2;
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(track);
  window.addEventListener('resize', () => (half = track.scrollWidth / 2));
  gsap.ticker.add(() => {
    if (!visible) return;
    const v = S.velocity;
    x -= (speed + Math.abs(v) * 0.08) * dir * (v < -0.5 ? -1 : 1);
    if (x <= -half) x += half;
    if (x > 0) x -= half;
    track.style.transform = `translate3d(${x}px,0,0)`;
  });
}

export function buildFooter() {
  $$('.js-year').forEach((e) => (e.textContent = new Date().getFullYear()));
  $('.foot__top-btn').addEventListener('click', () => {
    if (S.lenis) S.lenis.scrollTo(0, { duration: 3.2, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/** Letters respond to cursor proximity with spring-based displacement. */
export function initMagneticType() {
  if (S.touch || S.reduced) return;
  const items = $$('.mag-type').map((el) => {
    const sp = splitChars(el);
    el.setAttribute('aria-label', el.textContent);
    const chars = sp.chars.map((c) => ({
      el: c,
      qx: gsap.quickTo(c, 'x', { duration: 0.9, ease: 'elastic.out(1, 0.35)' }),
      qy: gsap.quickTo(c, 'y', { duration: 0.9, ease: 'elastic.out(1, 0.35)' }),
    }));
    const it = { el, chars, on: false };
    new IntersectionObserver(([e]) => (it.on = e.isIntersecting)).observe(el);
    return it;
  });
  let raf = 0;
  window.addEventListener('pointermove', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const { x, y } = S.mouse;
      items.forEach((it) => {
        if (!it.on) return;
        it.chars.forEach((c) => {
          const r = c.el.getBoundingClientRect();
          const cx = r.left + r.width / 2 - (+gsap.getProperty(c.el, 'x'));
          const cy = r.top + r.height / 2 - (+gsap.getProperty(c.el, 'y'));
          const dx = cx - x;
          const dy = cy - y;
          const d = Math.hypot(dx, dy);
          const R = Math.max(140, r.height * 0.9);
          if (d < R) {
            const f = (1 - d / R) ** 2;
            c.qx((dx / (d || 1)) * f * r.height * 0.18);
            c.qy((dy / (d || 1)) * f * r.height * 0.18);
          } else {
            c.qx(0);
            c.qy(0);
          }
        });
      });
    });
  });
}
