/* Sound effects — Howler.js. Tiny synthesised one-shots in assets/sfx.
   Browsers keep audio locked until the first click/tap; Howler unlocks itself then. */
/* global Howl, Howler */
const FILES = {
  click: ['click', 0.5], hover: ['hover', 0.22], tick: ['tick', 0.4],
  whoosh: ['whoosh', 0.35], thud: ['thud', 0.6], pop: ['pop', 0.5],
};
const KEY = 'tm-sound';
const store = {
  get: () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
  set: (v) => { try { localStorage.setItem(KEY, v); } catch (e) { /* storage unavailable */ } },
};

const sounds = {};
let on = false;
const last = {};

export const sfx = {
  play(name, gap = 50) {
    const h = sounds[name];
    if (!on || !h) return;
    const now = performance.now();
    if (now - (last[name] || 0) < gap) return;
    last[name] = now;
    h.rate(0.96 + Math.random() * 0.08);
    h.play();
  },
};

export function initSound({ reduced }) {
  if (typeof Howl === 'undefined') return;
  for (const k in FILES) {
    sounds[k] = new Howl({ src: [`assets/sfx/${FILES[k][0]}.wav`], volume: FILES[k][1], preload: true });
  }
  const saved = store.get();
  on = saved === null ? !reduced : saved === '1';

  const btn = document.querySelector('.snd');
  const paint = () => {
    if (!btn) return;
    btn.setAttribute('aria-pressed', String(on));
    btn.querySelector('.snd__state').textContent = on ? 'ON' : 'OFF';
    btn.classList.toggle('is-on', on);
  };
  paint();
  if (btn) btn.addEventListener('click', (e) => {
    e.stopPropagation();
    on = !on;
    store.set(on ? '1' : '0');
    paint();
    if (on) { Howler.mute(false); sounds.pop.play(); }
  });

  // delegated UI sounds: clicks on anything interactive, hover on labelled targets
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.snd')) return;
    const t = e.target.closest('a, button, [data-cursor]');
    if (!t) return;
    sfx.play(t.classList.contains('ct-cta') ? 'pop' : 'click', 30);
  });
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    if (t && !t.contains(e.relatedTarget)) sfx.play('hover', 70);
  });
}
