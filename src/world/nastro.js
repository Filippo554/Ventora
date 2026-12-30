// A road that goes where it likes: up, down, upside down. A closed line carries a frame with it (ahead, up, right); wherever
// one is on it, down is the road. Everything on the road is kept in its own measures: s along it, d to the right, h above it.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0), C = (h) => new THREE.Color(h);

export class Nastro {
  // punti: [x, y, z, half width]; o.liberi: [from, to] stretches (in points) where the frame is only carried along (loops);
  // o.viti: [from, to, turns] stretches where the road also turns round itself
  constructor(punti, o = {}) {
    const n = punti.length, c = new THREE.CatmullRomCurve3(punti.map((q) => V(q[0], q[1], q[2])), true, 'centripetal'), fine = n * 160, P = [], S = [0]; for (let i = 0; i <= fine; i++) { P.push(c.getPoint(i / fine)); if (i) S.push(S[i - 1] + P[i].distanceTo(P[i - 1])); }
    this.L = S[fine]; const N = this.N = Math.round(this.L / 0.75), d = this.d = this.L / N; this.P = []; this.T = []; this.U = []; this.W = new Float32Array(N); const ts = this.ts = []; let j = 0;
    for (let i = 0; i < N; i++) { const s = i * d; while (S[j + 1] < s) j++; const k = (s - S[j]) / (S[j + 1] - S[j] || 1), t = (j + k) / fine * n; this.P.push(P[j].clone().lerp(P[j + 1], k)); ts.push(t); const a = Math.floor(t) % n, e = t - Math.floor(t), q = e * e * (3 - 2 * e); this.W[i] = (punti[a][3] || 6) * (1 - q) + (punti[(a + 1) % n][3] || 6) * q; }
    const at = (a, i) => a[((i % N) + N) % N]; for (let i = 0; i < N; i++) this.T.push(at(this.P, i + 1).clone().sub(at(this.P, i - 1)).normalize());
    const u = V(0, 1, 0), t = V(), lib = (x) => (o.liberi || []).some(([a, b]) => x > a && x < b), bank = o.bank ?? 0.75;
    for (let giro = 0; giro < 2; giro++) for (let i = 0; i < N; i++) { const T = this.T[i]; u.addScaledVector(T, -u.dot(T)).normalize(); if (!lib(ts[i])) { const k = at(this.T, i + 8).clone().sub(at(this.T, i - 8)).multiplyScalar(1 / (16 * d)); k.y = 0; t.copy(Y).addScaledVector(k, 26 * bank); t.addScaledVector(T, -t.dot(T)).normalize(); u.lerp(t, 0.09).normalize(); } this.U[i] = u.clone(); }
    // the frames smoothed a little, then the screws
    for (let giro = 0; giro < 3; giro++) { const B = this.U.map((q) => q.clone()); for (let i = 0; i < N; i++) { const q = this.U[i].copy(at(B, i - 2)).add(at(B, i - 1)).add(B[i]).add(at(B, i + 1)).add(at(B, i + 2)), T = this.T[i]; q.addScaledVector(T, -q.dot(T)).normalize(); } }
    for (const [a, b, g] of o.viti || []) for (let i = 0; i < N; i++) if (ts[i] > a && ts[i] < b) { const k = (ts[i] - a) / (b - a), e = k * k * k * (k * (k * 6 - 15) + 10); this.U[i].applyAxisAngle(this.T[i], e * g * Math.PI * 2); }
    this.R = this.T.map((T, i) => T.clone().cross(this.U[i]).normalize());
    // how much it bends sideways, seen from the road: positive to the right
    this.K = new Float32Array(N); for (let i = 0; i < N; i++) this.K[i] = at(this.T, i + 3).clone().sub(at(this.T, i - 3)).dot(this.R[i]) / (6 * d); for (let g = 0; g < 4; g++) { const B = this.K.slice(); for (let i = 0; i < N; i++) this.K[i] = (at(B, i - 2) + at(B, i - 1) + B[i] + at(B, i + 1) + at(B, i + 2)) / 5; }
  }
  i(s) { return ((Math.round(s / this.d) % this.N) + this.N) % this.N; }
  val(A, s) { const N = this.N, q = (((s / this.d) % N) + N) % N, i = Math.floor(q); return A[i] + (A[(i + 1) % N] - A[i]) * (q - i); }
  k(s) { return this.val(this.K, s); } w(s) { return this.val(this.W, s); }
  frame(s, f = {}) { const N = this.N, q = (((s / this.d) % N) + N) % N, i = Math.floor(q), k = q - i, j = (i + 1) % N; for (const [a, b] of [['p', 'P'], ['t', 'T'], ['u', 'U'], ['r', 'R']]) (f[a] ||= V()).copy(this[b][i]).lerp(this[b][j], k); f.t.normalize(); f.u.normalize(); f.r.normalize(); return f; }
  at(s, d = 0, h = 0, out = V()) { const f = this.frame(s, this._f ||= {}); return out.copy(f.p).addScaledVector(f.r, d).addScaledVector(f.u, h); }
  // the s of a point of the list
  sp(p) { let a = 0; while (a < this.N - 1 && this.ts[a] < p) a++; return a * this.d; }
  delta(a, b) { let q = (a - b) % this.L; if (q > this.L / 2) q -= this.L; if (q < -this.L / 2) q += this.L; return q; }
  // is a place in the world clear of the road, by that much
  libero(x, y, z, r, alto = 0) { for (let i = 0; i < this.N; i += 3) { const p = this.P[i], w = this.W[i] + r; if (Math.abs(p.x - x) < w && Math.abs(p.z - z) < w && p.y > y - 3 && p.y < y + alto + 4 && Math.hypot(p.x - x, p.z - z) < w) return false; } return true; }
  // a profile [[offset from the edge or the middle, height, u]] carried along; lato: -1 left edge, 1 right edge, 0 the middle (offset in half widths)
  striscia(prof, o = {}) {
    const { lato = 0, da = 0, a = this.L, passo = 1.5, col = '#ffffff', ripeti = 8, chiuso = !o.a } = o, M = Math.max(2, Math.round((a - da) / passo)), m = prof.length, P = [], Q = [], U = [], K = [], I = [], f = {}, v = V(), q = C(col);
    for (let i = 0; i <= M; i++) { const s = da + (a - da) * (i / M); this.frame(s, f); const w = this.w(s); for (let k = 0; k < m; k++) { const [x, y, uu] = prof[k], d = lato ? lato * (w + x) : x * w; v.copy(f.p).addScaledVector(f.r, d).addScaledVector(f.u, y); P.push(v.x, v.y, v.z); U.push(uu ?? k / (m - 1), (s - da) / ripeti); K.push(q.r, q.g, q.b); if (i < M && k < m - 1) { const e = i * m + k, z = e + m, giu = lato < 0; if (giu) I.push(e, z, e + 1, e + 1, z, z + 1); else I.push(e, e + 1, z, e + 1, z + 1, z); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); void Q; void chiuso; return g;
  }
}
