import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const C = { grass: '#a3c585', grass2: '#86ad6c', sand: '#f3dfba', cliff: '#c9966c', sea: '#74b9bf', shallow: '#a5d8d4', sky: '#fbe6d8', cream: '#fff8ef', navy: '#1f2a37', orange: '#c2551f', orange2: '#e58a55', gold: '#f2b84b', wood: '#a9714b', leaf: '#5f9464', stone: '#d9d2c6', white: '#ffffff', skin: '#f3c9a5', glass: '#9fd0dc' };
const mats = {}, M = c => mats[c] ??= new THREE.MeshLambertMaterial({ color: c, flatShading: true });
const mesh = (g, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(g, M(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
const box = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z);
const cyl = (r1, r2, h, c, x, y, z, n = 10) => mesh(new THREE.CylinderGeometry(r1, r2, h, n), c, x, y + h / 2, z);
const ball = (r, c, x, y, z, d = 1) => mesh(new THREE.IcosahedronGeometry(r, d), c, x, y, z);
const G = (...k) => { const g = new THREE.Group(); k.length && g.add(...k); return g; };

// Real coast lines, made simple (longitude, latitude).
const TW = [[121.54,25.29],[121.75,25.16],[122,25.01],[121.83,24.86],[121.83,24.58],[121.62,24.15],[121.6,23.95],[121.5,23.5],[121.4,23.15],[121.2,22.8],[121,22.6],[120.9,22.35],[120.87,22.05],[120.85,21.9],[120.72,21.95],[120.69,22.15],[120.6,22.37],[120.4,22.48],[120.27,22.6],[120.2,22.8],[120.06,23.05],[120.12,23.3],[120.15,23.6],[120.2,23.8],[120.4,24.05],[120.52,24.3],[120.65,24.5],[120.85,24.72],[120.98,24.9],[121.1,25.06],[121.35,25.14],[121.45,25.25]].map(([a, b]) => [(a - 121) * 8.04, -(b - 23.6) * 6.5]);
const US = [[-124.7,48.4],[-122.8,49],[-95,49],[-89.5,48],[-84.5,46.5],[-82.5,45.3],[-82.5,42],[-79,43.2],[-76.5,44],[-74.7,45],[-70.5,46],[-69,47.4],[-67,45],[-70,43.2],[-70,41.7],[-74,40.6],[-75.5,37.5],[-76,35.3],[-78,33.9],[-81.2,31.7],[-80.1,26.8],[-80.6,25.2],[-81.8,26.2],[-82.8,28.5],[-84,30],[-89,30.2],[-90,29.1],[-94,29.6],[-97.2,27.7],[-97.4,26],[-99.3,27],[-101.5,29.7],[-103.2,29],[-104.8,30.5],[-106.5,31.8],[-111,31.3],[-114.8,32.5],[-117.1,32.5],[-118.5,34],[-120.6,34.6],[-121.9,36.6],[-123.8,39.2],[-124.3,42],[-124,46]].map(([a, b]) => [(a + 96) * .46, -(b - 38.5) * .6]);
const inside = (p, x, z) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if ((b > z) !== (d > z) && x < (c - a) * (z - b) / (d - b) + a) r = !r; } return r; };
const edge = (p, x, z) => Math.min(...p.map(([a, b], i) => { const [c, d] = p[(i + 1) % p.length], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - t * (c - a), z - b - t * (d - b)); }));
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

function land(pts) {
  const g = new THREE.Group();
  const layer = (h, top, color, bevel, grow) => {
    const s = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
    const m = mesh(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: bevel > 0, bevelThickness: bevel * .6, bevelSize: bevel, bevelOffset: grow, bevelSegments: 1 }), color);
    m.rotation.x = -Math.PI / 2; m.position.y = top - h - bevel * .6; m.castShadow = false; g.add(m); return m;
  };
  layer(.02, -.93, C.shallow, .02, 1.1); layer(1, -.2, C.cliff, .25, .2); layer(.25, -.1, C.sand, .1, .15); layer(.3, 0, C.grass, .12, -.35);
  return g;
}
const tree = (x, z, s = 1) => { const g = G(cyl(.08, .11, .5, C.wood, 0, 0, 0, 6), mesh(new THREE.ConeGeometry(.5, 1, 7), C.leaf, 0, .9, 0), mesh(new THREE.ConeGeometry(.36, .8, 7), C.grass2, 0, 1.4, 0)); g.position.set(x, 0, z); g.scale.setScalar(s); return g; };
const palm = (x, z, s = 1) => { const g = G(cyl(.07, .12, 1.7, C.wood, 0, 0, 0, 6)); for (let i = 0; i < 6; i++) { const l = mesh(new THREE.ConeGeometry(.17, 1.1, 4), C.leaf); l.geometry.translate(0, .55, 0); l.position.y = 1.7; l.rotation.set(0, i * 1.047, -1.95, 'YXZ'); g.add(l); } g.position.set(x, 0, z); g.scale.setScalar(s); return g; };
const mount = (x, z, h, r) => { const a = mesh(new THREE.ConeGeometry(r, h, 6), C.grass2, 0, h / 2, 0), b = mesh(new THREE.ConeGeometry(r * .36, h * .36, 6), C.cream, 0, h * .825, 0); const g = G(a, b); g.position.set(x, 0, z); g.rotation.y = x; return g; };
const roof = (w, h, d, c, y) => { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]); const m = mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), c, 0, y, -d / 2); return m; };
const bubble = (c, x, y, z, s = 1) => { const g = G(box(1.1, .7, .16, c, 0, 0, 0), mesh(new THREE.ConeGeometry(.16, .35, 4), c, -.25, -.12, 0)); g.children[1].rotation.x = Math.PI; for (let i = -1; i < 2; i++) g.add(ball(.08, c === C.orange ? C.white : C.orange, i * .27, .35, .1)); g.position.set(x, y, z); g.scale.setScalar(s); return g; };

// Each building returns { g: group, h: label height, act(t): what moves when you tap it, t goes 0 to 1 }.
const wave = t => Math.sin(t * Math.PI);
const B = {
  school() {
    const cap = G(box(1.7, .12, 1.7, C.navy, 0, .3, 0), cyl(.55, .5, .35, C.navy, 0, 0, 0), box(.05, .55, .05, C.orange, .75, -.2, .75), ball(.12, C.orange, .75, -.2, .75)); cap.position.y = 4;
    const g = G(box(3.6, 1.7, 1.9, C.cream, 0, 0, 0), roof(4, .9, 2.2, C.orange, 1.7), box(1.2, 3.1, 1.3, C.cream, 0, 0, .55), box(1.4, .2, 1.5, C.orange, 0, 3.1, .55), box(.55, .9, .1, C.navy, 0, 0, 1.2), cap);
    const face = cyl(.34, .34, .08, C.white, 0, 0, 0, 16); face.rotation.x = Math.PI / 2; face.position.set(0, 2.45, 1.22); g.add(face, box(.05, .24, .05, C.navy, 0, 2.45, 1.28));
    for (const x of [-1.35, 1.35]) g.add(box(.5, .6, .06, C.glass, x, .65, .96));
    return { g, h: 5.4, act: t => { cap.position.y = 4 + wave(t) * 1.3; cap.rotation.y = t * Math.PI * 4; } };
  },
  chatbot() {
    const head = G(box(1.3, 1, 1, C.navy, 0, 0, 0), ball(.15, C.orange2, -.3, .58, .5), ball(.15, C.orange2, .3, .58, .5), box(.5, .08, .05, C.white, 0, .2, .51), cyl(.04, .04, .4, C.navy, 0, 1, 0), ball(.14, C.orange, 0, 1.5, 0)); head.position.y = 1.9;
    const say = bubble(C.orange, 1.45, 3, .2);
    const g = G(box(2.5, 1.5, 1.8, C.cream, 0, 0, 0), box(2.7, .16, 2, C.wood, 0, 1.5, 0), box(.55, .95, .08, C.wood, -.7, 0, .92), box(1, .65, .08, C.glass, .5, .45, .92), head, say);
    for (let i = 0; i < 5; i++) { const a = box(.52, .08, .8, i % 2 ? C.white : C.orange, -1.04 + i * .52, 1.2, 1.2); a.rotation.x = .4; g.add(a); }
    for (const x of [-.6, .9]) g.add(cyl(.3, .3, .06, C.white, x, .5, 2.2), cyl(.05, .05, .5, C.navy, x, 0, 2.2));
    return { g, h: 4, act: t => { head.rotation.y = Math.sin(t * Math.PI * 4) * .5; say.scale.setScalar(1 + wave(t) * .5); } };
  },
  judge() {
    const cup = G(cyl(.35, .45, .2, C.gold, 0, 0, 0), cyl(.1, .16, .5, C.gold, 0, .2, 0), cyl(.8, .3, 1.1, C.gold, 0, .7, 0, 12)); for (const s of [-1, 1]) { const h = mesh(new THREE.TorusGeometry(.32, .08, 6, 12), C.gold, s * .8, 1.35, 0); cup.add(h); }
    cup.add(ball(.2, C.orange, 0, 1.3, .64)); cup.position.y = 1.5;
    const g = G(box(1.5, 1.5, 1.4, C.navy, 0, 0, 0), box(1.3, 1, 1.4, C.cream, -1.4, 0, 0), box(1.3, .7, 1.4, C.cream, 1.4, 0, 0), box(.14, .75, .06, C.orange, 0, .4, .71), cup);
    return { g, h: 4.4, act: t => { cup.rotation.y = t * Math.PI * 4; cup.position.y = 1.5 + wave(t) * .9; } };
  },
  bell() {
    const bell = G(cyl(.2, .55, .75, C.gold, 0, -.8, 0, 12), cyl(.62, .62, .1, C.gold, 0, -.85, 0, 12), ball(.15, C.orange, 0, -.95, 0)); bell.position.y = 3.7;
    const g = G(cyl(.95, 1.15, 2.4, C.cream, 0, 0, 0, 8), cyl(1.15, 1.15, .18, C.orange, 0, 2.4, 0, 8), mesh(new THREE.ConeGeometry(1.35, .9, 8), C.orange, 0, 4.25, 0), box(.5, .9, .1, C.navy, 0, 0, 1.05), bell);
    for (let i = 0; i < 4; i++) g.add(box(.13, 1.3, .13, C.wood, Math.cos(i * 1.571 + .785) * .95, 2.55, Math.sin(i * 1.571 + .785) * .95));
    const waves = [1, 1.5].map(r => { const m = mesh(new THREE.TorusGeometry(r, .05, 5, 24), C.orange, 0, 3.2, 0); m.rotation.x = Math.PI / 2; m.visible = false; g.add(m); return m; });
    return { g, h: 4.9, act: t => { bell.rotation.z = Math.sin(t * Math.PI * 7) * .7 * (1 - t); waves.forEach((m, i) => { m.visible = t > 0 && t < 1; m.scale.setScalar(1 + ((t * 2 + i * .5) % 1) * .8); }); } };
  },
  stage() {
    const mic = G(cyl(.04, .04, 1, C.navy, 0, 0, 0), ball(.15, C.orange, 0, 1.08, 0)); mic.position.set(.55, .4, .55);
    const g = G(cyl(2, 2.1, .4, C.wood, 0, 0, 0, 14), box(2.8, 1.9, .14, C.navy, 0, .7, -1), box(2.5, 1.6, .06, C.white, 0, .85, -.9), box(1.1, .16, .04, C.orange, -.45, 2.05, -.86), mic);
    for (let i = 0; i < 3; i++) g.add(box(.5, .3 + i * .28, .04, [C.orange2, C.navy, C.orange][i], -.6 + i * .6, 1, -.86));
    const lamps = [-1.6, 1.6].map(x => { const l = mesh(new THREE.ConeGeometry(.7, 2.4, 14, 1, true), C.gold, x * .75, 1.7, 0); l.material = new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, opacity: 0, side: 2, depthWrite: false }); l.castShadow = l.receiveShadow = false; g.add(cyl(.06, .06, 3, C.navy, x, 0, -.8), ball(.2, C.gold, x, 3, -.7), l); return l; });
    return { g, h: 3.9, act: t => { lamps.forEach((l, i) => { l.material.opacity = wave(t) * .5; l.rotation.z = Math.sin(t * 9 + i * 3) * .35; }); mic.position.y = .4 + Math.abs(Math.sin(t * Math.PI * 3)) * .25; } };
  },
  house() {
    const a = bubble(C.orange, -1.1, 2.9, .5), b = bubble(C.white, 1, 3.4, .5);
    const g = G(box(3, 1.6, 2, C.cream, 0, 0, 0), roof(3.4, 1.1, 2.4, C.navy, 1.6), box(.6, 1, .1, C.orange, 0, 0, 1), box(.6, .6, .06, C.glass, -.95, .6, 1), box(.6, .6, .06, C.glass, .95, .6, 1), a, b);
    return { g, h: 4.6, act: t => { a.scale.setScalar(1 + Math.max(0, Math.sin(t * 9)) * .45); b.scale.setScalar(1 + Math.max(0, -Math.sin(t * 9)) * .45); } };
  },
  lab() {
    const gear = G(cyl(.75, .75, .28, C.orange, 0, -.14, 0, 16), cyl(.28, .28, .34, C.white, 0, -.17, 0)); for (let i = 0; i < 8; i++) { const q = box(.3, .28, .3, C.orange, Math.cos(i * .785) * .85, -.14, Math.sin(i * .785) * .85); q.rotation.y = -i * .785; gear.add(q); } const gw = G(gear); gw.rotation.x = Math.PI / 2; gw.position.set(-.6, 3, .2);
    const hook = G(cyl(.03, .03, 1, C.navy, 0, -1, 0), box(.6, .5, .6, C.gold, 0, -1.5, 0)); hook.position.set(0, 4.2, 0); const arm = G(box(3, .16, .2, C.navy, 1, 4.2, 0), hook); arm.position.set(1.9, 0, -.6); hook.position.x = 2;
    const g = G(box(3.2, 1.9, 2.1, C.cream, 0, 0, 0), box(3.4, .2, 2.3, C.navy, 0, 1.9, 0), box(1, 1.2, .08, C.navy, .7, 0, 1.05), box(1.1, .7, .08, C.glass, -.75, .7, 1.05), box(.22, 4.4, .22, C.navy, 1.9, 0, -.6), arm, gw);
    return { g, h: 5, act: t => { gear.rotation.y = t * Math.PI * 3; arm.rotation.y = Math.sin(t * Math.PI) * -1.2; } };
  },
  rocket() {
    const fire = mesh(new THREE.ConeGeometry(.42, 1.4, 8), C.gold, 0, -.6, 0); fire.rotation.x = Math.PI; fire.visible = false;
    const r = G(cyl(.62, .55, 2.3, C.white, 0, 0, 0, 12), mesh(new THREE.ConeGeometry(.62, 1.2, 12), C.orange, 0, 2.9, 0), fire); for (let i = 0; i < 3; i++) { const f = box(.7, .9, .12, C.navy, Math.cos(i * 2.094) * .75, -.15, -Math.sin(i * 2.094) * .75); f.rotation.y = i * 2.094; r.add(f); } const w = cyl(.26, .26, .08, C.glass, 0, 0, 0, 14); w.rotation.x = Math.PI / 2; w.position.set(0, 1.5, .6); r.add(w); r.position.y = .55;
    const g = G(cyl(1.6, 1.8, .4, C.stone, 0, 0, 0, 12), box(.3, 3.6, .3, C.orange2, -1.35, .3, -.4), box(.9, .14, .2, C.orange2, -.95, 2.6, -.4), r);
    return { g, h: 5, act: t => { fire.visible = t > 0 && t < 1; fire.scale.y = 1 + Math.sin(t * 90) * .2; r.position.y = .55 + wave(t) * 4.5; r.position.x = Math.sin(t * 60) * .03; } };
  },
};

function plane() {
  const g = G(), b = mesh(new THREE.CapsuleGeometry(.42, 1.7, 4, 10), C.white); b.rotation.x = Math.PI / 2;
  const prop = box(1.1, .12, .06, C.navy, 0, -.06, 1.42);
  g.add(b, box(3.4, .1, .7, C.orange, 0, .05, .15), box(1.3, .08, .4, C.orange, 0, .1, -1.15), box(.08, .7, .5, C.orange, 0, .1, -1.2), box(.5, .3, .6, C.navy, 0, .3, .45), prop);
  g.userData.prop = prop; return g;
}

export function createWorld(canvas, { reduce, onPick, onSea }) {
  const small = innerWidth < 700, renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(C.sky); scene.fog = new THREE.Fog(C.sky, 55, 130);
  const cam = new THREE.PerspectiveCamera(38, 1, .5, 300);
  const ctl = new OrbitControls(cam, canvas); Object.assign(ctl, { enablePan: false, enableDamping: true, minPolarAngle: .35, maxPolarAngle: 1.3, rotateSpeed: .6 });
  scene.add(new THREE.HemisphereLight('#fff6ea', '#a8bfae', 2.1));
  const sun = new THREE.DirectionalLight('#fff0d8', 2.3); sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 }); sun.shadow.bias = -.0008; sun.shadow.normalBias = .04; scene.add(sun, sun.target);
  const sea = new THREE.Mesh(new THREE.CircleGeometry(200, 48), M(C.sea)); sea.rotation.x = -Math.PI / 2; sea.position.set(32, -1, 0); sea.receiveShadow = true; scene.add(sea);

  const isl = {
    tw: { pts: TW, x: 0, pad: [0, 3], spots: { school: [2.4, -7], chatbot: [-2.2, -2.7], judge: [1.8, -1.1], bell: [-4, 2.6], stage: [-2.6, 6.3] } },
    us: { pts: US, x: 66, pad: [-7.4, 1.6], spots: { house: [-8.6, -3], lab: [-1, -.6], rocket: [6.4, -1.2] } },
  };
  const stops = {};
  for (const k in isl) {
    const I = isl[k]; I.g = G(land(I.pts)); I.g.position.x = I.x; scene.add(I.g);
    for (const s in I.spots) { const [x, z] = I.spots[s], b = B[s](); b.g.position.set(x, 0, z); b.g.scale.setScalar(k === 'tw' ? .82 : .85); b.h *= .82; b.g.rotation.y = k === 'tw' ? .5 : .1; I.g.add(b.g); b.base = b.g.scale.x; b.pos = new THREE.Vector3(I.x + x, 0, z); b.isl = k; b.g.traverse(o => o.userData.at = s); stops[s] = b; }
    const p = cyl(1.75, 1.75, .06, C.stone, I.pad[0], 0, I.pad[1], 20); p.castShadow = false; I.g.add(p);
    const free = (x, z, r) => Math.hypot(x - I.pad[0] - 1, z - I.pad[1] - 1.7) > 1.1 + r && inside(I.pts, x, z) && edge(I.pts, x, z) > .75 && Math.hypot(x - I.pad[0], z - I.pad[1]) > 1.6 + r && Object.values(I.spots).every(([a, b]) => Math.hypot(x - a, z - b) > 1.9 + r);
    I.free = free;
    const hills = k === 'tw' ? [[3.4, -3.6, 2.4, 1.3], [4.2, -2.1, 1.7, .9], [3.1, 1.2, 1.9, 1], [4.6, -5, 1.5, .8]] : [[-5, -3.6, 2.3, 1.3], [-4.6, -1.6, 1.7, 1], [-4.4, -5, 1.6, .9]];
    hills.forEach(h => I.g.add(mount(...h)));
    I.trees = []; for (let n = 0, i = 0; n < (k === 'tw' ? 17 : 24) && i < 900; i++) { const a = I.pts, x = -14 + rnd() * 28, z = -12 + rnd() * 24; if (free(x, z, .25) && hills.every(h => Math.hypot(x - h[0], z - h[1]) > h[3] + .4) && I.trees.every(t => Math.hypot(x - t[0], z - t[1]) > .9)) { I.trees.push([x, z]); I.g.add((k === 'us' && (x < -6 || z > 3)) ? palm(x, z, .7 + rnd() * .3) : tree(x, z, .6 + rnd() * .45)); I.g.children.at(-1).userData.tree = 1; n++; } }
    I.hills = hills;
  }
  const clouds = []; for (let i = 0; i < 9; i++) { const c = G(ball(1, C.white, 0, 0, 0), ball(.75, C.white, 1, -.12, .1), ball(.65, C.white, -.95, -.15, 0)); c.children.forEach(m => m.castShadow = m.receiveShadow = false); c.position.set(-16 + i * 12, 8 + rnd() * 3, -15 - rnd() * 12); c.scale.setScalar(.8 + rnd() * .8); clouds.push(c); scene.add(c); }

  // People: one Julia, and a crowd that comes later.
  const geo = { body: new THREE.CylinderGeometry(.16, .24, .55, 8).translate(0, .28, 0), head: new THREE.IcosahedronGeometry(.2, 1).translate(0, .75, 0), hair: new THREE.SphereGeometry(.225, 8, 6, 0, 6.3, 0, 1.75).rotateX(-.55).translate(0, .77, -.02) };
  const arm = x => { const g = G(mesh(new THREE.CylinderGeometry(.05, .06, .34, 6).translate(0, -.15, 0), C.orange2), mesh(new THREE.IcosahedronGeometry(.065, 0).translate(0, -.34, 0), C.skin)); g.position.set(x, .52, 0); g.rotation.z = x > 0 ? .35 : -.35; return g; };
  const armL = arm(-.19), armR = arm(.19), eye = x => { const e = mesh(new THREE.SphereGeometry(.028, 8, 6), C.navy, x, .75, .19); e.castShadow = false; return e; };
  const smile = mesh(new THREE.TorusGeometry(.06, .013, 5, 10, Math.PI), C.navy, 0, .69, .185); smile.rotation.z = Math.PI; smile.castShadow = false;
  const hat = G(mesh(new THREE.CylinderGeometry(.36, .36, .035, 18), C.sand, 0, .9, -.02), mesh(new THREE.CylinderGeometry(.17, .21, .17, 12), C.sand, 0, .92 + .08, -.02), mesh(new THREE.CylinderGeometry(.213, .218, .05, 12), C.orange, 0, .94, -.02));
  const hero = G(mesh(geo.body, C.orange), mesh(geo.head, C.skin), mesh(geo.hair, C.navy), box(.3, .42, .1, C.navy, 0, .42, -.19), armL, armR, eye(-.075), eye(.075), smile, hat); hero.scale.setScalar(1.8);
  const mark = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 224; const x = c.getContext('2d'); x.fillStyle = C.orange; x.beginPath(); x.roundRect(8, 8, 496, 150, 75); x.fill(); x.beginPath(); x.moveTo(216, 150); x.lineTo(296, 150); x.lineTo(256, 214); x.fill(); x.fillStyle = '#fff'; x.font = 'bold 104px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Julia', 256, 86); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, fog: false, depthTest: false })); m.scale.set(1.15, .5, 1); return m; })(); hero.add(mark); scene.add(hero);
  const N = 46, crowd = [], im = ['body', 'head', 'hair'].map(k => { const m = new THREE.InstancedMesh(geo[k], new THREE.MeshLambertMaterial({ flatShading: true }), N); m.castShadow = true; m.frustumCulled = false; m.visible = false; scene.add(m); return m; });
  const shirts = [C.orange, C.navy, C.white, C.orange2, C.gold, C.leaf].map(c => new THREE.Color(c)), hairs = [C.navy, '#4a3328', '#2c2220'].map(c => new THREE.Color(c)), skin = new THREE.Color(C.skin);
  for (let i = 0; crowd.length < N && i < 5000; i++) { const T = isl.tw, x = -8 + rnd() * 16, z = -11 + rnd() * 22; if (T.free(x, z, -.25) && T.hills.every(h => Math.hypot(x - h[0], z - h[1]) > h[3] + .2) && T.trees.every(t => Math.hypot(x - t[0], z - t[1]) > .5) && crowd.every(c => Math.hypot(x - c.x, z - c.z) > .6)) { const j = crowd.length; crowd.push({ x, z, r: rnd() * 6.28, d: Math.hypot(x - T.pad[0], z - T.pad[1]) * .16, p: rnd() * 6 }); im[0].setColorAt(j, shirts[j % 6]); im[1].setColorAt(j, skin); im[2].setColorAt(j, hairs[j % 3]); } }
  im.forEach(m => m.count = crowd.length);
  let crowdOn = false, crowdT = 0;

  const air = plane(); scene.add(air);
  const padPos = k => new THREE.Vector3(isl[k].x + isl[k].pad[0], .5, isl[k].pad[1]);
  const heroHome = k => padPos(k).add(new THREE.Vector3(1, -.44, 1.7));
  air.position.copy(padPos('tw')); air.rotation.y = 1.2; hero.position.copy(heroHome('tw'));

  // Small animation helper.
  const jobs = new Set(), ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  const tween = (sec, fn, key) => new Promise(done => { if (key) for (const j of jobs) if (j.key === key) { jobs.delete(j); j.done(); } if (reduce) sec = Math.min(sec, .01); jobs.add({ t: 0, sec, fn, done, key }); });

  let where = 'tw', W = 1, H = 1, shift = [0, 0], list = [], tags = [], paused = false, moving = false, atHome = true, headroom = 125;
  const setShift = (x, y) => { shift = [x, y]; (x || y) ? cam.setViewOffset(W, H, x, y, W, H) : cam.clearViewOffset(); };
  const dir = (az, pol) => new THREE.Vector3(Math.sin(pol) * Math.sin(az), Math.cos(pol), Math.sin(pol) * Math.cos(az));
  function overviewPose(k) {
    const I = isl[k], wide = W / H > 1, az = k === 'tw' ? (wide ? .95 : .3) : (wide ? .12 : .95), v = dir(az, wide ? .82 : .72);
    const tgt = new THREE.Vector3(I.x + (k === 'tw' ? -.3 : .3), 0, 0), c = cam.clone(); c.clearViewOffset(); c.aspect = W / H; c.updateProjectionMatrix();
    const pts = [...I.pts.map(([x, z]) => new THREE.Vector3(I.x + x, -.5, z)), ...Object.keys(I.spots).map(s => stops[s].pos.clone().setY(stops[s].h + 1))];
    const top = 1 - 2 * headroom / H, bot = -1 + 2 * 120 / H; let d = 16, off = 0, side = 0;
    for (; d < 90; d += .5) { c.position.copy(tgt).addScaledVector(v, d); c.lookAt(tgt); c.updateMatrixWorld(); const q = pts.map(p => p.clone().project(c)), xs = q.map(p => p.x), ys = q.map(p => p.y), hi = Math.max(...ys), lo = Math.min(...ys); if (Math.max(...xs) - Math.min(...xs) < (wide ? 1.84 : 1.62) && hi - lo < top - bot) { off = ((top + bot) / 2 - (hi + lo) / 2) * H / 2; side = (Math.max(...xs) + Math.min(...xs)) / 2 * W / 2; break; } }
    return { pos: c.position.clone(), tgt, shift: [side, off] };
  }
  function goto(p, sec) {
    const a = cam.position.clone(), b = ctl.target.clone(), s = [...shift]; moving = true; ctl.enabled = false;
    return tween(sec, t => { const e = ease(t); cam.position.lerpVectors(a, p.pos, e); ctl.target.lerpVectors(b, p.tgt, e); setShift(s[0] + (p.shift[0] - s[0]) * e, s[1] + (p.shift[1] - s[1]) * e); if (t === 1) { moving = false; ctl.enabled = true; } }, 'cam');
  }
  const overview = (sec = 1.1) => { atHome = true; walk(heroHome(where)); return goto(overviewPose(where), sec); };
  function walk(to) { const a = hero.position.clone(), n = Math.max(2, Math.round(a.distanceTo(to) / 1.4)); if (a.distanceTo(to) < .05) return; hero.rotation.y = Math.atan2(to.x - a.x, to.z - a.z); return tween(1, t => { hero.position.lerpVectors(a, to, t); hero.position.y = .06 + Math.abs(Math.sin(t * Math.PI * n)) * .5; if (t === 1) hero.rotation.y = where === 'tw' ? .6 : .15; }, 'hero'); }

  async function visit(at, card) {
    const b = stops[at], wide = W > 700, az = b.isl === 'tw' ? .3 : .2; atHome = false;
    const tgt = b.pos.clone().setY(b.h * .42), dist = wide ? 14 : 15.5;
    walk(b.pos.clone().add(new THREE.Vector3(at === 'judge' ? -1.3 : 1.55, .06, 2)));
    const sh = wide ? [(card.offsetWidth + 24) / 2, 0] : [0, card.offsetHeight / 2 - 20];
    goto({ pos: tgt.clone().addScaledVector(dir(az, 1.12), dist), tgt, shift: sh }, 1.15);
    await tween(.8, () => {}, 'wait');
    tween(1.7, t => { b.act(t === 1 ? 0 : t); const k = b.base * (1 + Math.sin(Math.min(1, t * 2.6) * Math.PI) * .09); b.g.scale.set(b.base * 2 - k, k, b.base * 2 - k); }, 'act' + at);
    await tween(.35, () => {}, 'wait');
  }
  async function fly(to, room = 125) {
    const a = padPos(where), b = padPos(to), s = Math.sign(b.x - a.x); atHome = false;
    goto(overviewPose(where), .7); await walk(a.clone().setY(.06)); hero.visible = false;
    const path = new THREE.CatmullRomCurve3([a, a.clone().add(new THREE.Vector3(s * 5, 3.5, 2)), a.clone().lerp(b, .5).setY(9).setZ(4), b.clone().add(new THREE.Vector3(-s * 6, 4, 2)), b]);
    const r0 = air.rotation.y, cs = cam.position.clone(), ts = ctl.target.clone(), s0 = [...shift], end = (headroom = room, overviewPose(to)), look = new THREE.Vector3(); moving = true; ctl.enabled = false;
    await tween(4.6, t => {
      const e = t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; path.getPointAt(e, air.position); path.getTangentAt(e, look);
      const g = Math.min(1, t * 6), yaw = Math.atan2(look.x, look.z); air.rotation.set(-Math.asin(look.y) * g * (t > .97 ? (1 - t) / .03 : 1), r0 + (((yaw - r0 + 9.4248) % 6.2832) - 3.1416) * g, Math.sin(t * 9) * .12 * wave(t), 'YXZ');
      const chase = air.position.clone().add(new THREE.Vector3(-s * 4, 6, 19)), i = Math.min(1, t / .3), o = Math.max(0, (t - .62) / .38), E = ease(i), O = ease(o);
      cam.position.copy(cs).lerp(chase, E).lerp(end.pos, O); ctl.target.copy(ts).lerp(air.position, E).lerp(end.tgt, O);
      setShift(s0[0] * (1 - E) + end.shift[0] * O, s0[1] * (1 - E) + end.shift[1] * O); if (t === 1) { moving = false; ctl.enabled = true; }
    }, 'cam');
    where = to; hero.position.copy(b).setY(.06); hero.visible = true; atHome = true; await walk(heroHome(to));
  }
  // Opening (deck cover): a clean island with only the explorer and the plane. She hops in, then waves.
  async function intro() {
    const p = overviewPose('tw'), keep = new Set([isl.tw.g.children[0], ...isl.tw.g.children.filter(o => o.userData.tree && Math.hypot(o.position.x, o.position.z - 1) > 6)]);
    isl.tw.g.children.forEach(o => o.visible = keep.has(o)); atHome = false; ctl.enabled = false; clouds.forEach(c => c.visible = false);
    const f = dir(.95, 1.02), mid = new THREE.Vector3(.2, 0, 1.4), side = new THREE.Vector3(Math.cos(.95), 0, -Math.sin(.95));
    const at = d => p.tgt.clone().addScaledVector(f, d), end = { pos: at(34), tgt: p.tgt.clone(), shift: [0, -88] };
    air.scale.setScalar(1.7); air.position.copy(mid).addScaledVector(side, 5.2).setY(.8); air.rotation.set(0, .95 - .75, 0);
    hero.scale.setScalar(5.6); const to = mid.clone().addScaledVector(side, -1), from = to.clone().addScaledVector(side, -6.2);
    hero.position.copy(from).setY(.06); hero.rotation.y = .95 + 1.2; cam.position.copy(at(42)); ctl.target.copy(end.tgt); setShift(...end.shift);
    goto(end, 1.7);
    await tween(1.35, t => { hero.position.lerpVectors(from, to, t); hero.position.y = .06 + Math.abs(Math.sin(t * Math.PI * 4)) * .8; hero.rotation.y = .95 + 1.2 * (1 - Math.max(0, (t - .75) / .25)); }, 'hero');
    await tween(1.6, t => { armR.rotation.z = .35 + (2.35 + Math.sin(t * Math.PI * 6) * .35) * Math.min(1, t * 6); }, 'hero');
  }
  async function reset() { where = 'tw'; headroom = 125; await overview(1); }
  function setCrowd(on) { crowdOn = on; crowdT = reduce && on ? 99 : 0; im.forEach(m => m.visible = on); return on ? tween(2.4, () => {}, 'wait') : 0; }

  const ray = new THREE.Raycaster(), pt = new THREE.Vector2(); let down = null;
  const pick = e => { pt.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(pt, cam); return ray.intersectObjects(list.map(s => stops[s].g), true)[0]?.object.userData.at; };
  canvas.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
  canvas.addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 7) return; const s = pick(e); s ? onPick(s) : onSea(); });
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) canvas.classList.toggle('hit', !!pick(e)); });

  function size() { W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); if (atHome && !moving) { const p = overviewPose(where); cam.position.copy(p.pos); ctl.target.copy(p.tgt); setShift(...p.shift); } else setShift(...shift); ctl.minDistance = 8; ctl.maxDistance = 75; }
  addEventListener('resize', size); size();

  const o = new THREE.Object3D(), v = new THREE.Vector3(); let last = performance.now(), time = 0;
  function frame(now) { const dt = Math.min(.1, (now - last) / 1000); last = now; if (!paused) { tick(dt); draw(); } }
  function tick(dt) {
    time += dt;
    for (const j of [...jobs]) { if (!jobs.has(j)) continue; j.t = Math.min(1, j.t + dt / j.sec); j.fn(j.t); if (j.t === 1) { jobs.delete(j); j.done(); } }
    air.userData.prop.rotation.z += dt * (hero.visible ? 1.5 : 30); mark.position.y = 1.42 + Math.sin(time * 3) * .03;
    clouds.forEach((c, i) => { c.position.x += dt * (.15 + i % 3 * .06); if (c.position.x > 100) c.position.x = -24; });
    if (crowdOn) { crowdT += dt; crowd.forEach((c, i) => { const t = Math.max(0, Math.min(1, (crowdT - c.d) * 2.2)), k = t === 1 ? 1 : 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; o.position.set(c.x, .03 + (reduce ? 0 : Math.max(0, Math.sin(time * 3 + c.p)) * .14), c.z); o.rotation.y = c.r + Math.sin(time * .6 + c.p) * .5; o.scale.setScalar(Math.max(.001, k * 1.15)); o.updateMatrix(); im.forEach(m => m.setMatrixAt(i, o.matrix)); }); im.forEach(m => m.instanceMatrix.needsUpdate = true); }
  }
  function draw() {
    if (!moving) ctl.update(); cam.lookAt(ctl.target);
    sun.target.position.set(ctl.target.x, 0, 0); sun.position.set(ctl.target.x - 13, 24, 12);
    renderer.render(scene, cam);
    // Labels: put above each building, then push apart if two would touch.
    const L = tags.map((el, i) => { const b = stops[list[i]]; v.copy(b.pos).setY(b.h + .3).project(cam); const w = el.offsetWidth, h = el.offsetHeight; return { el, w, h, x: Math.max(8, Math.min(W - w - 8, (v.x + 1) / 2 * W - w / 2)), y: (1 - v.y) / 2 * H - h - 12 }; }).sort((a, b) => b.y - a.y);
    L.forEach((a, i) => { for (let j = 0; j < i; j++) { const b = L[j]; if (a.x < b.x + b.w + 6 && b.x < a.x + a.w + 6 && a.y < b.y + b.h + 6 && b.y < a.y + a.h + 6) a.y = b.y - a.h - 6; } a.el.style.transform = `translate(${a.x}px,${a.y}px)`; });
  }
  renderer.setAnimationLoop(frame);
  return { setStops(l, t) { list = l; tags = t; }, visit, overview, intro, fly, crowd: setCrowd, reset, pause: p => paused = p, step: async (s, dt = .05) => { for (; s > 1e-6; s -= dt) { tick(dt); await null; await null; await null; } draw(); }, info: () => ({ where, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, crowd: crowd.length, jobs: jobs.size }) };
}
