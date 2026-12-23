/* Scroll choreography for HERO · INTRO · LAB · SERVICES · CONTACT
   All positions are in vh of scroll (see sceneTL). */
/* global gsap, ScrollTrigger, SplitText, Flip */
import { sfx } from './sound.js';
import { $, $$, S, seeded, range, fitWidth, splitChars, sceneTL, clamp } from './util.js';

/* =========================================================
   01 HERO — THE GIANT TYPOGRAPHIC OBJECT
   ========================================================= */
export function buildHero() {
  const sec = $('#hero');
  const title = $('.hero-title', sec);
  const brand = $('.hero-row--brand', sec);
  const sub = $('.hero-row--sub', sec);
  const strip = $('.hero-strip', sec);
  const progNum = $('.hero-prog__num', sec);
  const progBar = $('.hero-prog__bar i', sec);

  const target = S.W * (S.portrait ? 0.96 : 0.94);
  fitWidth(brand, target);
  fitWidth(sub, target);
  const bs = splitChars(brand);
  const ss = splitChars(sub);
  ss.chars.forEach((c) => c.textContent === 'P' && c.classList.add('ch-o'));
  const chars = [...bs.chars, ...ss.chars];

  // measure (layout values — unaffected by transforms)
  const tW = title.offsetWidth;
  const hB = brand.offsetHeight;
  const hS = sub.offsetHeight;
  const hT = title.offsetHeight;
  const cx = chars.map((c) => c.offsetLeft + c.offsetWidth / 2 - tW / 2);
  const rnd = seeded(11);
  const R = chars.map(() => ({ y: range(rnd, -1, 1), rx: range(rnd, -50, 50), rz: range(rnd, -14, 14), z: range(rnd, -1500, 650), dir: rnd() > 0.5 ? 1 : -1 }));

  const startScale = S.portrait ? 0.92 : 0.6;
  gsap.set(title, { xPercent: -50, yPercent: -50, scale: startScale, transformPerspective: 0 });

  const tl = sceneTL(sec, {
    onUpdate: (st) => {
      const p = clamp(st.progress / 0.94, 0, 1);
      progNum.textContent = String(Math.round(p * 100)).padStart(3, '0');
      progBar.style.transform = `scaleX(${p})`;
    },
  });

  // 0–15% : scale 0.6 → 1.2
  tl.to(title, { scale: startScale * 2, duration: 26, ease: 'power1.inOut' }, 0);
  tl.to('.hero-meta--tl, .hero-meta--bl', { y: -12, opacity: 0.35, duration: 20 }, 4);
  // banners lift away and fade as the headline starts to break
  tl.to('.hero-banners', { y: -S.H * 0.12, opacity: 0, duration: 24, ease: 'power1.in' }, 6);
  // 15–30% : letters separate
  tl.to(chars, { x: (i) => cx[i] * 0.42, y: (i) => R[i].y * S.H * 0.05, duration: 26, ease: 'power2.inOut' }, 26);
  // 30–45% : rotate around their own axes
  tl.to(chars, { rotationY: (i) => 360 * R[i].dir, rotationX: (i) => R[i].rx, rotationZ: (i) => R[i].rz, duration: 26, ease: 'power1.inOut', stagger: { each: 0.35, from: 'center' } }, 50);
  // 45–65% : stretch horizontally
  tl.to(title, { scaleX: startScale * 2 * 1.75, duration: 32, ease: 'power2.inOut' }, 78);
  tl.to(chars, { scaleX: 1.25, duration: 32, ease: 'power2.inOut' }, 78);
  // 65–80% : depth planes
  tl.to(chars, { z: (i) => R[i].z, duration: 26, ease: 'power2.inOut' }, 108);
  // 80–100% : compress into a single line
  const finalSX = (S.W * 0.84) / tW;
  const finalSY = (S.H * 0.014) / (hB * 0.8);
  tl.to(chars, { x: 0, y: 0, z: 0, rotationX: 0, rotationZ: 0, scaleX: 1, duration: 22, ease: 'power3.inOut' }, 134);
  tl.to(brand, { y: hT / 2 - hB / 2, duration: 22, ease: 'power3.inOut' }, 134);
  tl.to(sub, { y: -(hT - hS / 2 - hT / 2), duration: 22, ease: 'power3.inOut' }, 134);
  tl.to(title, { scaleX: finalSX, scaleY: finalSY, duration: 22, ease: 'power3.inOut' }, 136);
  tl.to('.hero-meta', { opacity: 0, duration: 10 }, 140);
  tl.to(strip, { opacity: 1, duration: 3 }, 155);
  tl.to(title, { opacity: 0, duration: 3 }, 156);
  // hand the strip to the intro (identical strip, same pixels)
  tl.set(sec.querySelector('.stage'), { autoAlpha: 0 }, 160);

  return { tl, brand, sub, title, bs, ss, startScale };
}

/* =========================================================
   02 INTRO — THE TYPOGRAPHIC DECONSTRUCTION
   ========================================================= */
export function buildIntro() {
  const sec = $('#about');
  const wrap = $('.intro-bands', sec);
  const tpl = $('#tpl-intro');
  const strip = $('.intro-strip', sec);
  const N = S.mobile ? 5 : 7;
  const bands = [];
  for (let k = 0; k < N; k++) {
    const b = document.createElement('div');
    b.className = 'iband';
    const top = (k / N) * 100;
    const bot = ((k + 1) / N) * 100;
    b.style.clipPath = `inset(${top}% 0 ${100 - bot}% 0)`;
    b.style.setProperty('--top', top + '%');
    b.appendChild(tpl.content.cloneNode(true));
    b.querySelector('.iw[data-i="4"]').innerHTML = 'EXPERIENCE<span class="dot-o">.</span>';
    wrap.appendChild(b);
    bands.push(b);
  }
  const words0 = $$('.iw', bands[0]);
  const M = words0.map((w) => ({ l: w.offsetLeft, t: w.offsetTop, w: w.offsetWidth, h: w.offsetHeight }));
  // single compressed line (the strip) → each word's slot in it
  const gap = S.W * 0.018;
  const total = M.reduce((a, m) => a + m.w, 0) + gap * (M.length - 1);
  const s = (S.W * 0.84) / total;
  let cursor = S.W * 0.08;
  const row = M.map((m) => {
    const cxr = cursor + (m.w * s) / 2;
    cursor += m.w * s + gap * s;
    return { dx: cxr - (m.l + m.w / 2), dy: S.H / 2 - (m.t + m.h / 2), sy0: (S.H * 0.014) / (m.h * 0.8) };
  });

  const W = (i) => $$(`.iw[data-i="${i}"]`, wrap);
  const allW = $$('.iw', wrap);
  allW.forEach((w) => {
    const i = +w.dataset.i;
    gsap.set(w, { x: row[i].dx, y: row[i].dy, scaleX: s, scaleY: row[i].sy0 });
  });
  gsap.set($$('.anno', wrap), { opacity: 0, x: -14 });
  gsap.set($$('.icopy__line span', wrap), { yPercent: 105 });
  gsap.set($$('.icopy__label', wrap), { opacity: 0 });
  gsap.set(strip, { opacity: 1 });

  const tl = sceneTL(sec);
  // 0–10 hold (beneath the hero) — then words grow out of the strip
  tl.to(strip, { opacity: 0, duration: 4 }, 11);
  tl.to(allW, { scaleY: s, duration: 32, ease: 'power3.inOut' }, 10);
  // each word into its grid position — different speeds
  const order = [1, 0, 2, 3, 4];
  order.forEach((i, n) => {
    tl.to(W(i), { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 34 + n * 7, ease: 'power3.inOut' }, 44 + n * 5);
  });
  // grid draws itself
  tl.to($$('.iline--h', wrap), { scaleX: 1, duration: 46, ease: 'power2.inOut', stagger: 0 }, 40);
  tl.to($$('.iline--v', wrap), { scaleY: 1, duration: 46, ease: 'power2.inOut' }, 56);
  // secondary text through clipping masks + annotations
  tl.to($$('.icopy__label', wrap), { opacity: 1, duration: 6 }, 96);
  for (let l = 0; l < 6; l++) {
    tl.to($$(`.icopy__line:nth-of-type(${l + 2}) span`, wrap), { yPercent: 0, duration: 14, ease: 'power3.out' }, 98 + l * 3.5);
  }
  for (let a = 0; a < 5; a++) {
    tl.to($$(`.anno[data-a="${a}"]`, wrap), { opacity: 1, x: 0, duration: 10, ease: 'power2.out' }, 104 + a * 5);
  }
  // planes drift at different speeds — JUST stays fixed
  tl.to(W(0), { x: -S.W * 0.02, duration: 90 }, 120);
  tl.to(W(2), { x: -S.W * 0.06, duration: 90 }, 120);
  tl.to(W(3), { x: S.W * 0.16, duration: 90 }, 120);
  tl.to(W(4), { x: -S.W * 0.03, duration: 90 }, 120);
  // the whole grid rotates slightly in 3D
  tl.to($$('.igrid', wrap), { rotationX: 9, rotationY: -13, rotationZ: -1.5, scale: 0.9, duration: 40, ease: 'power2.inOut' }, 196);
  // breaks into horizontal strips…
  tl.to(bands, { '--seam': 1, duration: 6 }, 234);
  tl.to(bands, { x: (k) => (k % 2 ? -1 : 1) * S.W * 0.018, duration: 12, ease: 'power2.inOut' }, 236);
  // …that slide apart to reveal the laboratory beneath
  tl.to(bands, { x: (k) => (k % 2 ? -1 : 1) * S.W * 1.08, duration: 40, ease: 'power3.in', stagger: 2 }, 250);

  return { tl, rest: 200 };
}

const LAB_WORD = 'DESIGN';

/* =========================================================
   03 THE TYPE LABORATORY
   ========================================================= */
export function buildLab() {
  const sec = $('#lab');
  const stage = $('.stage', sec);
  const main = $('.lab-main', sec);
  const word = $('.lab-word', sec);
  const box = $('.lab-3d', sec);
  const echoesWrap = $('.lab-echoes', sec);
  const layersWrap = $('.lab-layers', sec);
  const canvas = $('.lab-canvas', sec);
  const list = $$('.lab-list li', sec);
  const read = { mode: $('.lab-read__mode', sec), sx: $('.lab-read__sx', sec), sy: $('.lab-read__sy', sec), z: $('.lab-read__z', sec) };
  const tick = $('.lab-ticks i', sec);

  const size = fitWidth(word, S.W * (S.portrait ? 0.92 : 0.8));
  const split = splitChars(word);
  const chars = split.chars;
  const wW = word.offsetWidth;
  const wH = word.offsetHeight;
  const ccx = chars.map((c) => c.offsetLeft + c.offsetWidth / 2 - wW / 2);
  const n = chars.length;

  // echoes for COMPRESS
  const echoes = [];
  const EN = 14;
  for (let k = 0; k < EN; k++) {
    const e = document.createElement('div');
    e.className = 'lab-echo';
    e.textContent = LAB_WORD;
    e.style.fontSize = size + 'px';
    const j = (k < EN / 2 ? -(k + 1) : k - EN / 2 + 1);
    e.dataset.j = j;
    echoesWrap.appendChild(e);
    echoes.push(e);
  }
  gsap.set(echoes, { y: (k) => +echoes[k].dataset.j * wH * 1.12 });
  // depth layers for EXTRUDE
  const layers = [];
  const LN = S.mobile ? 12 : 22;
  for (let k = 1; k <= LN; k++) {
    const l = document.createElement('div');
    l.className = 'lab-layer';
    l.textContent = LAB_WORD;
    l.style.fontSize = size + 'px';
    l.style.color = gsap.utils.interpolate('#ff4d00', '#1a1a1a', Math.pow(k / LN, 0.7));
    layersWrap.appendChild(l);
    layers.push(l);
  }

  // final headline (+ two cloned halves for the split)
  $$('.lab-final__line', sec).forEach((l) => {
    l.innerHTML = `<span class="lf">${l.textContent.replace('.', '<span class="o-dot">.</span>')}</span>`;
  });
  const halvesWrap = $('.lab-halves', sec);
  const final = $('.lab-final', main);
  ['inset(0 0 50% 0)', 'inset(50% 0 0 0)'].forEach((clip) => {
    const h = document.createElement('div');
    h.className = 'lab-half';
    h.style.clipPath = clip;
    h.appendChild(final.cloneNode(true));
    halvesWrap.appendChild(h);
  });
  const halves = $$('.lab-half', sec);
  gsap.set($$('.lf', final), { yPercent: 108 });

  // ---------- FRAGMENT: canvas particles ----------
  const frag = makeFragments(canvas, stage, word, size);

  const rnd = seeded(23);
  const C = chars.map(() => ({ r: range(rnd, -55, 55), y: range(rnd, -0.12, 0.12), s: range(rnd, 0.8, 1.35) }));
  const spread = (S.W * 0.985 - wW * 1.18) / (n - 1);

  let lastK = -2;
  const tl = sceneTL(sec, {
    onUpdate: (st) => {
      const t = tl.time();
      const k = t < 45 ? -1 : t < 115 ? 0 : t < 185 ? 1 : t < 255 ? 2 : t < 345 ? 3 : t < 432 ? 4 : 5;
      if (k !== lastK) { if (lastK !== -2) sfx.play('tick', 120); lastK = k; }
      list.forEach((li, i) => li.classList.toggle('is-on', k === 5 ? true : i === k));
      read.mode.textContent = ['IDLE', 'STRETCH', 'COMPRESS', 'COLLIDE', 'FRAGMENT', 'EXTRUDE', 'RESOLVED'][k + 1];
      read.sx.textContent = (+gsap.getProperty(box, 'scaleX') * +gsap.getProperty(chars[0], 'scaleX')).toFixed(3);
      read.sy.textContent = (+gsap.getProperty(box, 'scaleY')).toFixed(3);
      read.z.textContent = String(Math.round(Math.abs(+gsap.getProperty(layers[LN - 1], 'z')))).padStart(3, '0');
      tick.style.transform = `translateX(${st.progress * S.W * 0.24}px)`;
    },
  });

  // 01 STRETCH
  tl.to(chars, { x: (i) => (i - (n - 1) / 2) * spread, scaleX: 1.18, duration: 34, ease: 'power3.inOut' }, 50);
  tl.to(box, { scaleY: 1.18, duration: 34, ease: 'power3.inOut' }, 50);
  tl.to(chars, { x: 0, scaleX: 1, duration: 24, ease: 'power3.inOut' }, 94);
  // 02 COMPRESS
  tl.to(box, { scaleY: 0.17, scaleX: 1.12, duration: 30, ease: 'power3.inOut' }, 106);
  tl.to(echoes, { opacity: 1, duration: 10, stagger: { each: 1.1, from: 'start' } }, 122);
  tl.to(echoes, { opacity: 0, duration: 8, stagger: { each: 0.6, from: 'end' } }, 158);
  tl.to(box, { scaleY: 1, scaleX: 1, duration: 24, ease: 'power3.inOut' }, 162);
  // 03 COLLIDE
  tl.to(chars, { x: (i) => -ccx[i] * 0.72, y: (i) => C[i].y * S.H, rotation: (i) => C[i].r, scale: (i) => C[i].s, duration: 32, ease: 'expo.inOut', stagger: { each: 0.4, from: 'edges' } }, 186);
  tl.to(chars[4], { color: '#ff4d00', duration: 6 }, 200);
  tl.to(chars, { x: 0, y: 0, rotation: 0, scale: 1, duration: 24, ease: 'power3.inOut' }, 228);
  tl.to(chars[4], { color: '#0a0a0a', duration: 6 }, 236);
  // 04 FRAGMENT
  const fp = { p: 0 };
  tl.set(canvas, { opacity: 1 }, 256);
  tl.set(word, { opacity: 0 }, 256.2);
  tl.to(fp, { p: 1, duration: 40, ease: 'power2.inOut', onUpdate: () => frag.draw(fp.p) }, 258);
  tl.to(fp, { p: 0, duration: 36, ease: 'power3.inOut', onUpdate: () => frag.draw(fp.p) }, 304);
  tl.set(word, { opacity: 1 }, 342);
  tl.set(canvas, { opacity: 0 }, 342.2);
  // 05 EXTRUDE
  tl.to(layers, { opacity: 1, duration: 4 }, 346);
  tl.to(layers, { z: (k) => -(k + 1) * (S.mobile ? 5 : 4.2), duration: 34, ease: 'power3.inOut' }, 346);
  tl.to(box, { rotationX: 26, rotationY: -32, rotationZ: 4, duration: 34, ease: 'power3.inOut' }, 350);
  tl.to(box, { rotationX: 0, rotationY: 0, rotationZ: 0, duration: 26, ease: 'power3.inOut' }, 398);
  tl.to(layers, { z: 0, duration: 26, ease: 'power3.inOut' }, 400);
  tl.to(layers, { opacity: 0, duration: 4 }, 424);
  // RESOLVE → EVERY DETAIL HAS A PURPOSE.
  tl.to(chars, { yPercent: -120, opacity: 0, duration: 18, ease: 'power3.in', stagger: 1 }, 446);
  tl.to($$('.lf', final), { yPercent: 0, duration: 26, ease: 'power3.out', stagger: 6 }, 466);
  tl.to($$('.lab-hud--tl, .lab-list, .lab-read, .lab-ticks', main), { opacity: 0, duration: 10 }, 494);
  // split screen — reveal services beneath
  tl.set(halves, { visibility: 'visible' }, 520);
  tl.set(main, { visibility: 'hidden' }, 520.1);
  tl.set(stage, { backgroundColor: 'transparent' }, 520.1);
  tl.to(halves[0], { yPercent: -101, duration: 38, ease: 'power3.inOut' }, 521);
  tl.to(halves[1], { yPercent: 101, duration: 38, ease: 'power3.inOut' }, 521);

  return { tl, rest: 505 };
}

function makeFragments(canvas, stage, word, size) {
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const W = S.W;
  const H = S.H;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  // render the word offscreen at its on-screen position
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const o = off.getContext('2d', { willReadFrequently: true });
  o.font = `${size}px Anton`;
  o.textAlign = 'center';
  o.textBaseline = 'alphabetic';
  const m = o.measureText(LAB_WORD);
  const asc = m.actualBoundingBoxAscent;
  const desc = m.actualBoundingBoxDescent;
  const baseline = H / 2 + (asc - desc) / 2;
  o.fillStyle = '#000';
  o.fillText(LAB_WORD, W / 2, baseline);
  const step = Math.max(3, Math.round(size / (S.mobile ? 26 : 48)));
  const data = o.getImageData(0, 0, W, H).data;
  const P = [];
  const rnd = seeded(5);
  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      if (data[(y * W + x) * 4 + 3] > 128) {
        const a = range(rnd, 0, Math.PI * 2);
        const d = range(rnd, 0.15, 0.95) * Math.max(W, H) * 0.75;
        P.push({
          x, y,
          tx: x + Math.cos(a) * d * 1.2,
          ty: y + Math.sin(a) * d * 0.7 + range(rnd, -0.2, 0.2) * H,
          delay: (x / W) * 0.45 + rnd() * 0.15,
          o: rnd() < 0.06,
          s: step * range(rnd, 0.55, 1.05),
        });
      }
    }
  }
  function draw(p) {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < P.length; i++) {
      const q = P[i];
      let t = (p * 1.6 - q.delay) / 1;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      t = t * t * (3 - 2 * t);
      const x = q.x + (q.tx - q.x) * t;
      const y = q.y + (q.ty - q.y) * t;
      ctx.fillStyle = q.o && t > 0.02 ? '#ff4d00' : '#0a0a0a';
      const sz = q.s * (1 - t * 0.35);
      ctx.fillRect(x, y, sz, sz);
    }
  }
  draw(0);
  return { draw };
}

/* =========================================================
   04 SERVICES — THE MOVING TYPOGRAPHIC GRID (GSAP Flip)
   ========================================================= */
export function buildServices() {
  const sec = $('#services');
  const grid = $('.svc-grid', sec);
  const blocks = $$('.svc', sec);
  const hud = $('.svc-hud__state', sec);
  const names = ['STRATEGY', 'DESIGN', 'DEVELOPMENT', 'EXPERIENCE'];
  let active = -2;
  let flip;

  function setActive(i, instant) {
    if (i === active) return;
    active = i;
    if (!instant) sfx.play('tick', 120);
    const state = Flip.getState(blocks);
    grid.dataset.active = i;
    blocks.forEach((b, k) => b.classList.toggle('is-active', k === i));
    hud.textContent = i < 0 ? 'GRID / 2×2 · IDLE' : `GRID / FOCUS 0${i + 1} · ${names[i]}`;
    if (instant) return;
    if (flip) flip.kill();
    flip = Flip.from(state, { duration: 1.05, ease: 'expo.inOut', absolute: true, simple: true });
  }
  setActive(-1, true);

  const tl = sceneTL(sec, {
    onUpdate: (st) => {
      const t = tl.time();
      const i = t < 52 ? -1 : t < 140 ? 0 : t < 228 ? 1 : t < 316 ? 2 : t < 410 ? 3 : -1;
      setActive(i);
    },
  });
  // titles & numbers move independently (scrubbed) while Flip rearranges the grid
  const titles = $$('.svc__title', sec);
  const nums = $$('.svc__num', sec);
  tl.fromTo(titles, { xPercent: (i) => [-6, 8, -10, 6][i] }, { xPercent: (i) => [10, -12, 14, -8][i], duration: 400 }, 40);
  tl.fromTo(nums, { yPercent: 6 }, { yPercent: -10, duration: 400, stagger: 0 }, 40);

  // hover: slight distortion + the service's visual element follows the cursor
  if (!S.touch) {
    const map = document.getElementById('f-distort-map');
    const turb = document.getElementById('f-distort-turb');
    blocks.forEach((b) => {
      const t = $('.svc__title', b);
      const vis = $('.svc__vis', b);
      const qx = gsap.quickTo(vis, 'x', { duration: 0.6, ease: 'power3' });
      const qy = gsap.quickTo(vis, 'y', { duration: 0.6, ease: 'power3' });
      b.addEventListener('pointerenter', (e) => {
        const r = b.getBoundingClientRect();
        gsap.set(vis, { x: e.clientX - r.left - 40, y: e.clientY - r.top - 40 });
        t.style.filter = 'url(#f-distort)';
        gsap.fromTo(map, { attr: { scale: 0 } }, { attr: { scale: 16 }, duration: 0.35, ease: 'power2.out', yoyo: true, repeat: 1 });
        gsap.fromTo(turb, { attr: { baseFrequency: '0.01 0.05' } }, { attr: { baseFrequency: '0.02 0.12' }, duration: 0.7 });
        gsap.to(vis, { opacity: 1, scale: 1, rotation: 0, duration: 0.6, ease: 'expo.out' });
      });
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        qx(e.clientX - r.left + 18);
        qy(e.clientY - r.top + 18);
      });
      b.addEventListener('pointerleave', () => {
        t.style.filter = '';
        gsap.to(vis, { opacity: 0, scale: 0.4, rotation: -45, duration: 0.4 });
      });
    });
  }
  return { tl, rest: 0 };
}

/* =========================================================
   09 CONTACT — THE FINAL RECONSTRUCTION
   ========================================================= */
export function buildContact() {
  const sec = $('#contact');
  const rowA = $('.ct-row--a', sec);
  const rowB = $('.ct-row--b', sec);
  const happen = $('.ct-happen', sec);
  const line = $('.ct-line', sec);
  const infos = $$('.ct-info', sec);
  const cta = $('.ct-cta', sec);

  fitWidth(rowA, S.W * 0.9);
  fitWidth(rowB, S.W * 0.9);
  fitWidth(happen, S.W * (S.portrait ? 0.9 : 0.7));
  // short / wide windows: width alone would make the words taller than the screen, so cap by height too
  const capPx = (el, max) => { const f = parseFloat(el.style.fontSize); if (f > max) { el.style.fontSize = max + 'px'; el.style.letterSpacing = ''; } };
  capPx(rowA, S.H * 0.27);
  capPx(rowB, S.H * 0.27);
  capPx(happen, S.H * (S.portrait ? 0.3 : 0.37));
  const sa = splitChars(rowA);
  const sb = splitChars(rowB);
  const sh = SplitText.create(happen, { type: 'chars', charsClass: 'ch', tag: 'span', aria: 'hidden', mask: 'chars' });
  sh.chars[sh.chars.length - 1].classList.add('is-o');
  // place the orange line just under HAPPEN's baseline, CTA beneath it
  {
    const F = parseFloat(happen.style.fontSize);
    const c = document.createElement('canvas').getContext('2d');
    c.font = `${F}px Anton`;
    const m = c.measureText('H');
    const L = happen.offsetHeight;
    const boxTop = happen.offsetTop - L / 2;
    const baseline = boxTop + L / 2 + ((m.fontBoundingBoxAscent || F * 0.9) - (m.fontBoundingBoxDescent || F * 0.25)) / 2;
    const lineTop = baseline + F * 0.06;
    line.style.top = lineTop + 'px';
    cta.style.top = lineTop + S.H * 0.045 + 'px';
  }

  const rowGeo = (row, chars) => {
    const w = row.offsetWidth;
    return { w, h: row.offsetHeight, top: row.offsetTop, cx: chars.map((c) => c.offsetLeft + c.offsetWidth / 2 - row.offsetLeft - w / 2) };
  };
  const A = rowGeo(rowA, sa.chars);
  const B = rowGeo(rowB, sb.chars);

  // edge targets
  const sc = S.portrait ? 0.42 : 0.28;
  const yT = S.H * (S.portrait ? 0.29 : 0.285);
  const aCur = { x: S.W / 2, y: A.top + A.h / 2 };
  const bCur = { x: S.W / 2, y: B.top + B.h / 2 };
  const padPx = Math.max(16, Math.min(36, S.W * 0.022));
  const aT = { x: padPx + (A.w * sc) / 2, y: yT };
  const bT = { x: S.W - padPx * (S.portrait ? 1 : 3) - (B.w * sc) / 2, y: S.portrait ? yT + A.h * sc * 1.1 : yT };

  gsap.set(infos, { opacity: 0, y: 24 });
  gsap.set(cta, { opacity: 0, scale: 0.8, xPercent: -50 });
  gsap.set(sh.chars, { yPercent: 140, autoAlpha: 0 });

  const tl = sceneTL(sec);
  tl.to(sa.chars, { x: (i) => A.cx[i] * 0.32, duration: 56, ease: 'power2.inOut' }, 8);
  tl.to(sb.chars, { x: (i) => B.cx[i] * 0.32, duration: 56, ease: 'power2.inOut' }, 12);
  tl.to(sa.chars, { x: 0, duration: 40, ease: 'power3.inOut' }, 70);
  tl.to(sb.chars, { x: 0, duration: 40, ease: 'power3.inOut' }, 70);
  tl.to(rowA, { x: aT.x - aCur.x, y: aT.y - aCur.y, scale: sc, duration: 52, ease: 'power3.inOut' }, 66);
  tl.to(rowB, { x: bT.x - bCur.x, y: bT.y - bCur.y, scale: sc, duration: 52, ease: 'power3.inOut' }, 70);
  tl.to(sh.chars, { yPercent: 0, autoAlpha: 1, duration: 30, ease: 'power4.out', stagger: 4 }, 104);
  tl.to(line, { scaleX: 1, duration: 30, ease: 'power3.inOut' }, 148);
  tl.to(infos, { opacity: 1, y: 0, duration: 22, ease: 'power3.out', stagger: 5 }, 168);
  tl.to(cta, { opacity: 1, scale: 1, duration: 24, ease: 'back.out(1.6)' }, 178);

  initCTA(cta);
  return { tl, rest: 240 };
}

/** magnetic pull + typographic distortion on the final CTA */
function initCTA(cta) {
  if (S.touch) return;
  const map = document.getElementById('f-cta-map');
  const qx = gsap.quickTo(cta, 'x', { duration: 0.7, ease: 'elastic.out(1, 0.4)' });
  const qy = gsap.quickTo(cta, 'y', { duration: 0.7, ease: 'elastic.out(1, 0.4)' });
  const txt = $('.ct-cta__txt', cta);
  const tx = gsap.quickTo(txt, 'x', { duration: 0.5, ease: 'power3' });
  const radius = 160;
  window.addEventListener('pointermove', (e) => {
    const r = cta.getBoundingClientRect();
    const cx = r.left + r.width / 2 - (+gsap.getProperty(cta, 'x'));
    const cy = r.top + r.height / 2 - (+gsap.getProperty(cta, 'y'));
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const d = Math.hypot(dx, dy);
    const reach = radius + r.width / 2;
    if (d < reach) {
      const f = 1 - d / reach;
      qx(dx * 0.45 * (0.4 + f));
      qy(dy * 0.45 * (0.4 + f));
      tx(dx * 0.08);
    } else {
      qx(0); qy(0); tx(0);
    }
  });
  cta.addEventListener('pointerenter', () => {
    cta.classList.add('is-distort');
    gsap.fromTo(map, { attr: { scale: 0 } }, { attr: { scale: 22 }, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out', onComplete: () => cta.classList.remove('is-distort') });
  });
}
