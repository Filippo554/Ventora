// The Paper Boat: water that is really there. A shallow river on a grid (local inertia: Bates 2010, with the small smoothing of de Almeida),
// earth that can be dug, heaped and that slides when it is too steep, and a boat that goes where the current takes it.
import { mulberry32, clamp, smoothstep, Simplex2 } from '../engine/noise.js';
export const NX = 160, NZ = 88, C = 0.125, LX = NX * C / 2, LZ = NZ * C / 2, N = NX * NZ; // twenty metres by eleven
const S = Math.sin, K = Math.cos, PI = Math.PI, hyp = Math.hypot, GR = 9.8, MAN = 0.062, TE = 0.86, VMAX = 2.6;
export const ix = (x) => clamp(Math.floor((x + LX) / C), 0, NX - 1), iz = (z) => clamp(Math.floor((z + LZ) / C), 0, NZ - 1), px = (i) => (i + 0.5) * C - LX, pz = (j) => (j + 0.5) * C - LZ;
const seg = (P, x, z) => { let m = 1e9, u = 0, l0 = 0; for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], ex = bx - ax, ez = bz - az, L2 = ex * ex + ez * ez || 1, t = clamp(((x - ax) * ex + (z - az) * ez) / L2, 0, 1), d = hyp(x - ax - ex * t, z - az - ez * t); if (d < m) { m = d; u = l0 + t * Math.sqrt(L2); } l0 += Math.sqrt(L2); } return [m, u]; };
export { seg };

// ---------------------------------------------------------------- the stretches of the river, from the spring to the sea
// p: height at the left and at the right; letto: an old bed [points, width, depth]; monte: a heap; conca: a hollow; roccia: rock that no shovel moves
export const TRATTI = [
  { id: 'sorgente', nome: 'La sorgente', p: [1.15, 0.0], fonte: [-8.3, -1.2, 0.17], pozza: [-8.3, -1.2, 1.25, 0.62], foce: [9.2, 0.9, 1.1],
    letti: [[[[-6.7, -0.9], [-4.6, 0.7], [-2.2, 1.2], [0.2, -0.2], [2.6, -1.5], [5.4, -0.8], [7.4, 0.6], [9.2, 0.9]], 0.62, 0.42]], monti: [[-0.9, 0.55, 1.15, 0.62]], rocce: [[-5.6, -2.7, 0.7, 0.7], [-3.4, 3.2, 0.8, 0.8], [3.4, 1.5, 0.75, 0.6], [6.9, -2.9, 0.9, 0.9], [-1.6, -3.4, 0.6, 0.6]], aiuole: [[-3.0, -0.75], [4.2, -3.1]], par: 2.8 },
  { id: 'sassaia', nome: 'La sassaia', p: [1.3, 0.0], fonte: [-8.4, 1.6, 0.18], pozza: [-8.4, 1.6, 1.2, 0.6], foce: [9.2, -1.6, 1.1],
    letti: [[[[-7.2, 1.5], [-5.2, 0.9], [-3.7, 0.4]], 0.6, 0.4], [[[4.6, -0.4], [6.6, -1.2], [9.2, -1.6]], 0.62, 0.42]], monti: [],
    rocce: [[-2.0, 0.3, 1.25, 1.1], [0.1, -1.2, 0.85, 0.9], [0.6, 1.35, 0.95, 1.0], [2.9, 0.3, 0.9, 0.8], [-3.6, -2.3, 0.8, 0.8], [-4.3, 3.1, 0.75, 0.7], [2.9, -3.0, 0.9, 0.9], [3.6, 3.2, 0.9, 0.8], [-0.6, 3.6, 0.6, 0.6], [6.6, 1.9, 0.8, 0.7], [-6.4, -2.6, 0.7, 0.6]], aiuole: [[-1.5, -2.9], [5.1, 2.7], [6.3, -3.2]], par: 5.4 },
  { id: 'mulino', nome: 'Il mulino', p: [1.35, 0.0], fonte: [-8.4, -0.4, 0.2], pozza: [-8.4, -0.4, 1.25, 0.6], foce: [9.2, 1.6, 1.1],
    letti: [[[[-7.2, -0.2], [-5.0, 0.6], [-2.6, 1.6], [0.4, 1.9], [3.2, 1.6], [6.4, 1.9], [9.2, 1.6]], 0.64, 0.46], [[[1.2, -2.5], [3.4, -2.9], [5.6, -2.4], [7.6, -0.4], [8.6, 1.0]], 0.55, 0.42]], monti: [[-5.8, 0.25, 0.8, 0.5]],
    rocce: [[-2.9, -0.4, 0.75, 0.8], [5.0, -0.3, 0.9, 0.8], [-5.6, -2.9, 0.8, 0.7], [-0.3, 3.9, 0.7, 0.7], [-5.4, 3.2, 0.7, 0.6], [2.6, 0.35, 0.62, 0.9], [2.7, 3.1, 0.7, 0.9], [2.4, -3.75, 0.55, 0.7], [2.5, -1.75, 0.55, 0.7]], ruote: [{ x: 2.4, z: -2.75, a: 0.1, giri: 3 }], cancelli: [{ x: 2.6, z: 1.7, a: -0.05, l: 2.4, da: 0 }], aiuole: [[-1.2, -3.6], [5.9, 3.5]], par: 5.2 },
  { id: 'conca', nome: 'La conca', p: [1.35, 0.1], fonte: [-8.4, 0.6, 0.24], pozza: [-8.4, 0.6, 1.2, 0.6], foce: [9.2, -0.8, 1.1],
    letti: [[[[-7.2, 0.5], [-5.2, -0.4], [-3.0, -0.3]], 0.62, 0.44], [[[3.4, 0.1], [5.4, 0.9], [7.4, 0.0], [9.2, -0.8]], 0.62, 0.44]], monti: [[-5.9, 0.0, 0.8, 0.5]], conche: [[-0.2, 0.0, 2.5, 0.72]], buche: [[-0.5, 0.7, 0.5]],
    rocce: [[2.5, 1.7, 0.8, 0.8], [2.3, -1.9, 0.8, 0.8], [-3.2, 2.7, 0.8, 0.7], [-3.0, -2.9, 0.8, 0.8], [6.3, -2.4, 0.8, 0.7]], aiuole: [[-1.9, -3.4], [4.4, 3.2]], par: 3.4 },
  { id: 'borgo', nome: 'I piedi asciutti', p: [1.3, 0.0], fonte: [-8.4, -1.6, 0.2], pozza: [-8.4, -1.6, 1.2, 0.6], foce: [9.2, 0.4, 1.1],
    letti: [[[[-7.2, -1.4], [-5.2, -0.6], [-3.2, -0.1], [-0.6, 0.2], [2.0, 0.1], [4.6, 0.3], [6.8, 0.5], [9.2, 0.4]], 0.62, 0.36]], monti: [[-5.6, -0.8, 0.75, 0.45]], conche: [[0.7, 0.2, 2.0, 0.2]],
    case: [[-0.5, -0.7], [0.4, 0.95], [1.5, -0.55], [2.1, 0.75]], rocce: [[-2.7, 3.4, 0.7, 0.7], [-4.4, -3.2, 0.8, 0.8], [5.4, -2.7, 0.8, 0.8], [5.2, 3.3, 0.8, 0.8]], aiuole: [[-0.2, -4.0], [2.6, 3.9]], par: 6.2 },
  { id: 'diga', nome: 'La vecchia diga', p: [1.25, -0.25], lago: [-5.4, 1.12], foce: [9.2, 0.2, 1.7], diga: [-4.1, 0.7, 1.4], barche: 40,
    letti: [[[[-3.4, 0.2], [-1.4, 0.9], [0.8, 0.5], [3.0, -0.8], [5.4, -0.9], [7.4, 0], [9.2, 0.2]], 0.85, 0.5]], monti: [[-1.2, 0.9, 1.0, 0.55], [3.4, -0.9, 1.1, 0.6], [6.6, -0.4, 0.9, 0.45]],
    rocce: [[-1.8, -2.7, 0.8, 0.8], [1.2, 3.2, 0.9, 0.8], [4.4, 2.2, 0.8, 0.7], [1.6, -3.3, 0.8, 0.8], [6.6, -3.2, 0.9, 0.8]], aiuole: [[-0.4, 3.4], [3.6, -3.4], [6.2, 2.4]], par: 6.4 },
  { id: 'spiaggia', nome: 'La spiaggia', p: [0.75, -0.55], libera: true, marea: [-0.14, 0.2, 34], rocce: [[-7.4, -2.6, 0.9, 0.8], [7.4, -3.3, 0.8, 0.9], [-8.6, 3.6, 0.7, 0.6]], letti: [], monti: [], par: 0 },
];

// what has to be dug and heaped to prove a stretch can be done: ['scava' | 'versa', points] or ['aspetta', seconds]
export const PROVE = {
  sorgente: [['scava', [[-3.0, 0.9], [-3.0, -0.6]], 3], ['scava', [[4.2, -1.1], [4.2, -2.9]], 3], ['scava', [[-7.6, -1.0], [-6.2, -0.6], [-5.4, 0.1]], 3], ['scava', [[-2.2, 1.2], [-0.9, 0.55], [0.3, -0.25]], 4]],
  sassaia: [['scava', [[-4.2, 0.4], [-3.6, -0.7], [-2.4, -1.5], [-1.1, -2.3], [0.2, -2.7], [1.5, -2.2], [2.4, -1.4], [3.6, -0.9], [5.0, -0.6]], 4], ['scava', [[6.3, -1.2], [6.3, -3.0]], 3], ['scava', [[5.0, -0.5], [5.1, 1.0], [5.1, 2.5]], 3], ['scava', [[-7.7, 1.5], [-6.4, 1.3]], 3]],
  mulino: [['scava', [[-4.0, 0.95], [-3.9, -0.6], [-3.0, -1.7], [-1.0, -2.3], [1.4, -2.55]], 4], ['scava', [[-1.1, -2.3], [-1.2, -3.4]], 3], ['scava', [[5.9, 1.9], [5.9, 3.3]], 3], ['versa', [[-3.0, 1.2], [-2.8, 1.8], [-3.0, 1.2]], 6], ['scava', [[-7.6, -0.3], [-6.4, 0.0], [-5.2, 0.5], [-4.4, 0.8]], 3], ['aspetta', 14], ['versa', [[-3.9, -0.5], [-4.0, -0.8]], 7], ['scava', [[-3.8, 1.0], [-2.9, 1.5], [-2.0, 1.7]], 5], ['richiama']],
  conca: [['scava', [[-1.4, -1.3], [-1.9, -3.3]], 6], ['scava', [[4.4, 0.5], [4.4, 3.0]], 3], ['versa', [[-0.5, 0.7], [-0.45, 0.72], [-0.5, 0.7]], 12], ['scava', [[-7.6, 0.5], [-6.3, 0.2], [-5.2, -0.3]], 3]],
  borgo: [['scava', [[-3.6, -0.2], [-2.9, 1.0], [-1.8, 2.0], [0.2, 2.6], [2.4, 2.6], [4.2, 1.7], [5.4, 0.6]], 5], ['scava', [[2.5, 2.6], [2.6, 3.7]], 3], ['versa', [[-2.4, 0.2], [-2.3, -0.3]], 5], ['scava', [[-3.3, -0.4], [-2.6, -2.2], [-0.4, -3.8]], 3], ['scava', [[-7.6, -1.4], [-6.4, -1.1], [-5.0, -0.6]], 3]],
  diga: [['scava', [[-2.0, 0.7], [-1.0, 0.85], [0.0, 0.7]], 4], ['scava', [[2.4, -0.4], [3.4, -0.85], [4.6, -0.95]], 4], ['scava', [[5.9, -0.7], [7.2, -0.1]], 3], ['scava', [[-0.6, 1.2], [-0.4, 3.2]], 3], ['scava', [[3.6, -1.2], [3.6, -3.2]], 3], ['scava', [[6.0, -0.6], [6.2, 2.2]], 3], ['scava', [[-3.2, 0.3], [-5.2, 0.1]], 7]],
};

// ---------------------------------------------------------------- the river
export class Fiume {
  constructor(q) {
    this.q = q; const f = () => new Float32Array(N); this.R = f(); this.T = f(); this.X = f(); this.W = f(); this.qx = f(); this.qz = f(); this.vx = f(); this.vz = f(); this.M = f(); this.G = f(); this.P = f(); this.B = f(); this.m2 = f(); this.nx = f(); this.nz = f(); this.out = f();
    this.t = 0; this.sacco = 0; this.MAX = 1.6; this.scavata = 0; this.eventi = []; this.fr = null; this.marea = 0; this.fatto = false; this.bagnate = 0; this.terreno(); this.barche = this.varo();
  }
  // the lie of the land
  terreno() {
    const q = this.q, rn = new Simplex2(q.id.length * 31 + q.id.charCodeAt(0)), { R, T, W, M, G } = this; this.S = this.S || null; const buche = this.buche = (q.buche || []).map(([x, z, r]) => ({ x, z, r, K: [], piena: false }));
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const k = j * NX + i, x = px(i), z = pz(j), u = (x + LX) / (2 * LX); let h = q.p[0] + (q.p[1] - q.p[0]) * (q.libera ? smoothstep(0.05, 1, (LZ - z) / (2 * LZ)) : u), sp = 0.95; h += rn.noise(x * 0.32, z * 0.32) * 0.09 + rn.noise(x * 1.1 + 40, z * 1.1) * 0.028;
      if (!q.libera) h += smoothstep(4.3, 5.3, Math.abs(z)) * 0.62 + smoothstep(-9.1, -9.9, x) * 0.6 + smoothstep(9.3, 9.95, x) * 0.5;
      for (const [P, w, d] of q.letti) { const [l] = seg(P, x, z); h -= d * (1 - smoothstep(w * 0.45, w * 1.25, l)); } for (const [a, b, r, d] of q.conche || []) h -= d * (1 - smoothstep(r * 0.45, r * 1.05, hyp(x - a, z - b)));
      for (const [a, b, r, d] of q.monti) h += d * Math.exp(-((hyp(x - a, z - b) / (r * 0.62)) ** 2)); if (q.pozza) { const [a, b, r, d] = q.pozza, l = hyp(x - a, z - b), o = q.p[0] + 0.02; if (l < r * 1.12) h = o - d * (1 - smoothstep(r * 0.55, r * 1.08, l)); else h = Math.max(h, o + 0.05 - Math.max(0, l - r * 1.55) * 0.75); }
      if (q.lago) { const l = q.lago[0], a = 1 - smoothstep(l - 0.3, l + 0.5, x); h = h * (1 - a) + a * (0.36 + smoothstep(3.4, 5.0, Math.abs(z)) * 1.35 + smoothstep(-8.9, -9.8, x) * 1.2); const [dx, dw, dh] = q.diga, e = Math.exp(-(((x - dx - K(z * 0.5) * 0.18) / dw) ** 4)); h = Math.max(h, h * (1 - e) + e * (dh + 0.03 * S(z * 3))); if (e > 0.4) sp = 1.3; }
      if (q.foce) { const [a, b, r] = q.foce, l = hyp((x - a) * 0.8, z - b); h -= 0.45 * (1 - smoothstep(r * 0.5, r * 1.05, l)); }
      R[k] = h - sp; T[k] = sp; for (const [a, b, r, e] of q.rocce) { const l = hyp(x - a, z - b) / r; if (l < 1.05) { const c = h + e * Math.sqrt(Math.max(0, 1 - l * l)) - (l > 0.9 ? 0.1 : 0); if (l < 0.92) { R[k] = Math.max(R[k], c); T[k] = 0; } } }
      for (const b of buche) { const l = hyp(x - b.x, z - b.z) / b.r; if (l < 1) { T[k] = 0; R[k] = h - 0.34 * Math.sqrt(1 - l * l) - 0.12; b.K.push(k); b.h = Math.max(b.h ?? -9, h); } }
    }
    this.liscia(3); const H = this.B; for (let k = 0; k < N; k++) H[k] = R[k] + T[k]; this.fonte = null; if (q.fonte) { const [x, z, por] = q.fonte, kk = []; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (hyp(px(i) - x, pz(j) - z) < 0.42) kk.push(j * NX + i); const l = this.liv = q.p[0] - 0.09; this.fonte = { K: kk, por, liv: l }; this.riempi(x, z, l); }
    if (q.lago) { this.liv = q.lago[1]; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i; if (px(i) < q.diga[0] - 0.2 && H[k] < q.lago[1]) W[k] = q.lago[1] - H[k]; } }
    this.fo = null; if (q.foce) { const [a, b, r] = q.foce, kk = []; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (hyp((px(i) - a) * 0.8, pz(j) - b) < r * 1.1 && px(i) > a - r * 1.2) kk.push(j * NX + i); this.fo = { K: kk, liv: H[iz(b) * NX + ix(a)] + 0.26 }; for (const k of kk) W[k] = Math.max(0, this.fo.liv - H[k]); }
    this.T0 = q.marea ? T.slice() : null; if (q.marea) { this.ml = q.marea[0]; for (let k = 0; k < N; k++) W[k] = Math.max(0, this.ml - H[k]); }
    for (let k = 0; k < N; k++) if (W[k] > 0.01) { M[k] = 1; } this.aiuole = (q.aiuole || []).map(([x, z]) => ({ x, z, k: iz(z) * NX + ix(x), su: 0, fiorita: false })); this.case = (q.case || []).map(([x, z]) => ({ x, z, k: iz(z) * NX + ix(x), acqua: 0, bagnata: false }));
    this.ruote = (q.ruote || []).map((r) => ({ ...r, k: iz(r.z) * NX + ix(r.x), v: 0, an: 0, su: false })); this.cancelli = (q.cancelli || []).map((c) => { const kk = []; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const dx = px(i) - c.x, dz = pz(j) - c.z, a = dx * K(c.a) - dz * S(c.a), b = dx * S(c.a) + dz * K(c.a); if (Math.abs(a) < 0.13 && Math.abs(b) < c.l / 2) kk.push(j * NX + i); } return { ...c, K: kk, su: 1 }; }); this.gate(0);
  }
  riempi(x, z, l) { const H = (k) => this.R[k] + this.T[k], v = new Uint8Array(N), s = [iz(z) * NX + ix(x)]; while (s.length) { const k = s.pop(); if (v[k] || H(k) >= l) continue; v[k] = 1; this.W[k] = l - H(k); const i = k % NX; if (i) s.push(k - 1); if (i < NX - 1) s.push(k + 1); if (k >= NX) s.push(k - NX); if (k < N - NX) s.push(k + NX); } }
  gate(dt) { for (const c of this.cancelli) { const a = c.da === undefined || this.ruote[c.da]?.su ? 0 : 1, p = c.su; c.su = clamp(c.su + Math.sign(a - c.su) * dt * 0.35, 0, 1); if (dt === 0 || c.su !== p) for (const k of c.K) this.X[k] = 1.25 * c.su; } }
  // where the boats are laid on the water
  varo() { const q = this.q; if (q.libera) return []; const r = mulberry32(5); if (!q.lago) return [this.nuova(q.fonte[0] + 0.1, q.fonte[1] + 0.5)]; return Array.from({ length: q.barche }, () => this.nuova(-9 + r() * 3.3, -3.1 + r() * 6.2)); }
  nuova(x, z) { return { x, z, vx: 0, vz: 0, a: x * 7 % 6, y: 0, su: false, arr: false, ferma: 0, ro: 0, be: 0 }; }
  richiama() { if (this.q.libera) return; if (this.q.lago) { for (const b of this.barche) if (!b.arr && b.ferma > 1 && b.x > -5) { b.x = -6 + (b.x * 13 % 1); b.z = b.z * 0.4; b.vx = b.vz = 0; } return; } this.barche[0] = this.posto(); }
  // where a boat floats best around the spring: if someone has dug its mouth too deep the pond is not where it was
  posto() { const [x, z] = this.q.fonte, r = this.q.pozza?.[2] ?? 1.2; if (this.prof(x + 0.1, z + 0.5) > 0.11) return this.nuova(x + 0.1, z + 0.5); let m = -9, a = x + 0.1, b = z + 0.5; for (let j = iz(z - r); j <= iz(z + r); j++) for (let i = ix(x - r * 0.4); i <= ix(x + r * 1.5); i++) { const k = j * NX + i, l = hyp(px(i) - x - 0.1, pz(j) - z - 0.5), w = Math.min(this.W[k], this.W[k - 1], this.W[k + 1], this.W[k - NX], this.W[k + NX]), p = Math.min(w, 0.2) * 6 - l * 0.35; if (w > 0.05 && p > m) { m = p; a = px(i); b = pz(j); } } return this.nuova(a, b); }
  // ---------------------------------------------------------------- the shovel
  quota(x, z) { const a = clamp((x + LX) / C - 0.5, 0, NX - 1.001), b = clamp((z + LZ) / C - 0.5, 0, NZ - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * NX + i, B = this.B; return (B[k] * (1 - u) + B[k + 1] * u) * (1 - v) + (B[k + NX] * (1 - u) + B[k + NX + 1] * u) * v; }
  prof(x, z) { const a = clamp((x + LX) / C - 0.5, 0, NX - 1.001), b = clamp((z + LZ) / C - 0.5, 0, NZ - 1.001), i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * NX + i, B = this.W; return (B[k] * (1 - u) + B[k + 1] * u) * (1 - v) + (B[k + NX] * (1 - u) + B[k + NX + 1] * u) * v; }
  zona(x, z, r, f) { const i0 = ix(x - r), i1 = ix(x + r), j0 = iz(z - r), j1 = iz(z + r); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const l = hyp(px(i) - x, pz(j) - z) / r; if (l < 1) f(j * NX + i, (1 - l * l) ** 1.5, l); } this.tocca(i0 - 2, j0 - 2, i1 + 2, j1 + 2); }
  tocca(a, b, c, d) { const f = this.fr ||= { a: NX, b: NZ, c: 0, d: 0, t: 0 }; f.a = Math.max(1, Math.min(f.a, a)); f.b = Math.max(1, Math.min(f.b, b)); f.c = Math.min(NX - 2, Math.max(f.c, c)); f.d = Math.min(NZ - 2, Math.max(f.d, d)); f.t = 40; }
  vietato(x, z, m = 0.36) { for (const c of this.case) if (hyp(x - c.x, z - c.z) < m) return true; return false; }
  scava(x, z, dt, r = 0.42) { let v = 0; const T = this.T, P = this.P, A = dt * 1.7; this.zona(x, z, r, (k, f) => { const a = Math.min(T[k], f * A * (1 - P[k] * 0.4)); T[k] -= a; v += a; P[k] *= 1 - f * Math.min(1, dt * 8); }); v *= C * C; this.scavata += v; this.sacco = Math.min(this.MAX, this.sacco + v); return v; }
  versa(x, z, dt, r = 0.42) { if (this.sacco <= 0.0005) return 0; let s = 0; const A = dt * 1.5, T = this.T, h0 = this.quota(x, z); this.zona(x, z, r, (k, f) => { s += f; }); const vuole = s * A * C * C, m = Math.min(1, this.sacco / vuole); this.zona(x, z, r, (k, f) => { if (this.B[k] < h0 + 0.9) T[k] += f * A * m; }); this.sacco = Math.max(0, this.sacco - vuole * m); return vuole * m; }
  // a tower out of a bucket: pressed sand stands straight, until the sea gets to it
  torre(x, z, r = 0.3, h = 0.42) { let b = -9, s = 0; this.zona(x, z, r, (k) => { b = Math.max(b, this.B[k]); s++; }); const v = s * h * C * C * 0.8; if (this.sacco < v) return false; this.zona(x, z, r * 1.02, (k, f, l) => { const top = b + h * (l < 0.55 ? 1 : 1.0) + (l > 0.6 ? 0.07 : 0), d = top - this.B[k]; if (d > 0) { this.T[k] += d; this.P[k] = 1; } }); this.sacco -= v; return true; }
  // earth slides where it is too steep; when wet it slides sooner
  frana(dt) {
    const f = this.fr; if (!f) return; const { R, T, X, M, P, W } = this; let moti = 0; for (let n = 0; n < 2; n++) for (let j = f.b; j <= f.d; j++) for (let i = f.a; i <= f.c; i++) { const k = j * NX + i, t = T[k]; if (t <= 0) continue; const h = R[k] + t, lim = (P[k] > 0.5 ? 9 : W[k] > 0.05 ? 0.62 : 0.86) * C; let b = -1, e = lim; for (const o of [k + 1, k - 1, k + NX, k - NX]) { const d = h - R[o] - T[o] - X[o]; if (d > e) { e = d; b = o; } } if (b >= 0) { const m = Math.min(t, (e - lim) * 0.32); T[k] -= m; T[b] += m; if (m > 0.0004) moti++; } }
    if (moti > 2) f.t = Math.max(f.t, 12); if (--f.t <= 0) this.fr = null; else { f.a = Math.max(1, f.a - (moti > 6 ? 1 : 0)); f.b = Math.max(1, f.b - (moti > 6 ? 1 : 0)); f.c = Math.min(NX - 2, f.c + (moti > 6 ? 1 : 0)); f.d = Math.min(NZ - 2, f.d + (moti > 6 ? 1 : 0)); }
  }
  liscia(n) { const { R, T } = this, a = this.m2; for (let q = 0; q < n; q++) { for (let k = 0; k < N; k++) a[k] = T[k]; for (let j = 1; j < NZ - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; if (T[k] <= 0) continue; let s = 0, m = 0; for (const o of [k - 1, k + 1, k - NX, k + NX]) if (T[o] > 0) { s += R[o] + a[o] - R[k]; m++; } if (m) T[k] = Math.max(0.05, a[k] * 0.6 + s / m * 0.4); } } }
  // ---------------------------------------------------------------- one sixtieth of a second
  passo(dt = 1 / 60) {
    const { R, T, X, W, qx, qz, nx, nz, B, out, vx, vz, q } = this; this.t += dt; this.gate(dt); this.frana(dt); for (let k = 0; k < N; k++) B[k] = R[k] + T[k] + X[k];
    if (this.fonte) { const f = this.fonte; let l = 0; for (const k of f.K) l += B[k] + W[k]; l /= f.K.length; const p = f.por * clamp((f.liv + 0.02 - l) / 0.05, 0, 1) * dt / (f.K.length * C * C); this.sgorga = p; for (const k of f.K) W[k] += p; }
    const g = GR * dt / C, fr = GR * dt * MAN * MAN; let i, j, k;
    for (j = 0; j < NZ; j++) for (i = 0; i < NX - 1; i++) { k = j * NX + i; const o = k + 1, a = B[k] + W[k], b = B[o] + W[o], d = (a > b ? a : b) - (B[k] > B[o] ? B[k] : B[o]); if (d < 0.0015 || (W[k] <= 0 && W[o] <= 0)) { nx[k] = 0; continue; } const s = TE * qx[k] + (1 - TE) * 0.5 * ((i ? qx[k - 1] : 0) + qx[o]); let v = (s + g * d * (a - b)) / (1 + fr * Math.abs(qx[k]) / Math.pow(d, 2.3333)); const m = d * VMAX; nx[k] = v > m ? m : v < -m ? -m : v; }
    for (j = 0; j < NZ - 1; j++) for (i = 0; i < NX; i++) { k = j * NX + i; const o = k + NX, a = B[k] + W[k], b = B[o] + W[o], d = (a > b ? a : b) - (B[k] > B[o] ? B[k] : B[o]); if (d < 0.0015 || (W[k] <= 0 && W[o] <= 0)) { nz[k] = 0; continue; } const s = TE * qz[k] + (1 - TE) * 0.5 * ((j ? qz[k - NX] : 0) + qz[o]); let v = (s + g * d * (a - b)) / (1 + fr * Math.abs(qz[k]) / Math.pow(d, 2.3333)); const m = d * VMAX; nz[k] = v > m ? m : v < -m ? -m : v; }
    qx.set(nx); qz.set(nz); const cc = dt / C; // nobody gives more water than it has
    for (k = 0; k < N; k++) { i = k % NX; let o = 0; if (qx[k] > 0) o += qx[k]; if (qz[k] > 0) o += qz[k]; if (i && qx[k - 1] < 0) o -= qx[k - 1]; if (k >= NX && qz[k - NX] < 0) o -= qz[k - NX]; o *= cc; out[k] = o > W[k] ? W[k] / o : 1; }
    for (k = 0; k < N; k++) { if (qx[k] > 0) qx[k] *= out[k]; else if (qx[k] < 0) qx[k] *= out[k + 1]; if (qz[k] > 0) qz[k] *= out[k]; else if (qz[k] < 0) qz[k] *= out[k + NX]; }
    for (k = 0; k < N; k++) { i = k % NX; const l = i ? qx[k - 1] : 0, s = k >= NX ? qz[k - NX] : 0; let w = W[k] + cc * (l - qx[k] + s - qz[k]); w -= w < 0.02 ? dt * 0.0035 : 0; W[k] = w > 0 ? w : 0; if (w > 0.008) { const e = Math.max(w, 0.03); vx[k] = (l + qx[k]) * 0.5 / e; vz[k] = (s + qz[k]) * 0.5 / e; } else vx[k] = vz[k] = 0; }
    if (this.fo) for (const k of this.fo.K) { const w = Math.max(0, this.fo.liv - B[k]); W[k] += (w - W[k]) * Math.min(1, dt * 6); }
    if (q.marea) { const [a, b, T0] = q.marea; this.ml = a + (b - a) * (0.5 - 0.5 * K(this.t / T0 * PI * 2)) + S(this.t * 1.15) * 0.045 + S(this.t * 0.73 + 1) * 0.03; for (j = 0; j < 5; j++) for (i = 0; i < NX; i++) { k = j * NX + i; W[k] = Math.max(0, this.ml - B[k]); } }
    // a hole drinks all the water that comes, until somebody fills it
    for (const b of this.buche) { let m = 0; for (const k of b.K) m += T[k] + R[k]; m /= b.K.length; const p = m > b.h - 0.1; if (p !== b.piena) { b.piena = p; this.eventi.push({ e: p ? 'tappata' : 'stappata', x: b.x, z: b.z }); } b.beve = 0; if (!p) for (const k of b.K) { const w = Math.min(W[k], dt * 0.7); W[k] -= w; b.beve += w; } }
    if (!q.fermo) this.erodi(dt); this.umido(dt); this.cose(dt); for (const b of this.barche) this.naviga(b, dt);
  }
  // fast water takes the earth away; a dam that lets a little through soon lets it all
  // (the sea only takes what was heaped up, and fills what was dug: a beach is always there)
  erodi(dt) { const { W, vx, vz, T, P, q, T0 } = this, f = q.lago ? 0.3 : q.libera ? 0.12 : 0.035, s = q.libera ? 0.35 : 0.95; let n = 0; for (let k = NX; k < N - NX; k++) { if (W[k] < 0.02 || T[k] <= 0.02) continue; const v = hyp(vx[k], vz[k]); if (T0) { const d = T0[k] - T[k]; if (d > 0) { T[k] += Math.min(d, d * dt * 0.5 * Math.min(1, v * 2.5)); continue; } } if (v > s) { T[k] -= Math.min(T[k], (v - s) * f * dt); if (P[k] > 0) P[k] = Math.max(0, P[k] - dt * 0.6); n++; } } if (n > 4 && ((this.ne = (this.ne || 0) + 1) & 31) === 0) this.tocca(1, 1, NX - 2, NZ - 2); }
  // damp earth, and what grows on it
  umido(dt) { const { M, G, W, m2, T, q } = this, r = (this.rm = ((this.rm || 0) + 1) % 4), j0 = Math.max(1, r * NZ / 4 | 0), j1 = Math.min(NZ - 1, (r + 1) * NZ / 4 | 0), e = dt * 4; for (let j = j0; j < j1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; if (W[k] > 0.012) { M[k] = Math.min(1, M[k] + e * 3); } else { const m = Math.max(M[k - 1], M[k + 1], M[k - NX], M[k + NX]) - 0.15; if (m > M[k]) M[k] += (m - M[k]) * Math.min(1, e * 0.9); else M[k] = Math.max(0, M[k] - e * 0.004); } if (!q.libera && M[k] > 0.12 && W[k] < 0.06 && G[k] < 1 && T[k] > 0) G[k] = Math.min(1, G[k] + e * 0.16 * M[k]); else if (W[k] > 0.12 && G[k] > 0) G[k] = Math.max(0, G[k] - e * 0.12); } }
  cose(dt) {
    for (const a of this.aiuole) { let m = 0; for (const o of [0, 1, -1, NX, -NX, 2, -2]) m = Math.max(m, this.M[a.k + o]); if (m > 0.3) a.su = Math.min(1, a.su + dt * 0.45); if (a.su >= 1 && !a.fiorita) { a.fiorita = true; this.eventi.push({ e: 'fiorita', x: a.x, z: a.z }); } }
    for (const c of this.case) { let w = 0; for (const o of [0, 1, -1, NX, -NX]) w = Math.max(w, this.W[c.k + o]); c.acqua = Math.max(0, c.acqua + (w > 0.05 ? dt : -dt)); if (c.acqua > 0.7 && !c.bagnata) { c.bagnata = true; this.bagnate++; this.eventi.push({ e: 'bagnata', x: c.x, z: c.z, c }); } }
    for (const r of this.ruote) { let v = 0; for (const o of [0, 1, -1, 2, -2, NX, -NX]) if (this.W[r.k + o] > 0.03) v = Math.max(v, hyp(this.vx[r.k + o], this.vz[r.k + o])); r.v += (Math.min(3, v * 2.4) - r.v) * Math.min(1, dt * 1.6); r.an += r.v * dt; if (!r.su && r.an > r.giri * PI * 2) { r.su = true; this.eventi.push({ e: 'ruota', x: r.x, z: r.z }); } }
    const l = this.barche.filter((b) => b.arr).length; if (!this.fatto && !this.q.libera && l >= (this.q.lago ? Math.ceil(this.q.barche * 0.75) : 1)) { this.fatto = true; this.eventi.push({ e: 'mare', n: l }); }
  }
  naviga(b, dt) {
    const w = this.prof(b.x, b.z), k = iz(b.z) * NX + ix(b.x), R = 0.15; if (b.arr) { const [a, z] = this.q.foce; b.vx += ((a + 0.55 - b.x) * 0.5 - b.vx) * dt * 1.5; b.vz += ((z + S(b.a * 3) * 0.8 - b.z) * 0.5 - b.vz) * dt * 1.5; }
    else if (w > 0.03) { const o = C * 1.5, L = (x, z) => this.quota(x, z) + this.prof(x, z), gx = (L(b.x + o, b.z) - L(b.x - o, b.z)) / (2 * o), gz = (L(b.x, b.z + o) - L(b.x, b.z - o)) / (2 * o), d = Math.min(1, dt * 3.4); let ux = 0, uz = 0, s = 0; for (const e of [0, 1, -1, NX, -NX]) { const h = this.W[k + e] || 0; ux += this.vx[k + e] * h; uz += this.vz[k + e] * h; s += h; } if (s > 0) { ux /= s; uz /= s; } b.vx += (ux * 1.05 - b.vx) * d - clamp(gx, -0.4, 0.4) * 2.2 * dt; b.vz += (uz * 1.05 - b.vz) * d - clamp(gz, -0.4, 0.4) * 2.2 * dt; }
    else { b.vx *= 1 - Math.min(1, dt * 6); b.vz *= 1 - Math.min(1, dt * 6); }
    const liv = this.quota(b.x, b.z) + w; let nx = 0, nz = 0; for (let e = 0; e < 8; e++) { const a = e * PI / 4, x = b.x + K(a) * R, z = b.z + S(a) * R, h = this.quota(x, z) - liv + 0.025; if (h > 0) { const m = Math.min(1, h * 14); nx -= K(a) * m; nz -= S(a) * m; } } for (const r of this.ruote) { const dx = b.x - r.x, dz = b.z - r.z, e = hyp(dx, dz); if (e < 0.5) { nx += dx / e; nz += dz / e; } } const l = hyp(nx, nz); if (l > 0.01) { nx /= l; nz /= l; const v = b.vx * nx + b.vz * nz; if (v < 0) { b.vx -= nx * v * 1.12; b.vz -= nz * v * 1.12; } const p = Math.min(1, l) * dt * 1.1; b.vx += nx * p * 3; b.vz += nz * p * 3; }
    b.x = clamp(b.x + b.vx * dt, -LX + 0.3, LX - 0.3); b.z = clamp(b.z + b.vz * dt, -LZ + 0.3, LZ - 0.3); const v = hyp(b.vx, b.vz); b.ferma = v < 0.05 ? b.ferma + dt : 0; b.asciutta = w <= 0.03; const y = this.quota(b.x, b.z) + Math.max(w, 0.015); b.y += (y - b.y) * (b.y ? Math.min(1, dt * 9) : 1); if (v > 0.1) { const a = Math.atan2(b.vx, b.vz); let e = a - b.a; e = Math.atan2(S(e), K(e)); b.a += e * Math.min(1, dt * 2.4 * Math.min(1, v * 2)); b.ro += (clamp(e, -0.5, 0.5) * v - b.ro) * Math.min(1, dt * 3); } else b.ro *= 1 - dt;
    if (!b.arr && this.q.foce) { const [a, z, r] = this.q.foce; if (hyp((b.x - a) * 0.8, b.z - z) < r * 0.85) { b.arr = true; this.eventi.push({ e: 'arriva', b }); } }
  }
  get stelle() { return (this.fatto ? 1 : 0) | (this.fatto && this.aiuole.every((a) => a.fiorita) && !this.bagnate ? 2 : 0) | (this.fatto && this.scavata <= this.q.par ? 4 : 0); }
}
