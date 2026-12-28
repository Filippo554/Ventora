// Ottone, il Vecchio Polpo: an octopus as big as a house who loves everything made of bronze, and wears the lost bell of
// the pier as a hat. Head, eyes with heavy lids, a siphon that puffs, and arms that bend along their whole length.
import * as THREE from 'three';
import { clamp, lerp, smoothstep, Simplex2 } from '../engine/noise.js';
import { noSnow } from '../engine/atmos.js';

const sx = new Simplex2(77), std = (o) => new THREE.MeshStandardMaterial(o), V = (x, y, z) => new THREE.Vector3(x, y, z);
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const C1 = new THREE.Color('#a8452f'), C2 = new THREE.Color('#5c2140'), C3 = new THREE.Color('#e89a6c'), PALE = new THREE.Color('#f0c9a8');
const tint = (c, n, up) => c.copy(C2).lerp(C1, clamp(0.35 + up * 0.55 + n * 0.45, 0, 1)).lerp(C3, smoothstep(0.42, 0.7, n) * 0.75);

// rings and freckles, like those of a real octopus: distance from the nearest of a cloud of scattered points
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function rings(c, x, y, z, q) { x *= q; y *= q; z *= q; const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let d = 9, h = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const a = X + i, b = Y + j, e = Z + k, r = hash(a + 5, b, e), dd = Math.hypot(a + hash(a, b, e) - x, b + hash(b, e, a) - y, e + hash(e, a, b) - z) / (0.55 + r * 0.75); if (dd < d) { d = dd; h = r; } } if (h < 0.35) return c; c.lerp(C2, 0.75 * smoothstep(0.42, 0.33, d)); c.lerp(C3, 0.85 * smoothstep(0.3, 0.22, d)); return c.lerp(C1, 0.6 * smoothstep(0.14, 0.06, d)); }

// the bell: a real profile, with two ribs and a clapper
export function bellModel(k = 1) {
  const g = new THREE.Group(), br = std({ color: '#c08a3c', metalness: 0.85, roughness: 0.32, side: THREE.DoubleSide }), old = std({ color: '#5f9a86', roughness: 0.75, metalness: 0.3 }), pr = [[0.001, 1.52], [0.3, 1.5], [0.5, 1.38], [0.58, 1.15], [0.6, 0.85], [0.66, 0.5], [0.8, 0.2], [1, 0], [0.96, -0.05], [0.88, 0.0]].map(([a, b]) => new THREE.Vector2(a, b));
  g.add(mesh(new THREE.LatheGeometry(pr, 48), br)); for (const [r, y, w] of [[0.605, 0.98, 0.028], [0.72, 0.36, 0.035], [0.985, 0.02, 0.05]]) g.add(mesh(new THREE.TorusGeometry(r, w, 10, 48).rotateX(Math.PI / 2), r === 0.72 ? old : br, 0, y, 0));
  g.add(mesh(new THREE.TorusGeometry(0.17, 0.055, 10, 24), br, 0, 1.64, 0)); const cl = new THREE.Group(); cl.position.y = 1.2; cl.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.05, 8), old, 0, -0.55, 0), mesh(new THREE.SphereGeometry(0.15, 16, 12), old, 0, -1.12, 0)); g.add(cl); g.userData.clapper = cl; g.scale.setScalar(k); return g;
}

// an arm: a tapering tube along a curve of n+1 points, pale below, with two rows of suckers; rebuilt when it moves
export class Arm {
  constructor(len, r0, mats, N = 34, M = 16) {
    this.len = len; this.r0 = r0; this.N = N; this.M = M; const n = (N + 1) * (M + 1), idx = [], col = new Float32Array(n * 3), c = new THREE.Color(), seed = Math.random() * 40;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = j / M * 6.28318, up = -Math.cos(a), q = sx.noise(i * 0.34 + seed, Math.sin(a) * 1.4); rings(tint(c, q, up * 0.5 + 0.2), Math.sin(a) * r0 * (1 - i / N * 0.7) + seed, up * r0 * (1 - i / N * 0.7), i / N * len, 1.5).lerp(PALE, smoothstep(0.45, 0.85, Math.cos(a))); col.set([c.r, c.g, c.b], (i * (M + 1) + j) * 3); }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); this.geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); this.geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); this.geo.setIndex(idx);
    this.o = new THREE.Group(); const m = mesh(this.geo, mats.skin); m.frustumCulled = false; this.sk = new THREE.InstancedMesh(mats.cupG, mats.cup, (N - 4) * 2); this.sk.frustumCulled = false; this.o.add(m, this.sk); this.pts = Array.from({ length: N + 1 }, () => V(0, 0, 0)); this.nor = Array.from({ length: N + 1 }, () => V(0, 0, 0));
  }
  // yaw = the way it bends to; bend(s) = angle from the vertical at s in 0..1; sway(s) = small sideways angle
  shape(x, y, z, yaw, bend, sway = () => 0) {
    const N = this.N, M = this.M, ds = this.len / N, fx = Math.sin(yaw), fz = Math.cos(yaw), P = this.geo.attributes.position, Q = this.geo.attributes.normal, m4 = _m, sz = _s; let px = x, py = y, pz = z;
    for (let i = 0; i <= N; i++) {
      const s = i / N, a = bend(s), w = sway(s), sa = Math.sin(a), ca = Math.cos(a), ox = Math.cos(yaw) * w, oz = -Math.sin(yaw) * w; this.pts[i].set(px, py, pz);
      const nx = fx * ca, ny = -sa, nz = fz * ca, bx = fz, bz = -fx, r = this.r0 * (0.07 + 0.93 * Math.pow(1 - s, 0.8)) * (1 + 0.35 * Math.exp(-s * 9)); this.nor[i].set(nx, ny, nz);
      for (let j = 0; j <= M; j++) { const t = j / M * 6.28318, c = Math.cos(t), e = Math.sin(t), k = i * (M + 1) + j, f = c > 0 ? 0.86 : 1; P.setXYZ(k, px + (nx * c * f + bx * e) * r, py + ny * c * f * r, pz + (nz * c * f + bz * e) * r); Q.setXYZ(k, nx * c + bx * e, ny * c, nz * c + bz * e); }
      if (i > 1 && i < N - 2) for (const d of [0, 1]) { const q = (i - 2) * 2 + d; if (q >= 60) break; const u = d ? 0.42 : -0.42, rr = r * 0.36; _q.setFromUnitVectors(_z, _v.set(nx * 0.9 + bx * u, ny * 0.9, nz * 0.9 + bz * u).normalize()); m4.compose(_p.set(px + (nx * 0.8 + bx * u) * r, py + ny * 0.8 * r, pz + (nz * 0.8 + bz * u) * r), _q, sz.set(rr, rr, rr)); this.sk.setMatrixAt(q, m4); }
      px += (fx * sa + ox) * ds; py += ca * ds; pz += (fz * sa + oz) * ds;
    }
    P.needsUpdate = Q.needsUpdate = true; this.sk.instanceMatrix.needsUpdate = true;
  }
}
const _m = new THREE.Matrix4(), _s = V(1, 1, 1), _p = V(0, 0, 0), _q = new THREE.Quaternion(), _v = V(0, 0, 0), _z = V(0, 0, 1);

export function octoMats() {
  const skin = std({ vertexColors: true, roughness: 0.36 }), cup = std({ color: '#f6dcc4', roughness: 0.4 }), cupG = new THREE.TorusGeometry(0.62, 0.32, 7, 14); return { skin, cup, cupG };
}
// the head: a great soft bulb leaning back, a heavy brow, two golden eyes
export function octoHead(mats) {
  const root = new THREE.Group(), N = 84, M = 112, pos = [], col = [], idx = [], c = new THREE.Color();
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    const v = i / N * Math.PI, a = j / M * 6.28318, sy = Math.cos(v), sr = Math.sin(v), y = sy * 3.5 + 3.1, up = smoothstep(1.2, 5.5, y); let r = sr * lerp(2.35, 3.05, up) * (1 - 0.24 * Math.exp(-((y - 1.5) ** 2) * 0.9)); const f = Math.cos(a); // f = 1 in front
    let x = Math.sin(a) * r, z = f * r * lerp(1, 1.12, up) - up * 1.5; if (f > 0) { const eye = Math.exp(-((Math.abs(x) - 1.35) ** 2) * 1.6 - (y - 2.7) ** 2 * 1.3); z += eye * 0.55; x += Math.sign(x) * eye * 0.18; z += Math.exp(-((y - 3.65) ** 2) * 4) * 0.3 * f; }
    const n = sx.fbm(x * 0.5 + 3, y * 0.5 + z * 0.4, 3), wart = Math.max(0, sx.noise(x * 2.3, y * 2.3 + z)) * 0.085; const L = Math.hypot(x, y - 3.1, z + up) || 1; pos.push(x + x / L * wart, y + (y - 3.1) / L * wart, z + z / L * wart);
    rings(tint(c, n * 1.5, clamp((y - 0.5) / 5, 0, 1)), x, y, z, 0.95); if (y < 1.2 && f > 0.2) c.lerp(PALE, 0.35 * smoothstep(1.2, 0, y)); col.push(c.r, c.g, c.b); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); { const q = g.attributes.normal; for (let i = 0; i <= N; i++) { const a = i * (M + 1), b = a + M; _v.set(q.getX(a) + q.getX(b), q.getY(a) + q.getY(b), q.getZ(a) + q.getZ(b)).normalize(); q.setXYZ(a, _v.x, _v.y, _v.z); q.setXYZ(b, _v.x, _v.y, _v.z); } } const body = mesh(g, mats.skin); root.add(body);
  const lidM = std({ color: '#8a3a34', roughness: 0.4, side: THREE.DoubleSide }), iris = std({ color: '#f0b530', roughness: 0.12, emissive: '#c87a10', emissiveIntensity: 0.55 }), ink = std({ color: '#140a10', roughness: 0.08 }), shine = new THREE.MeshBasicMaterial({ color: '#ffffff' }), eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 1.5, 2.75, 1.95); e.rotation.y = s * 0.34; const ball = mesh(new THREE.SphereGeometry(0.72, 30, 22), iris), pu = mesh(new THREE.SphereGeometry(0.5, 24, 16).scale(1, 0.42, 1), ink, 0, 0, 0.3), hi = mesh(new THREE.SphereGeometry(0.09, 10, 8), shine, 0.2, 0.25, 0.66); const up = new THREE.Group(), lo = new THREE.Group(); up.add(mesh(new THREE.SphereGeometry(0.8, 30, 14, 0, 6.2832, 0, Math.PI / 2), lidM)); const low = mesh(new THREE.SphereGeometry(0.79, 30, 14, 0, 6.2832, 0, Math.PI / 2), lidM); low.rotation.x = Math.PI; lo.add(low); e.add(ball, pu, hi, up, lo); root.add(e); eyes.push({ e, up, lo, pu, s }); }
  const si = mesh(new THREE.CylinderGeometry(0.36, 0.55, 1.1, 20, 1, true), lidM, 2.2, 1.35, 0.7); si.rotation.set(0.9, 0, -0.9); root.add(si);
  const bell = bellModel(1.75); bell.position.set(0, 6.05, -1.45); bell.rotation.set(-0.16, 0, 0.1); root.add(bell); noSnow(root);
  // lids: open 0..1 (0 = shut), mood -1 = cross, 1 = surprised
  const look = (open, mood, dx = 0) => { for (const q of eyes) { q.up.rotation.set(lerp(1.35, -0.55, open) + (mood < 0 ? -mood * 0.35 : 0), 0, q.s * (mood < 0 ? mood * 0.42 : 0.1 * mood)); q.lo.rotation.x = lerp(-0.6, 0.45, open); q.pu.position.x = dx * 0.24; q.pu.scale.setScalar(1 + Math.max(0, mood) * 0.35); } }; look(1, 0);
  return { root, body, eyes, bell, look };
}
