import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const matCache = new Map();
function rimify(m, k) {
  m.defines = { ...m.defines, NOSNOW: '' };
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
      float rimF = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6);
      outgoingLight += (diffuseColor.rgb * 0.55 + vec3(0.08)) * rimF * ${k.toFixed(2)};
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'rim' + k.toFixed(2);
  return m;
}
let _env = null;
export function metalEnv() {
  if (_env) return _env;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 128);
  gr.addColorStop(0, '#3a5c90'); gr.addColorStop(0.4, '#8aa4c0'); gr.addColorStop(0.5, '#d8d0bc'); gr.addColorStop(0.54, '#5a5040'); gr.addColorStop(1, '#2a2418');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 128);
  x.fillStyle = 'rgba(255,255,255,0.9)'; x.beginPath(); x.arc(70, 34, 7, 0, 7); x.fill();
  for (let i = 0; i < 14; i++) { x.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * 0.2})`; x.beginPath(); x.ellipse(Math.random() * 256, 20 + Math.random() * 30, 20 + Math.random() * 30, 5 + Math.random() * 6, 0, 0, 7); x.fill(); }
  _env = new THREE.CanvasTexture(c); _env.mapping = THREE.EquirectangularReflectionMapping; _env.colorSpace = THREE.SRGBColorSpace;
  return _env;
}
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: opts.r ?? 0.75, metalness: opts.m ?? 0, emissive: opts.e || '#000000', emissiveIntensity: opts.ei ?? 1, flatShading: !!opts.flat, side: opts.side ?? THREE.FrontSide, transparent: !!opts.t, opacity: opts.o ?? 1 });
    if (opts.rim) rimify(m, opts.rim === true ? 0.55 : opts.rim);
    if ((opts.m ?? 0) > 0.3 && typeof document !== 'undefined') { m.envMap = metalEnv(); m.envMapIntensity = opts.env ?? 0.6; }
    matCache.set(key, m);
  }
  return matCache.get(key);
}
// tapered tube along a smooth curve (hair strands, straps)
export function strandGeo(pts, r0, r1, radial = 6, segs = 10) {
  const curve = new THREE.CatmullRomCurve3(pts);
  const frames = curve.computeFrenetFrames(segs, false);
  const pos = [], nor = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs; const c = curve.getPointAt(t); const r = r0 + (r1 - r0) * Math.pow(t, 0.8);
    const N = frames.normals[i], B = frames.binormals[i];
    for (let k = 0; k <= radial; k++) {
      const a = (k / radial) * Math.PI * 2; const nx = N.x * Math.cos(a) + B.x * Math.sin(a), ny = N.y * Math.cos(a) + B.y * Math.sin(a), nz = N.z * Math.cos(a) + B.z * Math.sin(a);
      const fl = 0.75 + 0.25 * Math.abs(Math.cos(a)); // slightly flattened ribbon-like strands
      pos.push(c.x + nx * r * fl, c.y + ny * r, c.z + nz * r * fl); nor.push(nx, ny, nz);
    }
  }
  for (let i = 0; i < segs; i++) for (let k = 0; k < radial; k++) { const a = i * (radial + 1) + k, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}
function mesh(geo, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; }
const capsule = (r, l, m, x, y, z) => mesh(new THREE.CapsuleGeometry(r, l, 4, 10), m, x, y, z);
const sphere = (r, m, x, y, z, ws = 14, hs = 10) => mesh(new THREE.SphereGeometry(r, ws, hs), m, x, y, z);
// tapered capsule (rounded ends), r0 top radius, r1 bottom radius, centred like capsule()
function taperGeo(r0, r1, len, seg = 14) {
  const pts = [], n = 6;
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(1e-4, Math.cos(a) * r1), -len / 2 + Math.sin(a) * r1)); }
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(1e-4, Math.cos(a) * r0), len / 2 + Math.sin(a) * r0)); }
  return new THREE.LatheGeometry(pts, seg);
}
const taper = (r0, r1, l, m, x, y, z) => mesh(taperGeo(r0, r1, l), m, x, y, z);
// cloth-like lathe from [r, y] profile, with soft vertical folds below foldY
function clothGeo(profile, seg, sx, sz, foldY = 1e9, foldAmt = 0.05, folds = 7) {
  // LatheGeometry wants bottom-to-top order for outward-facing normals
  if (profile[0][1] > profile[profile.length - 1][1]) profile = profile.slice().reverse();
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x);
    const k = y < foldY ? Math.min(1, (foldY - y) / 0.2) : 0;
    const f = 1 + k * foldAmt * (Math.sin(a * folds) * 0.7 + Math.sin(a * folds * 2.3 + 1) * 0.3);
    p.setXYZ(i, x * f * sx, y, z * f * sz);
  }
  g.computeVertexNormals();
  return g;
}
export { mesh, capsule, sphere, taper };

// ---------------------------------------------------------------- weapons & items
export function makeSword(kind = 'ash') {
  const g = new THREE.Group();
  const light = kind === 'light';
  // diamond-section blade with ridge, tapered point
  const rings = [[0.12, 0.036, 0.011], [0.8, 0.032, 0.01], [0.9, 0.022, 0.007], [0.99, 0.0, 0.0]];
  const pos = [];
  const ringPts = rings.map(([y, w, t]) => [[w, y, 0], [0, y, t], [-w, y, 0], [0, y, -t]]);
  for (let r = 0; r < rings.length - 1; r++) for (let k = 0; k < 4; k++) {
    const a = ringPts[r][k], b = ringPts[r][(k + 1) % 4], c = ringPts[r + 1][k], d = ringPts[r + 1][(k + 1) % 4];
    pos.push(...a, ...b, ...c, ...b, ...d, ...c);
  }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.computeVertexNormals();
  const blade = new THREE.Mesh(bg, mat(light ? '#eef6ff' : '#e4eaf0', { r: 0.18, m: 1, e: light ? '#80c0ff' : '#000000', ei: 0.6, side: THREE.DoubleSide, env: 1.2 }));
  blade.castShadow = true; g.add(blade);
  const gold = mat('#d8aa48', { r: 0.3, m: 1 });
  // curved crossguard
  const guard = mesh(strandGeo([new THREE.Vector3(-0.16, 0.14, 0), new THREE.Vector3(-0.08, 0.1, 0), new THREE.Vector3(0, 0.095, 0), new THREE.Vector3(0.08, 0.1, 0), new THREE.Vector3(0.16, 0.14, 0)], 0.022, 0.022, 6, 12), gold); g.add(guard);
  for (const sd of [-1, 1]) g.add(mesh(new THREE.SphereGeometry(0.028, 10, 8), gold, sd * 0.165, 0.15, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.045, 0.03, 0.05, 10), gold, 0, 0.115, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.024, 0.027, 0.18, 10), mat('#3e2418', { r: 0.8 }), 0, 0, 0));
  for (let i = 0; i < 4; i++) { const w = mesh(new THREE.TorusGeometry(0.027, 0.006, 4, 10), mat('#2a160e', { r: 0.9 }), 0, -0.07 + i * 0.045, 0); w.rotation.x = Math.PI / 2 + 0.25; g.add(w); }
  g.add(mesh(new THREE.SphereGeometry(0.038, 12, 10), gold, 0, -0.1, 0));
  const gem = mesh(new THREE.OctahedronGeometry(0.024), mat('#40c0ff', { e: '#2090ff', ei: 1.4, r: 0.1 }), 0, 0.115, 0.04); g.add(gem);
  const gem2 = gem.clone(); gem2.position.z = -0.04; g.add(gem2);
  g.userData.tipLocal = new THREE.Vector3(0, 0.98, 0); g.userData.baseLocal = new THREE.Vector3(0, 0.15, 0);
  return g;
}
export function makeShield() {
  const g = new THREE.Group();
  const R = 0.6, th = 0.52; const k = R * Math.cos(th);
  const face = new THREE.SphereGeometry(R, 32, 8, 0, Math.PI * 2, 0, th); face.rotateX(Math.PI / 2); face.translate(0, 0, -k);
  const fm = mesh(face, mat('#2f4d96', { r: 0.55, rim: 0.4 })); g.add(fm);
  const back = mesh(new THREE.CircleGeometry(0.3, 32), mat('#6a4428', { r: 0.85 }), 0, 0, 0); back.rotation.y = Math.PI; g.add(back);
  const steel = mat('#b8c0c8', { r: 0.3, m: 1 }), gold = mat('#d8aa48', { r: 0.3, m: 1 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.022, 8, 40), steel); g.add(rim);
  const boss = mesh(new THREE.SphereGeometry(0.065, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), gold, 0, 0, 0.06); boss.rotation.x = Math.PI / 2; g.add(boss);
  // emblem: three wind swirls, following the dome
  const zAt = (r) => Math.sqrt(R * R - r * r) - k + 0.006;
  for (let i = 0; i < 3; i++) {
    const pts = []; for (let j = 0; j <= 14; j++) { const t = j / 14; const a = (i / 3) * Math.PI * 2 + t * 2.2; const r = 0.08 + t * 0.15; pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, zAt(r))); }
    g.add(mesh(strandGeo(pts, 0.018, 0.006, 5, 20), gold));
  }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.add(mesh(new THREE.SphereGeometry(0.014, 6, 5), steel, Math.cos(a) * 0.272, Math.sin(a) * 0.272, zAt(0.272))); }
  return g;
}
export function makeBow() {
  const g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10 - 0.5; pts.push(new THREE.Vector3(0, t * 1.1, -Math.cos(t * Math.PI) * 0.18 + 0.18 * 0.2)); }
  const limb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.02, 5), mat('#6a4428', { r: 0.6 })); limb.castShadow = true; g.add(limb);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.06, 3), mat('#f0f0e0')); string.position.z = 0.04 - 0.18 + 0.04; g.add(string);
  g.userData.string = string;
  g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6), mat('#3a2418'), 0, 0, -0.14));
  return g;
}
export function makeFlute() {
  const g = new THREE.Group();
  const b = mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.42, 10), mat('#8ab8d8', { r: 0.25, m: 0.3, e: '#305070', ei: 0.4 })); b.rotation.z = Math.PI / 2; g.add(b);
  for (let i = 0; i < 5; i++) g.add(mesh(new THREE.SphereGeometry(0.008, 5, 4), mat('#101820'), -0.12 + i * 0.055, 0.02, 0));
  const band = mesh(new THREE.TorusGeometry(0.024, 0.006, 4, 10), mat('#d8b040', { m: 0.8, r: 0.3 }), 0.17, 0, 0); band.rotation.y = Math.PI / 2; g.add(band);
  return g;
}
export function makeArrow() {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.8, 4), mat('#b08858')); shaft.rotation.x = Math.PI / 2; g.add(shaft);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 4), mat('#c0c8d0', { m: 0.8, r: 0.3 })); tip.rotation.x = Math.PI / 2; tip.position.z = 0.44; g.add(tip);
  for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.14), mat('#f0f0f0', { side: THREE.DoubleSide })); f.position.z = -0.34; f.rotation.set(Math.PI / 2, (i / 3) * Math.PI, 0); f.rotation.order = 'YXZ'; g.add(f); }
  return g;
}

// ---------------------------------------------------------------- humanoid
export class Humanoid {
  constructor(o = {}) {
    this.o = o;
    const skin = mat(o.skin || '#f0c8a0', { r: 0.62, rim: 0.45 });
    const top = mat(o.top || '#3657a8', { r: 0.85, rim: true });
    const bottom = mat(o.bottom || '#d8ccb0', { r: 0.9, rim: true });
    const boots = mat(o.boots || '#5a3a24', { r: 0.65, rim: true });
    const hairM = mat(o.hair || '#6a3e22', { r: 0.55, rim: 0.4 });
    const belt = mat(o.belt || '#4a2e1c', { r: 0.6, rim: true });
    this.skinM = skin;
    this.root = new THREE.Group();
    const s = o.scale || 1;
    this.root.scale.setScalar(s);
    this.body = new THREE.Group(); this.body.position.y = 0.86; this.root.add(this.body);
    // hips
    this.hips = new THREE.Group(); this.body.add(this.hips);
    { const hc = capsule(0.13, 0.1, bottom, 0, 0.0, 0); hc.rotation.z = Math.PI / 2; hc.scale.set(1, 1, 0.74); this.hips.add(hc); }
    // legs
    this.legs = [];
    for (const side of [-1, 1]) {
      const leg = new THREE.Group(); leg.position.set(side * 0.1, -0.02, 0); this.hips.add(leg);
      leg.add(taper(0.088, 0.066, 0.27, bottom, 0, -0.2, 0));
      const knee = new THREE.Group(); knee.position.y = -0.42; leg.add(knee);
      knee.add(taper(0.068, 0.056, 0.25, boots, 0, -0.18, 0));
      const foot = sphere(0.07, boots, 0, -0.352, 0.05, 14, 10); foot.scale.set(0.88, 0.62, 1.62); knee.add(foot);
      const sole = mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.022, 14), mat('#2a1a10', { r: 0.9 }), 0, -0.392, 0.05); sole.scale.set(1, 1, 1.9); knee.add(sole);
      // folded boot cuff
      const cuff = mesh(clothGeo([[0.074, -0.03], [0.09, 0.0], [0.096, 0.035], [0.086, 0.045], [0.07, 0.02]], 16, 1, 1, 0.05, 0.06, 5), boots, 0, -0.04, 0); knee.add(cuff);
      this.legs.push({ leg, knee });
    }
    // torso
    this.torso = new THREE.Group(); this.torso.position.y = 0.04; this.body.add(this.torso);
    const belly = o.belly || 1;
    const B = belly;
    if (o.dress) {
      const ch = mesh(clothGeo([[0.0001, 0.53], [0.066, 0.52], [0.15, 0.475], [0.2, 0.43], [0.2, 0.34], [0.175, 0.22], [0.16, 0.12], [0.16, 0.05], [0.0001, 0.04]], 22, B, 0.78 * B), top); this.torso.add(ch);
      const W = o.dressW || 1;
      const sk = mesh(clothGeo([[0.165, 0.14], [0.2, 0.02], [0.27 * W, -0.25], [0.35 * W, -0.56], [0.365 * W, -0.6], [0.33 * W, -0.58]], 26, B, 0.82 * B, 0.0, 0.07, 8), top); sk.material = top.clone(); sk.material.side = THREE.DoubleSide; this.torso.add(sk); this.skirt = sk;
    } else {
      const tu = mesh(clothGeo([[0.0001, 0.53], [0.066, 0.52], [0.15, 0.475], [0.205, 0.43], [0.2, 0.34], [0.178, 0.22], [0.162, 0.12], [0.18, 0.02], [0.225, -0.1], [0.258, -0.2], [0.262, -0.215], [0.2, -0.19], [0.0001, -0.17]], 24, B, 0.78 * B, -0.02, 0.06, 7), top); this.torso.add(tu); this.skirt = null;
      // collar trim
      const col = mesh(new THREE.TorusGeometry(0.095, 0.018, 6, 18), mat(o.belt || '#4a2e1c', { r: 0.7 }), 0, 0.49, 0); col.rotation.x = Math.PI / 2; col.scale.set(1, 0.8, 1); this.torso.add(col);
    }
    const bl = mesh(new THREE.TorusGeometry(0.166 * B, 0.026, 6, 20), belt, 0, 0.1, 0); bl.rotation.x = Math.PI / 2; bl.scale.set(1.0, 0.8, 1.2); this.torso.add(bl);
    this.torso.add(mesh(new THREE.BoxGeometry(0.075, 0.065, 0.025), mat('#d8aa48', { m: 1, r: 0.3 }), 0, 0.1, 0.138 * B));
    // belt pouch
    const pouch = mesh(new THREE.BoxGeometry(0.08, 0.09, 0.05), mat(o.belt || '#4a2e1c', { r: 0.8 }), -0.15 * B, 0.07, 0.09 * B); pouch.rotation.y = -0.6; this.torso.add(pouch);
    if (o.apron) { const ap = mesh(new THREE.BoxGeometry(0.3, 0.55, 0.02), mat(o.apron), 0, 0.05, 0.17 * belly); this.torso.add(ap); }
    if (o.armor) {
      const am = mat(o.armor, { m: 0.85, r: 0.35, rim: 0.3 });
      const ar = mesh(clothGeo([[0.1, 0.5], [0.16, 0.48], [0.218, 0.43], [0.222, 0.32], [0.2, 0.2], [0.182, 0.13], [0.17, 0.12], [0.1, 0.13]], 24, B * 1.0, 0.86 * B), am); this.torso.add(ar);
      for (const sd of [-1, 1]) { const pa = sphere(0.085, am, sd * 0.24, 0.44, 0, 14, 8); pa.scale.set(1.1, 0.7, 1); this.torso.add(pa); }
    }
    // neck & head
    this.torso.add(capsule(0.06, 0.06, skin, 0, 0.5, 0));
    this.head = new THREE.Group(); this.head.position.y = 0.58; this.torso.add(this.head);
    const hd = sphere(0.175, skin, 0, 0.14, 0, 18, 14); hd.scale.set(1, 1.05, 1); this.head.add(hd);
    // ears
    for (const sd of [-1, 1]) { const ear = sphere(0.045, skin, sd * 0.17, 0.13, -0.01, 8, 6); ear.scale.set(0.5, 1, 0.8); this.head.add(ear); }
    // eyes: large, expressive, with lash line and highlights
    const eyeW = mat('#fbfaf6', { r: 0.35 }), eyeB = mat(o.eyes || '#2a2a3a', { r: 0.25 }), pupil = mat('#0c0a10', { r: 0.2 }), lash = mat('#1e1410', { r: 0.6 });
    const hlM = mat('#ffffff', { e: '#ffffff', ei: 1.2 });
    this.eyes = [];
    for (const sd of [-1, 1]) {
      const e = new THREE.Group(); e.position.set(sd * 0.068, 0.138, 0.148); e.rotation.y = sd * 0.32; this.head.add(e);
      const w = sphere(0.04, eyeW, 0, 0, 0, 14, 10); w.scale.set(1, 1.22, 0.42); e.add(w);
      const ir = sphere(0.029, eyeB, 0, -0.004, 0.009, 14, 10); ir.scale.set(1, 1.3, 0.42); e.add(ir);
      const pu = sphere(0.015, pupil, 0, -0.004, 0.016, 10, 8); pu.scale.set(1, 1.3, 0.4); e.add(pu);
      const hl = sphere(0.009, hlM, sd * -0.009, 0.013, 0.02, 6, 4); e.add(hl);
      const hl2 = sphere(0.004, hlM, sd * 0.01, -0.014, 0.02, 5, 3); e.add(hl2);
      const ln = mesh(new THREE.TorusGeometry(0.041, 0.0065, 4, 12, Math.PI), lash, 0, 0.004, 0.006); ln.scale.set(1, 1.25, 0.6); e.add(ln);
      this.eyes.push(e);
      const brow = mesh(strandGeo([new THREE.Vector3(-0.032, -0.004, 0), new THREE.Vector3(0, 0.006, 0.004), new THREE.Vector3(0.032, -0.002, 0)], 0.008, 0.004, 4, 4), hairM, sd * 0.07, 0.21, 0.158); brow.rotation.y = sd * 0.3; brow.rotation.z = -sd * 0.1; this.head.add(brow);
    }
    const nose = sphere(0.018, skin, 0, 0.088, 0.176, 8, 6); nose.scale.set(1, 0.8, 0.8); this.head.add(nose);
    const mouth = mesh(new THREE.TorusGeometry(0.022, 0.0055, 4, 10, Math.PI), mat('#8a3a34'), 0, 0.05, 0.166); mouth.rotation.z = Math.PI; this.head.add(mouth); this.mouth = mouth;
    const blushM = mat('#ff9a9a', { r: 0.8, t: true, o: 0.35 });
    for (const sd of [-1, 1]) { const b = sphere(0.026, blushM, sd * 0.105, 0.085, 0.142, 8, 6); b.scale.set(1, 0.6, 0.35); b.castShadow = false; this.head.add(b); }
    this.buildHair(o, hairM);
    if (o.beard) { const b = sphere(0.13, mat(o.beard), 0, 0.03, 0.08, 10, 8); b.scale.set(1.05, 1, 0.8); this.head.add(b); }
    if (o.hat === 'helmet') { const h = sphere(0.2, mat('#8a929a', { m: 0.8, r: 0.35 }), 0, 0.2, 0, 14, 8); h.scale.set(1, 0.85, 1.05); this.head.add(h); this.head.add(mesh(new THREE.ConeGeometry(0.03, 0.15, 6), mat('#c03030'), 0, 0.42, 0)); }
    if (o.hat === 'straw') { const h = mesh(new THREE.CylinderGeometry(0.16, 0.36, 0.12, 16), mat('#e0c070'), 0, 0.3, 0); this.head.add(h); this.head.add(mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.12, 14), mat('#e0c070'), 0, 0.38, 0)); }
    // arms
    this.arms = [];
    for (const side of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(side * 0.24 * (o.belly ? Math.min(belly, 1.2) : 1), 0.43, 0); this.torso.add(sh);
      sh.add(sphere(0.056, top, 0, -0.01, 0, 12, 10));
      sh.add(taper(0.052, 0.045, 0.17, top, 0, -0.14, 0));
      const el = new THREE.Group(); el.position.y = -0.28; sh.add(el);
      el.add(taper(0.046, 0.036, 0.15, skin, 0, -0.12, 0));
      el.add(mesh(clothGeo([[0.05, -0.05], [0.058, 0.0], [0.06, 0.04], [0.054, 0.045], [0.044, 0.0]], 14, 1, 1), mat(o.cuff || o.belt || '#4a2e1c', { r: 0.7, rim: true }), 0, -0.07, 0));
      const hand = new THREE.Group(); hand.position.y = -0.26; el.add(hand);
      const palm = sphere(0.05, skin, 0, 0.005, 0, 12, 10); palm.scale.set(0.78, 1.08, 0.95); hand.add(palm);
      const thumb = sphere(0.022, skin, -side * 0.03, 0.015, 0.03, 8, 6); thumb.scale.set(1, 1.5, 1); hand.add(thumb);
      sh.rotation.z = side * 0.12;
      this.arms.push({ sh, el, hand });
    }
    if (o.cape) {
      const cp = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.7, 4, 6), mat(o.cape, { side: THREE.DoubleSide, r: 0.9 }));
      cp.geometry.translate(0, -0.35, 0); cp.position.set(0, 0.48, -0.16); cp.castShadow = true;
      this.torso.add(cp); this.cape = cp;
    }
    this.root.traverse((c) => { if (c.isMesh) c.userData.humanoid = true; });
    this.t = Math.random() * 10; this.blink = 2;
  }
  buildHair(o, m) {
    let st = o.hairStyle || 'short';
    if (o.hat && st !== 'bald') st = 'hatted';
    if (st === 'bald') return;
    const C = new THREE.Vector3(0, 0.14, 0);
    const hp = (az, el, off = 0.03) => new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el) * 1.05, Math.cos(az) * Math.cos(el)).multiplyScalar(0.178 + off).add(C);
    const parts = [];
    const strand = (pts, r0, r1 = 0.006) => parts.push(strandGeo(pts, r0, r1, 6, 9));
    // skull cap
    const cap = new THREE.SphereGeometry(0.19, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.64); cap.rotateX(-0.55); cap.scale(1, 1.04, 1); cap.translate(0, 0.148, -0.012); parts.push(cap);
    const bangs = (n, spread, endEl, len = 1) => { for (let i = 0; i < n; i++) { const az = (i / (n - 1) - 0.5) * spread; const ee = endEl - Math.abs(az) * 0.35; strand([hp(az * 0.4, 1.25, 0.02), hp(az * 0.85, 0.85, 0.045), hp(az * 1.12, 0.5 + (ee - 0.5) * 0.4, 0.05), hp(az * 1.25, ee * len, 0.035)], 0.048, 0.007); } };
    const sides = (endEl) => { for (const sd of [-1, 1]) for (const k of [0, 1]) { const az = sd * (1.2 + k * 0.28); strand([hp(az, 0.95, 0.03), hp(az * 1.03, 0.45, 0.045), hp(az * 1.04, 0.0, 0.04), hp(az, endEl - k * 0.1, 0.02)], 0.045, 0.008); } };
    const back = (n, endEl, out = 0.05) => { for (let i = 0; i < n; i++) { const az = Math.PI + (i / (n - 1) - 0.5) * 2.2; strand([hp(az, 1.05, 0.03), hp(az, 0.45, out), hp(az, -0.1, out * 0.9), hp(az, endEl, out * 0.4)], 0.056, 0.01); } };
    if (st === 'hero') {
      bangs(5, 1.3, 0.3);
      sides(-0.35);
      back(7, -0.45);
      // crown tufts swept back
      for (let i = 0; i < 4; i++) { const az = Math.PI + (i - 1.5) * 0.35; const a = hp(az * 0.0 + (i - 1.5) * 0.25, 1.45, 0.02); strand([a, a.clone().add(new THREE.Vector3((i - 1.5) * 0.02, 0.07, -0.06)), a.clone().add(new THREE.Vector3((i - 1.5) * 0.05, 0.07, -0.17)), a.clone().add(new THREE.Vector3((i - 1.5) * 0.06, 0.02, -0.24))], 0.042, 0.006); }
      // ponytail (animated separately)
      const tieP = hp(Math.PI, 0.05, 0.035);
      this.tail = new THREE.Group(); this.tail.position.copy(tieP); this.head.add(this.tail);
      const V = (x, y, z) => new THREE.Vector3(x, y, z);
      const tg = mergeGeometries([
        strandGeo([V(0, 0, 0), V(0, -0.05, -0.07), V(0, -0.17, -0.085), V(0, -0.3, -0.05)], 0.055, 0.01, 8, 10),
        strandGeo([V(0, 0, 0), V(0.02, -0.05, -0.06), V(0.045, -0.15, -0.07), V(0.04, -0.25, -0.03)], 0.04, 0.008, 6, 9),
        strandGeo([V(0, 0, 0), V(-0.02, -0.05, -0.06), V(-0.045, -0.15, -0.075), V(-0.035, -0.26, -0.04)], 0.04, 0.008, 6, 9),
      ]);
      this.tail.add(mesh(tg, m));
      this.tail.add(mesh(new THREE.TorusGeometry(0.03, 0.012, 5, 10), mat(o.cuff || '#d23a3a', { r: 0.6 }), 0, 0, 0));
    } else if (st === 'short') {
      bangs(5, 1.2, 0.55);
      sides(0.15);
      back(6, -0.15, 0.035);
      for (let i = 0; i < 3; i++) { const a = hp((i - 1) * 0.5, 1.35, 0.02); strand([a, a.clone().add(new THREE.Vector3(0, 0.05, 0.02)), a.clone().add(new THREE.Vector3((i - 1) * 0.04, 0.05, 0.08))], 0.04, 0.006); }
    } else if (st === 'bun') {
      for (let i = 0; i < 7; i++) { const az = (i / 6 - 0.5) * 2.4; strand([hp(az, 0.45, 0.02), hp(az * 0.8, 0.9, 0.035), hp(az * 0.4, 1.25, 0.035), hp(Math.PI, 1.0, 0.07)], 0.05, 0.02); }
      back(6, 0.1, 0.03);
      const bun = new THREE.SphereGeometry(0.1, 14, 10); bun.translate(0, 0.32, -0.15); parts.push(bun);
      const bun2 = new THREE.TorusGeometry(0.075, 0.035, 8, 16); bun2.rotateX(0.9); bun2.translate(0, 0.3, -0.13); parts.push(bun2);
    } else if (st === 'long') {
      bangs(6, 1.5, 0.35);
      for (let i = 0; i < 9; i++) { const az = Math.PI + (i / 8 - 0.5) * 3.0; strand([hp(az, 1.05, 0.03), hp(az, 0.35, 0.06), hp(az, -0.35, 0.075), hp(az, -0.9, 0.12), hp(az, -1.3, 0.2)], 0.058, 0.015); }
      for (const sd of [-1, 1]) strand([hp(sd * 1.25, 0.9, 0.03), hp(sd * 1.3, 0.2, 0.05), hp(sd * 1.25, -0.5, 0.07), hp(sd * 1.1, -1.05, 0.13)], 0.05, 0.012);
    } else if (st === 'pigtails') {
      bangs(5, 1.2, 0.38);
      back(6, -0.1, 0.03);
      for (const sd of [-1, 1]) {
        const a = hp(sd * 2.0, 0.35, 0.03);
        strand([a, a.clone().add(new THREE.Vector3(sd * 0.08, -0.04, -0.02)), a.clone().add(new THREE.Vector3(sd * 0.13, -0.16, -0.01)), a.clone().add(new THREE.Vector3(sd * 0.12, -0.3, 0.02))], 0.06, 0.012);
        const tie = new THREE.TorusGeometry(0.032, 0.012, 5, 10); tie.rotateY(Math.PI / 2); tie.translate(a.x + sd * 0.03, a.y - 0.01, a.z); parts.push(tie);
      }
    } else {
      back(6, -0.1, 0.035);
    }
    const g = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)).map((p) => { if (p.getAttribute('uv')) p.deleteAttribute('uv'); return p; }));
    g.computeVertexNormals();
    const hm = mesh(g, m); this.head.add(hm); this.hairMesh = hm;
  }
  // generic locomotion; amt: 0 idle .. 1 walk .. 2 run
  locomote(dt, speed, opts = {}) {
    this.t += dt;
    const run = Math.min(speed / 6, 1.4);
    this.phase = (this.phase || 0) + dt * (4 + speed * 1.45);
    const p = this.phase;
    const sw = Math.min(1, speed / 2) * (0.5 + run * 0.35);
    const [L, R] = this.legs;
    L.leg.rotation.x = Math.sin(p) * 0.75 * sw; R.leg.rotation.x = -Math.sin(p) * 0.75 * sw;
    L.knee.rotation.x = Math.max(0, -Math.cos(p)) * 1.1 * sw + 0.02; R.knee.rotation.x = Math.max(0, Math.cos(p)) * 1.1 * sw + 0.02;
    const bob = Math.abs(Math.cos(p)) * 0.05 * sw;
    this.body.position.y = 0.86 - 0.02 * sw + bob + (opts.crouch || 0);
    this.torso.rotation.x = 0.12 * run + (opts.lean || 0);
    this.torso.rotation.y = Math.sin(p) * 0.12 * sw;
    const breathe = Math.sin(this.t * 2.2) * 0.015 * (1 - sw);
    this.torso.position.y = 0.04 + breathe;
    if (!opts.noArms) {
      const [AL, AR] = this.arms;
      AL.sh.rotation.x = -Math.sin(p) * 0.7 * sw; AR.sh.rotation.x = Math.sin(p) * 0.7 * sw;
      AL.el.rotation.x = -0.25 - run * 0.5 * sw; AR.el.rotation.x = -0.25 - run * 0.5 * sw;
      AL.sh.rotation.z = -0.12 - (1 - sw) * 0.05; AR.sh.rotation.z = 0.12 + (1 - sw) * 0.05;
      AL.sh.rotation.y = 0; AR.sh.rotation.y = 0;
    }
    this.head.rotation.x = -this.torso.rotation.x * 0.6;
    // blink
    this.blink -= dt;
    const bl = this.blink < 0.12 ? 0.15 : 1;
    if (this.blink < 0) this.blink = 2 + Math.random() * 3;
    for (const e of this.eyes) e.scale.y = bl;
    if (this.tail) { this.tail.rotation.x = 0.25 + Math.min(speed, 9) * 0.06 + Math.sin(this.t * 3.1) * 0.05 + Math.abs(Math.cos(p)) * 0.08 * sw; this.tail.rotation.z = Math.sin(p) * 0.15 * sw; }
    if (this.cape) { this.cape.rotation.x = 0.15 + speed * 0.08 + Math.sin(this.t * 5) * 0.04 * (0.3 + speed * 0.1); }
    if (this.skirt && this.o.dress) this.skirt.rotation.x = Math.sin(p) * 0.04 * sw;
  }
  talk(dt, on) { this.mouth.scale.y = on ? 1 + Math.abs(Math.sin(this.t * 14)) * 4 : 1; this.head.rotation.z = on ? Math.sin(this.t * 3) * 0.06 : 0; }
}
