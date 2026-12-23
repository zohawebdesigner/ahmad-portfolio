/* 06 PROJECTS — THE TYPOGRAPHIC PORTAL
   Each project is an SVG: image → paper layer with a mask whose black
   letterforms are windows → black "ink" letters on top. Reveal shapes are
   added to the mask, so the photography literally grows out of the type. */
/* global gsap */
import { sfx } from './sound.js';
import { $, $$, S, seeded, range, sceneTL } from './util.js';

const NS = 'http://www.w3.org/2000/svg';
const mk = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
};

let capRatio = 0.72;
function measureCap() {
  const c = document.createElement('canvas').getContext('2d');
  c.font = '100px Anton';
  const m = c.measureText('H');
  if (m.actualBoundingBoxAscent) capRatio = m.actualBoundingBoxAscent / 100;
}

export function buildWork() {
  measureCap();
  const sec = $('#work');
  const stage = $('.stage', sec);
  const corner = $('.pj-corner__n', sec);
  // the artwork is contained: a rounded frame with a very small margin all round
  const M = Math.round(Math.max(8, Math.min(16, S.W * 0.009)));
  const R = Math.round(Math.max(16, Math.min(30, S.W * 0.017)));
  const W = S.W - M * 2;
  const H = S.H - M * 2;
  const STEP = 195;
  const projects = $$('.pj', sec).map((art, k) => buildProject(art, k, W, H, M, R));

  const master = sceneTL(sec, {
    onUpdate: () => {
      const i = Math.min(2, Math.max(0, Math.floor((master.time() - 10) / STEP)));
      const s = String(i + 1).padStart(3, '0');
      if (corner.textContent !== s) { corner.textContent = s; sfx.play('tick', 200); }
    },
  });
  if (!S.reduced) projects.forEach((p, k) => master.add(p.tl, k * STEP));
  void stage;
  return { tl: master, projects };
}

// natural aspect ratios of the screenshots, so the whole image is shown (never cropped)
const IMG_AR = { pixantra: 1600 / 809, fnsms: 1600 / 795, meshkin: 1600 / 787 };

function buildProject(art, k, W, HFULL, M, R) {
  const key = (art.dataset.img.match(/(\w+)\.webp/) || [])[1];
  const H = Math.min(HFULL, Math.round(W / (IMG_AR[key] || 2)));
  const OY = M + Math.round((HFULL - H) / 2); // frame is centred vertically
  const title = art.dataset.title;
  const reveal = art.dataset.reveal;
  const paper = art.dataset.paper;
  const inkColor = paper === '#0a0a0a' ? '#ffffff' : '#0a0a0a';
  const num = $('.pj-num', art);
  const info = $('.pj-info', art);
  const id = 'pjm' + k;

  const svg = mk('svg', { class: 'pj-svg', viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  svg.style.cssText = `left:${M}px;top:${OY}px;width:${W}px;height:${H}px;border-radius:${R}px;overflow:hidden`;
  art.insertBefore(svg, art.firstChild);

  // ---- measure title ----
  const probe = mk('text', { x: 0, y: 100, 'font-size': 100 }, svg);
  probe.textContent = title;
  const len100 = probe.getComputedTextLength();
  const maxF = (H * (S.portrait ? 0.3 : 0.44)) / capRatio;
  const F = Math.min((100 * W * (S.portrait ? 0.9 : 0.86)) / len100, maxF);
  probe.setAttribute('font-size', F);
  const tW = probe.getComputedTextLength();
  const x0 = (W - tW) / 2;
  const cap = capRatio * F;
  const baseline = H * (S.portrait ? 0.52 : 0.56) + cap / 2;
  const glyphs = [];
  for (let i = 0; i < title.length; i++) {
    const ch = title[i];
    const p = probe.getStartPositionOfChar(i);
    const ext = probe.getExtentOfChar(i);
    if (ch !== ' ') glyphs.push({ ch, x: x0 + p.x, w: ext.width, cx: x0 + p.x + ext.width / 2, cy: baseline - cap / 2 });
  }
  probe.remove();
  const bbox = { x: x0, y: baseline - cap, w: tW, h: cap };

  // ---- build layers ----
  const defs = mk('defs', {}, svg);
  const mask = mk('mask', { id, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: H }, defs);
  mk('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff' }, mask);
  const holesG = mk('g', { fill: '#000' }, mask);
  const revealG = mk('g', { fill: '#000' }, mask);

  const img = mk('image', { href: art.dataset.img, x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'xMidYMid meet' }, svg);
  let tint = null;
  const paperRect = mk('rect', { x: 0, y: 0, width: W, height: H, fill: paper, mask: `url(#${id})` }, svg);
  const inkG = mk('g', { fill: inkColor }, svg);

  const holes = [];
  const inks = [];
  glyphs.forEach((g) => {
    const a = mk('text', { x: g.x, y: baseline, 'font-size': F }, holesG);
    a.textContent = g.ch;
    const b = mk('text', { x: g.x, y: baseline, 'font-size': F }, inkG);
    b.textContent = g.ch;
    holes.push(a);
    inks.push(b);
  });

  // number above the title, info box
  num.style.left = x0 + M + 'px';
  num.style.top = OY + Math.max(H * 0.1, bbox.y - num.offsetHeight - H * 0.02) + 'px';

  // per-project treatment
  if (k === 0) img.style.filter = 'grayscale(1)';

  const rnd = seeded(100 + k);
  const n = glyphs.length;
  const fly = glyphs.map((g, i) => ({
    x: (g.cx - W / 2) * range(rnd, 0.6, 1.4) + range(rnd, -0.1, 0.1) * W,
    y: [range(rnd, -0.3, 0.3), -range(rnd, 0.4, 0.9), range(rnd, 0.5, 1.0), 0][k] * H,
    r: range(rnd, -70, 70),
    i,
  }));
  const both = (i) => [holes[i], inks[i]];
  const center = `${W / 2} ${bbox.y + bbox.h / 2}`;

  const tl = gsap.timeline({ defaults: { ease: 'none' }, paused: S.reduced });
  const END = k === 2 ? 208 : 200;
  if (k === 0) gsap.set(art, { visibility: 'visible' });
  else tl.set(art, { visibility: 'visible' }, 0);

  // a · number enters from outside, title scales up dramatically
  tl.fromTo(num, { x: W * 0.9, opacity: 1 }, { x: 0, duration: 30, ease: 'power3.out' }, 0);
  tl.fromTo([holesG, inkG], { scale: 0.32, svgOrigin: center }, { scale: 1, svgOrigin: center, duration: 36, ease: 'power3.out' }, 0);
  // b · the letters become masks
  tl.to(inks, { opacity: 0, duration: 16, stagger: 2 }, 34);
  // c · photography expands beyond the typography (distinct mechanism per project)
  tl.to(num, { y: -H * 0.25, opacity: 0, duration: 24, ease: 'power3.in' }, 62);
  let shapes;
  if (reveal === 'inset') {
    const r = mk('rect', { x: bbox.x, y: bbox.y + bbox.h / 2, width: bbox.w, height: 0 }, revealG);
    shapes = [r];
    tl.to(r, { attr: { y: bbox.y, height: bbox.h }, duration: 12, ease: 'power2.inOut' }, 64);
    tl.to(r, { attr: { x: 0, y: 0, width: W, height: H }, duration: 34, ease: 'expo.inOut' }, 74);
    tl.to(img, { filter: 'grayscale(0)', duration: 30 }, 74);
  } else if (reveal === 'circle') {
    const c = mk('circle', { cx: W / 2, cy: bbox.y + bbox.h / 2, r: 0 }, revealG);
    shapes = [c];
    tl.to(c, { attr: { r: Math.hypot(W, H) * 0.62 }, duration: 44, ease: 'expo.inOut' }, 66);
  } else if (reveal === 'blinds') {
    const B = 9;
    const bh = H / B;
    shapes = [];
    for (let b = 0; b < B; b++) shapes.push(mk('rect', { x: 0, y: b * bh + bh / 2, width: W, height: 0 }, revealG));
    tl.to(shapes, { attr: { y: (b) => b * bh, height: bh + 1 }, duration: 26, ease: 'power3.inOut', stagger: 2.2 }, 66);
    tl.to(img, { filter: 'grayscale(0) contrast(1)', duration: 30 }, 80);
  } else if (reveal === 'zoom') {
    // fly through the stem of the final "I"
    // (a rect matching the I's ink keeps the window alive past the browser's max glyph size)
    const gI = glyphs.find((g) => g.ch === 'I') || glyphs[glyphs.length - 1];
    const c2 = document.createElement('canvas').getContext('2d');
    c2.font = `${F}px Anton`;
    const mI = c2.measureText('I');
    const ix0 = gI.x - (mI.actualBoundingBoxLeft || 0) + 1;
    const ix1 = gI.x + (mI.actualBoundingBoxRight || gI.w) - 1;
    const iy0 = baseline - (mI.actualBoundingBoxAscent || cap) + 1;
    mk('rect', { x: ix0, y: iy0, width: ix1 - ix0, height: baseline - iy0 }, holesG);
    tl.to(holesG, { scale: 90, svgOrigin: `${(ix0 + ix1) / 2} ${(iy0 + baseline) / 2}`, duration: 46, ease: 'expo.in' }, 64);
  }
  // d · hold + info
  tl.set(info, { visibility: 'visible' }, 108);
  tl.fromTo(info, { clipPath: 'inset(0% 0% 100% 0%)', y: 30 }, { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 14, ease: 'power3.out' }, 108);
  tl.to(info, { clipPath: 'inset(100% 0% 0% 0%)', duration: 10, ease: 'power3.in' }, 150);
  tl.set(info, { visibility: 'hidden' }, 161);

  // e · exit: image returns into the type, characters separate, next emerges
  if (reveal === 'inset') {
    tl.to(shapes[0], { attr: { x: 0, y: H / 2, width: W, height: 0 }, duration: 22, ease: 'expo.inOut' }, 156);
  } else if (reveal === 'circle') {
    tl.to(shapes[0], { attr: { r: 0 }, duration: 22, ease: 'expo.inOut' }, 156);
  } else if (reveal === 'blinds') {
    tl.to(shapes, { attr: { y: (b) => b * (H / 9) + H / 18, height: 0 }, duration: 20, ease: 'power3.inOut', stagger: { each: 1.6, from: 'end' } }, 156);
  }
  if (k < 2) {
    for (let i = 0; i < n; i++) {
      tl.to(both(i), { x: fly[i].x, y: fly[i].y, rotation: fly[i].r, svgOrigin: `${glyphs[i].cx} ${glyphs[i].cy}`, opacity: 0, duration: 24, ease: 'power3.in' }, 176 + i * 1.2);
    }
    tl.set(art, { visibility: 'hidden' }, END);
  } else {
    tl.fromTo(svg, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(50% 0% 50% 0%)', duration: 26, ease: 'expo.inOut' }, 178);
    tl.to(num, { opacity: 0, duration: 1 }, 178);
  }
  return { tl, art, rest: 130 };
}
