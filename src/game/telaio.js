// A contraption: parts bolted together on a grid, one rigid body, and whatever each part does to it.
// Nothing here draws. The world is { h(x, z), casse: [{ x, z, rot, a, b, y0, y1 }], acqua(x, z) } and units are metres, kilograms, newtons.
// Local axes: +z forward, +y up, +x to the left hand. A cell is one metre.
import { clamp } from '../engine/noise.js';

export const G = 14;
// m mass; d which way it can be turned (indices into DIR), first one is how it comes out of the box
export const PEZZI = {
  sedile: { m: 70, n: 'Sedile', t: 'Ci sta seduto chi guida. Ce ne vuole uno, uno solo.' },
  asse: { m: 11, n: 'Cassetta', t: 'Legno buono. Serve a tenere insieme tutto il resto.' },
  ruota: { m: 9, n: 'Ruota', t: 'Gira da sola quando dai gas. Quelle davanti sterzano.', R: 0.6, giu: 0.17, F: 460 },
  ruotona: { m: 24, n: 'Ruotona', t: 'Grande, lenta, testarda. Scavalca i sassi e le salite.', R: 0.98, F: 900 },
  ventola: { m: 12, n: 'Ventola', t: 'Spinge dalla parte della freccia. Se guarda in su, spinge in su.', d: [0, 4], F: 950 },
  razzo: { m: 14, n: 'Razzo', t: 'Due secondi di spinta fortissima, poi si ricarica.', d: [0, 4, 1], F: 3100 },
  molla: { m: 8, n: 'Molla', t: 'Scatta verso la freccia. Sotto il telaio, fa saltare.', d: [5, 1, 0] },
  barile: { m: 9, n: 'Barile', t: 'Vuoto e tappato bene: galleggia, e fa galleggiare.' },
  pallone: { m: 2, n: 'Pallone', t: 'Tira su. Più ne metti, meno pesi.', F: 760 },
  ala: { m: 5, n: 'Ala', t: 'Con la velocità regge in aria. In piedi, fa da timone.', d: [0, 1] },
  trottola: { m: 12, n: 'Trottola', t: 'Gira in fretta e tiene dritto tutto quanto.' },
  incudine: { m: 110, n: 'Incudine', t: 'Pesa. Non fa altro, ma lo fa benissimo.' },
};
export const DIR = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]];
export const GRIGLIA = { x: 3, y0: 0, y1: 5, z: 4, max: 60 };
const ROTTURA = 11.5, DT = 1 / 240, V = () => [0, 0, 0];
const cr = (a, b, o) => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; o[0] = x; o[1] = y; o[2] = z; return o; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mv = (M, v, o) => { const x = M[0] * v[0] + M[1] * v[1] + M[2] * v[2], y = M[3] * v[0] + M[4] * v[1] + M[5] * v[2], z = M[6] * v[0] + M[7] * v[1] + M[8] * v[2]; o[0] = x; o[1] = y; o[2] = z; return o; };
const T1 = V(), T2 = V(), T3 = V(), RR = V(), VP = V(), NN = V(), FF = V(), AX = V(), PP = V();
export const chiave = (x, y, z) => (x + 8) * 1024 + (y + 8) * 32 + z + 8;

// what hangs on to the seat, and what does not
export function attaccati(L) {
  const M = new Map(L.map((p) => [chiave(p.x, p.y, p.z), p])), s = L.find((p) => p.t === 'sedile'), ok = new Set(), Q = s ? [s] : []; if (s) ok.add(s);
  while (Q.length) { const p = Q.pop(); for (const [a, b, c] of DIR) { const q = M.get(chiave(p.x + a, p.y + b, p.z + c)); if (q && !ok.has(q)) { ok.add(q); Q.push(q); } } } return ok;
}

export class Telaio {
  constructor(mondo) { this.w = mondo; this.pos = V(); this.v = V(); this.om = V(); this.q = [0, 0, 0, 1]; this.R = [1, 0, 0, 0, 1, 0, 0, 0, 1]; this.P = []; this.acc = 0; this.caduti = []; this.colpi = []; this.sterzo = 0; this.fuel = 1; }
  // L: [{ t, x, y, z, r }]
  monta(L) { this.P = L.map((p) => ({ t: p.t, x: p.x, y: p.y, z: p.z, r: p.r || 0, T: PEZZI[p.t], c: 0, giro: 0, car: 0 })); this.com = null; this.pesa(); this.caduti.length = 0; this.colpi.length = 0; this.fuel = 1; this.bru = 0; this.salto = 0; return this; }
  pesa() {
    const P = this.P, o = this.com, c = V(); let m = 0; for (const p of P) { m += p.T.m; c[0] += p.x * p.T.m; c[1] += p.y * p.T.m; c[2] += p.z * p.T.m; } c[0] /= m; c[1] /= m; c[2] /= m; this.m = m;
    if (o) { T1[0] = c[0] - o[0]; T1[1] = c[1] - o[1]; T1[2] = c[2] - o[2]; mv(this.R, T1, T1); cr(this.om, T1, T2); for (let i = 0; i < 3; i++) { this.pos[i] += T1[i]; this.v[i] += T2[i]; } } this.com = c;
    let a = 0, b = 0, d = 0, e = 0, f = 0, g = 0; for (const p of P) { const x = p.x - c[0], y = p.y - c[1], z = p.z - c[2], M = p.T.m, s = M / 5; p.l = [x, y - (p.T.giu || 0), z]; a += M * (y * y + z * z) + s; b += M * (x * x + z * z) + s; d += M * (x * x + y * y) + s; e -= M * x * y; f -= M * x * z; g -= M * y * z; }
    const D = a * (b * d - g * g) - e * (e * d - g * f) + f * (e * g - b * f); this.Il = [(b * d - g * g) / D, (f * g - e * d) / D, (e * g - b * f) / D, (f * g - e * d) / D, (a * d - f * f) / D, (e * f - a * g) / D, (e * g - b * f) / D, (e * f - a * g) / D, (a * b - e * e) / D];
    // the corners that can touch something, each one once
    const S = new Map(), occ = new Set(P.map((p) => chiave(p.x, p.y, p.z))); for (const p of P) { if (p.T.R || p.t === 'pallone') continue; let chiuso = true; for (const [q, w, r] of DIR) if (!occ.has(chiave(p.x + q, p.y + w, p.z + r))) chiuso = false; if (chiuso) continue; const hy = p.t === 'ala' && !p.r ? 0.16 : 0.48, hx = p.t === 'ala' && p.r ? 0.16 : 0.48; for (let i = 0; i < 8; i++) { const X = p.x + (i & 1 ? hx : -hx), Y = p.y + (i & 2 ? hy : -hy), Z = p.z + (i & 4 ? 0.48 : -0.48), k = Math.round(X * 2) + ',' + Math.round(Y * 2) + ',' + Math.round(Z * 2); if (!S.has(k)) S.set(k, { p, l: [X - c[0], Y - c[1], Z - c[2]] }); } } this.S = [...S.values()];
    this.r = 0; for (const p of P) this.r = Math.max(this.r, Math.hypot(...p.l) + (p.T.R || 0.9)); this.n = {}; for (const p of P) this.n[p.t] = (this.n[p.t] || 0) + 1; this.Iw = this.Iw || new Array(9); this.gira();
  }
  metti(x, y, z, yaw) { this.q = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)]; this.v.fill(0); this.om.fill(0); this.pos = [x, y, z]; this.gira(); this.sterzo = 0; let b = 1e9; for (const p of this.P) b = Math.min(b, p.l[1] - (p.T.R || 0.5)); mv(this.R, [-this.com[0], 0, -this.com[2]], T1); this.pos[0] -= T1[0]; this.pos[2] -= T1[2]; this.pos[1] = y - b + 0.05; this.acc = 0; }
  gira() { const [x, y, z, w] = this.q, R = this.R; R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - z * w); R[2] = 2 * (x * z + y * w); R[3] = 2 * (x * y + z * w); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - x * w); R[6] = 2 * (x * z - y * w); R[7] = 2 * (y * z + x * w); R[8] = 1 - 2 * (x * x + y * y); const I = this.Il, W = this.Iw; if (!W) return; for (let i = 0; i < 3; i++) for (let j = i; j < 3; j++) { let s = 0; for (let a = 0; a < 3; a++) { const t = R[i * 3 + a]; for (let b = 0; b < 3; b++) s += t * I[a * 3 + b] * R[j * 3 + b]; } W[i * 3 + j] = W[j * 3 + i] = s; } }
  mondo(l, o) { mv(this.R, l, o); o[0] += this.pos[0]; o[1] += this.pos[1]; o[2] += this.pos[2]; return o; }
  // an impulse J at r from the centre
  urto(J, r) { const k = 1 / this.m; this.v[0] += J[0] * k; this.v[1] += J[1] * k; this.v[2] += J[2] * k; mv(this.Iw, cr(r, J, T3), T3); this.om[0] += T3[0]; this.om[1] += T3[1]; this.om[2] += T3[2]; }
  massa(n, r) { cr(r, n, T1); mv(this.Iw, T1, T2); cr(T2, r, T1); return 1 / (1 / this.m + dot(T1, n)); }
  vel(r, o) { cr(this.om, r, o); o[0] += this.v[0]; o[1] += this.v[1]; o[2] += this.v[2]; return o; }
  normale(x, z, o) { const h = this.w.h, a = h(x + 0.35, z) - h(x - 0.35, z), b = h(x, z + 0.35) - h(x, z - 0.35), l = 1 / Math.hypot(a, 0.7, b); o[0] = -a * l; o[1] = 0.7 * l; o[2] = -b * l; return o; }
  // the floor under a point: the ground, or the top of a box one is standing on
  piano(x, y, z) { let h = this.w.h(x, z); this.suC = null; for (const c of this.w.casse) { if (c.y1 <= h || c.y1 > y + 0.75) continue; const dx = x - c.x, dz = z - c.z, s = c.sn, k = c.cs, u = dx * k - dz * s, v = dx * s + dz * k; if (Math.abs(u) <= c.a && Math.abs(v) <= c.b) { h = c.y1; this.suC = c; } } return h; }

  avanza(dt, C) { this.acc = Math.min(this.acc + dt, 0.07); while (this.acc >= DT) { this.acc -= DT; this.passo(DT, C); } }
  passo(dt, C) {
    const P = this.P, m = this.m, v = this.v, om = this.om, R = this.R; if (!P.length) return; v[1] -= G * dt; { const n = this.n.pallone || 0, L = n * PEZZI.pallone.F * clamp(1 - Math.max(0, this.pos[1] - (this.w.quota ?? 0)) / 95, 0.1, 1), W = m * G; this.reg = L > W ? W * (this.terra ? 0.7 : 1) / L : 1; } this.terra = 0; this.bagnato = 0; this.sotto = 0; const vf = v[0] * R[2] + v[1] * R[5] + v[2] * R[8]; this.vf = vf;
    this.sterzo += clamp(C.x * (0.52 / (1 + Math.abs(vf) * 0.055)) - this.sterzo, -2.6 * dt, 2.6 * dt); const cs = Math.cos(this.sterzo), sn = Math.sin(this.sterzo);
    if (this.salto > 0) this.salto -= dt; const scatta = C.azione && this.salto <= 0 && this.n.molla; if (scatta) this.salto = 0.9; if (C.azione && this.n.razzo && this.bru <= 0 && this.fuel >= 1) this.bru = 1.7; if (this.bru > 0) { this.bru -= dt; this.fuel = Math.max(0, this.bru / 1.7); } else this.fuel = Math.min(1, this.fuel + dt / 5); this.acceso = this.bru > 0;
    let su = 0, ali = 0; for (const p of P) {
      const T = p.T; if (!p.T.R && p.t !== 'ventola' && p.t !== 'razzo' && p.t !== 'pallone' && p.t !== 'ala' && !scatta && !this.w.acqua) continue; mv(R, p.l, RR); const x = this.pos[0] + RR[0], y = this.pos[1] + RR[1], z = this.pos[2] + RR[2];
      const wl = this.w.acqua(x, z); if (y - 0.5 < wl) { const k = clamp((wl - y) + 0.5, 0, 1); this.bagnato++; if (p.t === 'sedile' && k > 0.95) this.sotto = 1; this.vel(RR, VP); const F = (p.t === 'barile' ? 1900 : p.t === 'pallone' ? 900 : p.t === 'incudine' ? 0 : p.t === 'asse' ? 230 : 120) * k; const c = 1 - Math.exp(-dt * k * 1.5), mp = T.m * 1.6; PP[0] = -VP[0] * c * mp * 0.55; PP[1] = F * dt - VP[1] * c * mp * 3; PP[2] = -VP[2] * c * mp * 0.55; if (T.R && C.y) { const s = 190 * k * C.y * dt; PP[0] += (R[2] * cs + R[0] * sn) * s; PP[2] += (R[8] * cs + R[6] * sn) * s; } this.urto(PP, RR); }
      if (T.R) this.ruota(p, T, x, y, z, dt, C, cs, sn);
      else if (p.t === 'ventola') { const d = DIR[p.r], k = d[1] ? (C.su ? 1 : C.giu ? -0.35 : 0) : C.y; p.c += (k - p.c) * Math.min(1, dt * 6); if (Math.abs(p.c) > 0.01) { mv(R, d, FF); const s = T.F * p.c * (p.c < 0 ? 0.6 : 1) * dt; PP[0] = FF[0] * s; PP[1] = FF[1] * s; PP[2] = FF[2] * s; this.urto(PP, RR); } }
      else if (p.t === 'razzo') { if (this.acceso) { mv(R, DIR[p.r], FF); const s = T.F * dt; PP[0] = FF[0] * s; PP[1] = FF[1] * s; PP[2] = FF[2] * s; this.urto(PP, RR); } }
      else if (p.t === 'pallone') { const q = clamp(1 - Math.max(0, y - (this.w.quota ?? 0)) / 95, 0.1, 1) * (C.su ? 1.32 : C.giu ? Math.min(0.55, this.reg * 0.6) : this.reg); su += T.F * q; PP[0] = 0; PP[1] = T.F * q * dt; PP[2] = 0; RR[1] += R[4] * 0.7; this.urto(PP, RR); }
      else if (p.t === 'ala') { ali++; const e = p.r ? 0 : 1; FF[0] = R[e]; FF[1] = R[3 + e]; FF[2] = R[6 + e]; this.vel(RR, VP); const s = Math.hypot(VP[0], VP[1], VP[2]), n = dot(VP, FF), f = Math.max(0, VP[0] * R[2] + VP[1] * R[5] + VP[2] * R[8]); let k = -n * s * 13 + (p.r ? 0 : f * f * 0.85); k = clamp(k, -1500, 1500) * dt; PP[0] = FF[0] * k; PP[1] = FF[1] * k; PP[2] = FF[2] * k; this.urto(PP, RR); }
      if (scatta && p.t === 'molla') { const d = DIR[p.r]; mv(R, d, FF); let c = 0; for (let i = 1; i <= 4 && !c; i++) { const s = 0.4 + i * 0.35, X = x + FF[0] * s, Y = y + FF[1] * s, Z = z + FF[2] * s; if (Y < this.piano(X, Y + 0.3, Z)) c = 1 - i * 0.12; } p.car = 1; if (c) { const s = 1050 * c; PP[0] = -FF[0] * s; PP[1] = -FF[1] * s; PP[2] = -FF[2] * s; this.urto(PP, RR); this.scattata = true; } }
    }
    this.aria = !this.terra && !this.bagnato;
    // hands on the ropes: in the air one leans, on the ground one does not
    { const I = m * 1.1 * dt, tr = this.n.trottola || 0; if (this.aria && (ali || su > 0 || tr || this.n.ventola)) { const yw = C.x * 2.6 * I; om[1] += this.Iw[4] * yw; if (ali) { const wz = om[0] * R[2] + om[1] * R[5] + om[2] * R[8], wx = om[0] * R[0] + om[1] * R[3] + om[2] * R[6], b = clamp((-0.42 * C.x - R[3]) * 14 - wz * 3, -20, 20) * I, a = clamp((R[5] - (C.su ? 0.4 : C.giu ? -0.42 : 0.05)) * 14 - wx * 3, -20, 20) * I; T1[0] = R[2] * b + R[0] * a; T1[1] = R[5] * b + R[3] * a; T1[2] = R[8] * b + R[6] * a; mv(this.Iw, T1, T1); for (let i = 0; i < 3; i++) om[i] += T1[i]; } }
      const g = (this.aria ? (ali ? 1 : 4.5) : 1.2) + tr * 14; T1[0] = -R[7] * g * I; T1[1] = 0; T1[2] = R[1] * g * I; mv(this.Iw, T1, T1); for (let i = 0; i < 3; i++) om[i] += T1[i];
      const da = Math.exp(-dt * (this.aria ? 1.7 + tr * 0.8 : 0.5)); om[0] *= da; om[2] *= da; om[1] *= Math.exp(-dt * (this.aria ? 1.6 : 0.4)); }
    { const s = Math.hypot(v[0], v[1], v[2]), pal = this.n.pallone || 0, k = Math.exp(-dt * (0.012 * s + pal * 0.045 + 0.02)); v[0] *= k; v[2] *= k; v[1] *= Math.exp(-dt * (0.008 * s + pal * 0.09)); }
    this.tocca(dt);
    { const s = Math.hypot(...om); if (s > 9) for (let i = 0; i < 3; i++) om[i] *= 9 / s; const l = Math.hypot(...v); if (l > 46) for (let i = 0; i < 3; i++) v[i] *= 46 / l; }
    for (let i = 0; i < 3; i++) this.pos[i] += v[i] * dt; const [a, b, c, w] = this.q, h = dt / 2, q = this.q; q[0] += h * (om[0] * w + om[1] * c - om[2] * b); q[1] += h * (om[1] * w + om[2] * a - om[0] * c); q[2] += h * (om[2] * w + om[0] * b - om[1] * a); q[3] += h * (-om[0] * a - om[1] * b - om[2] * c); const l = 1 / Math.hypot(...q); for (let i = 0; i < 4; i++) q[i] *= l; this.gira();
  }
  ruota(p, T, x, y, z, dt, C, cs, sn) {
    const R = this.R, Rr = T.R, front = p.l[2] > 0.25, c = front ? cs : 1, s = front ? sn : 0; // the axle, turned by the wheel
    AX[0] = R[0] * c - R[2] * s; AX[1] = R[3] * c - R[5] * s; AX[2] = R[6] * c - R[8] * s; FF[0] = R[2] * c + R[0] * s; FF[1] = R[5] * c + R[3] * s; FF[2] = R[8] * c + R[6] * s;
    let pen = -1, hx = x, hz = z; for (const k of [0, 0.62, -0.62]) { const X = x + FF[0] * Rr * k, Z = z + FF[2] * Rr * k, h = this.piano(X, y, Z), e = h + Rr * (k ? 0.785 : 1) - (y + FF[1] * Rr * k); if (e > pen) { pen = e; hx = X; hz = Z; NN[0] = this.suC ? 1 : 0; } } p.car = Math.max(0, pen);
    const box = NN[0]; if (pen <= 0) { p.giro += (p.w || 0) * dt; p.w = (p.w || 0) + (C.y * 20 - (p.w || 0)) * dt * 3; return; } this.terra++; if (box) { NN[0] = 0; NN[1] = 1; NN[2] = 0; } else this.normale(hx, hz, NN); const rx = RR[0], ry = RR[1], rz = RR[2], r = [rx - NN[0] * Rr * 0.9, ry - NN[1] * Rr * 0.9, rz - NN[2] * Rr * 0.9]; this.vel(r, VP);
    const vn = dot(VP, NN), M = this.massa(NN, r); if (vn < -ROTTURA * 1.25) this.colpi.push([p, -vn]); let j = (Math.min(pen, 0.5) * 30 - vn) * M * (vn < -3 ? 0.35 : 0.13); j = Math.max(0, j); PP[0] = NN[0] * j; PP[1] = NN[1] * j; PP[2] = NN[2] * j; this.urto(PP, r); const lim = Math.max(j, this.m * G * dt / Math.max(2, this.P.length * 0.5)) * 1.25;
    // sideways it holds, forwards it pulls
    let k = dot(AX, NN); const a = [AX[0] - NN[0] * k, AX[1] - NN[1] * k, AX[2] - NN[2] * k]; let l = Math.hypot(...a); if (l < 0.3) return; for (let i = 0; i < 3; i++) a[i] /= l; const f = cr(a, NN, V()); if (dot(f, FF) < 0) for (let i = 0; i < 3; i++) f[i] *= -1; this.vel(r, VP); let js = clamp(-dot(VP, a) * this.massa(a, r) * 0.3, -lim, lim); PP[0] = a[0] * js; PP[1] = a[1] * js; PP[2] = a[2] * js; this.urto(PP, r); this.slitta = Math.max(this.slitta || 0, Math.abs(dot(VP, a)));
    const vl = dot(VP, f), top = Rr > 0.8 ? 10 : 13, want = C.y * top, fm = C.y ? T.F * clamp(1.25 - Math.abs(vl) / top * (vl * C.y > 0 ? 1 : 0), 0, 1) : 0; let jf = C.y ? Math.sign(want - vl) * fm * dt : -vl * this.massa(f, r) * (Math.abs(vl) < 0.8 ? 0.2 : 0.0025); if (C.freno) jf = -vl * this.massa(f, r) * 0.06; jf = clamp(jf, -lim * 1.1, lim * 1.1); PP[0] = f[0] * jf; PP[1] = f[1] * jf; PP[2] = f[2] * jf; this.urto(PP, r); p.w = vl / Rr; p.giro += p.w * dt;
  }
  // corners against the ground and against the boxes
  tocca(dt) {
    const W = this.w, S = this.S; for (let it = 0; it < 2; it++) for (const s of S) { mv(this.R, s.l, RR); const x = this.pos[0] + RR[0], y = this.pos[1] + RR[1], z = this.pos[2] + RR[2], h = W.h(x, z); if (y < h) { this.normale(x, z, NN); this.spingi(s, NN, (h - y) * NN[1], dt, it); }
      for (const c of W.casse) { if (y > c.y1 || y < c.y0) continue; const dx = x - c.x, dz = z - c.z, u = dx * c.cs - dz * c.sn, v = dx * c.sn + dz * c.cs, a = c.a - Math.abs(u), b = c.b - Math.abs(v); if (a <= 0 || b <= 0) continue; const t = c.y1 - y, q = y - c.y0, e = Math.min(a, b, t, c.sosp ? q : 1e9); if (e === t) { NN[0] = 0; NN[1] = 1; NN[2] = 0; } else if (e === a) { const g = Math.sign(u); NN[0] = c.cs * g; NN[1] = 0; NN[2] = -c.sn * g; } else if (e === b) { const g = Math.sign(v); NN[0] = c.sn * g; NN[1] = 0; NN[2] = c.cs * g; } else { NN[0] = 0; NN[1] = -1; NN[2] = 0; } this.spingi(s, NN, e, dt, it); }
    } if (this.colpi.length) this.rompi();
  }
  spingi(s, n, d, dt, it) { this.terra += 0.25; this.vel(RR, VP); const vn = dot(VP, n), M = this.massa(n, RR); if (!it && vn < -ROTTURA) this.colpi.push([s.p, -vn]); const j = Math.max(0, (Math.min(d, 0.4) * 14 - vn * 1.08) * M); if (!j) return; PP[0] = n[0] * j; PP[1] = n[1] * j; PP[2] = n[2] * j; this.urto(PP, RR); this.vel(RR, VP); const k = dot(VP, n), t = [VP[0] - n[0] * k, VP[1] - n[1] * k, VP[2] - n[2] * k], l = Math.hypot(...t); if (l < 1e-4) return; for (let i = 0; i < 3; i++) t[i] /= l; const f = Math.min(l * this.massa(t, RR), j * 0.42 + this.m * G * dt * 0.03); PP[0] = -t[0] * f; PP[1] = -t[1] * f; PP[2] = -t[2] * f; this.urto(PP, RR); if (l > 2) this.striscia = l; }
  // too hard a knock: the part goes, and with it whatever hung only from there
  rompi() { const via = new Set(); let f = 0; for (const [p, s] of this.colpi) { f = Math.max(f, s); if (p.t !== 'sedile') via.add(p); } this.colpi.length = 0; this.botta = Math.max(this.botta || 0, f); if (this.salvo || !via.size) return; let r = this.P.filter((p) => !via.has(p)); const ok = attaccati(r); r = r.filter((p) => ok.has(p)); for (const p of this.P) if (!ok.has(p)) { mv(this.R, p.l, RR); this.vel(RR, VP); this.caduti.push({ p, x: this.pos[0] + RR[0], y: this.pos[1] + RR[1], z: this.pos[2] + RR[2], v: [...VP], q: [...this.q] }); } this.P = r; this.pesa(); }
}
