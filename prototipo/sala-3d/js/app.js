(function () {
'use strict';
const CARDS = window.TAROT_CARDS, N = CARDS.length;
const $ = s => document.querySelector(s);
const qs = new URLSearchParams(location.search);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const owned = new Set(window.TAROT_OWNED);
let demoAll = false;
const unlocked = i => demoAll || owned.has(i);
const mod = (a, n) => ((a % n) + n) % n;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = t => 1 - Math.pow(1 - t, 3);

/* ------------------------------------------------------------------ UI */
const el = { app: $('#app'), canvas: $('#stage'), state: $('#state'), name: $('#name'), en: $('#en'), count: $('#count'), bar: $('#bar'),
  live: $('#live'), loading: $('#loading'), sheet: $('#sheet') };
const roman = c => c.num ? c.num + ' · ' : '';

function updateProgress() {
  const t = demoAll ? N : owned.size;
  el.count.textContent = demoAll ? 'Viendo las 25' : 'Tienes ' + t + ' de ' + N;
  el.bar.style.width = (t / N * 100) + '%';
}

function updateDock(i) {
  const c = CARDS[i], open = unlocked(i), n = String(i + 1).padStart(2, '0');
  el.state.textContent = (open ? 'En tu colección' : 'Por descubrir') + ' · ' + n + ' / ' + N;
  el.name.innerHTML = open ? (c.num ? '<span class="r">' + c.num + '</span>' : '') + c.es : 'Carta bloqueada';
  el.en.textContent = open ? c.en : '';
  $('#open').textContent = open ? 'Ver carta' : 'Ver detalle';
  el.live.textContent = open ? 'Carta ' + (i + 1) + ' de ' + N + ': ' + c.es : 'Carta ' + (i + 1) + ' de ' + N + ': bloqueada';
}

/* --------------------------------------------------------------- WebGL */
let renderer;
try {
  if (!window.THREE) throw 0;
  renderer = new THREE.WebGLRenderer({ canvas: el.canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) { renderer = null; }
if (!renderer) return fallback();

const THREE_ = THREE;
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.setClearColor(0xF3F2F2, 1);
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xF3F2F2, 13, 32);
const camera = new THREE.PerspectiveCamera(38, 1, .1, 80);
const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);

/* ---------------------------------------------------- Pintura en canvas */
function rng(seed) { let a = seed; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; };
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function gold(x, x0, y0, x1, y1) {
  const g = x.createLinearGradient(x0, y0, x1, y1);
  [[0, '#8A6A1F'], [.22, '#E9CF78'], [.45, '#C9A227'], [.7, '#F3DF97'], [1, '#7A5A16']].forEach(s => g.addColorStop(s[0], s[1]));
  return g;
}
function wash(x, cx, cy, r, color, alpha, rnd, n) {
  for (let k = 0; k < n; k++) {
    const ox = cx + (rnd() - .5) * r * 1.0, oy = cy + (rnd() - .5) * r * .8, rr = r * (.4 + rnd() * .5);
    const g = x.createRadialGradient(ox, oy, 0, ox, oy, rr);
    g.addColorStop(0, rgba(color, alpha)); g.addColorStop(.6, rgba(color, alpha * .55)); g.addColorStop(1, rgba(color, 0));
    x.fillStyle = g; x.fillRect(ox - rr, oy - rr, rr * 2, rr * 2);
  }
}
const star = r => 'M0 ' + -r + 'Q0 0 ' + r + ' 0Q0 0 0 ' + r + 'Q0 0 ' + -r + ' 0Q0 0 0 ' + -r + 'Z';
function drawStar(x, px, py, r, fill) { x.save(); x.translate(px, py); x.fillStyle = fill; x.fill(new Path2D(star(r))); x.restore(); }
function drawMoon(x, px, py, r, fill) { x.save(); x.translate(px, py); x.fillStyle = fill; x.fill(new Path2D('M0 ' + -r + 'A' + r + ' ' + r + ' 0 1 1 0 ' + r + 'A' + r * .72 + ' ' + r + ' 0 1 0 0 ' + -r + 'Z')); x.restore(); }
function drawRays(x, cx, cy, a, b, n, w) {
  x.lineWidth = w; x.lineCap = 'round';
  for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, bb = i % 2 ? b * .8 : b; x.beginPath(); x.moveTo(cx + a * Math.cos(t), cy + a * Math.sin(t)); x.lineTo(cx + bb * Math.cos(t), cy + bb * Math.sin(t)); x.stroke(); }
}
function tex(c, opts) {
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = (opts && opts.aniso) || 1;
  if (opts && opts.repeat) t.wrapS = THREE.RepeatWrapping;
  return t;
}

/* Pared curva: 8 arcos, con sol, luna y estrellas */
function paintWall() {
  const W = 4096, H = 768, [c, x] = mk(W, H), r = rng(7);
  const bg = x.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(.5, '#F7F6F6'); bg.addColorStop(1, '#E8E7E8');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  const cols = ['#91BBCB', '#A3AAC6', '#AF8F9E', '#91BBCB', '#A3AAC6'];
  for (let k = 0; k < 18; k++) wash(x, r() * W, 40 + r() * 460, 90 + r() * 170, cols[k % 5], .05 + r() * .06, r, 9);
  const arch = (cx, k) => {
    const rad = 178, top = 250, cy = top + rad;
    x.save();
    const glow = x.createLinearGradient(0, top, 0, H); glow.addColorStop(0, 'rgba(255,255,255,.75)'); glow.addColorStop(1, 'rgba(255,255,255,.1)');
    x.fillStyle = glow; x.beginPath(); x.moveTo(cx - rad, H); x.lineTo(cx - rad, cy); x.arc(cx, cy, rad, Math.PI, 0); x.lineTo(cx + rad, H); x.closePath(); x.fill();
    [[rad, 7], [rad - 22, 2.5]].forEach(p => {
      x.strokeStyle = gold(x, cx - rad, top, cx + rad, H); x.lineWidth = p[1];
      x.beginPath(); x.moveTo(cx - p[0], H); x.lineTo(cx - p[0], cy); x.arc(cx, cy, p[0], Math.PI, 0); x.lineTo(cx + p[0], H); x.stroke();
    });
    const g = gold(x, cx - 70, cy - 70, cx + 70, cy + 70); x.fillStyle = g; x.strokeStyle = g;
    if (k === 0) { x.beginPath(); x.arc(cx, cy - 10, 56, 0, 7); x.fill(); drawRays(x, cx, cy - 10, 74, 128, 56, 2.4); }
    else if (k === 1 || k === 7) drawMoon(x, cx, cy - 10, 60, g);
    else if (k === 2 || k === 6) { drawStar(x, cx, cy - 40, 32, g); drawStar(x, cx - 60, cy + 30, 18, g); drawStar(x, cx + 56, cy + 12, 14, g); }
    else { x.lineWidth = 2.4; [60, 84].forEach(q => { x.beginPath(); x.arc(cx, cy - 10, q, 0, 7); x.stroke(); }); x.setLineDash([2, 12]); x.beginPath(); x.arc(cx, cy - 10, 108, 0, 7); x.stroke(); x.setLineDash([]); drawStar(x, cx + 60, cy - 70, 14, g); }
    x.restore();
  };
  for (let k = 0; k < 8; k++) { const cx = (2048 + k * 512) % W; [-W, 0, W].forEach(o => { if (cx + o > -300 && cx + o < W + 300) arch(cx + o, k); }); }
  for (let k = 0; k < 46; k++) { x.globalAlpha = .4 + r() * .5; drawStar(x, r() * W, 30 + r() * 420, 6 + r() * 10, gold(x, 0, 0, 40, 40)); }
  x.globalAlpha = 1;
  x.fillStyle = gold(x, 0, 0, W, 0); x.fillRect(0, H - 5, W, 5);
  return c;
}

/* Piso: anillos, rayos y estrellas en oro sobre blanco */
function paintFloor() {
  const S = 2048, u = S / 26, [c, x] = mk(S, S), r = rng(3), m = S / 2;
  const bg = x.createRadialGradient(m, m, 0, m, m, m);
  bg.addColorStop(0, '#FFFFFF'); bg.addColorStop(.55, '#F6F5F5'); bg.addColorStop(1, '#E6E5E6');
  x.fillStyle = bg; x.fillRect(0, 0, S, S);
  [['#91BBCB', .1], ['#A3AAC6', .1], ['#AF8F9E', .09]].forEach((p, i) => { for (let k = 0; k < 5; k++) { const t = r() * 7, d = (6 + r() * 5) * u; wash(x, m + Math.cos(t) * d, m + Math.sin(t) * d, 150 + r() * 130, p[0], p[1], r, 7); } });
  x.strokeStyle = gold(x, 0, 0, S, S); x.lineCap = 'round';
  [[1.7, 3], [2.8, 2.2], [4.2, 3], [5.8, 2.2], [7.6, 2.6], [9.6, 2]].forEach(p => { x.lineWidth = p[1]; x.beginPath(); x.arc(m, m, p[0] * u, 0, 7); x.stroke(); });
  x.lineWidth = 1.6; x.globalAlpha = .55;
  for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; x.beginPath(); x.moveTo(m + 1.9 * u * Math.cos(t), m + 1.9 * u * Math.sin(t)); x.lineTo(m + 12.5 * u * Math.cos(t), m + 12.5 * u * Math.sin(t)); x.stroke(); }
  x.globalAlpha = 1;
  const g = gold(x, 0, 0, S, S);
  for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2 + Math.PI / 8; drawStar(x, m + 5.0 * u * Math.cos(t), m + 5.0 * u * Math.sin(t), 20, g); }
  return c;
}
function paintDots(radiusFrac, dash, w) {
  const [c, x] = mk(1024, 1024);
  x.strokeStyle = gold(x, 0, 0, 1024, 1024); x.lineWidth = w; x.lineCap = 'round'; x.setLineDash(dash);
  x.beginPath(); x.arc(512, 512, 512 * radiusFrac, 0, 7); x.stroke();
  return c;
}
function paintSparkle() {
  const [c, x] = mk(64, 64), g = x.createRadialGradient(32, 32, 0, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,244,190,1)'); g.addColorStop(.25, 'rgba(233,207,120,.55)'); g.addColorStop(1, 'rgba(201,162,39,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  x.fillStyle = '#E9CF78'; x.fill(new Path2D('M32 4Q32 32 60 32Q32 32 32 60Q32 32 4 32Q32 32 32 4Z'));
  return c;
}
function paintShadow() {
  const [c, x] = mk(128, 64), g = x.createRadialGradient(64, 32, 0, 64, 32, 62);
  g.addColorStop(0, 'rgba(39,55,88,.42)'); g.addColorStop(1, 'rgba(39,55,88,0)');
  x.save(); x.scale(1, .5); x.fillStyle = g; x.fillRect(0, 0, 128, 128); x.restore();
  return c;
}
function paintSun() {
  const [c, x] = mk(512, 512), g = gold(x, 100, 100, 412, 412);
  x.fillStyle = g; x.strokeStyle = g; x.beginPath(); x.arc(256, 256, 96, 0, 7); x.fill(); drawRays(x, 256, 256, 124, 230, 40, 4);
  return c;
}
function paintMoon() {
  const [c, x] = mk(512, 512); drawMoon(x, 270, 256, 190, gold(x, 60, 60, 450, 450)); return c;
}
function cardBack() {
  const [c, x] = mk(512, 864);
  x.beginPath(); x.roundRect ? x.roundRect(0, 0, 512, 864, 30) : x.rect(0, 0, 512, 864); x.clip();
  const g = x.createLinearGradient(0, 0, 150, 864); g.addColorStop(0, '#6C6787'); g.addColorStop(1, '#8E7793'); x.fillStyle = g; x.fillRect(0, 0, 512, 864);
  x.strokeStyle = gold(x, 0, 0, 512, 864); x.lineWidth = 10; x.strokeRect(5, 5, 502, 854);
  x.lineWidth = 3; x.strokeRect(30, 30, 452, 804);
  x.fillStyle = x.strokeStyle; x.beginPath(); x.arc(256, 432, 70, 0, 7); x.stroke(); x.lineWidth = 4; drawRays(x, 256, 432, 96, 190, 28, 4);
  [[70, 70], [442, 70], [70, 794], [442, 794]].forEach(p => drawStar(x, p[0], p[1], 20, x.strokeStyle));
  return c;
}
function cardLocked() {
  const [c, x] = mk(512, 864);
  x.beginPath(); x.roundRect ? x.roundRect(0, 0, 512, 864, 30) : x.rect(0, 0, 512, 864); x.clip();
  const g = x.createLinearGradient(0, 0, 100, 864); g.addColorStop(0, '#AEB5D0'); g.addColorStop(1, '#96A0C2'); x.fillStyle = g; x.fillRect(0, 0, 512, 864);
  x.strokeStyle = '#B8934A'; x.lineWidth = 8; x.strokeRect(4, 4, 504, 856);
  x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineCap = 'round'; x.setLineDash([2, 16]); x.beginPath(); x.arc(256, 432, 130, 0, 7); x.stroke(); x.setLineDash([]);
  drawMoon(x, 262, 432, 84, '#fff');
  return c;
}

/* ---------------------------------------------------------- La sala */
const wall = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 12, 96, 1, true),
  new THREE.MeshBasicMaterial({ map: tex(paintWall(), { repeat: true, aniso: maxAniso }), side: THREE.BackSide }));
wall.position.set(0, 6, 3); scene.add(wall);

const floorMap = tex(paintFloor(), { aniso: maxAniso });
const floor = new THREE.Mesh(new THREE.CircleGeometry(13, 96), new THREE.MeshBasicMaterial({ map: floorMap }));
floor.rotation.x = -Math.PI / 2; scene.add(floor);

const rings = [[5, .88, [2, 14], 5, .12], [7, .93, [1, 10], 4, -.07]].map(p => {
  const m = new THREE.Mesh(new THREE.CircleGeometry(p[0], 96), new THREE.MeshBasicMaterial({ map: tex(paintDots(p[1], p[2], p[3]), { aniso: maxAniso }), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = .012; m.userData.speed = p[4]; scene.add(m); return m;
});

/* Arcos dorados con volumen (para la paralaje) */
const goldTex = (() => { const [c, x] = mk(256, 4); const g = x.createLinearGradient(0, 0, 256, 0); [[0, '#8A6A1F'], [.25, '#F3DF97'], [.5, '#C9A227'], [.75, '#F3DF97'], [1, '#8A6A1F']].forEach(s => g.addColorStop(s[0], s[1])); x.fillStyle = g; x.fillRect(0, 0, 256, 4); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; })();
const goldMat = new THREE.MeshBasicMaterial({ map: goldTex });
function archMesh(w, h, rad) {
  const pts = [], R = w / 2;
  pts.push(new THREE.Vector3(-R, 0, 0), new THREE.Vector3(-R, h - R, 0));
  for (let i = 1; i < 48; i++) { const t = Math.PI - i / 48 * Math.PI; pts.push(new THREE.Vector3(R * Math.cos(t), h - R + R * Math.sin(t), 0)); }
  pts.push(new THREE.Vector3(R, h - R, 0), new THREE.Vector3(R, 0, 0));
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 200, rad, 6, false);
  return new THREE.Mesh(g, goldMat);
}
const props = new THREE.Group(); scene.add(props);
[[-3.9, -3.2, 3.0, 6.6], [3.9, -3.2, 3.0, 6.6], [0, -5.2, 4.8, 7.8]].forEach(p => {
  const a = archMesh(p[2], p[3], .035); a.position.set(p[0], 0, p[1]); props.add(a);
  const b = archMesh(p[2] - .32, p[3] - .16, .014); b.position.set(p[0], 0, p[1]); props.add(b);
});
const sunTex = tex(paintSun()), moonTex = tex(paintMoon());
const sun = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: sunTex, transparent: true, depthWrite: false }));
sun.position.set(3.9, 4.8, -3.4); props.add(sun);
const moon = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: moonTex, transparent: true, depthWrite: false }));
moon.position.set(-3.9, 4.8, -3.4); props.add(moon);

/* Polvo dorado */
const PN = 70, pPos = new Float32Array(PN * 3), pSeed = [];
{ const r = rng(11); for (let i = 0; i < PN; i++) { pPos[i * 3] = (r() - .5) * 13; pPos[i * 3 + 1] = r() * 7; pPos[i * 3 + 2] = -6 + r() * 12; pSeed.push(r() * 6.28); } }
const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pPos.slice(), 3));
const dust = new THREE.Points(pGeo, new THREE.PointsMaterial({ map: tex(paintSparkle()), size: .2, transparent: true, depthWrite: false, opacity: .9 }));
scene.add(dust);

/* ---------------------------------------------------------- Las cartas */
const CW = 1.8, CH = CW * 201 / 119, BASE = .38;
const planeGeo = new THREE.PlaneGeometry(CW, CH);
const shadowGeo = new THREE.PlaneGeometry(CW * 1.5, CW * .7), shadowTex = tex(paintShadow());
const vert = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const frag = 'uniform sampler2D map;uniform float uAlpha,uSheen,uGlow;varying vec2 vUv;void main(){vec4 c=texture2D(map,vUv);if(c.a<.04)discard;float lum=dot(c.rgb,vec3(.299,.587,.114));float band=smoothstep(.17,0.,abs(vUv.x*.8+vUv.y*.6-uSheen));float g=smoothstep(.55,.8,lum)*step(0.,c.r-c.b+.1);c.rgb+=band*uGlow*(.22+.6*g)*vec3(1.,.95,.78);gl_FragColor=vec4(c.rgb,c.a*uAlpha);}';
const backTex = tex(cardBack(), { aniso: 2 }), lockedTex = tex(cardLocked(), { aniso: 2 });
const faceMat = t => new THREE.ShaderMaterial({ uniforms: { map: { value: t }, uAlpha: { value: 1 }, uSheen: { value: -1 }, uGlow: { value: .5 } }, vertexShader: vert, fragmentShader: frag, transparent: true });

const cards = CARDS.map((data, i) => {
  const g = new THREE.Group();
  const front = new THREE.Mesh(planeGeo, faceMat(unlocked(i) ? backTex : lockedTex)); front.userData.i = i;
  const back = new THREE.Mesh(planeGeo, faceMat(backTex)); back.rotation.y = Math.PI; back.position.z = -.004;
  g.add(front, back); scene.add(g);
  const sh = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; scene.add(sh);
  return { i, g, front, back, sh, art: null, loading: false, flip: 0, d: 99 };
});

const queue = [];
function loadArt(c) {
  if (c.art || c.loading) return; c.loading = true;
  const img = new Image();
  img.onload = () => {
    const [cv, x] = mk(512, 864); x.drawImage(img, 0, 0, 512, 864);
    c.art = tex(cv, { aniso: maxAniso }); c.loading = false; refreshFace(c);
    if (!firstArt) { firstArt = true; el.loading.classList.add('done'); }
  };
  img.onerror = () => { c.loading = false; };
  img.src = 'cards/' + CARDS[c.i].file + '.svg';
}
let firstArt = false;
function refreshFace(c) {
  c.front.material.uniforms.map.value = unlocked(c.i) ? (c.art || backTex) : lockedTex;
}
function ensureAround(center) {
  for (let o = -4; o <= 4; o++) { const c = cards[mod(center + o, N)]; if (unlocked(c.i)) loadArt(c); }
}

/* ------------------------------------------------------------- Estado */
let pos = clamp(+qs.get('c') || 12, 1, N) - 1, target = pos;
let rate = 6.5, shuffling = false, dragging = false, dragStart = 0, dragMoved = 0, dragT0 = 0, lastX = 0, vel = 0;
let detail = null, f = 0, fTarget = 0, tiltX = 0, tiltY = 0, tiltTX = 0, tiltTY = 0, revealT = 1, active = -1;
let aspect = 1, wide = false, camBaseZ = 10, sway = { x: 0, y: 0 }, swayT = { x: 0, y: 0 }, boost = 0;

function setActive(i) {
  if (i === active) return; active = i; updateDock(i); ensureAround(i);
}
function wrapD(i) { return mod(i - pos + N / 2, N) - N / 2; }

function layout(d) {
  const ad = Math.abs(d), sg = Math.sign(d) || 1;
  const x = sg * (2.05 * Math.min(ad, 1) + 1.25 * clamp(ad - 1, 0, 1) + .9 * clamp(ad - 2, 0, 1.5));
  const z = -(.6 * Math.min(ad, 1) + .55 * clamp(ad - 1, 0, 2.5));
  const ry = -sg * (.62 * Math.min(ad, 1) + .16 * clamp(ad - 1, 0, 2));
  const s = 1.08 - .13 * Math.min(ad, 1) - .06 * clamp(ad - 1, 0, 2.5);
  const a = 1 - smooth(2.6, 3.6, ad);
  return { x, z, ry, s, a };
}

function detailTarget() {
  const dz = 4.2, dist = camera.position.z - dz, vh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * dist, vw = vh * aspect;
  const hf = wide ? .68 : .33, vx = wide ? .27 : .5, vy = wide ? .5 : .25;
  return { x: camera.position.x + (vx - .5) * vw, y: 1.95 + (.5 - vy) * vh, z: dz, s: hf * vh / CH };
}

/* ------------------------------------------------------- Tamaño/cámara */
function fit() {
  const w = el.app.clientWidth, h = el.app.clientHeight;
  renderer.setSize(w, h, false); aspect = w / h; wide = aspect > 1.1;
  camera.aspect = aspect;
  const visH = Math.max(3.55 / aspect, 6.2);
  camBaseZ = visH / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
  camera.updateProjectionMatrix();
}
addEventListener('resize', fit); fit();

/* ------------------------------------------------------------ Entrada */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(ev) {
  const r = el.canvas.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(cards.filter(c => c.g.visible).map(c => c.front), false);
  return hits.length ? hits[0].object.userData.i : -1;
}
el.canvas.addEventListener('pointerdown', ev => {
  el.canvas.setPointerCapture(ev.pointerId); dragging = true; dragMoved = 0; dragStart = ev.clientX; lastX = ev.clientX; dragT0 = performance.now(); vel = 0;
  if (!detail) { shuffling = false; target = pos; }
});
el.canvas.addEventListener('pointermove', ev => {
  const r = el.canvas.getBoundingClientRect();
  if (!dragging) { if (!reduce && !detail) { swayT.x = ((ev.clientX - r.left) / r.width - .5) * .7; swayT.y = ((ev.clientY - r.top) / r.height - .5) * -.3; } return; }
  const dx = ev.clientX - lastX; lastX = ev.clientX; dragMoved += Math.abs(dx);
  if (detail) { tiltTY = clamp(tiltTY + dx * .008, -.9, .9); tiltTX = clamp(tiltTX + (ev.movementY || 0) * .004, -.3, .3); return; }
  const k = dx / (r.width * (wide ? .12 : .4)); target -= k; pos = target; vel = vel * .6 + k * .4;
});
function endDrag(ev) {
  if (!dragging) return; dragging = false;
  if (detail) { tiltTX = 0; tiltTY = 0; return; }
  if (dragMoved < 8 && performance.now() - dragT0 < 450) {
    const i = pick(ev);
    if (i >= 0) { const d = Math.round(wrapD(i)); if (d === 0) openDetail(i); else target = Math.round(pos) + d; rate = 6.5; return; }
  }
  target = Math.round(pos - vel * 5); rate = 6.5;
}
el.canvas.addEventListener('pointerup', endDrag); el.canvas.addEventListener('pointercancel', endDrag);
let wheelAcc = 0, wheelT = 0;
el.canvas.addEventListener('wheel', ev => {
  if (detail) return; ev.preventDefault();
  const dlt = Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY; wheelAcc += dlt;
  if (performance.now() - wheelT > 160 && Math.abs(wheelAcc) > 30) { go(Math.sign(wheelAcc)); wheelAcc = 0; wheelT = performance.now(); }
}, { passive: false });

function go(n) { if (detail) return; shuffling = false; rate = 6.5; target = Math.round(target) + n; }
$('#prev').onclick = () => go(-1); $('#next').onclick = () => go(1);
$('#open').onclick = () => openDetail(mod(Math.round(pos), N));
$('#shuffle').onclick = () => {
  if (detail) return;
  const steps = 14 + Math.floor(Math.random() * N); target = Math.round(pos) + steps; shuffling = true; rate = reduce ? 40 : 2.1; boost = 1;
};
$('#demo').onclick = ev => {
  demoAll = !demoAll; ev.currentTarget.setAttribute('aria-pressed', demoAll); ev.currentTarget.textContent = demoAll ? 'Ver mis cartas' : 'Ver las 25';
  cards.forEach(refreshFace); updateProgress(); updateDock(active); ensureAround(active);
};
addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && detail) return closeDetail();
  if (detail) { if (ev.key === 'Tab') trapTab(ev); return; }
  if (ev.key === 'ArrowLeft') go(-1); else if (ev.key === 'ArrowRight') go(1);
  else if ((ev.key === 'Enter' || ev.key === ' ') && ev.target === el.canvas) { ev.preventDefault(); openDetail(mod(Math.round(pos), N)); }
});

/* ------------------------------------------------------------ Detalle */
let opener = null;
function fillSheet(i) {
  const c = CARDS[i], open = unlocked(i);
  $('#sKind').textContent = open ? c.kind : 'Carta ' + String(i + 1).padStart(2, '0') + ' de ' + N;
  $('#sTitle').innerHTML = open ? (c.num ? '<span class="r">' + c.num + '</span>' : '') + c.es : 'Aún no es tuya';
  $('#sEn').textContent = open ? c.en : '';
  $('#sMsg').textContent = open ? c.msg : 'Escanea el QR de tu orgonita y esta carta se revelará aquí, con su mensaje.';
  $('#sKw').innerHTML = open ? c.kw.map(k => '<li>' + k + '</li>').join('') : '';
  $('#sPrimary').textContent = open ? 'Volver a las cartas' : 'Simular escaneo del QR';
  $('#sSecondary').textContent = open ? 'Déjate elegir otra' : 'Volver a las cartas';
  $('#sPrimary').onclick = open ? closeDetail : () => { owned.add(i); const k = cards[i]; refreshFace(k); loadArt(k); revealT = 0; k.flip = 1; updateProgress(); fillSheet(i); updateDock(i); };
  $('#sSecondary').onclick = open ? () => { closeDetail(); setTimeout(() => $('#shuffle').click(), 500); } : closeDetail;
}
function openDetail(i) {
  if (detail !== null) return; opener = document.activeElement;
  detail = i; fTarget = 1; shuffling = false; target = Math.round(pos);
  const c = cards[i]; c.flip = unlocked(i) ? 1 : 0; revealT = 0; tiltTX = tiltTY = 0;
  fillSheet(i); el.app.classList.add('is-detail');
  ['.top', '.dock', '.demo'].forEach(s => $(s).setAttribute('inert', ''));
  setTimeout(() => $('#close').focus({ preventScroll: true }), 350);
  if (reduce) { f = 1; c.flip = 0; revealT = 1; }
}
function closeDetail() {
  if (detail === null) return;
  fTarget = 0; el.app.classList.remove('is-detail');
  ['.top', '.dock', '.demo'].forEach(s => $(s).removeAttribute('inert'));
  tiltTX = tiltTY = 0; const k = cards[detail]; k.flip = 0; detail = null; revealT = 1;
  if (opener && opener.focus) opener.focus({ preventScroll: true });
}
$('#close').onclick = closeDetail;
function trapTab(ev) {
  const f_ = [...document.querySelectorAll('#close,#sheet button')].filter(b => b.offsetParent !== null || b.id === 'close');
  const first = f_[0], last = f_[f_.length - 1];
  if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
  else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
}

/* ------------------------------------------------------------- Bucle */
let last = performance.now(), time = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
  /* carrusel */
  if (dragging && !detail) pos = target; else pos += (target - pos) * (1 - Math.exp(-dt * rate));
  if (shuffling && Math.abs(target - pos) < .03) { shuffling = false; rate = 6.5; target = pos = Math.round(target); setTimeout(() => openDetail(mod(Math.round(pos), N)), reduce ? 0 : 450); }
  setActive(mod(Math.round(pos), N));
  f += (fTarget - f) * (1 - Math.exp(-dt * (reduce ? 40 : 5.5))); if (Math.abs(fTarget - f) < .001) f = fTarget;
  const e = f;
  /* cámara con leve paralaje */
  sway.x += (swayT.x - sway.x) * (1 - Math.exp(-dt * 2)); sway.y += (swayT.y - sway.y) * (1 - Math.exp(-dt * 2));
  const idle = reduce ? 0 : Math.sin(time * .35) * .12;
  const dolly = boost * .6;
  camera.position.set(sway.x * .6 + idle, 2.9 + sway.y * .4, camBaseZ + dolly);
  camera.lookAt(sway.x * .2, 1.4, 0);
  boost = Math.max(0, boost - dt * .5);
  const dT = detailTarget();
  tiltX += (tiltTX - tiltX) * (1 - Math.exp(-dt * 6)); tiltY += (tiltTY - tiltY) * (1 - Math.exp(-dt * 6));
  if (revealT < 1) revealT = Math.min(1, revealT + dt / .95);
  cards.forEach(c => {
    const d = wrapD(c.i), L = layout(d); c.d = d;
    const isDet = detail === c.i;
    let a = L.a * (detail !== null && !isDet ? 1 - .9 * e : 1);
    const vis = a > .01 || isDet;
    c.g.visible = c.sh.visible = vis; if (!vis) return;
    const bob = reduce ? 0 : Math.sin(time * .9 + c.i * 1.7) * .05 * (1 - e);
    let px = L.x, py = BASE + CH / 2 + bob, pz = L.z, ry = L.ry, s = L.s;
    if (isDet) {
      const k = ease(e); px += (dT.x - px) * k; py += (dT.y - py) * k; pz += (dT.z - pz) * k; s += (dT.s - s) * k; ry = ry * (1 - k) + tiltY * k;
    }
    const fl = c.flip ? (1 - ease(revealT)) * Math.PI : 0;
    c.g.position.set(px, py, pz); c.g.rotation.set(isDet ? tiltX * e : 0, ry + fl, 0); c.g.scale.setScalar(s);
    const sheen = isDet ? .5 + tiltY * .9 + (1 - revealT) * 0 + (reduce ? 0 : Math.sin(time * .9) * .12) + ease(revealT) * 0 : (reduce ? -1 : .5 + Math.sin(time * .45 + c.i) * .7);
    const glow = isDet ? .65 : (Math.abs(d) < .6 ? .5 : .3);
    [c.front, c.back].forEach(m => { const u = m.material.uniforms; u.uAlpha.value = a; u.uSheen.value = sheen; u.uGlow.value = glow; });
    c.sh.position.set(px, .014, pz + .1); c.sh.scale.setScalar(s * (1 - (isDet ? e : 0) * .0)); c.sh.material.opacity = a * .8 * (isDet ? 1 - e : 1) * (1 - bob * 2);
  });
  /* ambiente */
  if (!reduce) {
    rings.forEach(r => r.rotation.z += r.userData.speed * dt * (1 + boost * 6));
    sun.rotation.z += dt * .05; moon.position.y = 4.8 + Math.sin(time * .5) * .08;
    const p = pGeo.attributes.position; const sp = 1 + boost * 5;
    for (let i = 0; i < PN; i++) { let y = pPos[i * 3 + 1] + (time * .12 * sp + pSeed[i]) % 7; p.array[i * 3] = pPos[i * 3] + Math.sin(time * .3 + pSeed[i]) * .25; p.array[i * 3 + 1] = (y % 7); p.array[i * 3 + 2] = pPos[i * 3 + 2]; }
    p.needsUpdate = true;
  }
  renderer.render(scene, camera);
}

/* ------------------------------------------------------------- Inicio */
updateProgress(); setActive(mod(Math.round(pos), N));
requestAnimationFrame(frame);
setTimeout(() => el.loading.classList.add('done'), 2500);
if (qs.get('d')) setTimeout(() => openDetail(mod(Math.round(pos), N)), 600);
if (qs.get('all')) $('#demo').click();
window.__sala = { go, openDetail, closeDetail, cards };

/* -------------------------------------------------- Respaldo sin WebGL */
function fallback() {
  el.app.classList.add('nogl'); updateProgress();
  $('#strip').innerHTML = CARDS.map((c, i) => unlocked(i)
    ? '<figure><img src="cards/' + c.file + '.svg" alt="' + c.es + ', ' + c.en + '" loading="lazy"></figure>'
    : '<figure><div class="lock" role="img" aria-label="Carta bloqueada"></div></figure>').join('');
  updateDock(11);
  $('#prev').onclick = () => $('#strip').scrollBy({ left: -200, behavior: 'smooth' });
  $('#next').onclick = () => $('#strip').scrollBy({ left: 200, behavior: 'smooth' });
  $('#open').hidden = true; $('#shuffle').hidden = true;
}
})();
