/* 08 PHILOSOPHY — THE INFINITE TYPE CORRIDOR (Three.js)
   Source file. Bundled (tree-shaken) to js/corridor.js with:  npm run build  */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Fog, Color, PlaneGeometry, MeshBasicMaterial,
  Mesh, CanvasTexture, Group, DoubleSide, SRGBColorSpace, LineBasicMaterial, BufferGeometry,
  Float32BufferAttribute, LineLoop,
} from 'three';

const WORD = 'IMAGINATION';
const WHITE = 0xffffff;

function wallTexture(outline, rows = 5) {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1600;
  const x = c.getContext('2d');
  x.clearRect(0, 0, c.width, c.height);
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  const rowH = c.height / rows;
  for (let r = 0; r < rows; r++) {
    x.font = `${rowH * 0.98}px Anton`;
    const w = x.measureText(WORD).width;
    const s = (c.width * 0.98) / w;
    x.save();
    x.translate(c.width / 2, rowH * (r + 0.5));
    x.scale(s, 1);
    if ((r + (outline ? 1 : 0)) % 2) {
      x.lineWidth = 5;
      x.strokeStyle = '#0a0a0a';
      x.strokeText(WORD, 0, 0);
    } else {
      x.fillStyle = '#0a0a0a';
      x.fillText(WORD, 0, 0);
    }
    x.restore();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function charTexture(ch, orange) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const x = c.getContext('2d');
  x.font = '300px Anton';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = orange ? '#ff4d00' : '#0a0a0a';
  x.fillText(ch, 128, 170);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function initCorridor({ canvas, mobile, getVelocity, mouse }) {
  const renderer = new WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(mobile ? 1.25 : 1.5, window.devicePixelRatio || 1));
  renderer.setClearColor(WHITE, 1);

  const scene = new Scene();
  scene.background = new Color(WHITE);
  scene.fog = new Fog(WHITE, 6, 62);
  const camera = new PerspectiveCamera(62, 1, 0.1, 220);

  const CW = 12; // corridor width
  const CH = 7.6; // corridor height
  const SEG = 9; // segment depth
  const N = mobile ? 16 : 22;
  const END = -SEG * N;

  const texA = wallTexture(false);
  const texB = wallTexture(true);
  const matA = new MeshBasicMaterial({ map: texA, transparent: true, side: DoubleSide, depthWrite: false });
  const matB = new MeshBasicMaterial({ map: texB, transparent: true, side: DoubleSide, depthWrite: false });
  const matC = new MeshBasicMaterial({ map: wallTexture(false, 8), transparent: true, side: DoubleSide, depthWrite: false });
  const matD = new MeshBasicMaterial({ map: wallTexture(true, 8), transparent: true, side: DoubleSide, depthWrite: false });
  const wallGeo = new PlaneGeometry(SEG, CH);
  const floorGeo = new PlaneGeometry(SEG, CW);
  const world = new Group();
  scene.add(world);

  for (let k = 0; k < N; k++) {
    const z = -k * SEG - SEG / 2;
    const m1 = k % 2 ? matA : matB;
    const m2 = k % 2 ? matB : matA;
    const L = new Mesh(wallGeo, m1);
    L.position.set(-CW / 2, 0, z);
    L.rotation.y = Math.PI / 2;
    const R = new Mesh(wallGeo, m2);
    R.position.set(CW / 2, 0, z);
    R.rotation.y = -Math.PI / 2;
    const F = new Mesh(floorGeo, k % 2 ? matC : matD);
    F.position.set(0, -CH / 2, z);
    F.rotation.x = -Math.PI / 2;
    F.rotation.z = Math.PI / 2;
    const C = new Mesh(floorGeo, k % 2 ? matD : matC);
    C.position.set(0, CH / 2, z);
    C.rotation.x = Math.PI / 2;
    C.rotation.z = -Math.PI / 2;
    world.add(L, R, F, C);
  }

  // orange frames
  const frameMat = new LineBasicMaterial({ color: 0xff4d00, transparent: true });
  const fg = new BufferGeometry();
  fg.setAttribute('position', new Float32BufferAttribute([-CW / 2, -CH / 2, 0, CW / 2, -CH / 2, 0, CW / 2, CH / 2, 0, -CW / 2, CH / 2, 0], 3));
  for (let k = 1; k < N; k += 3) {
    const f = new LineLoop(fg, frameMat);
    f.position.z = -k * SEG;
    world.add(f);
  }

  // individual characters at different depths
  const chars = [];
  const uniq = [...new Set(WORD.split(''))];
  const charMats = uniq.map((ch, i) => new MeshBasicMaterial({ map: charTexture(ch, i === 2), transparent: true, side: DoubleSide, depthWrite: false }));
  const cg = new PlaneGeometry(1, 1.25);
  let seed = 3;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const CN = mobile ? 40 : 80;
  for (let i = 0; i < CN; i++) {
    const m = new Mesh(cg, charMats[Math.floor(rnd() * charMats.length)]);
    const s = 0.4 + rnd() * 1.6;
    m.scale.set(s, s, s);
    m.position.set((rnd() - 0.5) * CW * 0.7, (rnd() - 0.5) * CH * 0.7, -4 - rnd() * (-END - 10));
    m.rotation.set((rnd() - 0.5) * 0.6, (rnd() - 0.5) * 1.2, (rnd() - 0.5) * 0.8);
    m.userData.spin = (rnd() - 0.5) * 0.6;
    world.add(m);
    chars.push(m);
  }

  // state
  let progress = 0;
  let running = false;
  let fov = 62;
  let roll = 0;
  let mx = 0;
  let my = 0;
  let raf = 0;
  let last = performance.now();

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const v = getVelocity ? getVelocity() : 0;
    // travel: 0 → 0.82 through the corridor, then out into white space
    const tp = Math.min(1, progress / 0.82);
    const ease = tp < 0.5 ? 2 * tp * tp : 1 - Math.pow(-2 * tp + 2, 2) / 2;
    const z = 6 + (END - 26 - 6) * (0.15 * tp + 0.85 * ease);
    const targetFov = 62 + Math.min(30, Math.abs(v) * 0.9);
    fov += (targetFov - fov) * 0.08;
    roll += (v * 0.004 - roll) * 0.06;
    mx += (((mouse.x / window.innerWidth) - 0.5) * 1.2 - mx) * 0.05;
    my += (((mouse.y / window.innerHeight) - 0.5) * -0.8 - my) * 0.05;
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.position.set(mx, my, z);
    camera.rotation.set(my * 0.04, -mx * 0.05, roll);
    // the corridor opens into a massive white space
    const open = Math.max(0, (progress - 0.72) / 0.18);
    const inn = Math.min(1, progress / 0.16);
    const sIn = inn * inn * (3 - 2 * inn); // the corridor materialises out of white
    const farIn = 8 + 54 * sIn;
    const nearIn = 1 + 5 * sIn;
    scene.fog.far = farIn - Math.min(1, open) * (farIn - 4);
    scene.fog.near = Math.max(0.1, nearIn - open * nearIn);
    frameMat.opacity = 1 - Math.min(1, open);
    for (let i = 0; i < chars.length; i++) chars[i].rotation.y += chars[i].userData.spin * dt;
    renderer.render(scene, camera);
    if (running) raf = requestAnimationFrame(frame);
  }

  return {
    setProgress(p) { progress = p; if (!running) { last = performance.now(); frame(last); } },
    start() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); },
    stop() { running = false; cancelAnimationFrame(raf); },
    resize,
  };
}
