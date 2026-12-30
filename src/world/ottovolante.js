// The roller coaster of the fairground: one closed line around the whole park. The rails are swept along frames that bank by
// themselves into the bends, and turn head over heels in the loop. at(s, side, up) gives a point beside the track, s in metres.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Kit } from './treno.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2, C = (h) => new THREE.Color(h), Y = V(0, 1, 0);
const A = [[50, 1.4, 14], [50, 1.4, 6], [50, 1.4, -2], [50, 1.5, -9], [50, 4.2, -17], [49.4, 13, -32], [46, 22, -46], [38, 27.4, -57], [27, 27.6, -64], [13, 18, -68.5], [0, 6.4, -70], [-12, 3.8, -69.5], [-25, 9.5, -67], [-37, 17.5, -61], [-47, 18.4, -51], [-54, 11, -41], [-57.6, 4.4, -31], [-58.6, 2.4, -21]];
const B = [[-62, 2.5, 3], [-62, 4.6, 14], [-60, 11.5, 25], [-54, 16.5, 36], [-44.5, 15.5, 46], [-33, 8.6, 53.5], [-21, 4.6, 58], [-9, 9.4, 60], [3, 13, 60], [15, 9, 59], [26, 4.6, 56], [37, 7.4, 50.5], [46, 9.6, 42], [51.4, 6, 32], [51.6, 2.2, 23]];
const LOOP = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * TAU, r = 7.2 - 0.9 * (0.5 - 0.5 * Math.cos(a)); return [-58.8 - 3.1 * i / 12, 2.4 + r * (1 - Math.cos(a)), -10 + r * Math.sin(a) + (i / 12 - 0.5) * 3]; });

export class Ottovolante {
  constructor() {
    const pts = [...A, ...LOOP, ...B].map((q) => V(...q)), n = pts.length, c = new THREE.CatmullRomCurve3(pts, true, 'centripetal'), fine = 5200, P = [], S = [0]; for (let i = 0; i <= fine; i++) { P.push(c.getPoint(i / fine)); if (i) S.push(S[i - 1] + P[i].distanceTo(P[i - 1])); }
    this.L = S[fine]; const N = this.N = Math.round(this.L / 0.42), d = this.d = this.L / N; this.P = []; this.T = []; this.U = []; const ts = []; let j = 0; for (let i = 0; i < N; i++) { const s = i * d; while (S[j + 1] < s) j++; const k = (s - S[j]) / (S[j + 1] - S[j]); this.P.push(P[j].clone().lerp(P[j + 1], k)); ts.push((j + k) / fine * n); }
    const at = (a, i) => a[((i % N) + N) % N]; for (let i = 0; i < N; i++) this.T.push(at(this.P, i + 1).clone().sub(at(this.P, i - 1)).normalize());
    // frames: carried along, and out of the loop pulled gently towards the lean the bend asks for
    const u = V(0, 1, 0), t = V(); for (let giro = 0; giro < 2; giro++) for (let i = 0; i < N; i++) { const T = this.T[i]; u.addScaledVector(T, -u.dot(T)).normalize(); if (!(ts[i] > A.length - 0.6 && ts[i] < A.length + 12.6)) { const k = at(this.T, i + 9).clone().sub(at(this.T, i - 9)).multiplyScalar(1 / (18 * d)); k.y = 0; t.copy(Y).addScaledVector(k, Math.min(300, this.v2(this.P[i].y)) / 9.8 * 0.85); t.addScaledVector(T, -t.dot(T)).normalize(); u.lerp(t, 0.07).normalize(); } this.U[i] = u.clone(); }
    this.R = this.T.map((T, i) => T.clone().cross(this.U[i]).normalize()); this.sCima = this.P.reduce((b, p, i) => (p.y > this.P[b].y ? i : b), 0) * d; this.s0 = this.vicino(V(50, 1.4, 1)); this.sGiro = [0, 0]; for (let i = 0; i < N; i++) { if (ts[i] < A.length) this.sGiro[0] = i * d; if (ts[i] < A.length + 12) this.sGiro[1] = i * d; }
  }
  v2(y) { return 40 + 2 * 8.6 * Math.max(0, 28 - y); }
  vicino(p) { let b = 0, m = 1e9; this.P.forEach((q, i) => { const e = q.distanceToSquared(p); if (e < m) { m = e; b = i; } }); return b * this.d; }
  // the frame at s: f.p place, f.t ahead, f.u up, f.r right
  frame(s, f = {}) { const N = this.N, q = (((s / this.d) % N) + N) % N, i = Math.floor(q), k = q - i, j = (i + 1) % N; for (const [a, b] of [['p', 'P'], ['t', 'T'], ['u', 'U'], ['r', 'R']]) (f[a] ||= V()).copy(this[b][i]).lerp(this[b][j], k); f.t.normalize(); f.u.normalize(); f.r.normalize(); return f; }
  at(s, side = 0, up = 0, out = V()) { const f = this.frame(s, this._f ||= {}); return out.copy(f.p).addScaledVector(f.r, side).addScaledVector(f.u, up); }
  // a round bar beside the line
  barra(side, up, r, seg, passo, col) {
    const M = Math.floor(this.N / passo), P = new Float32Array((M + 1) * seg * 3), Q = new Float32Array(P.length), I = [], f = {}; for (let i = 0; i <= M; i++) { this.frame((i % M) * passo * this.d, f); for (let k = 0; k < seg; k++) { const a = k / seg * TAU, x = Math.cos(a), y = Math.sin(a), o = (i * seg + k) * 3; for (const [e, m] of [['x', 0], ['y', 1], ['z', 2]]) { const w = f.r[e] * x + f.u[e] * y; Q[o + m] = w; P[o + m] = f.p[e] + f.r[e] * side + f.u[e] * up + w * r; } if (i < M) { const b = (k + 1) % seg, a0 = i * seg; I.push(a0 + k, a0 + seg + k, a0 + b, a0 + b, a0 + seg + k, a0 + seg + b); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); const K = new Float32Array(P.length), q = C(col); for (let i = 0; i < K.length; i += 3) { K[i] = q.r; K[i + 1] = q.g; K[i + 2] = q.b; } g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setIndex(I); return g;
  }
  build(M, S) {
    const g = mergeGeometries([this.barra(-0.52, 0, 0.075, 6, 2, '#f4ead2'), this.barra(0.52, 0, 0.075, 6, 2, '#f4ead2'), this.barra(0, -0.62, 0.2, 8, 2, '#d8433a')]), o = new THREE.Mesh(g, M.l); o.castShadow = true; o.receiveShadow = true; S.add(o);
    // the ties, one shape many times
    const K = new Kit(); K.box('a', 1.12, 0.07, 0.12, '#f4ead2', 0, -0.06, 0, null, 0.02); for (const s of [-1, 1]) K.box('a', 0.07, 0.72, 0.09, '#d8433a', s * 0.27, -0.33, 0, [0, 0, s * -0.72], 0.02); const n = Math.floor(this.L / 1.5), I = new THREE.InstancedMesh(mergeGeometries(K.P.a), M.l, n), m = new THREE.Matrix4(), f = {}; for (let i = 0; i < n; i++) { this.frame(i * this.L / n, f); m.makeBasis(f.r, f.u, f.t.clone().negate()).setPosition(f.p); I.setMatrixAt(i, m); } I.castShadow = true; I.frustumCulled = false; S.add(I);
    // legs down to the grass
    const Q = new Kit(); for (let s = 4; s < this.L; s += 9.5) { this.frame(s, f); if (f.u.y < 0.55 || f.p.y < 2.2) continue; const a = f.p.clone().addScaledVector(f.u, -0.7), h = a.y; for (const e of h > 9 ? [-1, 1] : [0]) { const b = V(a.x + f.r.x * e * h * 0.17, 0, a.z + f.r.z * e * h * 0.17), d = a.clone().sub(b), l = d.length(), g = new THREE.CylinderGeometry(0.13, 0.19, l, 8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, d.normalize())); Q.add('s', g, '#e8e0f0', (a.x + b.x) / 2, h / 2, (a.z + b.z) / 2).cyl('s', 0.4, 0.5, 0.24, '#5a566a', b.x, 0.1, b.z, null, 12); if (e > 0) for (let y = 5; y < h - 2.5; y += 5) { const w = 2 * h * 0.17 * (1 - y / h); Q.add('s', new THREE.CylinderGeometry(0.07, 0.07, w, 6).rotateZ(PI / 2).rotateY(-Math.atan2(f.r.z, f.r.x)), '#d8433a', a.x, y, a.z); } } } Q.fino(M, S);
  }
}

// the train is a caterpillar: a head that smiles, and segments one can sit in
export function bruco(i) {
  const K = new Kit(), c = ['#6cc24a', '#f2c230', '#f2874a'][i % 3], d = ['#4a9a34', '#d8a018', '#d8652a'][i % 3];
  K.add('l', new THREE.SphereGeometry(1, 28, 18, 0, TAU, PI * 0.42, PI * 0.58).scale(0.82, 0.82, 1.02), c, 0, 0.72, 0).toro('l', 0.8, 0.085, '#fff2d8', 0, 0.91, 0, [PI / 2, 0, 0]).box('s', 1.02, 0.14, 0.5, '#7a2a3a', 0, 0.48, 0.36, null, 0.06).box('s', 1.02, 0.6, 0.14, '#7a2a3a', 0, 0.78, 0.66, [0.18, 0, 0], 0.06).box('o', 0.9, 0.07, 0.07, '#ffd98a', 0, 0.98, -0.32, null, 0.03);
  for (const s of [-1, 1]) { for (const z of [-0.5, 0.5]) K.cyl('s', 0.17, 0.17, 0.12, '#3a3444', s * 0.52, 0.16, z, [0, 0, PI / 2], 14); for (let k = 0; k < 3; k++) K.ball('l', 0.13, d, s * 0.8, 0.5, (k - 1) * 0.46, [0.6, 1, 1]); K.ball('l', 0.16, '#fff2d8', s * 0.76, 0.62, 0, [0.35, 1, 1]); }
  if (i === 0) { K.ball('l', 0.62, c, 0, 0.92, -1.28).ball('l', 0.13, '#e8483a', 0, 0.92, -1.93); for (const s of [-1, 1]) { K.ball('l', 0.2, '#ffffff', s * 0.25, 1.14, -1.76, [0.9, 1.15, 0.6]).ball('l', 0.1, '#1a1424', s * 0.24, 1.14, -1.87, [0.9, 1.15, 0.5]).ball('l', 0.035, '#ffffff', s * 0.24 + 0.03, 1.19, -1.92).ball('l', 0.13, '#ff9aa8', s * 0.43, 0.84, -1.7, [1, 0.7, 0.5]); const q = new THREE.QuadraticBezierCurve3(V(s * 0.2, 1.45, -1.25), V(s * 0.25, 1.9, -1.3), V(s * 0.5, 2, -1.45)); K.add('l', new THREE.TubeGeometry(q, 10, 0.035, 6), '#3a3444', 0, 0, 0).ball('luce', 0.11, '#ffd860', s * 0.5, 2, -1.45); } K.add('l', new THREE.TorusGeometry(0.27, 0.035, 8, 18, PI).rotateZ(PI), '#7a2a3a', 0, 0.8, -1.83, [-0.16, 0, 0]); } else K.cyl('s', 0.09, 0.09, 0.7, '#3a3444', 0, 0.34, -1.1, [PI / 2, 0, 0], 8);
  return K;
}
