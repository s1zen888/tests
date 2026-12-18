/* =========================================================
   Капитал Без Суеты — 3D-дерево капитала (Three.js r170)
   Прогресс 0…1 берётся из window.treeProgress (его пишет tree.js).
   Сюжет: монета-семя падает в землю → росток → корни → ствол →
   крона (рост ускоряется, как сложный процент) → плоды-монеты.
   Внешний вид зависит от расчёта: window.tree3d.setParams({thick, leaves, crown, fruits, glow}).
   Вращение мышью/пальцем и приближение — если у контейнера есть data-orbit.
   Цвета света, свечения, частиц, листвы и монет берутся из CSS-переменных --sc-* (tree.css):
   днём — тёплая бумага, ночью — лесная зелень. При смене темы они перечитываются без перезагрузки.
   ========================================================= */
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/addons/environments/RoomEnvironment.js';

const box = document.getElementById('sceneBox');
const canvas = document.getElementById('gl');
const loadEl = document.getElementById('load');
if (!box || !canvas) throw new Error('tree3d: no scene');

const MOBILE = matchMedia('(max-width: 900px)').matches || Math.min(screen.width, screen.height) < 600;
// качество графики: «auto» (по умолчанию) сам снижает нагрузку, если кадры идут медленно
const readStore = () => { try { const s = JSON.parse(localStorage.getItem('kbs') || '{}'); return s && typeof s === 'object' && !Array.isArray(s) ? s : {}; } catch (e) { return {}; } };
let QUALITY = ['high', 'low'].includes(readStore().q3d) ? readStore().q3d : 'auto';
const WEAK = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2);
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- рендерер ---------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  box.classList.add('nogl');
  if (loadEl) loadEl.classList.add('done');
  throw e;
}
const pixelRatio = () => QUALITY === 'low' || (QUALITY === 'auto' && WEAK) ? 1 : Math.min(devicePixelRatio || 1, MOBILE ? 1.5 : 2);
renderer.setPixelRatio(pixelRatio());
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// создание WebGL-контекста и сборка карты отражений — две самые тяжёлые синхронные операции;
// между ними отдаём поток браузеру, чтобы страница не замирала одним длинным куском (TBT)
await new Promise(r => setTimeout(r, 0));
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.7;

const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 100);

/* ---------- цвета сцены из CSS (--sc-*), с запасными значениями на случай, если tree.css не загрузился ---------- */
const SC_FALLBACK = {
  light: { sky: '#fff1d6', ground: '#4a3a22', sun: '#ffe6c2', rim: '#e3e6cc', warm: '#f0a35a', pulse: '#b2341b', halo: '#f3d9a4',
    dust: '#8f6f34', spark: '#b2341b', leaf: '#2f6b40', 'leaf-young': '#8ab45f', 'leaf-gold': '#c9a24a', gold: '#e2b45e' },
  dark: { sky: '#d6dcc6', ground: '#0c1a12', sun: '#f4d9a8', rim: '#9fc3a6', warm: '#f08a55', pulse: '#f07a5c', halo: '#2b5738',
    dust: '#e8d6a6', spark: '#f5b48a', leaf: '#376f45', 'leaf-young': '#86b260', 'leaf-gold': '#d2b25a', gold: '#e6bd6c' }
};
function sceneColors(dark) {
  const cs = getComputedStyle(document.documentElement), fb = SC_FALLBACK[dark ? 'dark' : 'light'], out = {};
  for (const k in fb) { const v = cs.getPropertyValue('--sc-' + k).trim(); out[k] = /^#[0-9a-f]{3,8}$|^rgb/i.test(v) ? v : fb[k]; }
  return out;
}
const setCol = (c, v) => { c.setStyle(v); return c; };

/* ---------- свет ---------- */
const hemi = new THREE.HemisphereLight(0xfff1d6, 0x4a3a22, 0.85);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe6c2, 2.7);
sun.position.set(3.4, 6.8, 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -3.2, right: 3.2, top: 4.6, bottom: -1.4, near: 1, far: 18 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.02;
sun.shadow.radius = 4;
scene.add(sun);
const rim = new THREE.DirectionalLight(0xe3e6cc, 1.0);      // контровой свет
rim.position.set(-4, 3.2, -3.6);
scene.add(rim);
const warm = new THREE.PointLight(0xf0a35a, 0, 2.2, 1.6);  // тёплая вспышка при посадке монеты
scene.add(warm);

/* ---------- утилиты ---------- */
let seed = 2026;                                            // форма дерева: сбалансированная пышная крона
const R = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const seg = (p, a, b) => clamp((p - a) / (b - a));
const eout = t => 1 - (1 - t) ** 3;
const ein = t => t * t * t;
const eio = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a, b, t) => a + (b - a) * t;
const UP = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);

function canvasTex(w, h, draw, color = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const idle = () => new Promise(r => setTimeout(r, 0));

/* общий таймер для шейдеров (ветер, мерцание) */
const U = { uTime: { value: 0 } };
// режим «Под капотом»: текущий режим рендера и счётчик кадров (одно целое число — без аллокаций)
const DBG = { mode: 'engraving', frames: 0, mats: null, hidden: [] };
function addWind(mat, body) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime = U.uTime;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + body);
  };
}

/* ---------- текстуры ---------- */
// поляна: в центре — рыхлая земля, вокруг — мох и трава
const GR = 1.25, GH = 0.15;                                // радиус и высота холма
const groundY = r => (r >= GR ? 0 : GH * (1 - (r / GR) ** 2) ** 1.6);
const SOIL = 0.24;                                         // радиус земляного пятна
const TS = MOBILE ? 512 : 1024;                            // на телефоне текстура поляны вдвое меньше
const groundTex = canvasTex(TS, TS, (g, w, h) => {
  const c = w / 2, k = c / GR, u = w / 1024;
  g.fillStyle = '#557f40'; g.fillRect(0, 0, w, h);
  const greens = ['#4a763a', '#628f48', '#6d9a50', '#3f6a33', '#7aa458', '#58853f'];
  for (let i = 0; i < (MOBILE ? 420 : 900); i++) {
    const x = R() * w, y = R() * h, r = (8 + R() * 46) * u;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, greens[(R() * greens.length) | 0]); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = 0.35; g.fillStyle = gr; dot(g, x, y, r);
  }
  g.globalAlpha = 0.55;
  for (let i = 0; i < (MOBILE ? 3500 : 12000); i++) { g.fillStyle = R() < 0.5 ? '#35592b' : '#8db86a'; g.fillRect(R() * w, R() * h, 1.4, 1.4); }
  // земляное пятно с рваным краем
  g.globalAlpha = 1;
  for (let i = 0; i < 260; i++) {
    const a = R() * Math.PI * 2, rr = Math.sqrt(R()) * SOIL * k * 1.05;
    g.fillStyle = ['#4b3527', '#5a4030', '#3f2c20', '#654936'][(R() * 4) | 0];
    dot(g, c + Math.cos(a) * rr, c + Math.sin(a) * rr, (6 + R() * 16) * u);
  }
  for (let i = 0; i < (MOBILE ? 900 : 2400); i++) {
    const a = R() * Math.PI * 2, rr = Math.sqrt(R()) * SOIL * k * 1.15;
    g.fillStyle = R() < 0.5 ? '#2c1f16' : '#7c6450'; g.globalAlpha = 0.5 + R() * 0.5;
    dot(g, c + Math.cos(a) * rr, c + Math.sin(a) * rr, (0.6 + R() * 2.2) * Math.max(u, 0.7));
  }
  // мелкие цветы
  for (let i = 0; i < 140; i++) {
    const a = R() * Math.PI * 2, rr = (0.38 + R() * 0.55) * GR * k;
    g.globalAlpha = 0.9; g.fillStyle = R() < 0.6 ? '#f4f1e4' : '#efd27a';
    dot(g, c + Math.cos(a) * rr, c + Math.sin(a) * rr, (1.6 + R() * 1.4) * Math.max(u, 0.7));
  }
  // затемнение к краю
  g.globalAlpha = 1;
  const rg = g.createRadialGradient(c, c, GR * k * 0.55, c, c, GR * k);
  rg.addColorStop(0, 'rgba(20,35,15,0)'); rg.addColorStop(1, 'rgba(20,35,15,.45)');
  g.fillStyle = rg; g.fillRect(0, 0, w, h);
});
groundTex.wrapS = groundTex.wrapT = THREE.ClampToEdgeWrapping;
const groundBump = canvasTex(MOBILE ? 256 : 512, MOBILE ? 256 : 512, (g, w, h) => {
  g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < (MOBILE ? 2500 : 9000); i++) { const v = (R() * 255) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.globalAlpha = 0.5; dot(g, R() * w, R() * h, 0.6 + R() * 2.4); }
}, false);
groundBump.repeat.set(2, 2);

const barkTex = canvasTex(128, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, '#4d392b'); gr.addColorStop(0.5, '#6a5140'); gr.addColorStop(1, '#4d392b');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 320; i++) {
    const x = R() * w, l = 20 + R() * 100, y = R() * h;
    g.strokeStyle = R() < 0.55 ? 'rgba(34,24,17,.6)' : 'rgba(150,124,100,.32)';
    g.lineWidth = 0.6 + R() * 2.4;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + (R() - 0.5) * 7, y + l / 3, x + (R() - 0.5) * 7, y + (2 * l) / 3, x + (R() - 0.5) * 4, y + l); g.stroke();
  }
});
barkTex.repeat.set(1, 1.5);
const barkBump = canvasTex(128, 256, (g, w, h) => {
  g.fillStyle = '#888'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) {
    const x = R() * w, l = 30 + R() * 130, y = R() * h;
    g.strokeStyle = R() < 0.6 ? '#1c1c1c' : '#e0e0e0'; g.lineWidth = 1 + R() * 2.6;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 6, y + l); g.stroke();
  }
}, false);
barkBump.repeat.set(1, 1.5);

const leafTex = canvasTex(128, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const path = new Path2D();
  path.moveTo(w / 2, h * 0.99);
  path.bezierCurveTo(w * 0.0, h * 0.7, w * 0.1, h * 0.2, w / 2, h * 0.01);
  path.bezierCurveTo(w * 0.9, h * 0.2, w * 1.0, h * 0.7, w / 2, h * 0.99);
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, '#c4d4b8'); gr.addColorStop(0.45, '#eef3e8'); gr.addColorStop(1, '#a9bd9b');
  g.fillStyle = gr; g.fill(path);
  g.save(); g.clip(path);
  g.strokeStyle = 'rgba(80,105,60,.5)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(w / 2, h * 0.99); g.lineTo(w / 2, h * 0.05); g.stroke();
  g.lineWidth = 1.3;
  for (let i = 1; i < 9; i++) {
    const y = h * (0.92 - i * 0.095);
    g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w * 0.3, y - 12, w * 0.1, y - 28); g.stroke();
    g.beginPath(); g.moveTo(w / 2, y); g.quadraticCurveTo(w * 0.7, y - 12, w * 0.9, y - 28); g.stroke();
  }
  // мягкий свет по краю — листья выглядят «сочнее»
  g.globalCompositeOperation = 'source-atop';
  const eg = g.createRadialGradient(w / 2, h / 2, w * 0.15, w / 2, h / 2, h * 0.55);
  eg.addColorStop(0, 'rgba(255,255,255,0)'); eg.addColorStop(1, 'rgba(255,255,220,.18)');
  g.fillStyle = eg; g.fillRect(0, 0, w, h);
  g.restore();
});
leafTex.wrapS = leafTex.wrapT = THREE.ClampToEdgeWrapping;

// чеканка монеты: ободок с насечкой, росток
const emblemBump = canvasTex(512, 512, (g, w, h) => {
  const c = w / 2;
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; dot(g, c, c, w * 0.49);
  g.fillStyle = '#000'; dot(g, c, c, w * 0.43);
  g.fillStyle = '#fff';
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2; dot(g, c + Math.cos(a) * w * 0.395, c + Math.sin(a) * w * 0.395, 4.2); }
  g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 13;
  g.beginPath(); g.moveTo(c, h * 0.77); g.quadraticCurveTo(c - 8, h * 0.5, c, h * 0.27); g.stroke();
  const leaf = (x, y, a, s) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 0.5, -s * 0.38, s, 0); g.quadraticCurveTo(s * 0.5, s * 0.38, 0, 0); g.fill(); g.restore(); };
  for (let i = 0; i < 4; i++) { const y = h * (0.66 - i * 0.1), s = 108 - i * 16; leaf(c - 2, y, -2.45, s); leaf(c + 2, y, -0.7, s); }
  leaf(c, h * 0.29, -1.57, 64);
  // ровная «земля» под ростком
  g.fillRect(c - 70, h * 0.775, 140, 10);
}, false);
emblemBump.wrapS = emblemBump.wrapT = THREE.ClampToEdgeWrapping;
const reedBump = canvasTex(512, 16, (g, w, h) => {
  for (let x = 0; x < w; x += 4) { g.fillStyle = (x / 4) % 2 ? '#fff' : '#000'; g.fillRect(x, 0, 4, h); }
}, false);

const radialTex = canvasTex(256, 256, (g, w, h) => {
  const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, false);

await idle();                                              // отдаём поток браузеру между этапами
/* ---------- материалы ---------- */
const gold = new THREE.MeshStandardMaterial({ color: 0xe2b45e, metalness: 1, roughness: 0.2, bumpMap: reedBump, bumpScale: 1.2 });
const goldFace = new THREE.MeshStandardMaterial({ color: 0xe2b45e, metalness: 1, roughness: 0.24, bumpMap: emblemBump, bumpScale: 4 });
const groundMat = new THREE.MeshStandardMaterial({ map: groundTex, bumpMap: groundBump, bumpScale: 1.6, roughness: 0.95 });
const soilMat = new THREE.MeshStandardMaterial({ color: 0x5a4131, roughness: 1 });
const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9a9183, roughness: 0.85 });
const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkBump, bumpScale: 1.8, roughness: 0.86, color: 0xe2d2c2 });
const leafMat = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.72, metalness: 0, envMapIntensity: 0.55 });
const leafDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafTex, alphaTest: 0.5 });
// листья трепещут: каждый со своей фазой
addWind(leafMat, `
#ifdef USE_INSTANCING
  vec3 ip = instanceMatrix[3].xyz;
  float ph = dot(ip, vec3(7.1, 3.7, 5.3));
  transformed.z += sin(uTime * 2.4 + ph) * 0.2 * position.y;
  transformed.x += cos(uTime * 1.9 + ph * 1.7) * 0.08 * position.y;
#endif`);

/* ---------- земля ---------- */
const floorMat = new THREE.ShadowMaterial({ opacity: 0.14 });
const contactMat = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: radialTex, transparent: true, opacity: 0.22, depthWrite: false });
{
  const geo = new THREE.RingGeometry(0.0001, GR, 128, 40);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const r = Math.hypot(v.x, v.z), a = Math.atan2(v.z, v.x);
    const n = (0.012 * Math.sin(a * 5 + r * 7) + 0.007 * Math.sin(a * 11 - r * 13)) * (1 - r / GR);
    pos.setY(i, Math.max(0, groundY(r) + n));
  }
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, groundMat);
  ground.receiveShadow = true;
  scene.add(ground);

  // мягкая контактная тень вокруг холма
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(GR * 2.9, GR * 2.9), contactMat);
  contact.rotation.x = -Math.PI / 2; contact.position.y = 0.0008; contact.renderOrder = -1;
  scene.add(contact);
  // невидимый пол — ловит тень дерева
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.001; floor.receiveShadow = true;
  scene.add(floor);

  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), e = new THREE.Euler();
  // комочки земли у ствола
  const cn = MOBILE ? 90 : 160;
  const clumps = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), soilMat, cn);
  for (let i = 0; i < cn; i++) {
    const r = Math.sqrt(R()) * SOIL * 1.05, a = R() * Math.PI * 2, sz = 0.005 + R() ** 3 * 0.02;
    p.set(Math.cos(a) * r, groundY(r) + sz * 0.1, Math.sin(a) * r);
    e.set(R() * 6, R() * 6, R() * 6); q.setFromEuler(e);
    s.set(sz, sz * (0.45 + R() * 0.35), sz * (0.8 + R() * 0.4));
    clumps.setMatrixAt(i, m.compose(p, q, s));
  }
  clumps.castShadow = clumps.receiveShadow = true;
  scene.add(clumps);
  // камни
  const sg = new THREE.IcosahedronGeometry(1, 2);
  { const sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const k = 1 + (R() - 0.5) * 0.18; sp.setXYZ(i, sp.getX(i) * k, sp.getY(i) * k, sp.getZ(i) * k); } sg.computeVertexNormals(); }
  const SN = 11;
  const stones = new THREE.InstancedMesh(sg, stoneMat, SN);
  for (let i = 0; i < SN; i++) {
    const r = i < 4 ? SOIL * (0.95 + R() * 0.2) : 0.45 + R() * 0.65, a = R() * Math.PI * 2, sz = i < 4 ? 0.025 + R() * 0.02 : 0.018 + R() * 0.035;
    p.set(Math.cos(a) * r, groundY(r) + sz * 0.15, Math.sin(a) * r);
    e.set(R() * 0.4, R() * 6, R() * 0.4); q.setFromEuler(e);
    s.set(sz * (1 + R() * 0.5), sz * 0.55, sz);
    stones.setMatrixAt(i, m.compose(p, q, s));
    stones.setColorAt(i, new THREE.Color().setHSL(0.09, 0.08, 0.5 + R() * 0.15));
  }
  stones.castShadow = stones.receiveShadow = true;
  scene.add(stones);

  // трава: тонкие изогнутые травинки, качаются на ветру
  const bg = new THREE.BufferGeometry();
  const vtx = [], col = [], nor = [], idx = [], NSG = 4;
  for (let j = 0; j <= NSG; j++) {
    const y = j / NSG, w = 0.5 * (1 - y) ** 0.85, z = 0.18 * y * y, c = 0.32 + 0.68 * y;
    vtx.push(-w, y, z, w, y, z); col.push(c, c, c, c, c, c); nor.push(0, 1, 0, 0, 1, 0);
    if (j < NSG) { const b = j * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  }
  bg.setAttribute('position', new THREE.Float32BufferAttribute(vtx, 3));
  bg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  bg.setIndex(idx);
  const grassMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 });
  addWind(grassMat, `
#ifdef USE_INSTANCING
  vec3 ip = instanceMatrix[3].xyz;
  float gust = sin(uTime * 1.3 + ip.x * 2.2 + ip.z * 1.6) * 0.5 + 0.5;
  transformed.x += (gust * 0.32 + 0.06) * position.y * position.y;
  transformed.z += sin(uTime * 2.1 + ip.z * 5.0 + ip.x * 3.0) * 0.08 * position.y;
#endif`);
  const GN = MOBILE ? 1800 : 5200;
  const grass = new THREE.InstancedMesh(bg, grassMat, GN);
  grass.name = "grass";
  const GC = ['#4f8a3a', '#5f9944', '#6aa64b', '#467d35', '#78ad55', '#8cb862'].map(c => new THREE.Color(c));
  const col1 = new THREE.Color();
  for (let i = 0; i < GN; i++) {
    let r, a;
    do { r = Math.sqrt(R()) * GR * 0.985; a = R() * Math.PI * 2; } while (r < SOIL * (0.92 + R() * 0.25));
    const edge = 1 - (r / GR) ** 5 * 0.75;
    const hgt = (0.03 + R() ** 1.6 * 0.055) * edge, wid = 0.012 + R() * 0.008;
    p.set(Math.cos(a) * r, groundY(r) - 0.004, Math.sin(a) * r);
    e.set((R() - 0.5) * 0.5, R() * Math.PI * 2, (R() - 0.5) * 0.5); q.setFromEuler(e);
    s.set(wid / 0.5 * 0.5, hgt, hgt);
    grass.setMatrixAt(i, m.compose(p, q, s));
    grass.setColorAt(i, col1.copy(GC[(R() * GC.length) | 0]).offsetHSL((R() - 0.5) * 0.02, 0, (R() - 0.5) * 0.06));
  }
  grass.receiveShadow = true;
  grass.frustumCulled = false;
  scene.add(grass);
}

await idle();
/* ---------- дерево: изогнутые ветви из сегментов ---------- */
const MAXD = MOBILE ? 6 : 7;
const TAPER = 0.92;
const BASE = new THREE.Vector3(0, groundY(0) - 0.03, 0);
const branches = [], segs = [], tips = [];
const bez = (p0, p1, p2, t, out) => out.set(0, 0, 0).addScaledVector(p0, (1 - t) ** 2).addScaledVector(p1, 2 * t * (1 - t)).addScaledVector(p2, t * t);

function addCurve(p0, p1, p2, r, d, t0, ns) {
  const bi = branches.length, pts = [];
  for (let k = 0; k <= ns; k++) pts.push(bez(p0, p1, p2, k / ns, new THREE.Vector3()));
  branches.push({ d, t0, ns, pts, p0, p1, p2 });
  for (let i = 0; i < ns; i++) {
    const a = pts[i], dv = pts[i + 1].clone().sub(a), len = dv.length();
    segs.push({ bi, i, a, len, r: r * TAPER ** i, q: new THREE.Quaternion().setFromUnitVectors(UP, dv.normalize()) });
  }
  return bi;
}

function grow(base, dir, len, r, d, t0) {
  const ns = d <= 1 ? 4 : d <= 3 ? 3 : 2;
  const ref = Math.abs(dir.y) < 0.9 ? UP : X;
  const side = new THREE.Vector3().crossVectors(dir, ref).normalize().applyAxisAngle(dir, R() * Math.PI * 2);
  const p2 = base.clone().addScaledVector(dir, len);
  if (d >= 3) p2.y -= len * 0.05 * (d - 2);                   // тонкие ветви чуть провисают
  const p1 = base.clone().addScaledVector(dir, len * 0.5).addScaledVector(side, len * (d === 0 ? 0.05 : 0.1 + R() * 0.1));
  const bi = addCurve(base, p1, p2, r, d, t0, ns);
  const tipDir = p2.clone().sub(p1).normalize();
  const rTip = r * TAPER ** ns;
  branches[bi].tipDir = tipDir;
  if (d >= MAXD) { tips.push({ p: p2, dir: tipDir, t: t0 + 1, bi }); return; }
  const n = d === 0 ? 3 : R() < 0.42 ? 3 : 2;
  const az0 = R() * Math.PI * 2;
  const ref2 = Math.abs(tipDir.y) < 0.9 ? UP : X;
  for (let i = 0; i < n; i++) {
    const lead = i === 0 && d < 3;                           // лидер — продолжение ветви
    const spread = lead ? 0.14 + R() * 0.16 : (d < 2 ? 0.62 : 0.52) + R() * 0.34;
    const perp = new THREE.Vector3().crossVectors(tipDir, ref2).normalize()
      .applyAxisAngle(tipDir, az0 + (i * Math.PI * 2) / n + (R() - 0.5) * 0.7);
    const nd = tipDir.clone().applyAxisAngle(perp, spread).lerp(UP, lead ? 0.22 : 0.14).normalize();
    const lf = (lead ? 0.8 : d < 2 ? 0.74 : 0.7) * (0.92 + R() * 0.16);
    grow(p2, nd, len * lf, lead ? rTip : rTip * 0.74, d + 1, t0 + 0.85);
  }
}
grow(BASE, new THREE.Vector3(0.03, 1, 0.02).normalize(), 0.88, 0.105, 0, 0);
// поверхностные корни
for (let i = 0; i < 6; i++) {
  const a = (i / 6) * Math.PI * 2 + R() * 0.6, L = 0.26 + R() * 0.14;
  const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
  const p0 = BASE.clone().addScaledVector(dir, 0.03).setY(BASE.y + 0.07);
  const p2 = BASE.clone().addScaledVector(dir, L); p2.y = groundY(L) - 0.03;
  const p1 = p0.clone().lerp(p2, 0.45); p1.y = groundY(L * 0.45) + 0.012;
  addCurve(p0, p1, p2, 0.05 + R() * 0.012, -1, 0.5 + R() * 0.4, 3);
}
const TT = Math.max(...branches.map(b => b.t0)) + 1;
const TTF = TT + 0.9;                                       // + время, чтобы последние листья раскрылись

const treeGroup = new THREE.Group();
scene.add(treeGroup);

const bGeo = new THREE.CylinderGeometry(TAPER, 1, 1, MOBILE ? 8 : 12, 1, true);
bGeo.translate(0, 0.5, 0);
const bMesh = new THREE.InstancedMesh(bGeo, barkMat, segs.length);
bMesh.castShadow = bMesh.receiveShadow = true;
bMesh.frustumCulled = false;
treeGroup.add(bMesh);
const jMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, MOBILE ? 8 : 12, MOBILE ? 6 : 8), barkMat, segs.length);
jMesh.castShadow = jMesh.receiveShadow = true;
jMesh.frustumCulled = false;
treeGroup.add(jMesh);

/* ---------- листья ---------- */
const lGeo = new THREE.PlaneGeometry(0.55, 1, 1, 4);
lGeo.translate(0, 0.5, 0);
{ const p = lGeo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setZ(i, 0.16 * y * y - 0.12 * x * x); } lGeo.computeVertexNormals(); }
const LS = MOBILE ? 0.2 : 0.17;
const leaves = [];
const tmpE = new THREE.Euler();
function addLeaf(pos, out, tA, tD, sz, young) {
  // лист смотрит наружу и немного вверх, с разбросом
  const yaw = Math.atan2(out.x, out.z) + (R() - 0.5) * 2.2;
  tmpE.set(-0.5 - R() * 1.0, yaw, (R() - 0.5) * 1.6, 'YXZ');
  leaves.push({ p: pos, q: new THREE.Quaternion().setFromEuler(tmpE), s: sz * (0.75 + R() * 0.5), tA, tD, young });
}
const LPT = MOBILE ? 10 : 13;
const out = new THREE.Vector3();
for (const t of tips) {
  out.set(t.p.x, 0.25, t.p.z).normalize();
  for (let k = 0; k < LPT; k++) {
    const pos = t.p.clone().add(new THREE.Vector3(R() - 0.5, R() - 0.4, R() - 0.5).multiplyScalar(0.4)).addScaledVector(out, 0.06);
    addLeaf(pos, out, t.t - 0.25 + R() * 0.45, Infinity, LS, false);
  }
}
const tmpP = new THREE.Vector3();
for (const b of branches) {
  if (b.d < 0) continue;
  const young = b.d <= 2;                                    // листья молодого деревца потом опадают
  const per = b.d === 0 ? 8 : b.d <= 2 ? 5 : (MOBILE ? 2 : 3);
  for (let k = 0; k < per; k++) {
    const u = 0.3 + R() * 0.7;
    bez(b.p0, b.p1, b.p2, u, tmpP);
    out.set(tmpP.x + (R() - 0.5) * 0.3, 0.3, tmpP.z + (R() - 0.5) * 0.3).normalize();
    const pos = tmpP.clone().add(new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(young ? 0.05 : 0.14));
    const tD = young ? b.t0 + 2.6 + R() * 0.8 : b.d >= MAXD - 2 ? Infinity : b.t0 + 3.4 + R();
    addLeaf(pos, out, b.t0 + u + 0.05, tD, LS * (young ? 1.45 : 0.95), young);
  }
}
// верхушечные листья: «едут» вместе с растущей верхушкой молодого деревца
for (const b of branches) {
  if (b.d < 0 || b.d > 1) continue;
  const n = b.d === 0 ? 4 : 2;
  for (let k = 0; k < n; k++) {
    out.set(Math.cos(k * 2.1 + b.t0), 0.6, Math.sin(k * 2.1 + b.t0)).normalize();
    addLeaf(new THREE.Vector3(), out, b.t0 + 0.02, b.t0 + 1.25 + R() * 0.3, LS * 1.5, true);
    const L = leaves[leaves.length - 1]; L.fb = branches.indexOf(b); L.off = out.clone().multiplyScalar(0.012);
  }
}
leaves.forEach((l, i) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; l.k = x - Math.floor(x); });
const lMesh = new THREE.InstancedMesh(lGeo, leafMat, leaves.length);
lMesh.customDepthMaterial = leafDepth;
lMesh.castShadow = true; lMesh.receiveShadow = true;
lMesh.frustumCulled = false;
treeGroup.add(lMesh);

// рамка кроны (для камеры и цвета)
const bb = new THREE.Box3();
for (const l of leaves) if (l.tD === Infinity) bb.expandByPoint(l.p);
for (const t of tips) bb.expandByPoint(t.p);
const crownR = Math.max(bb.max.x, -bb.min.x, bb.max.z, -bb.min.z) + 0.15;
const topY = bb.max.y + 0.12;

// цвет: снизу и внутри темнее, сверху и снаружи — светлее, молодые — светлее и желтее.
// Случайные сдвиги считаются один раз (тот же порядок вызовов R(), форма дерева не меняется),
// а сам тон листвы берётся из --sc-leaf / --sc-leaf-young / --sc-leaf-gold и перекрашивается при смене темы.
const GREEN_STEPS = [-0.075, -0.05, -0.03, -0.01, 0.015, -0.06, 0.03];   // оттенки одной гравюрной зелени
const leafTone = leaves.map(l => {
  if (l.young) return { young: true, dh: (R() - 0.5) * 0.03, dl: (R() - 0.5) * 0.06 };
  const h = clamp((l.p.y - bb.min.y) / (bb.max.y - bb.min.y)), o = clamp(Math.hypot(l.p.x, l.p.z) / crownR);
  const k = (R() * GREEN_STEPS.length) | 0;
  const dl = GREEN_STEPS[k] + (h - 0.45) * 0.09 + o * 0.04 + (R() - 0.5) * 0.06;
  return { young: false, dh: (h - 0.5) * 0.025, dl, gold: R() < 0.04 };              // редкий золотистый лист
});
function paintLeaves(C) {
  const base = setCol(new THREE.Color(), C.leaf), young = setCol(new THREE.Color(), C['leaf-young']), gold = setCol(new THREE.Color(), C['leaf-gold']), c = new THREE.Color();
  leafTone.forEach((t, i) => {
    c.copy(t.young ? young : base).offsetHSL(t.dh, 0, t.dl);
    if (t.gold) c.lerp(gold, 0.45);
    lMesh.setColorAt(i, c);
  });
  if (lMesh.instanceColor) lMesh.instanceColor.needsUpdate = true;
}
paintLeaves(sceneColors(false));

await idle();
/* ---------- плоды-монеты ---------- */
const cGeo = new THREE.CylinderGeometry(1, 1, 0.14, 40);
cGeo.rotateX(Math.PI / 2);
const fruitEdge = gold.clone(); fruitEdge.emissive = new THREE.Color(0x3a2306); fruitEdge.emissiveIntensity = 0.5;
const fruitFace = goldFace.clone(); fruitFace.emissive = new THREE.Color(0x3a2306); fruitFace.emissiveIntensity = 0.5; fruitFace.bumpScale = 2.5;
const FN = MOBILE ? 16 : 24, FS = 0.082;
const fruits = [];
{
  const cand = tips.map(t => ({ t, sc: Math.hypot(t.p.x, t.p.z) / crownR + R() * 0.5 - Math.max(0, t.p.y - topY * 0.88) * 2 }))
    .sort((a, b) => b.sc - a.sc);
  for (const { t } of cand) {
    if (fruits.length >= FN) break;
    const hang = t.p.clone().addScaledVector(out.set(t.p.x, 0, t.p.z).normalize(), 0.07); hang.y -= 0.04;
    if (fruits.some(f => f.hang.distanceTo(hang) < 0.3)) continue;
    fruits.push({ hang, face: Math.atan2(hang.x, hang.z), ph: R() * 6.28, sp: 0.5 + R() * 0.6, dl: R(), L: 0.035 + R() * 0.03 });
  }
}
const fMesh = new THREE.InstancedMesh(cGeo, [fruitEdge, fruitFace, fruitFace], fruits.length);
fMesh.castShadow = true; fMesh.frustumCulled = false;
treeGroup.add(fMesh);
const stemGeo = new THREE.CylinderGeometry(0.0035, 0.005, 1, 5, 1, true); stemGeo.translate(0, -0.5, 0);
const sMesh = new THREE.InstancedMesh(stemGeo, new THREE.MeshStandardMaterial({ color: 0x6b5a3a, roughness: 0.9 }), fruits.length);
sMesh.frustumCulled = false;
treeGroup.add(sMesh);

/* ---------- главная монета ---------- */
const coin = new THREE.Group();
{
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.032, 96), [gold, goldFace, goldFace]);
  const rimG = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.011, 12, 96), gold);
  rimG.rotation.x = Math.PI / 2;
  const rimB = rimG.clone(); rimG.position.y = 0.016; rimB.position.y = -0.016;
  for (const o of [body, rimG, rimB]) { o.castShadow = true; coin.add(o); }
}
scene.add(coin);
const coinLand = new THREE.Vector3(0.06, groundY(0.06) + 0.012, 0.16);
const pulse = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 96), new THREE.MeshBasicMaterial({ color: 0xb2341b, transparent: true, depthTest: false, depthWrite: false, opacity: 0 }));
pulse.rotation.x = -Math.PI / 2; pulse.renderOrder = 5;
pulse.position.copy(coinLand).setY(coinLand.y + 0.01);
scene.add(pulse);

/* ---------- параметры из калькулятора: меняются плавно ---------- */
const PRM = { thick: 1, leaves: 1, crown: 1, fruits: 1, glow: 0.6 };
const PRM_T = { ...PRM };
const PRM_LIM = { thick: [0.6, 1.4], leaves: [0.2, 1], crown: [0.8, 1.12], fruits: [0, 1], glow: [0, 1] };
let prmDirty = true;
function stepParams() {
  let moved = false;
  for (const k in PRM) {
    const d = PRM_T[k] - PRM[k];
    if (Math.abs(d) > 0.0005) { PRM[k] += REDUCE ? d : d * 0.07; moved = true; } else if (d) { PRM[k] = PRM_T[k]; moved = true; }
  }
  if (moved) prmDirty = true;
  return moved;
}

/* ---------- мягкое свечение за кроной ---------- */
const haloMat = new THREE.SpriteMaterial({ map: radialTex, color: 0xf3d9a4, transparent: true, opacity: 0, depthWrite: false });
const halo = new THREE.Sprite(haloMat);
halo.position.set(0, topY * 0.62, -0.6);
halo.scale.set(crownR * 3.4, topY * 1.6, 1);
halo.renderOrder = -1;
scene.add(halo);

/* ---------- частицы: пыльца в воздухе и искры у плодов ---------- */
function pointsMat(rise, star) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uTime: U.uTime, uScale: { value: 400 }, uSize: { value: 0.03 }, uColor: { value: new THREE.Color(0x8f6f34) }, uOp: { value: 0 }, uRise: { value: rise }, uH: { value: 3.2 }, uStar: { value: star } },
    vertexShader: `
      uniform float uTime, uScale, uSize, uRise, uH;
      attribute float aPh; attribute float aSp;
      varying float vA;
      void main(){
        vec3 p = position;
        float tw;
        if (uRise > 0.5) {
          p.y = mod(p.y + uTime * aSp * 0.09, uH);
          p.x += sin(uTime * 0.5 * aSp + aPh) * 0.14;
          p.z += cos(uTime * 0.4 * aSp + aPh * 1.3) * 0.14;
          tw = 0.55 + 0.45 * sin(uTime * 1.6 * aSp + aPh);
          vA = tw * smoothstep(0.0, 0.5, p.y) * smoothstep(uH, uH * 0.65, p.y);
        } else {
          tw = pow(max(0.0, sin(uTime * aSp * 1.6 + aPh)), 10.0);
          vA = tw;
        }
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = max(1.0, uSize * uScale * (0.6 + 0.6 * tw) / -mv.z);
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uOp, uStar;
      varying float vA;
      void main(){
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        float a = pow(smoothstep(0.5, 0.0, d), 2.0);
        float s = max(0.0, 1.0 - abs(c.x) * 16.0) * smoothstep(0.5, 0.0, abs(c.y)) + max(0.0, 1.0 - abs(c.y) * 16.0) * smoothstep(0.5, 0.0, abs(c.x));
        a = max(a, s * uStar);
        if (a * vA * uOp < 0.003) discard;
        gl_FragColor = vec4(uColor, a * vA * uOp);
      }`,
  });
}
function makePoints(list, mat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(list.flatMap(o => o.p), 3));
  g.setAttribute('aPh', new THREE.Float32BufferAttribute(list.map(() => R() * 6.28), 1));
  g.setAttribute('aSp', new THREE.Float32BufferAttribute(list.map(() => 0.6 + R() * 0.8), 1));
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  scene.add(pts);
  return pts;
}
const dustMat = pointsMat(1, 0), sparkMat = pointsMat(0, 1);
dustMat.uniforms.uSize.value = 0.022; sparkMat.uniforms.uSize.value = 0.09;
const dustList = [];
for (let i = 0; i < (MOBILE ? 50 : 90); i++) { const a = R() * 6.28, r = 0.35 + Math.sqrt(R()) * 1.6; dustList.push({ p: [Math.cos(a) * r, R() * 3.2, Math.sin(a) * r] }); }
makePoints(dustList, dustMat);
const sparkList = [];
for (const f of fruits) for (let k = 0; k < 2; k++) sparkList.push({ p: [f.hang.x + (R() - 0.5) * 0.14, f.hang.y - 0.09 + (R() - 0.5) * 0.12, f.hang.z + (R() - 0.5) * 0.14] });
for (let i = 0; i < (MOBILE ? 16 : 30); i++) { const t = tips[(R() * tips.length) | 0]; sparkList.push({ p: [t.p.x * 1.05, t.p.y + 0.05, t.p.z * 1.05] }); }
makePoints(sparkList, sparkMat);

/* ---------- падающие листья в финале ---------- */
const FL = MOBILE ? 6 : 12;
const falling = [];
const perm = leaves.filter(l => l.tD === Infinity);
for (let i = 0; i < FL; i++) {
  const src = perm[(R() * perm.length) | 0].p;
  falling.push({ from: src.clone(), per: 7 + R() * 5, ph: R() * 20, dx: (R() - 0.5) * 0.6, dz: (R() - 0.5) * 0.6, sp: 1 + R() });
}
const flMesh = new THREE.InstancedMesh(lGeo, leafMat, FL);
flMesh.frustumCulled = false; flMesh.castShadow = true;
const flGold = Array.from({ length: FL }, () => R() < 0.5);   // осенний или молодой лист — цвет из CSS
function paintFalling(C) {
  const g = setCol(new THREE.Color(), C['leaf-gold']), y = setCol(new THREE.Color(), C['leaf-young']);
  for (let i = 0; i < FL; i++) flMesh.setColorAt(i, flGold[i] ? g : y);
  if (flMesh.instanceColor) flMesh.instanceColor.needsUpdate = true;
}
paintFalling(sceneColors(false));
scene.add(flMesh);

/* ---------- обновление сцены по прогрессу ---------- */
const M = new THREE.Matrix4(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), E = new THREE.Euler();
const QI = new THREE.Quaternion(), ZERO = new THREE.Vector3();
let lastTT = -1, lastFP = -1, lastFL = -1;
const K = 1.9;                                              // рост ускоряется, как сложный процент
const growth = p => { const x = seg(p, 0.18, 0.8); return ((Math.exp(K * x) - 1) / (Math.exp(K) - 1)) * TTF; };

function updateTree(p, time) {
  const tt = growth(p);
  const pd = prmDirty; prmDirty = false;
  treeGroup.scale.setScalar(PRM.crown);
  if (tt !== lastTT || pd) {
    const age = clamp(tt / TT);
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i], b = branches[s.bi];
      const f = clamp(clamp((tt - b.t0) / 1.0) * b.ns - s.i);
      if (f <= 0) { S.set(0, 0, 0); bMesh.setMatrixAt(i, M.compose(ZERO, QI, S)); jMesh.setMatrixAt(i, M); continue; }
      // ветви «толстеют» со временем — как капитал
      const rr = s.r * (0.22 + 0.78 * eout(clamp((tt - b.t0) / 3.4))) * (0.45 + 0.55 * age) * (b.d <= 1 ? PRM.thick : 0.55 + 0.45 * PRM.thick);
      S.set(rr, s.len * f, rr); bMesh.setMatrixAt(i, M.compose(s.a, s.q, S));
      if (f < 1) { P.set(0, s.len * f, 0).applyQuaternion(s.q).add(s.a); S.setScalar(rr * TAPER); jMesh.setMatrixAt(i, M.compose(P, QI, S)); }
      else { S.set(rr, rr, rr); jMesh.setMatrixAt(i, M.compose(s.a, QI, S)); }
    }
    bMesh.instanceMatrix.needsUpdate = jMesh.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < leaves.length; i++) {
      const L = leaves[i];
      // густота листвы: часть постоянных листьев прячется, если взнос маленький
      const dens = L.tD === Infinity ? eout(clamp((PRM.leaves - L.k) / 0.08 + 0.5)) : 1;
      const s = L.s * eout(clamp((tt - L.tA) / 0.5)) * (1 - eout(clamp((tt - L.tD) / 0.6))) * dens * (0.9 + 0.1 * PRM.crown);
      S.set(s, s, s);
      let lp = L.p;
      if (L.fb !== undefined && s > 0) { const b = branches[L.fb]; lp = bez(b.p0, b.p1, b.p2, clamp((tt - b.t0) / 1.0), P).add(L.off); }
      lMesh.setMatrixAt(i, M.compose(s > 0 ? lp : ZERO, L.q, S));
    }
    lMesh.instanceMatrix.needsUpdate = true;
    lastTT = tt;
  }

  // плоды
  const fp = seg(p, 0.78, 0.94);
  if (fp !== lastFP || pd || (fp > 0 && !REDUCE)) {
    for (let i = 0; i < fruits.length; i++) {
      // число плодов-монет — доля дохода от процентов в итоговой сумме
      const f = fruits[i], g = seg(fp, f.dl * 0.55, f.dl * 0.55 + 0.45) * clamp(PRM.fruits * fruits.length - i);
      const k = g < 0.7 ? eout(g / 0.7) * 1.18 : 1.18 - 0.18 * eout((g - 0.7) / 0.3);
      const sw = REDUCE ? 0 : Math.sin(time * 1.3 + f.ph) * 0.14 * g;
      const L = f.L * eout(clamp(g * 1.6));
      // ножка
      E.set(0, 0, sw); Q.setFromEuler(E);
      S.set(g > 0 ? 1 : 0, Math.max(L, 1e-4), g > 0 ? 1 : 0);
      sMesh.setMatrixAt(i, M.compose(f.hang, Q, S));
      // монета под ножкой
      const d = L + FS * k * 0.95;
      P.set(f.hang.x + Math.sin(sw) * d, f.hang.y - Math.cos(sw) * d, f.hang.z);
      E.set(0, f.face + (REDUCE ? 0 : Math.sin(time * f.sp + f.ph) * 0.6), sw, 'YXZ'); Q.setFromEuler(E);
      const s = k * FS; S.set(s, s, s);
      fMesh.setMatrixAt(i, M.compose(P, Q, S));
    }
    fMesh.instanceMatrix.needsUpdate = sMesh.instanceMatrix.needsUpdate = true;
    lastFP = fp;
  }
  const gl = 0.35 + 0.65 * PRM.glow;
  sparkMat.uniforms.uOp.value = eout(seg(p, 0.84, 0.95)) * gl;
  dustMat.uniforms.uOp.value = (0.45 + 0.55 * seg(p, 0.5, 0.85)) * gl;
  haloMat.opacity = (isDark() ? 0.3 : 0.35) * seg(p, 0.35, 0.9) * (0.4 + 0.6 * PRM.glow);

  // падающие листья
  const fl = REDUCE ? 0 : seg(p, 0.86, 0.96);
  if (fl > 0 || lastFL !== 0) {
    for (let i = 0; i < FL; i++) {
      const f = falling[i], t = ((time + f.ph) % f.per) / f.per;
      const dx = f.from.x + f.dx * t + Math.sin(t * 9 + f.ph) * 0.1, dz = f.from.z + f.dz * t;
      const gy = groundY(Math.hypot(dx, dz)) + 0.006;
      const ft = clamp(t / 0.82);
      P.set(dx, lerp(f.from.y, gy, ft * ft * (3 - 2 * ft) * 0.35 + ft * 0.65), dz);
      const land = seg(t, 0.82, 0.86);
      E.set(lerp(time * f.sp * 2.2, -Math.PI / 2, land), time * f.sp * 0.8, lerp(Math.sin(time * 3 + f.ph) * 0.9, 0, land)); Q.setFromEuler(E);
      const s = LS * 0.95 * fl * seg(t, 0, 0.06) * (1 - seg(t, 0.92, 1));
      S.set(s, s, s);
      flMesh.setMatrixAt(i, M.compose(s > 0 ? P : ZERO, Q, S));
    }
    flMesh.instanceMatrix.needsUpdate = true;
    lastFL = fl;
  }

  // монета: парит → падает → ложится → уходит в землю, как семя
  const fall = ein(seg(p, 0.07, 0.15)), sink = eio(seg(p, 0.17, 0.23));
  const hover = P.set(0, 1.02 + (REDUCE ? 0 : Math.sin(time * 1.6) * 0.04), 0);
  coin.position.lerpVectors(hover, coinLand, fall);
  coin.position.y -= sink * 0.05;
  const spin = REDUCE ? 0.6 : time * 0.9;
  coin.rotation.set(lerp(Math.PI / 2, 0.02, eout(seg(p, 0.09, 0.15))), lerp(spin, 0.4, fall), 0);
  const cs = 1 - sink * 0.6;
  coin.scale.setScalar(cs);
  coin.visible = sink < 1;
  // золотое кольцо и вспышка в момент посадки
  const pk = seg(p, 0.15, 0.3);
  pulse.visible = pk > 0 && pk < 1;
  pulse.scale.setScalar(lerp(0.12, 1.25, eout(pk)));
  pulse.material.opacity = (1 - pk) * (isDark() ? 0.55 : 0.6);
  warm.position.set(coinLand.x, coinLand.y + 0.12, coinLand.z);
  warm.intensity = Math.sin(Math.PI * seg(p, 0.14, 0.26)) * 2.2;

  // ветер: всё дерево плавно покачивается, сильнее — когда выросло
  const grown = clamp(tt / TT);
  if (!REDUCE) {
    treeGroup.rotation.z = (Math.sin(time * 0.8) * 0.6 + Math.sin(time * 1.9) * 0.25) * 0.014 * grown;
    treeGroup.rotation.x = Math.sin(time * 0.65 + 1.3) * 0.008 * grown;
  }
}

/* ---------- камера ---------- */
const v = { halfW: 1.3, halfH: 0.8, cy: 0.62, az: -0.5, el: 0.24 };
const HEAD = 1.08;                                          // запас под самую большую крону
const vEnd = { halfW: Math.max(crownR * HEAD, GR), halfH: topY * HEAD / 2 + 0.06, cy: topY * HEAD / 2 - 0.06, az: 0.42, el: 0.16 };
// вращение и приближение пользователем (только если у контейнера есть data-orbit)
const ORBIT = box.hasAttribute('data-orbit');
const user = { az: 0, el: 0, zoom: 1, vAz: 0, drag: false, tAz: 0, tEl: 0, tZoom: 1 };
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });

function updateCamera(p, time) {
  const k = eio(seg(p, 0.1, 0.82));
  const halfW = lerp(v.halfW, vEnd.halfW, k), halfH = lerp(v.halfH, vEnd.halfH, k), cy = lerp(v.cy, vEnd.cy, k);
  mouse.sx += (mouse.x - mouse.sx) * 0.05; mouse.sy += (mouse.y - mouse.sy) * 0.05;
  const idle = REDUCE ? 0 : Math.sin(time * 0.12) * 0.05;
  if (!user.drag) { user.tAz += user.vAz; user.vAz *= 0.92; if (Math.abs(user.vAz) < 1e-4) user.vAz = 0; }
  const ke = REDUCE ? 1 : 0.12;
  user.az += (user.tAz - user.az) * ke; user.el += (user.tEl - user.el) * ke; user.zoom += (user.tZoom - user.zoom) * ke;
  const az = lerp(v.az, vEnd.az, k) + idle + (REDUCE ? 0 : mouse.sx * 0.22) + user.az;
  const el = clamp(lerp(v.el, vEnd.el, k) + (REDUCE ? 0 : mouse.sy * 0.06) + user.el, -0.05, 0.9);
  const vf = THREE.MathUtils.degToRad(camera.fov) / 2, hf = Math.atan(Math.tan(vf) * camera.aspect);
  const portrait = camera.aspect < 0.9;
  let dist = portrait
    ? Math.max(halfH / Math.tan(vf), (halfW * 0.72) / Math.tan(hf)) * 0.97
    : Math.max(halfH / Math.tan(vf), halfW / Math.tan(hf)) * 1.1 + halfW * 0.5;
  dist *= (window.treeFrame || 1) * user.zoom;
  camera.position.set(Math.sin(az) * Math.cos(el) * dist, cy + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
  camera.lookAt(0, cy, 0);
}

/* ---------- тема ---------- */
const darkQ = matchMedia('(prefers-color-scheme: dark)');
const isDark = () => { const t = document.documentElement.dataset.theme; return t === 'dark' || (t !== 'light' && darkQ.matches); };
function applyTheme() {
  const d = isDark(), C = sceneColors(d);
  hemi.intensity = d ? 0.62 : 0.85;
  setCol(hemi.color, C.sky);
  setCol(hemi.groundColor, C.ground);
  rim.intensity = d ? 1.2 : 0.9;
  setCol(rim.color, C.rim);                                 // ночью — приглушённый шалфейный контровой свет
  setCol(sun.color, C.sun);                                 // ключевой свет — тёплая бумага
  setCol(warm.color, C.warm);
  setCol(pulse.material.color, C.pulse);
  setCol(haloMat.color, C.halo);
  haloMat.blending = d ? THREE.AdditiveBlending : THREE.NormalBlending; haloMat.needsUpdate = true;
  for (const m of [gold, goldFace, fruitEdge, fruitFace]) setCol(m.color, C.gold);
  paintLeaves(C); paintFalling(C);
  renderer.toneMappingExposure = d ? 1.05 : 1.0;
  floorMat.opacity = d ? 0.34 : 0.14;
  contactMat.opacity = d ? 0.5 : 0.22;
  for (const [m, col] of [[dustMat, C.dust], [sparkMat, C.spark]]) {
    setCol(m.uniforms.uColor.value, col);
    m.blending = d ? THREE.AdditiveBlending : THREE.NormalBlending;
    m.needsUpdate = true;
  }
  // отладочные материалы берут цвета из темы — пересобрать при смене
  if (DBG.mats) { const m = DBG.mode; restoreMats(); for (const x of DBG.mats.all) x.dispose(); DBG.mats = null; DBG.mode = 'engraving'; if (m !== 'engraving') setDebugMode(m); }
  dirty = true; loop();
}
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
darkQ.addEventListener?.('change', applyTheme);

/* ---------- качество графики ---------- */
let qSamples = 0, qSum = 0, lastFrameAt = 0;
function applyQuality() {
  const low = QUALITY === 'low' || (QUALITY === 'auto' && autoLow);
  renderer.setPixelRatio(low ? 1 : pixelRatio());
  if (renderer.shadowMap.enabled === low) {
    renderer.shadowMap.enabled = !low;
    scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { m.needsUpdate = true; }); });
  }
  box.dataset.quality = low ? 'low' : 'high';
  resize();
}
let autoLow = false;
// «авто»: если ~60 кадров подряд идут медленнее 30 кадров в секунду, упрощаем картинку
let slowRun = 0;
function autoQuality(cost) {
  const now = performance.now(), dt = lastFrameAt ? now - lastFrameAt : 0;
  lastFrameAt = now;
  if (QUALITY !== 'auto' || autoLow || REDUCE) return;
  // очень слабое устройство: сама отрисовка кадра дольше 50 мс пять раз подряд — упрощаем сразу,
  // не дожидаясь 60 кадров (такие кадры идут реже 4 в секунду и ниже не попали бы в замер)
  if (cost > 50) { if (++slowRun >= 5) { autoLow = true; applyQuality(); return; } } else slowRun = 0;
  if (!dt || dt > 250) return;
  qSum += dt; qSamples++;
  if (qSamples >= 60) { if (qSum / qSamples > 33) { autoLow = true; applyQuality(); } qSamples = 0; qSum = 0; }
}

/* ---------- размер и цикл ---------- */
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  const sc = (h * renderer.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  dustMat.uniforms.uScale.value = sparkMat.uniforms.uScale.value = sc;
  // перерисовать сразу: иначе после смены размера холст на один кадр пустой (заметно при «перелёте» из заставки)
  if (sceneReady) { updateCamera(typeof window.treeProgress === 'number' ? window.treeProgress : 0, clock.getElapsedTime()); renderer.render(scene, camera); }
  dirty = true; loop();
}
let sceneReady = false;

let visible = true, dirty = true, lastP = -1, raf = 0;
const clock = new THREE.Clock();
function frame() {
  raf = 0;
  const p = typeof window.treeProgress === 'number' ? window.treeProgress : 0;
  const time = REDUCE ? 0 : clock.getElapsedTime();
  const moving = stepParams() || Math.abs(user.tAz - user.az) > 1e-4 || Math.abs(user.tEl - user.el) > 1e-4 || Math.abs(user.tZoom - user.zoom) > 1e-4 || user.vAz !== 0;
  if (!REDUCE || p !== lastP || dirty || moving) {
    const t0 = performance.now();
    U.uTime.value = time;
    updateTree(p, time);
    updateCamera(p, time);
    renderer.render(scene, camera);
    DBG.frames++;
    lastP = p; dirty = false;
    autoQuality(performance.now() - t0);
  }
  if (visible && !document.hidden && (!REDUCE || moving || prmDirty)) loop();
}
let stopped = false;
function loop() { if (!raf && !stopped) raf = requestAnimationFrame(frame); }

new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) loop(); }).observe(box);
document.addEventListener('visibilitychange', loop);
addEventListener('scroll', loop, { passive: true });

resize();
applyTheme();
if (QUALITY === 'low' || WEAK) applyQuality(); else box.dataset.quality = 'high';
updateTree(0, 0); updateCamera(0, 0);
// шейдеры собираются параллельно и не замораживают страницу
try { await renderer.compileAsync(scene, camera); } catch (e) { renderer.compile(scene, camera); }
await idle();
renderer.render(scene, camera);
box.classList.add('ready');
sceneReady = true;
if (loadEl) loadEl.classList.add('done');
window.tree3dReady = true;


/* ---------- режим «Под капотом»: отладочные материалы ----------
   Собираются только при первом выборе режима, поэтому обычная гравюра не дорожает.
   aHeat у инстансов: ветви — глубина ветвления и время появления, листья — время раскрытия,
   плоды — 1 (это проценты). Чем позже часть дерева выросла, тем больше в ней сложного процента. */
const BP_PARTS = [bMesh, jMesh, lMesh, fMesh, sMesh, flMesh];
function heatAttrs() {
  const maxD = Math.max(...branches.map(b => b.d)) || 1;
  const segHeat = new Float32Array(segs.length);
  segs.forEach((sg, i) => { const b = branches[sg.bi]; segHeat[i] = clamp(0.5 * b.d / maxD + 0.5 * b.t0 / TT); });
  bGeo.setAttribute('aHeat', new THREE.InstancedBufferAttribute(segHeat, 1));
  jMesh.geometry.setAttribute('aHeat', new THREE.InstancedBufferAttribute(segHeat, 1));
  const leafHeat = new Float32Array(leaves.length);
  leaves.forEach((l, i) => { leafHeat[i] = clamp(l.tA / TT); });
  lGeo.setAttribute('aHeat', new THREE.InstancedBufferAttribute(leafHeat, 1));
  const one = new Float32Array(fruits.length).fill(1);
  cGeo.setAttribute('aHeat', new THREE.InstancedBufferAttribute(one, 1));
  stemGeo.setAttribute('aHeat', new THREE.InstancedBufferAttribute(one, 1));
}
// raw = true: значения уходят в свой шейдер без перевода в линейное пространство (там нет sRGB-кодирования на выходе)
function cssCol(name, fb, raw) { const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim(); return new THREE.Color().setStyle(v || fb, raw ? THREE.LinearSRGBColorSpace : THREE.SRGBColorSpace); }
const HEAT_VS = `
in float aHeat;
out float vH;
out vec2 vUv;
void main() {
  vH = aHeat; vUv = uv;
  vec4 p = vec4(position, 1.0);
#ifdef USE_INSTANCING
  p = instanceMatrix * p;
#endif
  gl_Position = projectionMatrix * modelViewMatrix * p;
}`;
const HEAT_FS = `
precision highp float;
uniform sampler2D uMap;
uniform float uUseMap;
uniform vec3 uC0, uC1, uC2, uC3;
in float vH;
in vec2 vUv;
out vec4 fragColor;
vec3 ramp(float t) {
  t = clamp(t, 0.0, 1.0);
  if (t < 0.34) return mix(uC0, uC1, t / 0.34);
  if (t < 0.67) return mix(uC1, uC2, (t - 0.34) / 0.33);
  return mix(uC2, uC3, (t - 0.67) / 0.33);
}
void main() {
  if (uUseMap > 0.5 && texture(uMap, vUv).a < 0.5) discard;
  fragColor = vec4(ramp(vH), 1.0);
}`;
function heatMat(map) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, side: THREE.DoubleSide,
    uniforms: { uMap: { value: map || null }, uUseMap: { value: map ? 1 : 0 },
      uC0: { value: cssCol('--bp-h0', '#2c5d7c', true) }, uC1: { value: cssCol('--bp-h1', '#3f8f7a', true) },
      uC2: { value: cssCol('--bp-h2', '#d9a441', true) }, uC3: { value: cssCol('--bp-h3', '#c2412a', true) } },
    vertexShader: HEAT_VS, fragmentShader: HEAT_FS
  });
}
function buildDebugMats() {
  heatAttrs();
  const ink = cssCol('--ink', '#1c2820'), em = cssCol('--em', '#2b5738'), am = cssCol('--am', '#cf4422'), mut = cssCol('--mut', '#6b6a5c');
  const wire = c => new THREE.MeshBasicMaterial({ color: c, wireframe: true });
  const wBark = wire(ink), wLeaf = wire(em), wFruit = wire(am), wRest = wire(mut);
  wRest.transparent = true; wRest.opacity = 0.35;
  const hBark = heatMat(null), hLeaf = heatMat(leafTex), hFruit = heatMat(null);
  const hRest = new THREE.MeshBasicMaterial({ color: mut, transparent: true, opacity: 0.25 });
  const pick = (o, m) => o === lMesh || o === flMesh ? m.leaf : o === fMesh || o === sMesh ? m.fruit : BP_PARTS.includes(o) ? m.bark : m.rest;
  return {
    wireframe: o => pick(o, { bark: wBark, leaf: wLeaf, fruit: wFruit, rest: wRest }),
    heatmap: o => pick(o, { bark: hBark, leaf: hLeaf, fruit: hFruit, rest: hRest }),
    all: [wBark, wLeaf, wFruit, wRest, hBark, hLeaf, hFruit, hRest]
  };
}
function restoreMats() {
  scene.traverse(o => { if (o.userData.bpMat) { o.material = o.userData.bpMat; delete o.userData.bpMat; } });
  for (const o of DBG.hidden) o.visible = true;
  DBG.hidden.length = 0;
}
// возвращает null или текст ошибки сборки шейдера (тогда сцена уже вернулась к гравюре)
function setDebugMode(mode) {
  if (!['engraving', 'wireframe', 'heatmap'].includes(mode)) mode = 'engraving';
  if (!sceneReady) return 'not-ready';
  restoreMats();
  DBG.mode = 'engraving';
  if (mode !== 'engraving') {
    if (!DBG.mats) DBG.mats = buildDebugMats();
    const pick = DBG.mats[mode];
    scene.traverse(o => {
      if (o.isPoints || o.isSprite || o === pulse || o.name === "grass") { if (o.visible) { o.visible = false; DBG.hidden.push(o); } return; }
      if (o.isMesh && !o.material.isShadowMaterial) { o.userData.bpMat = o.material; o.material = pick(o); }
    });
    // ошибки GLSL ловим сами: без вывода в консоль и с откатом на гравюру
    let err = null;
    const prev = renderer.debug.onShaderError;
    renderer.debug.onShaderError = (gl, program, vs, fs) => {
      err = (gl.getShaderInfoLog(vs) || '') + (gl.getShaderInfoLog(fs) || '') + (gl.getProgramInfoLog(program) || '') || 'link error';
    };
    try { renderer.compile(scene, camera); } catch (e) { err = String(e && e.message || e); }
    renderer.debug.onShaderError = prev;
    if (err) {
      restoreMats();
      for (const m of DBG.mats.all) m.dispose();
      DBG.mats = null;
      dirty = true; loop();
      return err.trim();
    }
    DBG.mode = mode;
  }
  dirty = true; loop();
  return null;
}

/* ---------- управление: вращение, приближение, API ---------- */
const clampZoom = z => clamp(z, 0.62, 1.5);
if (ORBIT) {
  const pts = new Map();
  let pinch0 = 0, zoom0 = 1, lx = 0, ly = 0, lt = 0;
  canvas.style.touchAction = 'pan-y';
  canvas.addEventListener('pointerdown', e => {
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zoom0 = user.tZoom; }
    user.drag = true; user.vAz = 0; lx = e.clientX; ly = e.clientY; lt = performance.now();
    box.classList.add('grab');
  });
  canvas.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) {
      const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch0) user.tZoom = clampZoom(zoom0 * pinch0 / d);
    } else {
      const dx = e.clientX - lx, dy = e.clientY - ly, now = performance.now();
      if (Math.abs(dx) > Math.abs(dy) * 0.6 || e.pointerType === 'mouse') {
        try { canvas.setPointerCapture(e.pointerId); } catch (er) {}
        user.tAz -= dx * 0.006; user.tEl = clamp(user.tEl + dy * 0.003, -0.25, 0.6);
        user.vAz = -dx * 0.006 * Math.min(1, 16 / Math.max(1, now - lt));
      }
      lx = e.clientX; ly = e.clientY; lt = now;
    }
    loop();
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = 0; if (!pts.size) { user.drag = false; box.classList.remove('grab'); loop(); } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('lostpointercapture', up);
  // колесо прокручивает страницу; приближение — колесом с Ctrl или жестом «щипок» на тачпаде
  canvas.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); user.tZoom = clampZoom(user.tZoom * Math.exp(e.deltaY * 0.01)); loop(); }, { passive: false });
  canvas.addEventListener('dblclick', () => window.tree3d.resetView());
}
window.tree3d = {
  setParams(o) {
    for (const k in PRM_LIM) if (typeof o[k] === 'number' && Number.isFinite(o[k])) PRM_T[k] = clamp(o[k], PRM_LIM[k][0], PRM_LIM[k][1]);
    if (!treeShown) Object.assign(PRM, PRM_T);
    prmDirty = true; loop();
  },
  rotateBy(a) { user.tAz += a; loop(); },
  zoomBy(f) { user.tZoom = clampZoom(user.tZoom * f); loop(); },
  resetView() { user.tAz = user.tEl = 0; user.tZoom = 1; user.vAz = 0; loop(); },
  setQuality(q) { QUALITY = ['high', 'low'].includes(q) ? q : 'auto'; autoLow = false; const st = readStore(); st.q3d = QUALITY; try { localStorage.setItem('kbs', JSON.stringify(st)); } catch (e) {} applyQuality(); loop(); },
  get quality() { return QUALITY; },
  get effectiveQuality() { return box.dataset.quality; },
  wake() { dirty = true; loop(); },
  setDebugMode,
  get debugMode() { return DBG.mode; },
  // снимок для панели «Под капотом»: заполняет переданный объект, новых объектов не создаёт
  debugInfo(o) {
    const p = typeof window.treeProgress === 'number' ? window.treeProgress : 0;
    o.frames = DBG.frames; o.mode = DBG.mode;
    o.w = canvas.width; o.h = canvas.height; o.dpr = renderer.getPixelRatio();
    o.nSeg = segs.length; o.nLeaf = leaves.length; o.nFruit = fruits.length;
    o.progress = p; o.grow = growth(p) / TTF; o.time = U.uTime.value;
    o.az = user.az; o.el = user.el; o.zoom = user.zoom;
    o.thick = PRM.thick; o.leaves = PRM.leaves; o.crown = PRM.crown; o.fruits = PRM.fruits; o.glow = PRM.glow;
    o.quality = box.dataset.quality || QUALITY; o.reduce = REDUCE; o.three = THREE.REVISION;
    return o;
  }
};
let treeShown = false;
requestAnimationFrame(() => { treeShown = true; });
window.dispatchEvent(new Event('tree3d:ready'));
// остановить и освободить видеопамять (заставка на главной закрывается)
window.tree3dStop = () => {
  stopped = true; visible = false;
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  renderer.dispose();
  renderer.forceContextLoss();
};
loop();
