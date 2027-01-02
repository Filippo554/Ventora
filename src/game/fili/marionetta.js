// A marionette that is really one: eleven points, the wood between them, and seven threads to a cross somebody holds.
// Nothing here is an animation. Metres, seconds; x along the stage, z towards the public, y up.
const S = Math.sin, K = Math.cos, H = Math.hypot, cl = (x, a, b) => (x < a ? a : x > b ? b : x);
export const TE = 0, PE = 1, BA = 2, GL = 3, GR = 4, ML = 5, MR = 6, KL = 7, KR = 8, FL = 9, FR = 10;
export const ALT = 3.7, SU = 1.0, GIU = 0.85; // how high the cross is held, how much higher it goes, how low for a bow
const OSSA = [[TE, PE, 0.34], [PE, BA, 0.42], [GL, ML, 0.28], [GR, MR, 0.28], [KL, FL, 0.33], [KR, FR, 0.33]]; // head-neck, trunk, forearms, shins
const PESO = [0.9, 1.6, 2.2, 0.35, 0.35, 0.4, 0.4, 0.6, 0.6, 0.8, 0.8], DT = 1 / 120;
export const FILI = ['testa', 'petto', 'manoL', 'manoR', 'ginL', 'ginR'];
export class Marionetta {
  constructor(x = 0, z = 0, suolo = null) {
    this.suolo = suolo || (() => 0); this.muro = null; this.yaw = 0; this.cx = x; this.cz = z; this.cy = ALT; this.vx = this.vz = 0; this.fiato = 1; this.esausta = false; this.tagli = new Set(); this.fase = 0; this.acc = 0; this.trema = 0; this.t = 0; this.su = [0, 0]; this.giu = 0; this.ev = []; this.terra = 0; this.pesa = 1;
    const y = [1.47, 1.13, 0.71, 0.9, 0.9, 0.64, 0.64, 0.38, 0.38, 0.05, 0.05], ox = [0, 0, 0, -0.2, 0.2, -0.22, 0.22, -0.11, 0.11, -0.11, 0.11]; this.P = y.map((q, i) => [x + ox[i], q, z + (i > 8 ? 0.03 : 0)]); this.Q = this.P.map((p) => [...p]); this.in = { x: 0, z: 0, su: false, giu: false, l: false, r: false };
  }
  // carried by somebody else: no leash, and if she is left behind she is simply there
  porta(x, z) { this.guida = true; const P = this.P, dx = x - P[PE][0], dz = z - P[PE][2]; if (H(dx, dz) > 1.3) for (const i in P) for (const q of [P[i], this.Q[i]]) { q[0] += dx; q[2] += dz; } this.vx = this.vz = 0; this.cx = x; this.cz = z; }
  get x() { return this.P[BA][0]; } get z() { return this.P[BA][2]; }
  // where the joints are fixed to the trunk: the shoulders and the hips turn with it
  spalla(e, o = []) { const p = this.P[PE]; o[0] = p[0] + K(this.yaw) * 0.2 * e; o[1] = p[1] + 0.05; o[2] = p[2] - S(this.yaw) * 0.2 * e; return o; }
  anca(e, o = []) { const p = this.P[BA]; o[0] = p[0] + K(this.yaw) * 0.115 * e; o[1] = p[1] - 0.02; o[2] = p[2] - S(this.yaw) * 0.115 * e; return o; }
  // the end of each thread on the cross, where it is tied, and how long it is now
  filo(i, o = {}) {
    const k = K(this.yaw * 0.6), s = S(this.yaw * 0.6), c = [this.cx + (this.jx || 0), this.cy + (this.jy || 0), this.cz + (this.jz || 0)], at = (r, f) => [c[0] + k * r + s * f, c[1], c[2] - s * r + k * f];
    if (i === 0) { o.a = at(0, 0); o.p = TE; o.l = ALT - 1.5; } else if (i === 1) { o.a = at(0, -0.12); o.p = PE; o.l = ALT - 1.13; } else if (i < 4) { const e = i === 2 ? -1 : 1, u = this.su[i - 2]; o.a = at(e * 0.46, 0.1 + 0.1 * u); o.p = i === 2 ? ML : MR; o.l = ALT - 0.74 - 0.92 * u; } else { const e = i === 4 ? -1 : 1, w = Math.max(0, S(this.fase + (e > 0 ? Math.PI : 0))); o.a = at(e * 0.17, 0.34); o.p = i === 4 ? KL : KR; o.l = ALT - 0.36 - 0.3 * w * this.an; } return o;
  }
  tick(dt) { this.acc = Math.min(this.acc + dt, 0.1); while (this.acc >= DT) { this.acc -= DT; this.passo(); } }
  passo() {
    const P = this.P, Q = this.Q, n = this.in, h = DT; this.t += h;
    // the cross
    if (this.appeso) { this.vx = this.vz = 0; } else {
    const m = H(n.x, n.z), q = m > 1 ? 1 / m : 1, V = 2.7 * (n.giu ? 0.35 : 1) * (this.lento || 1); this.vx += (n.x * q * V - this.vx) * 9 * h; this.vz += (n.z * q * V * 0.85 - this.vz) * 9 * h; let X = this.cx + this.vx * h, Z = this.cz + this.vz * h; const T = P[PE], dx = X - T[0], dz = Z - T[2], d = H(dx, dz); this.tira = d; if (d > 0.62 && !this.guida) { X = T[0] + (dx / d) * 0.62; Z = T[2] + (dz / d) * 0.62; } if (this.muro) { const r = this.muro(this.cx, this.cz, X, Z); X = r[0]; Z = r[1]; } if (this.preso > 0) { this.preso -= h; X = this.cx; Z = this.cz; } this.vx = (X - this.cx) / h; this.vz = (Z - this.cz) / h; this.cx = X; this.cz = Z; }
    const vuole = n.su && !this.esausta && !(this.preso > 0); if (vuole) { this.fiato -= h / (this.reggi || 1.7); if (this.fiato <= 0) { this.fiato = 0; this.esausta = true; this.ev.push('fiato'); } } else this.fiato = Math.min(1, this.fiato + h / 0.9); if (this.esausta && this.fiato > 0.35 && !n.su) this.esausta = false; const ty = ALT + (vuole ? this.alz ?? SU : n.giu ? -GIU : 0); this.cy += cl((ty - this.cy) * 9, -3.6, 4.6) * h; this.alza = vuole;
    for (const i of [0, 1]) { const g = i ? n.r : n.l; this.su[i] += cl((g ? 1 : 0) - this.su[i], -h * 5, h * 3.4); } const v = H(this.vx, this.vz); this.an = (this.an || 0) + ((v > 0.3 ? 1 : 0) - (this.an || 0)) * 8 * h; this.fase += v * h * 5.2; if (v < 0.3) this.fase = 0; const ya = cl(this.vx * 0.42, -1.05, 1.05) * (this.vz < -1 ? 1.5 : 1); this.yaw += (ya - this.yaw) * 6 * h; const w = this.trema; this.jx = w * (S(this.t * 37) + S(this.t * 29.3 + 1)) * 0.5; this.jz = w * S(this.t * 33.1 + 2) * 0.6; this.jy = w * S(this.t * 41.7) * 0.5;
    // everything falls
    const sm = this.smorza ?? 0.974, ax = cl(this.vx, -3.5, 3.5) * 0.93 * h, az = cl(this.vz, -3.5, 3.5) * 0.93 * h; for (let i = 0; i < 11; i++) { const p = P[i], o = Q[i], a = (p[0] - o[0] - ax) * sm + ax, b = (p[1] - o[1]) * sm, c = (p[2] - o[2] - az) * sm + az; o[0] = p[0]; o[1] = p[1]; o[2] = p[2]; p[0] += a + (this.ventoX || 0) * h * h / PESO[i]; p[1] += b - 11 * h * h; p[2] += c + (this.ventoZ || 0) * h * h / PESO[i]; }
    const a = [], b = {}, F = [S(this.yaw), K(this.yaw)];
    for (let it = 0; it < 9; it++) {
      for (let i = 0; i < 6; i++) { if (this.tagli.has(FILI[i])) continue; this.filo(i, b); const p = P[b.p], x = p[0] - b.a[0], y = p[1] - b.a[1], z = p[2] - b.a[2], l = Math.sqrt(x * x + y * y + z * z); if (l > b.l) { const k = b.l / l; p[0] = b.a[0] + x * k; p[1] = b.a[1] + y * k; p[2] = b.a[2] + z * k; } }
      for (const [i, j, l] of OSSA) { const p = P[i], r = P[j], x = r[0] - p[0], y = r[1] - p[1], z = r[2] - p[2], e = Math.sqrt(x * x + y * y + z * z) || 1e-6, k = (e - l) / e / (1 / PESO[i] + 1 / PESO[j]), u = k / PESO[i], g = k / PESO[j]; p[0] += x * u; p[1] += y * u; p[2] += z * u; r[0] -= x * g; r[1] -= y * g; r[2] -= z * g; }
      for (const e of [-1, 1]) { // upper arms and thighs hang from the trunk; the trunk feels them a little
        const go = e < 0 ? GL : GR, gi = e < 0 ? KL : KR; for (const [j, l, T, A] of [[go, 0.28, PE, this.spalla(e, a)], [gi, 0.33, BA, null]]) { const s = A || this.anca(e, a), r = P[j], x = r[0] - s[0], y = r[1] - s[1], z = r[2] - s[2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6, k = (d - l) / d, u = PESO[j] / (PESO[j] + PESO[T]), t = P[T]; r[0] -= x * k * (1 - u); r[1] -= y * k * (1 - u); r[2] -= z * k * (1 - u); t[0] += x * k * u; t[1] += y * k * u; t[2] += z * k * u; }
        // knees go forward and elbows back, like everybody's
        const s = this.anca(e, a), f = P[e < 0 ? FL : FR], g = P[gi], of = (g[0] - (s[0] + f[0]) / 2) * F[0] + (g[2] - (s[2] + f[2]) / 2) * F[1]; if (of < 0.02) { g[0] += F[0] * (0.02 - of) * 0.6; g[2] += F[1] * (0.02 - of) * 0.6; } const hs = this.spalla(e, a), mm = P[e < 0 ? ML : MR], el = P[go], oe = (el[0] - (hs[0] + mm[0]) / 2) * F[0] + (el[2] - (hs[2] + mm[2]) / 2) * F[1]; if (oe > -0.01) { el[0] -= F[0] * (oe + 0.01) * 0.5; el[2] -= F[1] * (oe + 0.01) * 0.5; }
        const ri = (el[0] - P[PE][0]) * K(this.yaw) * e - (el[2] - P[PE][2]) * S(this.yaw) * e; if (ri < 0.2) { const k = (0.2 - ri) * 0.5; el[0] += K(this.yaw) * e * k; el[2] -= S(this.yaw) * e * k; }
      }
      for (let i = 0; i < 11; i++) { const p = P[i], r = i < 3 ? 0.13 : 0.05; const s = this.suolo(p, Q[i], r); if (s != null && p[1] < s + r) { if (i > 8 && it === 0 && Q[i][1] - s - r > 0.006 && Q[i][1] - p[1] > 0.006) this.ev.push('passo'); p[1] = s + r; if (it === 8) { const f = i > 8 ? 0.45 : 0.3; p[0] += (Q[i][0] - p[0]) * f; p[2] += (Q[i][2] - p[2]) * f; if (i > 8) this.terra = 0.12; } } }
    }
    const z0 = this.z0 ?? -2.9, z1 = this.z1 ?? 1.95; for (const p of P) { if (p[2] < z0) p[2] = z0; else if (p[2] > z1) p[2] = z1; } this.terra -= h; if (this.P.some((p) => !Number.isFinite(p[0] + p[1] + p[2]))) this.rotta = true;
  }
}
