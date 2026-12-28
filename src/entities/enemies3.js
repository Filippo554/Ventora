// Creatures of the Tempio delle Maree: the Medusa Lanterna, that must not be touched while it crackles, and Levania, the
// sea serpent with a pearl on her brow, guardian of the temple.
import * as THREE from 'three';
import { Enemy } from './enemies.js';
import { Fireball } from './projectiles.js';
import { mat, sphere } from './character.js';
import { VLight } from '../engine/vlights.js';
import { damp, dampAngle, clamp, lerp } from '../engine/noise.js';
import { rate } from '../engine/particles.js';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const glowM = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });

// ---------------------------------------------------------------- MEDUSA LANTERNA
export class Medusa extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 3, radius: 0.6, height: 1.5, aggro: 11, drops: [['gem', 0.5], ['heart', 0.3], ['arrows', 0.2]], ...o });
    this.bestiaryId = 'medusa'; this.flying = true; this.aimY = 0.85; this.deathColor = '#9ff0ff'; this.room = o.room; this.pos.y = 1.5; this.home.set(x, 1.5, z); this.phase = Math.random() * 6; this.swim = 0; this.volt = 0; this.setState('drift'); this.st = Math.random() * 2;
    const bell = new THREE.MeshPhysicalMaterial({ color: '#8fe0ea', emissive: '#1a7f98', emissiveIntensity: 0.7, roughness: 0.18, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false }), rim = mat('#d8fbff', { e: '#58d8e8', ei: 0.9, r: 0.3 });
    const V = [[0.001, 0.5], [0.16, 0.48], [0.32, 0.4], [0.44, 0.26], [0.5, 0.1], [0.47, -0.02], [0.4, 0.02]].map(([a, b]) => new THREE.Vector2(a, b)); const bg = new THREE.LatheGeometry(V.reverse(), 40); { const P = bg.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getX(i), P.getZ(i)), low = clamp(0.3 - P.getY(i), 0, 0.3) / 0.3, k = 1 + 0.05 * Math.cos(a * 10) * low; P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } bg.computeVertexNormals(); }
    this.bell = new THREE.Group(); this.bell.position.y = 0.85; this.obj.add(this.bell); const bm = new THREE.Mesh(bg, bell); bm.renderOrder = 4; this.bell.add(bm);
    this.coreM = mat('#fff2c0', { e: '#ffca50', ei: 1.4, r: 0.4 }); for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 18, 4.4), this.coreM); const a = i * Math.PI / 2 + 0.4; p.position.set(Math.cos(a) * 0.15, 0.27, Math.sin(a) * 0.15); p.rotation.set(Math.PI / 2, 0, a); this.bell.add(p); }
    for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), rim); b.position.set(Math.cos(a) * 0.47, 0, Math.sin(a) * 0.47); this.bell.add(b); }
    // eyes: two dark drops, so that it looks back
    for (const s of [-1, 1]) { const e = sphere(0.055, mat('#0c2a3a', { r: 0.15 }), s * 0.14, 0.14, 0.44); e.scale.set(0.8, 1.35, 0.5); this.bell.add(e); this.bell.add(sphere(0.017, mat('#ffffff', { e: '#ffffff', ei: 1 }), s * 0.14 + 0.014, 0.17, 0.473)); }
    this.arms = []; const am = mat('#c8f4ff', { e: '#2aa0c0', ei: 0.6, r: 0.4 }), fm = mat('#f4d8f0', { e: '#a050a0', ei: 0.35, r: 0.5 });
    for (let i = 0; i < 12; i++) { const inner = i >= 8, a = inner ? (i - 8) * 1.57 + 0.7 : i * 0.785, r = inner ? 0.13 : 0.4, c = []; let p = new THREE.Group(); p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); this.bell.add(p); const n = inner ? 5 : 7, w = inner ? 0.045 : 0.02;
      for (let k = 0; k < n; k++) { const j = new THREE.Group(); if (k) j.position.y = -0.15; const s = new THREE.Mesh(new THREE.CylinderGeometry(w * (1 - k / n * 0.7), w * (1 - (k + 1) / n * 0.7), 0.16, 6), inner ? fm : am); s.position.y = -0.075; j.add(s); p.add(j); c.push(j); p = j; } this.arms.push({ c, a, i }); }
    this.spark = new THREE.Mesh(new THREE.IcosahedronGeometry(0.78, 2), glowM('#fff0a0', 0)); this.bell.add(this.spark); this.light = new VLight('#7fe8f4', 2.2, 7); this.light.position.y = 0.8; this.obj.add(this.light); this.init();
  }
  get live() { return this.state === 'volt'; }
  hookPoint(o) { return o.set(this.pos.x, this.pos.y + 0.85, this.pos.z); }
  onHook(p) { this.setState('dazed'); this.reelTo = p; this.volt = 0; this.game.audio.play('zap', { vol: 0.4, pitch: 0.7 }); return 'reel'; }
  onGust(dir) { if (!this.alive) return; this.vel.addScaledVector(dir, 9); this.setState('dazed'); this.volt = 0; }
  hurt(d, info) {
    if (this.live && info && (info.kind !== 'arrow' && info.kind !== 'reflect')) { // steel in lightning
      const g = this.game; if (this.invuln > 0) return false; this.invuln = 0.4; g.audio.play('zap'); g.particles.emit({ x: this.pos.x, y: this.pos.y + 0.8, z: this.pos.z, count: 22, velSpread: 5, color: '#fff6b0', color2: '#60e0ff', size: 0.16, size1: 0, life: 0.35 });
      if (info.kind !== 'gust') { g.damagePlayer(2, this.pos, { knock: 7, blockable: false }); if (g.ui.tip) g.ui.tip('medusa', '<b>Scossa!</b> Quando la Medusa Lanterna crepita di giallo la spada fa male a te. Aspetta che si spenga, usa l\'arco o il rampino.'); } return 'soft'; }
    const r = super.hurt(d, info); if (r && this.alive) { this.setState('dazed'); this.st = 0.5; } return r;
  }
  update(dt) {
    if (!this.baseUpdate(dt)) return; const g = this.game, p = this.player, d = this.distToPlayer(), t = this.t + this.phase, L = g.level, awake = d < this.aggro && g.mode === 'play';
    const deepY = p.pos.y < -1 ? p.pos.y : 0; let ty = (awake ? deepY : 0) + 1.25 + Math.sin(t * 1.3) * 0.22, tx = this.home.x + Math.cos(t * 0.3) * 2, tz = this.home.z + Math.sin(t * 0.37) * 2, sp = 1.1;
    switch (this.state) {
      case 'drift': if (awake) { tx = p.pos.x; tz = p.pos.z; sp = d < 1.6 ? -1 : 1.9; } this.volt = damp(this.volt, 0, 6, dt); if (awake && this.st > 3.1) { this.setState('charge'); g.audio.play('zap', { vol: 0.25, pitch: 1.5 }); } break;
      case 'charge': sp = 0.4; tx = p.pos.x; tz = p.pos.z; this.volt = damp(this.volt, 0.45 + Math.sin(this.t * 30) * 0.2, 9, dt); if (this.st > 0.8) { this.setState('volt'); this.hit = false; g.audio.play('zap', { vol: 0.6 }); } break;
      case 'volt': sp = 3.7; tx = p.pos.x; tz = p.pos.z; ty -= 0.35; this.volt = 0.8 + Math.sin(this.t * 41) * 0.25; if (rate(0.5, dt)) { const a = Math.random() * 6.28; g.particles.emit({ x: this.pos.x + Math.cos(a) * 0.6, y: this.pos.y + 0.6 + Math.random() * 0.7, z: this.pos.z + Math.sin(a) * 0.6, count: 1, velSpread: 2, color: '#fff6b0', color2: '#60e0ff', size: 0.12, size1: 0, life: 0.25 }); }
        if (d < 1.15 && !this.hit && Math.abs(p.pos.y - (this.pos.y - 0.9)) < 1.8) { this.hit = true; const r = g.damagePlayer(2, this.pos, { knock: 8 }); if (r) g.audio.play('zap'); this.vel.x -= Math.sin(this.angleToPlayer()) * 5; this.vel.z -= Math.cos(this.angleToPlayer()) * 5; } if (this.st > 2.3) this.setState('drift'); break;
      case 'dazed': sp = 0; this.volt = damp(this.volt, 0, 10, dt); if (this.reelTo) { const a = this.angleToPlayer(); if (d > 1.7) { this.pos.x += Math.sin(a) * 15 * dt; this.pos.z += Math.cos(a) * 15 * dt; } ty = p.pos.y + 0.7; if (d <= 1.7) this.reelTo = null; } if (this.st > 1.5) { this.reelTo = null; this.setState('drift'); this.st = 1.2; } break;
      default: this.setState('drift');
    }
    // it swims in strokes: the bell shuts, the body shoots forward
    this.swim += dt * (this.state === 'volt' ? 5 : 2.6); const beat = Math.max(0, Math.sin(this.swim)), push = 0.35 + beat * 1.3, a = Math.atan2(tx - this.pos.x, tz - this.pos.z), dd = Math.hypot(tx - this.pos.x, tz - this.pos.z), s = dd < 0.3 ? 0 : sp * push;
    this.vel.x = damp(this.vel.x, Math.sin(a) * s, 3, dt); this.vel.z = damp(this.vel.z, Math.cos(a) * s, 3, dt); if (this.knock.lengthSq() > 0) { this.vel.x += this.knock.x; this.vel.z += this.knock.z; this.knock.set(0, 0, 0); }
    let nx = this.pos.x + this.vel.x * dt, nz = this.pos.z + this.vel.z * dt; const r = L.collision.resolve(nx, nz, this.radius, Math.max(this.pos.y, 0.1), 1.2, this); nx = r.x; nz = r.z; if (this.room) { const q = this.room; nx = clamp(nx, q[0] + 1, q[1] - 1); nz = clamp(nz, q[2] + 1, q[3] - 1); } this.pos.x = nx; this.pos.z = nz; const floor = Math.max(L.waterY ? L.waterY(nx, nz) : -9, L.groundAt ? Math.max(-4, L.groundAt(nx, nz)) : 0); this.pos.y = damp(this.pos.y, Math.max(ty, floor + 0.7), 2.2, dt);
    this.yaw = dampAngle(this.yaw, awake ? this.angleToPlayer() : a, 4, dt); const sq = 1 - beat * 0.16; this.bell.scale.set(sq, 1 + beat * 0.14, sq); this.bell.rotation.x = clamp(Math.hypot(this.vel.x, this.vel.z) * 0.09, 0, 0.5); this.bell.rotation.z = Math.sin(t * 1.1) * 0.06 + (this.state === 'dazed' ? Math.sin(this.t * 20) * 0.2 : 0);
    for (const q of this.arms) for (let k = 0; k < q.c.length; k++) { q.c[k].rotation.x = Math.sin(t * 2.1 - k * 0.7 + q.i) * 0.13 + Math.sin(q.a) * (0.05 + beat * 0.04); q.c[k].rotation.z = Math.cos(t * 1.8 - k * 0.6 + q.i * 2) * 0.13 - Math.cos(q.a) * (0.05 + beat * 0.04); }
    const y = clamp(this.volt, 0, 1); this.spark.material.opacity = y * 0.3; this.spark.rotation.set(this.t * 9, this.t * 7, 0); this.coreM.emissiveIntensity = this.flashT > 0 ? 4 : 1.2 + y * 5; this.light.color.set(y > 0.4 ? '#ffe070' : '#7fe8f4'); this.light.intensity = 2.2 + y * 7; this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw;
  }
}

// ---------------------------------------------------------------- LEVANIA
let scaleT = null;
function scaleTexture() {
  if (scaleT) return scaleT; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#7f9c98'; x.fillRect(0, 0, 256, 256); let s = 31; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let j = 9; j >= -1; j--) for (let i = -1; i < 9; i++) { const px = i * 32 + (j % 2 ? 16 : 0), py = j * 28, g = x.createRadialGradient(px + 16, py + 6, 2, px + 16, py + 12, 26), k = 0.8 + r() * 0.35; g.addColorStop(0, `rgb(${215 * k | 0},${238 * k | 0},${230 * k | 0})`); g.addColorStop(0.7, `rgb(${140 * k | 0},${172 * k | 0},${168 * k | 0})`); g.addColorStop(1, '#2e4644'); x.fillStyle = g; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 32, py); x.quadraticCurveTo(px + 32, py + 26, px + 16, py + 38); x.quadraticCurveTo(px, py + 26, px, py); x.fill(); x.strokeStyle = 'rgba(16,34,34,.55)'; x.lineWidth = 1.6; x.stroke(); }
  scaleT = new THREE.CanvasTexture(c); scaleT.wrapS = scaleT.wrapT = THREE.RepeatWrapping; scaleT.colorSpace = THREE.SRGBColorSpace; scaleT.anisotropy = 8; return scaleT;
}
const RINGS = 46, SIDES = 18;
// a neck that follows a curve every frame: rings of vertices with a pale belly, coloured along its length
// broad plates across the belly, each one overlapping the next
function bellyTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), q = x.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#6a4a34'); q.addColorStop(0.1, '#b08a5c'); q.addColorStop(0.35, '#ecd6a4'); q.addColorStop(0.8, '#fff2cc'); q.addColorStop(0.95, '#fffbe8'); q.addColorStop(1, '#6a4a34'); x.fillStyle = q; x.fillRect(0, 0, 64, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1.7); t.anisotropy = 8; return t;
}
class Neck {
  constructor() {
    const g = this.geo = new THREE.BufferGeometry(), n = (RINGS + 1) * (SIDES + 1); this.p = new Float32Array(n * 3); this.n = new Float32Array(n * 3); const uv = new Float32Array(n * 2), col = new Float32Array(n * 3), idx = [], bel = [], A = new THREE.Color('#1c6a74'), B = new THREE.Color('#e8d9b0'), C = new THREE.Color('#0d3444'), q = new THREE.Color();
    for (let i = 0; i <= RINGS; i++) for (let j = 0; j <= SIDES; j++) { const k = i * (SIDES + 1) + j, a = j / SIDES * 6.283, belly = clamp((-Math.cos(a) - 0.25) * 2.2, 0, 1), band = 0.5 + 0.5 * Math.sin(i * 0.95); uv[k * 2] = j / SIDES * 5; uv[k * 2 + 1] = i / RINGS * 17; q.copy(A).lerp(C, band * 0.55 * clamp(Math.cos(a) + 0.7, 0, 1)).lerp(B, belly); col[k * 3] = q.r; col[k * 3 + 1] = q.g; col[k * 3 + 2] = q.b; if (i < RINGS && j < SIDES) { const b = k + 1, d = k + SIDES + 1; (belly > 0.6 ? bel : idx).push(k, b, d, b, d + 1, d); } }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx); const gb = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) gb.setAttribute(n, g.attributes[n]); gb.setIndex(bel); // the belly shares the neck's points
    this.mat = new THREE.MeshStandardMaterial({ map: scaleTexture(), vertexColors: true, roughness: 0.32, metalness: 0.12 }); this.mesh = new THREE.Mesh(g, this.mat); const belly = new THREE.Mesh(gb, new THREE.MeshStandardMaterial({ map: bellyTexture(), color: '#fff0d0', emissive: '#6a4a26', emissiveIntensity: 0.35, roughness: 0.42 })); belly.castShadow = belly.receiveShadow = true; belly.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.root = new THREE.Group(); this.root.add(this.mesh, belly);
    // the crest along the back: a sail between long spines
    this.fins = []; const spine = mat('#f0b860', { r: 0.4, e: '#a04a10', ei: 0.35 }), web = new THREE.MeshStandardMaterial({ color: '#e0703a', emissive: '#a02c10', emissiveIntensity: 0.45, roughness: 0.5, side: THREE.DoubleSide, transparent: true, opacity: 0.88 });
    for (let i = 0; i < 17; i++) { const f = new THREE.Group(), h = 0.55 + Math.sin((i + 1) / 18 * Math.PI) * 0.75, s = new THREE.Mesh(new THREE.ConeGeometry(0.05, h, 7), spine); s.position.y = h / 2; s.rotation.x = -0.35; f.add(s); const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, h * 0.94, -0.32 * h, 0, 0.05, -0.78, 0, h * 0.5, -0.74], 3)); w.setIndex([0, 1, 2, 1, 3, 2]); w.computeVertexNormals(); f.add(new THREE.Mesh(w, web)); this.root.add(f); this.fins.push({ f, i: Math.round(lerp(12, RINGS - 3, i / 16)) }); }
    this.curve = new THREE.CatmullRomCurve3([v3(), v3(), v3(), v3(), v3()], false, 'centripetal'); this.pts = Array.from({ length: RINGS + 1 }, () => v3());
  }
  update(P, t) {
    this.curve.points = P; const T = v3(), U = v3(), S = v3(), N = v3(); let up = v3(0, 0, -1); for (let i = 0; i <= RINGS; i++) this.curve.getPoint(i / RINGS, this.pts[i]);
    for (let i = 0; i <= RINGS; i++) { const a = this.pts[Math.max(0, i - 1)], b = this.pts[Math.min(RINGS, i + 1)], c = this.pts[i]; T.subVectors(b, a).normalize(); S.crossVectors(T, up).normalize(); if (S.lengthSq() < 0.1) S.set(1, 0, 0); U.crossVectors(S, T).normalize(); up.copy(U); const k = i / RINGS, R = (0.62 + 0.42 * Math.sin((0.12 + k * 0.75) * Math.PI)) * (1 + 0.03 * Math.sin(t * 2.2 - i * 0.4));
      for (let j = 0; j <= SIDES; j++) { const q = j / SIDES * 6.283, o = (i * (SIDES + 1) + j) * 3; N.copy(U).multiplyScalar(Math.cos(q)).addScaledVector(S, Math.sin(q)); this.p[o] = c.x + N.x * R; this.p[o + 1] = c.y + N.y * R; this.p[o + 2] = c.z + N.z * R; this.n[o] = N.x; this.n[o + 1] = N.y; this.n[o + 2] = N.z; }
      for (const f of this.fins) if (f.i === i) { f.f.position.copy(c).addScaledVector(U, R * 0.9); f.f.up.copy(U); f.f.matrix.makeBasis(S, U, T); f.f.quaternion.setFromRotationMatrix(f.f.matrix.makeBasis(S.clone().negate(), U, T.clone())); f.f.rotateZ(Math.sin(t * 2.4 + i * 0.5) * 0.12); } }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
}
function levaniaHead() {
  const H = new THREE.Group(), skin = mat('#1f7480', { r: 0.32, rim: 0.4 }), dark = mat('#0f3f4e', { r: 0.4 }), pale = mat('#ecdcb4', { r: 0.6 }), horn = mat('#f0b860', { r: 0.35, e: '#7a3408', ei: 0.3 }), tooth = mat('#fff8e8', { r: 0.25 }), mouth = mat('#7a2436', { r: 0.6, e: '#30060c', ei: 0.4 });
  const sm = (pts, w, h, m) => { const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), 26); g.rotateX(Math.PI / 2); g.scale(w, h, 1); const q = new THREE.Mesh(g, m); q.castShadow = true; return q; };
  // the head looks along +z: skull and snout, a lower jaw that opens
  const skull = sm([[0.02, -0.95], [0.72, -0.75], [0.95, -0.25], [0.9, 0.25], [0.68, 0.8], [0.52, 1.35], [0.38, 1.78], [0.02, 1.95]], 1.02, 0.72, skin); skull.position.y = 0.14; H.add(skull); const crown = sphere(0.62, dark, 0, 0.42, -0.25); crown.scale.set(1.05, 0.62, 1.25); H.add(crown);
  for (const s of [-1, 1]) { const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.62, 5, 12), dark); brow.position.set(s * 0.56, 0.56, 0.3); brow.rotation.set(Math.PI / 2 - 0.18, 0, s * 0.42); H.add(brow); const nos = sphere(0.09, mouth, s * 0.2, 0.42, 1.66); nos.scale.set(0.8, 0.6, 1.3); H.add(nos); }
  const eyes = []; for (const s of [-1, 1]) { const e = sphere(0.2, mat('#ffe27a', { e: '#ffb020', ei: 1.5, r: 0.15 }), s * 0.68, 0.38, 0.38); H.add(e); eyes.push(e); const p = sphere(0.11, mat('#120808', { r: 0.1 }), s * 0.81, 0.4, 0.46); p.scale.set(0.5, 1.45, 0.5); H.add(p); }
  const roof = sm([[0.02, -0.5], [0.66, -0.2], [0.56, 0.8], [0.34, 1.6], [0.02, 1.72]], 1, 0.18, mouth); roof.position.y = -0.18; H.add(roof);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const L = i === 4 ? 0.42 : 0.2 + (i % 2) * 0.06, t = new THREE.Mesh(new THREE.ConeGeometry(0.055 + L * 0.06, L, 8), tooth); t.position.set(s * (0.66 - i * 0.075), -0.26 - L / 2 + 0.06, 0.35 + i * 0.26); t.rotation.x = Math.PI + 0.12; H.add(t); }
  const jaw = new THREE.Group(); jaw.position.set(0, -0.2, -0.3); H.add(jaw); const low = sm([[0.02, -0.4], [0.68, -0.15], [0.66, 0.5], [0.5, 1.15], [0.36, 1.75], [0.02, 1.95]], 0.98, 0.34, pale); low.position.y = -0.16; jaw.add(low); const tongue = sm([[0.02, 0], [0.32, 0.25], [0.24, 1.1], [0.02, 1.6]], 1, 0.3, mouth); tongue.position.y = 0.02; jaw.add(tongue);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22 + (i === 4 ? 0.14 : 0), 8), tooth); t.position.set(s * (0.56 - i * 0.07), 0.1, 0.6 + i * 0.28); jaw.add(t); }
  // side fins, horns, whiskers
  const web = new THREE.MeshStandardMaterial({ color: '#e87a40', emissive: '#a83412', emissiveIntensity: 0.5, roughness: 0.5, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }), fins = [];
  for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * 0.72, 0.12, -0.45); const tip = []; for (let i = 0; i < 5; i++) { const a = -0.55 + i * 0.36, L = 1.5 - Math.abs(i - 2) * 0.2, x = s * Math.cos(a) * L * 0.75, y = Math.sin(a) * L, z = -L * 0.62; tip.push([x, y, z]); const r = new THREE.Mesh(new THREE.ConeGeometry(0.05, L, 7), horn); r.position.set(x / 2, y / 2, z / 2); r.quaternion.setFromUnitVectors(v3(0, 1, 0), v3(x, y, z).normalize()); f.add(r); }
    const pos = []; for (let i = 0; i < 4; i++) { const a = tip[i], b = tip[i + 1], m = [0, 1, 2].map((k) => (a[k] + b[k]) / 2 * 0.8); pos.push(0, 0, 0, ...a.map((q) => q * 0.93), ...m, 0, 0, 0, ...m, ...b.map((q) => q * 0.93)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); f.add(new THREE.Mesh(g, web)); H.add(f); fins.push({ f, s });
    const hp = [v3(s * 0.38, 0.6, -0.5), v3(s * 0.62, 1.05, -0.95), v3(s * 0.78, 1.25, -1.6), v3(s * 0.7, 1.7, -2.1)], hg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 16, 0.13, 10); { const P = hg.attributes.position, C = new THREE.CatmullRomCurve3(hp), c = v3(); for (let i = 0; i <= 16; i++) { C.getPointAt(i / 16, c); const k = 1 - i / 16 * 0.93; for (let j = 0; j <= 10; j++) { const o = i * 11 + j; P.setXYZ(o, lerp(c.x, P.getX(o), k), lerp(c.y, P.getY(o), k), lerp(c.z, P.getZ(o), k)); } } hg.computeVertexNormals(); } const hm = new THREE.Mesh(hg, horn); hm.castShadow = true; H.add(hm); }
  const whisk = []; for (const s of [-1, 1]) { let p = new THREE.Group(); p.position.set(s * 0.36, -0.02, 1.5); p.rotation.set(0.3, s * 1.0, 0); H.add(p); for (let k = 0; k < 7; k++) { const j = new THREE.Group(); if (k) j.position.z = 0.3; const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * (1 - (k + 1) / 7.4), 0.045 * (1 - k / 7.4), 0.31, 7), horn); m.rotation.x = Math.PI / 2; m.position.z = 0.15; j.add(m); p.add(j); whisk.push({ j, k, s }); p = j; } }
  // the pearl of the tides, set in the brow
  const pm = new THREE.MeshPhysicalMaterial({ color: '#f4fbff', emissive: '#58e0f0', emissiveIntensity: 0.7, roughness: 0.08, metalness: 0.1, iridescence: 1, iridescenceIOR: 1.6, clearcoat: 1 }), pearl = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 20), pm); pearl.position.set(0, 0.76, 0.62); H.add(pearl); const set = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.07, 9, 28), horn); set.position.set(0, 0.68, 0.6); set.rotation.x = Math.PI / 2 + 0.35; H.add(set); const halo = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), glowM('#6ff0ff', 0.12)); halo.position.copy(pearl.position); H.add(halo);
  return { H, jaw, eyes, fins, whisk, pearl, pm, halo };
}

const BASE = -15.5; // where the neck leaves the water (z)
export class Levania extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 22, radius: 1.5, height: 2.4, aggro: 99, drops: [], ...o }); this.bestiaryId = 'levania'; this.boss = true; this.noFling = true; this.title = 'Levania, Serpente delle Maree'; this.deathColor = '#8ff0ff'; this.arrowRadius = 1.4; this.aimY = 1.1; this.arena = o.arena; this.flying = true;
    this.neck = new Neck(); this.obj.add(this.neck.root); this.M = levaniaHead(); this.obj.add(this.M.H); this.light = new VLight('#7ff0ff', 6, 16); this.M.H.add(this.light); this.light.position.set(0, 1.4, 1); this.head = v3(x, -6, BASE); this.want = v3(x, -6, BASE); this.look = v3(0, 0, 0); this.dir = v3(0, 0, 1); this.bx = x; this.open = 0; this.kn = 6; this.targetable = false; this.setState('sleep'); this.turns = 0; this.coils = 0; this.init(); this.obj.position.set(0, 0, 0);
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.5, 1, 18, 1, true), new THREE.MeshBasicMaterial({ color: '#a8f6ff', transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); this.beam.visible = false; this.obj.add(this.beam);
  }
  get angry() { return this.hp <= this.maxHp / 2; }
  get down() { return this.state === 'fallen' || this.state === 'stuck'; }
  hookPoint(o) { return this.M.pearl.getWorldPosition(o); }
  hookOK() { return this.state === 'breath'; }
  onHook() { this.topple(5.6); return 'reel'; }
  topple(sec) {
    const g = this.game; this.beam.visible = false; this.setState('fallen'); this.fallFor = sec; this.taken = 0; this.fx = clamp(this.head.x, -13, 13); g.audio.play('serpent', { pitch: 1.25 }); g.camRig.shake(0.3, 0.5); g.ui.toast('Levania è a terra: colpisci la perla!', 1700);
  }
  hurt(d, info) {
    if (!this.alive || this.invuln > 0 || !this.targetable) return false; const g = this.game;
    if (info && info.kind === 'reflect' && !this.down) { this.taken = 0; this.topple(3.4); this.flashT = 0.2; return true; }
    if (info && info.kind === 'arrow' && this.state === 'breath') { this.pearlHits = (this.pearlHits || 0) + 1; g.audio.play('crystal'); if (this.pearlHits >= 3) this.topple(3.6); this.flashT = 0.12; return 'soft'; }
    if (!this.down) return info && info.kind === 'gust' ? false : 'blocked';
    if (info && info.kind === 'arrow') d = Math.min(d, 1); this.hp -= d; this.taken = (this.taken || 0) + d; this.flashT = 0.14; this.invuln = 0.16; g.ui.bossBar(Math.max(0, this.hp / this.maxHp), this.title); g.audio.play('serpent', { vol: 0.35, pitch: 1.7 }); if (this.hp <= 0) { this.die(); return true; }
    if (this.taken >= (this.state === 'stuck' ? 3 : 7)) this.setState('recoil'); return true;
  }
  onGust() { return 'stop'; }
  die() { const g = this.game; this.alive = false; this.setState('dead'); this.targetable = false; this.beam.visible = false; if (g.player.lockTarget === this) g.player.setLock(null); g.save.kills = (g.save.kills || 0) + 1; g.onEnemyKilled && g.onEnemyKilled(this); g.audio.play('serpent', { pitch: 0.8 }); g.onBossDefeated && g.onBossDefeated(this); }
  // the sea leaves her high and dry
  strand() { if (this.alive && this.state !== 'sleep' && !this.down) this.topple(7); }
  pick() { this.turns++; const a = this.angry, r = Math.random(); if (this.turns % 3 === 0) return 'breath'; return this.last !== 'wave' && r < (a ? 0.3 : 0.22) ? 'wave' : r < 0.62 ? 'windup' : 'jets'; }
  splash(x, z, n = 40) { const g = this.game; g.audio.play('splash', { vol: 1.5, pitch: 0.7 }); g.particles.emit({ x, y: 0, z, count: n, spread: 1, velSpread: 2.4, vy: 6, vyr: 4, color: '#e8fdff', color2: '#58c8d8', alpha: 0.85, alpha2: 0, size: 0.3, size1: 0.08, life: 0.9, gravity: 13, additive: false }); g.particles.ring(x, 0.1, z, '#b8f4ff', 5, 50); }
  update(dt) {
    const g = this.game, p = this.player, t = (this.t += dt), sp = this.angry ? 1.3 : 1, L = g.level; this.st += dt; this.invuln -= dt; this.flashT = Math.max(0, this.flashT - dt);
    const W = this.want, px = clamp(p.pos.x, -14, 14); let kh = 3.4, face = 1, open = 0.12, aim = v3(p.pos.x, p.pos.y + 1, p.pos.z); const up = !['sub', 'wave', 'sleep', 'dead'].includes(this.state);
    switch (this.state) {
      case 'sleep': W.set(this.bx, -6, BASE); kh = 3; break;
      case 'intro': this.bx = damp(this.bx, 0, 2, dt); W.set(Math.sin(t * 0.8) * 0.6, 7.2, -11.5); kh = 2.2; open = this.st > 1 && this.st < 2.6 ? 1 : 0.15; if (this.st > 3.4) this.setState('hold'); break;
      case 'sub': // a back that cuts the water, going where Arin goes
        W.set(this.bx, -4.2, BASE + 1); kh = 4; this.targetable = false; this.bx += clamp(px + Math.sin(t * 1.4) * 4 - this.bx, -1, 1) * 8 * sp * dt; if (rate(0.8, dt)) { g.particles.emit({ x: this.bx + (Math.random() - 0.5) * 2, y: 0.05, z: BASE + 2 + (Math.random() - 0.5), count: 2, spread: 0.6, velSpread: 0.8, vy: 1.6, color: '#e8fdff', color2: '#7fd8e4', alpha: 0.7, alpha2: 0, size: 0.26, size1: 0.5, life: 0.7, gravity: 4, additive: false }); }
        if (this.st > 1.9 / sp) { this.setState('rise'); this.splash(this.bx, BASE + 2); g.audio.play('serpent', { vol: 0.6 }); g.camRig.shake(0.15, 0.4); } break;
      case 'rise': W.set(this.bx, 6.4, -11.8); kh = 3.4; open = 0.7; if (this.st > 1.0 / sp) { this.targetable = true; const n = this.pick(); this.last = n; if (n === 'wave') { this.setState('wave'); } else this.setState(n); this.fired = 0; this.pearlHits = 0; this.bites = 0; } break;
      case 'hold': this.targetable = true; W.set(this.bx + Math.sin(t * 1.2) * 1.4, 5.6 + Math.sin(t * 1.7) * 0.4, -11); if (this.st > 0.9 / sp) { this.setState('sub'); this.splash(this.bx, BASE + 2, 26); } break;
      // the bite: she draws back, her eyes flare, then the whole neck comes down
      case 'windup': this.bx = damp(this.bx, clamp(px, this.bx - 5, this.bx + 5), 1.6, dt); W.set(this.bx, 6.9, -13.6); kh = 5.5; open = 0.95; if (this.st < dt * 1.5) g.audio.play('serpent', { vol: 0.5, pitch: 1.4 }); if (this.st > 0.85 / sp) { this.setState('bite'); this.hit = false; const dx = px - this.bx, far = clamp(p.pos.z, -8, 3.5); this.tx = this.bx + clamp(dx, -9, 9); this.tz = far; g.audio.play('swingBig', { pitch: 0.5 }); } break;
      case 'bite': W.set(this.tx, 0.95, this.tz); kh = 17; open = this.st < 0.2 ? 1 : 0.05; aim.set(this.tx, 0.4, this.tz + 2); if (!this.hit && Math.hypot(p.pos.x - this.head.x, p.pos.z - this.head.z) < 1.9 && this.head.y < 3) { this.hit = true; const r = g.damagePlayer(5, v3(this.head.x, 0, this.head.z - 1), { knock: 12 }); if (r === 'blocked') g.audio.play('block'); }
        if (this.st > 0.34) { g.camRig.shake(0.35, 0.4); g.audio.play('stomp'); g.particles.dust(this.tx, 0.1, this.tz + 1, 26, '#c8d8d4'); if (this.angry && ++this.bites < 2) { this.setState('windup'); this.st = 0.35; } else { this.setState('stuck'); this.taken = 0; } } break;
      case 'stuck': W.set(this.tx, 0.85, this.tz); kh = 12; aim.set(this.tx + Math.sin(t * 16) * 0.4, 0.3, this.tz + 3); if (this.st > 1.9) this.setState('recoil'); break;
      // bolts of water: a planted shield sends them back
      case 'jets': { W.set(this.bx + Math.sin(t * 2) * 1.2, 5.2, -11); const n = this.angry ? 5 : 3, k = 0.55 + this.fired * 0.62 / sp; open = Math.abs(this.st - k) < 0.2 ? 0.95 : 0.35; if (this.fired < n && this.st > k) { this.fired++; const m = this.mouth(), a = v3(p.pos.x + p.vel.x * 0.3, p.pos.y + 1, p.pos.z + p.vel.z * 0.3).sub(m).normalize(); g.addEntity(new Fireball(g, m, a, this, { speed: 12.5, dmg: 3, color: new THREE.Color(0.4, 1.9, 2.4), trail: '#c8fbff', trail2: '#1c90b0' })); } if (this.st > k + 0.9) this.setState('hold'); break; }
      // she gathers the sea in her throat and the pearl lights up: the moment for the grapnel
      case 'breath': { const T = 3.1 / (this.angry ? 1.15 : 1), S = 2.4; if (this.st < T) { W.set(this.bx + Math.sin(t * 1.5) * 0.8, 5.0, -10.6); open = 0.25 + 0.2 * Math.sin(t * 20); kh = 3; if (this.st < dt * 1.5) { g.audio.play('gustCharge', { vol: 1, pitch: 0.7 }); if (!g.save.flags.levaniaHint) { g.save.flags.levaniaHint = true; g.ui.toast('La perla brilla! Lancia il rampino!', 2600); } } const m = this.mouth(); if (rate(1, dt)) { const a = Math.random() * 6.28, r = 2.5; g.particles.emit({ x: m.x + Math.cos(a) * r, y: m.y + Math.sin(a) * r, z: m.z + 0.5, count: 1, vx: -Math.cos(a) * 5, vy: -Math.sin(a) * 5, color: '#c8fbff', color2: '#38b8d0', size: 0.2, size1: 0, life: 0.45, drag: 0 }); } this.side = p.pos.x < this.bx ? -1 : 1; }
        else { const k = (this.st - T) / S; if (k >= 1) { this.beam.visible = false; this.setState('hold'); break; } W.set(this.bx, 5.2, -10.8); open = 1; const s = -this.side, x = this.bx + s * 13 * (1 - k * 2), hit = v3(clamp(x, -17.5, 17.5), 0.05, clamp(this.bz ?? p.pos.z, -7, 4)); if (this.bz === undefined) { this.bz = p.pos.z; g.audio.play('splash', { vol: 1.6, pitch: 0.5 }); } this.bz = damp(this.bz, p.pos.z, 0.9, dt); aim.copy(hit); this.shoot(hit, dt); if (Math.hypot(p.pos.x - hit.x, (p.pos.z - hit.z) * 0.8) < 1.5 && p.pos.y < 1.5) g.damagePlayer(4, v3(hit.x - s * 2, 0, hit.z - 1), { knock: 10 }); }
        break; }
      // the tail strikes the water and a wave runs across the hall: roll through it
      case 'wave': this.targetable = false; W.set(this.bx, -4.5, BASE); if (this.st > 0.7 && !this.waved) { this.waved = true; this.splash(0, -11, 90); g.audio.play('tide', { vol: 1, pitch: 1.5 }); g.camRig.shake(0.3, 0.6); g.addEntity(new Wave(g, this.arena, sp)); if (this.angry) this.again = 1.0; } if (this.again && this.st > 0.7 + this.again) { this.again = 0; g.addEntity(new Wave(g, this.arena, sp)); g.audio.play('tide', { vol: 0.8, pitch: 1.6 }); } if (this.st > 2.6) { this.waved = false; this.setState('sub'); this.st = 0.8; } break;
      case 'fallen': W.set(this.fx, 0.9, -5.4); kh = 7; aim.set(this.fx + Math.sin(t * 3) * 0.6, 0.5, 2); open = 0.45 + Math.sin(t * 5) * 0.12; this.targetable = true; if (this.st > 0.3 && this.st - dt <= 0.3) { g.audio.play('stomp'); g.camRig.shake(0.4, 0.5); g.particles.dust(this.fx, 0.1, -4, 34, '#c8d8d4'); } if (rate(0.25, dt)) g.particles.emit({ x: this.head.x, y: 2.9, z: this.head.z, count: 1, spread: 0.8, velSpread: 0.4, color: '#ffffa0', size: 0.18, size1: 0, life: 0.6 }); if (this.st > this.fallFor) this.setState('recoil'); break;
      case 'recoil': W.set(this.bx, 7, -12); kh = 5; open = 0.9; if (this.st < dt * 1.5) { g.audio.play('serpent', { pitch: 1.1 }); if (Math.hypot(p.pos.x - this.head.x, p.pos.z - this.head.z) < 4) g.damagePlayer(1, v3(this.head.x, 0, this.head.z), { knock: 11 }); } if (this.st > 0.8) { this.setState('sub'); this.splash(this.bx, BASE + 2); } break;
      case 'dead': { const k = this.st; W.set(this.fx ?? this.bx, k < 2 ? 5.4 + Math.sin(k * 9) * 1.2 : k < 3.4 ? 0.9 : -7, k < 3.4 ? -8 : BASE); kh = k < 2 ? 5 : 3; open = 0.9; aim.set(W.x + Math.sin(k * 11) * 5, 6, 2); if (rate(0.7, dt)) g.particles.emit({ x: this.head.x + (Math.random() - 0.5) * 3, y: this.head.y + 1 + Math.random() * 2, z: this.head.z, count: 2, velSpread: 2, vy: 2.4, color: '#ffffff', color2: '#6ff0ff', size: 0.24, size1: 0, life: 1 }); if (k > 3.4 && !this.sunk) { this.sunk = true; this.splash(this.head.x, -11, 90); g.camRig.shake(0.35, 0.8); g.audio.play('tide', { vol: 0.9 }); } if (k > 5 && !this.remove) { this.remove = true; g.onBossGone && g.onBossGone(this); } break; }
    }
    if (this.state !== 'breath') { this.bz = undefined; this.beam.visible = false; }
    this.kn = damp(this.kn, kh, 8, dt); for (const k of ['x', 'y', 'z']) this.head[k] = damp(this.head[k], W[k], this.kn, dt); this.open = damp(this.open, open, 12, dt);
    const D = aim.clone().sub(this.head); if (D.lengthSq() < 0.01) D.set(0, 0, 1); D.normalize(); if (!up) D.set(0, 0.2, 1).normalize(); if (D.z < 0.15 && this.state !== 'dead') { D.z = 0.15; D.normalize(); } this.dir.lerp(D, 1 - Math.exp(-(this.down ? 6 : 5) * dt)).normalize();
    const H = this.M.H; H.position.copy(this.head); H.lookAt(this.head.clone().add(this.dir)); if (this.down) H.rotateZ(Math.sin(t * 2.2) * 0.1 + 0.12); this.M.jaw.rotation.x = this.open * 0.75;
    // the neck: from under the water up in a swan's bend into the back of the head
    const h = this.head, b = this.dir, back = h.clone().addScaledVector(b, -1.05).add(v3(0, 0.1, 0)), rise = clamp((h.y + 3) / 9, 0, 1), sway = Math.sin(t * 0.9) * 0.8 * rise, arch = this.down || this.state === 'bite' ? 4.6 : lerp(-1, 3.6, rise); const P = [v3(this.bx - sway * 0.6, -9, BASE - 2), v3(this.bx + sway * 0.4, Math.min(-1.5, arch - 3.8), BASE - 0.4), v3(lerp(this.bx, h.x, 0.25) + sway, arch, lerp(BASE - 0.8, h.z, 0.1)), v3(lerp(this.bx, h.x, 0.72) + sway * 0.3, Math.max(arch * 0.75, h.y * 0.8) + (this.down || this.state === 'bite' ? 0.7 : 0.5), lerp(BASE, h.z, 0.62) - (this.down || this.state === 'bite' ? 0 : 0.8)), back]; this.neck.update(P, t);
    for (const f of this.M.fins) { f.f.rotation.y = f.s * (-0.25 + this.open * 0.5 + Math.sin(t * 2 + f.s) * 0.08); f.f.rotation.z = f.s * (Math.sin(t * 2.6) * 0.06 + this.open * 0.15); } for (const w of this.M.whisk) { w.j.rotation.x = Math.sin(t * 2.3 - w.k * 0.6 + w.s) * 0.13 + 0.05; w.j.rotation.y = Math.cos(t * 1.9 - w.k * 0.5) * 0.1 * w.s; }
    const hot = this.state === 'breath' ? 2.4 + Math.sin(t * 14) * 1.3 : this.down ? 1.6 + Math.sin(t * 8) * 0.5 : 0.55, fl = this.flashT > 0; this.M.pm.emissiveIntensity = fl ? 6 : hot; this.M.halo.material.opacity = this.state === 'breath' ? 0.4 + Math.sin(t * 14) * 0.15 : this.down ? 0.25 : 0.08; this.M.halo.scale.setScalar(this.state === 'breath' ? 1.5 + Math.sin(t * 7) * 0.25 : 1); this.light.intensity = 5 + hot * 4; this.neck.mat.emissive.setRGB(fl ? 0.5 : 0, fl ? 0.55 : 0, fl ? 0.55 : 0);
    for (const e of this.M.eyes) e.material.emissiveIntensity = this.state === 'windup' ? 5 : this.down ? 0.4 : 1.6; this.pos.set(h.x, h.y - 0.95, h.z + b.z * 0.5); this.yaw = Math.atan2(b.x, b.z); this.obj.position.set(0, 0, 0); this.obj.rotation.y = 0;
  }
  mouth() { return this.head.clone().addScaledVector(this.dir, 1.7).add(v3(0, -0.25, 0)); }
  shoot(to, dt) { const m = this.mouth(), d = to.clone().sub(m), L = d.length(), B = this.beam, g = this.game; B.visible = true; B.position.copy(m).addScaledVector(d, 0.5); B.scale.set(1 + Math.sin(this.t * 40) * 0.12, L, 1 + Math.cos(this.t * 37) * 0.12); B.quaternion.setFromUnitVectors(v3(0, -1, 0), d.normalize()); g.camRig.shake(0.05, 0.1); if (rate(1, dt)) { g.particles.emit({ x: to.x, y: 0.15, z: to.z, count: 5, spread: 0.7, velSpread: 3, vy: 5, vyr: 2, color: '#f0feff', color2: '#58c8d8', alpha: 0.8, alpha2: 0, size: 0.3, size1: 0.1, life: 0.6, gravity: 12, additive: false }); if (Math.random() < 0.25) g.audio.play('splash', { vol: 0.5, pitch: 0.8 }); } }
}

// a crest of water crossing the hall; whoever rolls into it comes out on the other side
class Wave {
  constructor(game, A, sp) {
    this.game = game; this.alive = true; this.projectile = true; this.A = A; this.z = -9.4; this.v = 8.2 * sp; this.pos = v3(0, 0, this.z); this.life = 0; const w = A.maxX - A.minX, N = 72, S = 12, pos = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= S; j++) { const a = j / S * Math.PI * 1.12 - 0.12, x = (i / N - 0.5) * w; pos.push(x, Math.sin(Math.max(0, a)) * 1.5, -Math.cos(a) * 1.05 + (a > 1.9 ? -(a - 1.9) * 0.35 : 0)); if (i < N && j < S) { const k = i * (S + 1) + j; idx.push(k, k + 1, k + S + 1, k + 1, k + S + 2, k + S + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); this.m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: '#3fb8c4', emissive: '#0e5a6a', emissiveIntensity: 0.7, roughness: 0.12, transparent: true, opacity: 0.78, side: THREE.DoubleSide })); this.m.frustumCulled = false; this.obj = new THREE.Group(); this.obj.add(this.m); this.obj.position.copy(this.pos);
  }
  update(dt) {
    const g = this.game, p = g.player; this.life += dt; this.z += this.v * dt; this.pos.z = this.z; const k = clamp(this.life * 3, 0, 1) * clamp((this.A.maxZ - this.z) / 2, 0, 1); this.obj.position.set((this.A.minX + this.A.maxX) / 2, 0, this.z); this.obj.scale.set(1, Math.max(0.02, k * (1 + Math.sin(this.life * 9) * 0.05)), 1);
    for (let i = 0; i < 3; i++) if (rate(1, dt)) g.particles.emit({ x: lerp(this.A.minX, this.A.maxX, Math.random()), y: 1.3 * k, z: this.z + 0.3, count: 1, spread: 0.3, velSpread: 0.8, vy: 1.6, vz: 3, color: '#f0feff', color2: '#9fe4ea', alpha: 0.8, alpha2: 0, size: 0.24, size1: 0.1, life: 0.5, gravity: 8, additive: false });
    if (!this.hit && Math.abs(p.pos.z - this.z) < 0.75 && p.pos.y < 1.2 && k > 0.4) { if (p.state === 'roll') { this.hit = true; g.particles.splash(p.pos.x, 0.4, p.pos.z); } else { this.hit = true; g.damagePlayer(3, v3(p.pos.x, 0, this.z - 1), { knock: 9 }); } } if (this.z > this.A.maxZ) this.remove = true;
  }
}
