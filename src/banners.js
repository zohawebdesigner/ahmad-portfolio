/* HERO — hanging fabric banners (Three.js)
   Same logic as the "Hanging Banners — 3D Breeze" reference: subdivided planes,
   folds displaced toward/away from the camera so the lights shade each ripple,
   scroll velocity eased through GSAP into a wind gust, cursor parallax on camera + cloth.
   Bundled by:  npm run build  */
import {
  WebGLRenderer, Scene, PerspectiveCamera, AmbientLight, DirectionalLight, PlaneGeometry,
  MeshStandardMaterial, Mesh, CanvasTexture, DoubleSide, SRGBColorSpace,
} from 'three';

const DATA = [
  { n: 'REACT', c1: '#ff5a14', c2: '#d63c00', ink: '#ffffff', tag: '01' },
  { n: 'NEXT.JS', c1: '#222222', c2: '#050505', ink: '#ffffff', tag: '02' },
  { n: 'WORDPRESS', c1: '#f6f3ec', c2: '#d8d2c4', ink: '#0a0a0a', tag: '03' },
];
const W = 1.7, H = 5.2, SEG_X = 16, SEG_Y = 64;

function drawBanner(d, maxAniso) {
  const cv = document.createElement('canvas');
  cv.width = 320; cv.height = 960;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 960);
  g.addColorStop(0, d.c1); g.addColorStop(1, d.c2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 320, 960);
  ctx.globalAlpha = 0.22; ctx.fillStyle = d.c2;
  for (let k = 0; k < 14; k++) {
    ctx.save(); ctx.translate((k * 61) % 320, (k * 113) % 960); ctx.rotate(k * 0.8);
    ctx.beginPath(); ctx.ellipse(0, 0, 80, 24, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  ctx.globalAlpha = 1;
  // bold vertical word, fitted to the cloth
  ctx.save();
  ctx.translate(166, 470); ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = d.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '100px Anton';
  const w100 = ctx.measureText(d.n).width || 1;
  const size = Math.min(235, (690 / w100) * 100);
  ctx.font = `${size}px Anton`;
  ctx.fillText(d.n, 0, 0);
  ctx.restore();
  // hem + index
  ctx.fillStyle = d.ink === '#ffffff' ? 'rgba(0,0,0,.28)' : 'rgba(10,10,10,.12)';
  ctx.fillRect(0, 960 * 0.88, 320, 960 * 0.12);
  ctx.fillStyle = d.ink; ctx.font = '64px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(d.tag, 160, 960 * 0.94);
  ctx.fillStyle = '#ff4d00';
  if (d.ink !== '#ffffff') ctx.fillRect(130, 960 * 0.88 - 8, 60, 8);
  const tex = new CanvasTexture(cv);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

export function initBanners({ canvas, reduced }) {
  const gsap = window.gsap;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, 0.1, 100);
  const BASE_CAM = { x: 0, y: 0.6, z: 8.2 };
  camera.position.set(BASE_CAM.x, BASE_CAM.y, BASE_CAM.z);

  // (three r155+ uses physical light units → ×π keeps the reference's look)
  scene.add(new AmbientLight(0xfff4e0, 0.6 * Math.PI));
  const key = new DirectionalLight(0xffe9c2, 1.1 * Math.PI); key.position.set(2.5, 4, 5); scene.add(key);
  const rim = new DirectionalLight(0x9fbcff, 0.35 * Math.PI); rim.position.set(-4, -1, -3); scene.add(rim);

  const aniso = renderer.capabilities.getMaxAnisotropy();
  const BY = 0.9; // hang from beyond the top edge of the canvas
  const banners = DATA.map((d, i) => {
    const tex = drawBanner(d, aniso);
    const geo = new PlaneGeometry(W, H, SEG_X, SEG_Y);
    const mat = new MeshStandardMaterial({ map: tex, side: DoubleSide, roughness: 0.82, metalness: 0.04, transparent: true });
    const mesh = new Mesh(geo, mat);
    mesh.position.set((i - 1) * 2.15, BY, 0);
    scene.add(mesh);
    if (!reduced) {
      gsap.from(mesh.position, { y: BY + 1.3, duration: 1.5, delay: i * 0.18, ease: 'power3.out' });
      gsap.from(mat, { opacity: 0, duration: 1.5, delay: i * 0.18, ease: 'power3.out' });
    }
    return { mesh, geo, phase: i * 1.7, baseX: mesh.position.x };
  });

  function resize() {
    const w = canvas.clientWidth || 400, h = canvas.clientHeight || 400;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the whole cloth set in frame whatever the canvas shape
    const needW = 6.9, needH = 5.9;
    const tan = Math.tan((42 / 2) * Math.PI / 180);
    camera.position.z = Math.max(needH / (2 * tan), needW / (2 * tan * camera.aspect));
    BASE_CAM.z = camera.position.z;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  let scrollAccum = 0, lastY = window.scrollY;
  const wind = { v: 0.38 };
  let targetWind = 0.38;
  window.addEventListener('scroll', () => { const y = window.scrollY; scrollAccum += Math.abs(y - lastY); lastY = y; }, { passive: true });
  if (!reduced) {
    window.addEventListener('mousemove', (e) => {
      const nx = (e.clientX / innerWidth - 0.5) * 2, ny = (e.clientY / innerHeight - 0.5) * 2;
      gsap.to(camera.position, { x: nx * 0.5, y: BASE_CAM.y - ny * 0.25, duration: 1.3, ease: 'power3.out', overwrite: true });
      banners.forEach((b, i) => {
        const depth = 0.06 + i * 0.035;
        gsap.to(b.mesh.position, { x: b.baseX + nx * depth, y: BY - ny * depth * 0.7, duration: 1.5 - i * 0.12, ease: 'power3.out', overwrite: true });
      });
    }, { passive: true });
  }

  const t0 = performance.now();
  function frame() {
    const t = (performance.now() - t0) / 1000;
    targetWind = gsap.utils.clamp(0.32, 2.1, 0.38 + scrollAccum * 0.015);
    scrollAccum *= 0.9;
    wind.v += (targetWind - wind.v) * 0.045;
    banners.forEach((b) => {
      const pos = b.geo.attributes.position;
      if (!b.vBaseX) {
        b.vBaseX = Float32Array.from({ length: pos.count }, (_, i) => pos.getX(i));
        b.vBaseZ = Float32Array.from({ length: pos.count }, (_, i) => pos.getZ(i));
      }
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i);
        const tt = (H / 2 - y) / H;
        const amp = 0.17 * Math.pow(tt, 1.6) * wind.v;
        pos.setX(i, b.vBaseX[i] + amp * Math.sin(y * 3.1 + t * 1.15 + b.phase));
        pos.setZ(i, b.vBaseZ[i] + amp * 0.65 * Math.sin(y * 3.9 + t * 0.95 + b.phase + 1.3));
      }
      pos.needsUpdate = true; b.geo.computeVertexNormals();
    });
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }

  let on = true;
  if (reduced) { frame(); } else {
    // only animate while the hero is on screen (banners fade out as it deconstructs)
    gsap.ticker.add(() => { if (on && !document.hidden && window.scrollY < window.innerHeight * 0.8) frame(); });
  }
  return { stop() { on = false; }, start() { on = true; }, resize };
}
