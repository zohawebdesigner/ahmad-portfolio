/* =========================================================
   THE TYPE MACHINE — M. AHMAD
   boot · Lenis · preloader→hero handoff (Flip) · global systems
   ========================================================= */
/* global gsap, ScrollTrigger, SplitText, Flip, Lenis */
import { $, $$, S, measure, layoutScenes, seeded, range, sceneTL } from './util.js';
import { buildHero, buildIntro, buildLab, buildServices, buildContact } from './scenes.js';
import { buildWork } from './work.js';
import { initSound, sfx } from './sound.js';
import { buildReadout, buildTrusted, buildFooter, initMagneticType } from './extras.js';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
ScrollTrigger.config({ ignoreMobileResize: true });

const SKIP_KEY = 'tm-skip-preloader';
const store = {
  get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } },
  del: (k) => { try { sessionStorage.removeItem(k); } catch (e) { /* storage unavailable */ } },
};
const built = {};

boot();

async function boot() {
  measure();
  window.scrollTo(0, 0);
  // wait for the type system (Anton is the machine)
  await Promise.race([
    Promise.all([document.fonts.load('100px Anton'), document.fonts.load('12px "Space Mono"'), document.fonts.load('16px Poppins')]),
    new Promise((r) => setTimeout(r, 3000)),
  ]);
  await document.fonts.ready;

  layoutScenes();
  initLenis();
  window.TM = S;

  built.hero = buildHero();
  built.intro = buildIntro();
  built.lab = buildLab();
  built.services = buildServices();
  buildReadout();
  built.work = buildWork();
  buildTrusted();
  built.corridor = buildCorridorScene();
  built.contact = buildContact();
  buildFooter();
  initMagneticType();

  initSound({ reduced: S.reduced });
  initGrid();
  initCursor();
  initHUD();
  initClock();
  initAnchors();
  initResize();

  if (S.reduced) applyRestStates();
  ScrollTrigger.refresh();

  const skip = S.reduced || store.get(SKIP_KEY);
  if (skip) {
    store.del(SKIP_KEY);
    const y = +store.get('tm-scroll') || 0;
    store.del('tm-scroll');
    finish(true);
    if (y) requestAnimationFrame(() => (S.lenis ? S.lenis.scrollTo(y * maxScroll(), { immediate: true }) : window.scrollTo(0, y * maxScroll())));
  } else {
    runPreloader();
  }
}

const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

/* ---------- Lenis smooth scroll ---------- */
function initLenis() {
  if (S.reduced) return;
  const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4, smoothWheel: true });
  S.lenis = lenis;
  lenis.on('scroll', (e) => {
    ScrollTrigger.update();
    S.velocity = e.velocity;
  });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

/* =========================================================
   00 PRELOADER — THE TYPOGRAPHIC COLLISION
   chars from 4 edges → WEB → compress → explode → fragments
   rebuild M.AHMAD → stretch beyond viewport → Flip into hero
   ========================================================= */
function runPreloader() {
  const pre = $('.preloader');
  const labelTxt = $('.pre-label__txt', pre);
  const num = $('.pre-label__num', pre);
  const bar = $('.pre-bar span', pre);
  const word = $('.pre-word', pre);
  const chars = $$('.pre-word span', pre);
  const shardsWrap = $('.pre-shards', pre);
  const slot = $('.pre-slot', pre);
  const { brand, sub, title, bs, ss, startScale } = built.hero;
  const W = S.W;
  const H = S.H;

  // hero waits behind; its brand row is borrowed by the preloader
  slot.appendChild(brand);
  gsap.set(bs.chars, { opacity: 0 });
  gsap.set(ss.chars, { yPercent: 110, opacity: 0 });
  gsap.set('.hero-meta', { opacity: 0 });
  gsap.set(title, { xPercent: -50, yPercent: -50, scale: startScale });
  if (S.portrait) word.style.fontSize = '50vw';

  const lab = SplitText.create(labelTxt, { type: 'chars', tag: 'span' });
  const rnd = seeded(7);
  const centers = chars.map((c) => c.offsetLeft + c.offsetWidth / 2 - word.offsetWidth / 2);

  // shards
  const SH = S.mobile ? 26 : 46;
  const shards = [];
  for (let i = 0; i < SH; i++) {
    const s = document.createElement('i');
    s.className = 'pre-shard';
    const w = range(rnd, 6, 40);
    s.style.width = w + 'px';
    s.style.height = range(rnd, 3, w * 1.4) + 'px';
    if (rnd() < 0.12) s.style.background = '#ff4d00';
    shardsWrap.appendChild(s);
    shards.push(s);
  }
  gsap.set(shards, { xPercent: -50, yPercent: -50, scale: 0 });
  const bc = bs.chars.map((c) => {
    const r = c.getBoundingClientRect();
    return { x: r.left + r.width / 2 - W / 2, y: r.top + r.height / 2 - H / 2 };
  });

  const counter = { v: 0 };
  const hit = (n, at) => tl.call(() => sfx.play(n, 0), null, at);
  const tl = gsap.timeline({ delay: 0.2, onComplete: () => handoff() });
  tl.from(lab.chars, { opacity: 0, duration: 0.01, stagger: 0.03 }, 0);
  tl.to(counter, { v: 100, duration: 4.9, ease: 'power1.inOut', onUpdate: () => (num.textContent = String(Math.round(counter.v)).padStart(3, '0')) }, 0);
  tl.to(bar, { scaleX: 1, duration: 4.9, ease: 'power1.inOut' }, 0);
  tl.to('.pre-meta', { opacity: 1, duration: 0.4, stagger: 0.1 }, 0.3);

  // 3–4 · characters enter from all four edges, different speeds, rotating, colliding
  const from = [
    { x: -W * 0.75, y: range(rnd, -60, 60), rotation: -220 },
    { x: range(rnd, -60, 60), y: -H * 0.9, rotation: 170 },
    { x: range(rnd, -60, 60), y: H * 0.9, rotation: -140 },
    { x: W * 0.75, y: range(rnd, -60, 60), rotation: 240 },
  ];
  const dur = [1.0, 1.3, 0.85, 1.15];
  const ease = ['expo.out', 'back.out(1.7)', 'power4.out', 'back.out(2.4)'];
  const at = [0.75, 0.9, 1.05, 0.8];
  chars.forEach((c, i) => tl.fromTo(c, { ...from[i], opacity: 1, scale: 0.55 }, { x: 0, y: 0, rotation: 0, scale: 1, duration: dur[i], ease: ease[i] }, at[i]));
  // collision shake when the last one lands
  tl.to(word, { x: 12, duration: 0.05, yoyo: true, repeat: 5, ease: 'none' }, 1.92);
  tl.to(word, { x: 0, duration: 0.05 }, 2.22);

  hit('thud', 1.92);
  // 6 · compressed horizontally until the letters almost overlap
  tl.to(chars, { x: (i) => -centers[i] * 0.66, duration: 0.6, ease: 'expo.inOut' }, 2.35);
  tl.to(word, { scaleX: 0.5, scaleY: 1.1, duration: 0.6, ease: 'expo.inOut' }, 2.35);

  hit('whoosh', 3.0);
  // 7 · explode outward
  tl.to(chars, {
    x: () => range(rnd, -W * 0.6, W * 0.6), y: () => range(rnd, -H * 0.6, H * 0.6),
    rotation: () => range(rnd, -360, 360), scale: () => range(rnd, 0.2, 1.6), opacity: 0,
    duration: 0.75, ease: 'expo.out',
  }, 3.0);
  tl.to(word, { scaleX: 1, scaleY: 1, duration: 0.3 }, 3.0);
  tl.fromTo(shards, { x: 0, y: 0, scale: 0, rotation: 0 }, {
    x: () => range(rnd, -W * 0.55, W * 0.55), y: () => range(rnd, -H * 0.55, H * 0.55),
    rotation: () => range(rnd, -540, 540), scale: () => range(rnd, 0.6, 1.4),
    duration: 0.8, ease: 'expo.out',
  }, 3.0);

  // 8 · fragments return and reconstruct into the brand
  tl.to(shards, {
    x: (i) => bc[i % bc.length].x + range(rnd, -20, 20), y: (i) => bc[i % bc.length].y + range(rnd, -30, 30),
    rotation: 0, scale: 0.2, duration: 0.75, ease: 'expo.inOut', stagger: { each: 0.008, from: 'random' },
  }, 3.6);
  tl.to(shards, { opacity: 0, duration: 0.2 }, 4.25);
  tl.fromTo(bs.chars,
    { x: () => range(rnd, -W * 0.5, W * 0.5), y: () => range(rnd, -H * 0.5, H * 0.5), rotation: () => range(rnd, -180, 180), scale: 0.15, opacity: 0 },
    { x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.85, ease: 'expo.inOut', stagger: { each: 0.035, from: 'random' } }, 3.65);

  hit('thud', 4.8);
  // 9 · the reconstructed typography stretches beyond the viewport
  tl.to(slot, { scaleX: 2.7, scaleY: 1.35, duration: 0.7, ease: 'expo.inOut' }, 4.75);
  tl.to('.pre-label, .pre-bar, .pre-meta', { opacity: 0, duration: 0.3 }, 4.8);

  // 10 · the hero emerges from behind the same typography (true FLIP)
  function handoff() {
    document.body.classList.add('is-handoff');
    pre.style.background = 'transparent';
    const state = Flip.getState(brand);
    title.insertBefore(brand, sub);
    gsap.set(slot, { clearProps: 'transform' });
    const h = gsap.timeline({ onComplete: () => { pre.remove(); finish(false); } });
    h.add(Flip.from(state, { duration: 1.35, ease: 'expo.inOut', scale: true }), 0);
    h.to(ss.chars, { yPercent: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.03 }, 0.75);
    h.fromTo('.hero-meta', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.9);
    h.call(() => document.body.classList.remove('is-loading'), null, 0.9);
  }
}

function finish(instant) {
  document.body.classList.remove('is-loading');
  document.body.classList.add('is-ready');
  const pre = $('.preloader');
  if (pre && instant) pre.remove();
  if (instant) gsap.set('.hero-meta', { opacity: 1 });
  if (S.lenis) S.lenis.start();
  ScrollTrigger.refresh();
  // corridor is heavy: load it once the machine is running
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
  loadBanners();
  idle(() => loadCorridor());
}

/* hero banners — Three.js, loaded as soon as the hero is revealed */
async function loadBanners() {
  const canvas = $('.hero-banners');
  const test = document.createElement('canvas');
  if (!canvas || !(test.getContext('webgl2') || test.getContext('webgl'))) { canvas && canvas.remove(); return; }
  try {
    const mod = await import('./banners.js');
    built.banners = mod.initBanners({ canvas, reduced: S.reduced });
  } catch (err) {
    console.warn('[type machine] banners skipped', err);
    canvas.remove();
  }
}

/* =========================================================
   08 CORRIDOR — Three.js scene (lazy loaded)
   ========================================================= */
let corridor = null;
function buildCorridorScene() {
  const sec = $('#philosophy');
  const statement = $('.corridor-statement', sec);
  const zLabel = $('.corridor-hud__z', sec);
  const st = SplitText.create(statement, { type: 'chars', charsClass: 'ch', tag: 'span', aria: 'hidden' });
  statement.setAttribute('aria-label', 'Think beyond the frame.');
  gsap.set(st.chars, { yPercent: 80, opacity: 0 });
  $$('.corridor-fallback span', sec).forEach((s, i) => s.style.setProperty('--k', i));

  const tl = sceneTL(sec, {
    onUpdate: (self) => {
      if (corridor) corridor.setProgress(self.progress);
      zLabel.textContent = 'DEPTH Z −' + String(Math.round(self.progress * 1900)).padStart(4, '0');
    },
    onToggle: (self) => corridor && (self.isActive ? corridor.start() : corridor.stop()),
  });
  tl.to(st.chars, { yPercent: 0, opacity: 1, duration: 34, ease: 'power3.out', stagger: { each: 1.4, from: 'center' } }, 300);
  // opening: we dive into the outlined word; the corridor materialises out of the white behind it
  const intro = $('.corridor-intro', sec);
  tl.to(intro, { scale: 7, duration: 62, ease: 'power3.in' }, 0);
  tl.to(intro, { opacity: 0, duration: 22, ease: 'power1.in' }, 40);
  return { tl, rest: 360 };
}

async function loadCorridor() {
  if (S.reduced) return;
  const canvas = $('.corridor-canvas');
  const test = document.createElement('canvas');
  const gl = test.getContext('webgl2') || test.getContext('webgl');
  if (!gl) { document.documentElement.classList.add('no-webgl'); return; }
  try {
    const mod = await import('./corridor.js');
    corridor = mod.initCorridor({ canvas, mobile: S.mobile, getVelocity: () => S.velocity, mouse: S.mouse });
    const st = built.corridor.tl.st;
    if (st) {
      corridor.setProgress(st.progress);
      if (st.isActive) corridor.start();
    }
  } catch (err) {
    console.warn('[type machine] corridor fallback', err);
    document.documentElement.classList.add('no-webgl');
  }
}

/* ---------- reduced motion: freeze every scene at its readable frame ---------- */
function applyRestStates() {
  const sec = (k) => built[k];
  ['intro', 'lab', 'contact', 'corridor'].forEach((k) => {
    const b = sec(k);
    if (b) b.tl.time(b.rest);
  });
  built.work.projects.forEach((p) => p.tl.time(p.rest));
  $$('.pj').forEach((p) => (p.style.visibility = 'visible'));
}

/* =========================================================
   GLOBAL — living grid
   ========================================================= */
const GRIDS = {
  12: Array.from({ length: 13 }, (_, i) => i / 12),
  16: [0, 1 / 16, 2 / 16, 3 / 16, 5 / 16, 6 / 16, 8 / 16, 10 / 16, 11 / 16, 13 / 16, 14 / 16, 15 / 16, 1],
  asym: [0, 0.05, 0.08, 0.13, 0.21, 0.28, 0.34, 0.55, 0.62, 0.79, 0.86, 0.95, 1],
  4: [0, 0, 0.25, 0.25, 0.25, 0.5, 0.5, 0.5, 0.75, 0.75, 0.75, 1, 1],
  center: [0, 0.01, 0.02, 0.03, 0.04, 0.5, 0.5, 0.5, 0.96, 0.97, 0.98, 0.99, 1],
};
let gridLines = [];
let gridBase = [];
function initGrid() {
  const wrap = $('.lgrid');
  for (let i = 0; i < 13; i++) {
    const l = document.createElement('i');
    l.className = 'lgrid__v';
    wrap.appendChild(l);
    gridLines.push(l);
  }
  gridBase = GRIDS[12].map((f) => f);
  const state = { f: gridBase };
  const setters = gridLines.map((l) => gsap.quickSetter(l, 'x', 'px'));
  let t = 0;
  gsap.ticker.add((time, dt) => {
    t += dt / 1000;
    const pad = Math.max(16, Math.min(36, S.W * 0.022));
    const span = S.W - pad * 2;
    const v = Math.max(-6, Math.min(6, S.velocity * 0.4));
    for (let i = 0; i < 13; i++) {
      setters[i](pad + state.f[i] * span + Math.sin(t * 0.6 + i * 1.7) * 1.5 + v * (i - 6) * 0.6);
    }
  });
  initGrid.set = (key) => {
    const target = GRIDS[key] || GRIDS[12];
    const from = state.f.slice();
    const o = { p: 0 };
    gsap.killTweensOf(state);
    gsap.to(o, {
      p: 1, duration: 1.4, ease: 'expo.inOut',
      onUpdate: () => (state.f = from.map((f, i) => f + (target[i] - f) * Math.min(1, Math.max(0, o.p * 1.3 - i * 0.02)))),
    });
  };
}

/* =========================================================
   GLOBAL — crosshair cursor with contextual labels
   ========================================================= */
function initCursor() {
  const c = $('.cursor');
  const label = $('.cursor__label', c);
  const coord = $('.hud-bottom__coord');
  if (S.touch) return;
  const qx = gsap.quickTo(c, 'x', { duration: 0.18, ease: 'power3' });
  const qy = gsap.quickTo(c, 'y', { duration: 0.18, ease: 'power3' });
  let shown = false;
  let lastCoord = 0;
  window.addEventListener('pointermove', (e) => {
    S.mouse.x = e.clientX;
    S.mouse.y = e.clientY;
    qx(e.clientX);
    qy(e.clientY);
    if (!shown) { shown = true; gsap.to(c, { opacity: 1, duration: 0.3 }); }
    const now = performance.now();
    if (now - lastCoord > 120) {
      lastCoord = now;
      coord.textContent = `X ${String(Math.round(e.clientX)).padStart(4, '0')} · Y ${String(Math.round(e.clientY)).padStart(4, '0')}`;
    }
  });
  document.addEventListener('pointerleave', () => gsap.to(c, { opacity: 0, duration: 0.3 }));
  document.addEventListener('pointerenter', () => gsap.to(c, { opacity: 1, duration: 0.3 }));
  let base = 'EXPLORE';
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    if (t) {
      label.textContent = t.dataset.cursor;
      c.classList.add('is-hover');
    } else {
      label.textContent = base;
      c.classList.remove('is-hover');
    }
  });
  initCursor.setBase = (b) => {
    base = b;
    if (!c.classList.contains('is-hover')) label.textContent = b;
  };
}

/* =========================================================
   GLOBAL — scroll intelligence: progress, section counter, hint
   ========================================================= */
function initHUD() {
  const sections = $$('[data-name]').filter((s) => s.matches('section, footer'));
  const cur = $('.hud-side__cur');
  const tot = $('.hud-side__tot');
  const name = $('.hud-side__name');
  const fill = $('.hud-side__fill');
  const hint = $('.hud-hint__text');
  const vel = $('.hud-bottom__vel');
  const fps = $('.hud-bottom__fps');
  tot.textContent = String(sections.length).padStart(2, '0');
  const cursorWords = { HERO: 'DECONSTRUCT', ABOUT: 'EXPLORE', 'TYPE LAB': 'TRANSFORM', SERVICES: 'EXPLORE', READOUT: 'READ', WORK: 'VIEW', 'TRUSTED BY': 'DRAG', PHILOSOPHY: 'TRAVEL', CONTACT: 'CONNECT', END: 'EXPLORE' };
  let starts = [];
  const computeStarts = () => {
    starts = sections.map((s) => {
      const top = s.getBoundingClientRect().top + window.scrollY;
      const ov = +(s.dataset.overlap || 0) * S.lenScale * S.vh;
      return s.classList.contains('scene') ? top + ov - S.H * 0.3 : top - S.H * 0.55;
    });
  };
  computeStarts();
  ScrollTrigger.addEventListener('refresh', computeStarts);
  let active = -1;
  const setActive = (i) => {
    if (i === active) return;
    const prev = active;
    active = i;
    const s = sections[i];
    if (active !== -1 && prev !== -1) sfx.play('whoosh', 500);
    cur.textContent = String(i + 1).padStart(2, '0');
    name.textContent = s.dataset.name;
    if (initGrid.set) initGrid.set(s.dataset.grid);
    if (initCursor.setBase) initCursor.setBase(cursorWords[s.dataset.name] || 'EXPLORE');
    gsap.timeline()
      .to(hint, { yPercent: -110, duration: 0.25, ease: 'power2.in' })
      .call(() => (hint.textContent = s.dataset.hint || ''))
      .fromTo(hint, { yPercent: 110 }, { yPercent: 0, duration: 0.35, ease: 'power3.out' });
  };
  const onScroll = () => {
    const y = window.scrollY;
    let i = 0;
    for (let k = 0; k < starts.length; k++) if (y >= starts[k]) i = k;
    setActive(i);
    const p = y / Math.max(1, maxScroll());
    fill.style.transform = `scaleY(${p})`;
  };
  if (S.lenis) S.lenis.on('scroll', onScroll);
  else window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // velocity → CSS var (velocity-responsive typography), fps
  let frames = 0;
  let lastVel = '';
  let last = performance.now();
  let sm = 0;
  gsap.ticker.add(() => {
    sm += (S.velocity - sm) * 0.12;
    if (Math.abs(sm) < 0.001) sm = 0;
    // only touch the DOM when the value actually changed (a root-level custom property restyles the whole page)
    const vv = Math.max(-10, Math.min(10, sm * 0.35)).toFixed(2);
    if (vv !== lastVel) {
      lastVel = vv;
      document.documentElement.style.setProperty('--vel', vv);
    }
    frames++;
    const now = performance.now();
    if (now - last > 500) {
      fps.textContent = Math.round((frames * 1000) / (now - last)) + ' FPS';
      vel.textContent = 'V ' + (sm >= 0 ? '+' : '−') + Math.abs(sm).toFixed(2);
      frames = 0;
      last = now;
    }
  });
}

function initClock() {
  const els = $$('.js-clock');
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const tick = () => {
    const t = fmt.format(new Date());
    els.forEach((e) => (e.textContent = t));
  };
  tick();
  setInterval(tick, 1000);
}

function initAnchors() {
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const t = id.length > 1 && $(id);
      if (!t) return;
      e.preventDefault();
      let y = t.getBoundingClientRect().top + window.scrollY;
      if (t.classList.contains('scene')) y += (+(t.dataset.overlap || 0)) * S.lenScale * S.vh;
      if (id === '#hero') y = 0;
      if (id === '#contact') y += +t.dataset.len * S.lenScale * S.vh * 0.92;
      if (id === '#work') y += 120 * S.lenScale * S.vh;
      if (S.lenis) S.lenis.scrollTo(y, { duration: 2.4, easing: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2) });
      else window.scrollTo({ top: y, behavior: S.reduced ? 'auto' : 'smooth' });
    });
  });
}

/* measured choreography → rebuild on real resizes (keeps the scroll position) */
function initResize() {
  let w = window.innerWidth;
  let h = window.innerHeight;
  let to;
  window.addEventListener('resize', () => {
    clearTimeout(to);
    to = setTimeout(() => {
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      const big = Math.abs(nw - w) > 60 || (!S.touch && Math.abs(nh - h) > 120);
      if (!big) return;
      w = nw; h = nh;
      store.set(SKIP_KEY, '1');
      store.set('tm-scroll', String(window.scrollY / Math.max(1, maxScroll())));
      location.reload();
    }, 350);
  });
}
