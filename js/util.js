/* Shared state + helpers for THE TYPE MACHINE */
/* global gsap, ScrollTrigger, SplitText */

export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

export const S = {
  W: window.innerWidth,
  H: window.innerHeight,
  vh: window.innerHeight / 100,
  reduced: document.documentElement.classList.contains('reduced'),
  portrait: window.innerWidth / window.innerHeight < 0.8,
  mobile: window.innerWidth < 768,
  touch: matchMedia('(hover: none), (pointer: coarse)').matches,
  lenScale: 1,
  lenis: null,
  velocity: 0,
  mouse: { x: window.innerWidth / 2, y: window.innerHeight / 2 },
};
S.lenScale = S.mobile ? 0.72 : 1;

export function measure() {
  S.W = window.innerWidth;
  S.H = window.innerHeight;
  S.vh = S.H / 100;
  S.portrait = S.W / S.H < 0.8;
  S.mobile = S.W < 768;
  S.lenScale = S.mobile ? 0.72 : 1;
  document.documentElement.style.setProperty('--vh', S.vh + 'px');
}

/** deterministic pseudo-random (so clones & reversals always match) */
export function seeded(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const range = (rnd, a, b) => a + (b - a) * rnd();

/** Size an element's font so its single-line text width equals `target` px. */
export function fitWidth(el, target, max = Infinity) {
  const cs = getComputedStyle(el);
  const probe = document.createElement('span');
  probe.textContent = el.textContent;
  Object.assign(probe.style, {
    position: 'absolute', visibility: 'hidden', whiteSpace: 'nowrap', left: '-9999px', top: '0',
    fontFamily: cs.fontFamily, fontWeight: cs.fontWeight, letterSpacing: '0', fontSize: '100px',
  });
  document.body.appendChild(probe);
  const ls = parseFloat(cs.letterSpacing) / (parseFloat(cs.fontSize) || 1) || 0; // em
  const w = probe.offsetWidth + ls * 100 * el.textContent.length || 1;
  probe.remove();
  const size = Math.min(max, (100 * target) / w);
  el.style.fontSize = size + 'px';
  return size;
}

export function splitChars(el, extra = {}) {
  return SplitText.create(el, { type: 'chars', charsClass: 'ch', tag: 'span', aria: 'hidden', ...extra });
}

/** Lay out the sticky scenes: height = len + 100vh, overlap = negative margin. */
export function layoutScenes() {
  $$('.scene').forEach((s) => {
    const len = +s.dataset.len * S.lenScale;
    const ov = +(s.dataset.overlap || 0) * S.lenScale;
    s.style.height = (len + 100) * S.vh + 'px';
    s.style.marginTop = ov ? -(100 + ov) * S.vh + 'px' : '';
  });
}

/**
 * A scroll-scrubbed timeline measured in "vh units" of scroll.
 * Every position/duration in the returned timeline maps to vh of scroll,
 * so choreography reads like a storyboard: tl.to(x, {...}, 120) = at 120vh.
 */
export function sceneTL(section, extra = {}) {
  const len = +section.dataset.len;
  const tl = gsap.timeline({ defaults: { ease: 'none' }, paused: S.reduced });
  tl.to({}, { duration: 0.001 }, len - 0.001);
  if (!S.reduced) {
    tl.st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => '+=' + len * S.lenScale * S.vh,
      scrub: true,
      animation: tl,
      ...extra,
    });
  }
  return tl;
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
