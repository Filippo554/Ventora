// What a nose knows. Trails on the ground, each a chord of three notes that grows fresher towards the one who left it; and breath carried by the wind from whatever smells.
// Pure arithmetic: the world draws it, the tests follow it.
const S = Math.sin, K = Math.cos, H = Math.hypot, mx = Math.max, mn = Math.min;
export const NOTE = {
  a: { n: 'arancia', c: '#ff9a2a', f: 0 }, f: { n: 'ferro', c: '#78ccff', f: 1 }, l: { n: 'lana', c: '#ff7fb2', f: 2 }, m: { n: 'mela', c: '#b6f23c', f: 3 }, p: { n: 'pane', c: '#ffe070', f: 4 }, s: { n: 'pesce', c: '#3fe6cc', f: 5 },
  u: { n: 'fumo', c: '#a895f0', f: 2 }, e: { n: 'erba', c: '#6fe07a', f: 3 }, v: { n: 'volpe', c: '#ff5638', f: 1 }, z: { n: 'puzzola', c: '#a8b400', f: 4 }, t: { n: 'tartufo', c: '#f6ead2', f: 5 },
};
export const PASSO = 0.25; // one reading of the ground every so many metres
// a soft curve through the points, read at even steps
export function curva(P, chiusa = false) {
  const n = P.length, g = (i) => (chiusa ? P[(i + n) % n] : P[mx(0, mn(n - 1, i))]), R = []; const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i < (chiusa ? n : n - 1); i++) { const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], m = Math.ceil(H(c[0] - b[0], c[1] - b[1]) * 12); for (let j = 0; j < m; j++) R.push([cr(a[0], b[0], c[0], d[0], j / m), cr(a[1], b[1], c[1], d[1], j / m)]); } R.push(chiusa ? R[0] : P[n - 1]);
  const o = [R[0]]; let rest = 0; for (let i = 1; i < R.length; i++) { const [x0, z0] = R[i - 1], [x1, z1] = R[i], l = H(x1 - x0, z1 - z0); let d = PASSO - rest; while (d <= l) { const t = d / l; o.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]); d += PASSO; } rest = (rest + l) % PASSO; } return o;
}
// minutes, said as a dog would say them
export function quando(m) { const q = Math.round(m); if (q < 2) return 'adesso'; if (q < 55) return `${q < 12 ? q : Math.round(q / 5) * 5} minuti fa`; const h = Math.round(m / 60); if (h < 2) return 'un’ora fa'; if (h < 22) return `${h} ore fa`; const g = Math.round(m / 1440); return g < 2 ? 'ieri' : `${g} giorni fa`; }

export class Odori {
  constructor(C) {
    this.C = C; this.t = 0; this.tap = 0; this.ost = []; this.piste = C.piste.map((q, n) => { const P = curva(q.via, q.chiusa), v = new Float32Array(P.length).fill(1), a = q.quando || [600, 300]; for (const [x, z, r] of q.buchi || []) P.forEach(([X, Z], i) => { if (H(X - x, Z - z) < r) v[i] = 0; }); return { ...q, n, P, v, eta: (i) => a[0] + (a[1] - a[0]) * (i / mx(1, P.length - 1)), L: P.length * PASSO }; });
    this.N = C.sbuffi || 620; this.sb = Array.from({ length: this.N }, () => ({ v: 0, x: 0, y: 0, z: 0, k: 'a', s: 0, f: 0, T: 1 })); this.pr = 0; this.fonti = (C.fonti || []).map((q) => ({ on: true, r: 7, ...q, ac: 0 })); this.seme = 7;
  }
  caso() { this.seme = (this.seme * 16807) % 2147483647; return this.seme / 2147483647; }
  // what lies under the nose: the strongest thing within a step
  terra(x, z, R = 1.5) { let b = null, bd = 1e9; for (const q of this.piste) { if (q.via0) continue; const P = q.P; for (let i = 0; i < P.length; i++) { const dx = P[i][0] - x, dz = P[i][1] - z; if (dx > R || dx < -R || dz > R || dz < -R || q.v[i] < 0.12) continue; const d = H(dx, dz) + (q.sotto ? 0.3 : 0); if (d < R && d < bd) { bd = d; b = { q, i, d, eta: q.eta(i), v: q.v[i] * (1 - d / R) }; } } } return b; }
  vento(t = this.t) { const w = this.C.vento || {}, a = (w.a ?? 0) + S(t * (w.w ?? 0.05) + (w.p || 0)) * (w.da ?? 0.35), f = (w.f ?? 1.1) * (1 + 0.25 * S(t * 0.37)); return [S(a) * f, K(a) * f, a, f]; }
  // the wind goes round what is in its way
  soffio(x, z, o = this.oW ||= [0, 0]) { const [wx, wz] = this.W; let vx = wx, vz = wz; for (const q of this.ost) { const dx = x - q[0], dz = z - q[1], l = H(dx, dz), e = q[2] + 1.6; if (l > e || l < 1e-4) continue; const k = (1 - mx(0, l - q[2]) / 1.6), nx = dx / l, nz = dz / l, c = vx * nx + vz * nz; if (c < 0) { vx -= nx * c * k * 1.05; vz -= nz * c * k * 1.05; const tx = -nz, tz = nx, s = vx * tx + vz * tz >= 0 ? 1 : -1; vx += tx * s * -c * k * 0.7; vz += tz * s * -c * k * 0.7; } } o[0] = vx; o[1] = vz; return o; }
  passo(d) {
    this.t += d; this.W = this.vento(); const t = this.t; for (const q of this.fonti) { if (!q.on) continue; q.ac += d * q.r; while (q.ac > 1) { q.ac--; const s = this.sb[(this.pr = (this.pr + 1) % this.N)], r = this.caso() * 6.28, e = this.caso() * (q.g || 0.3); s.v = s.T = q.T || 15; s.x = q.x + S(r) * e; s.z = q.z + K(r) * e; s.y = (q.y || 0.5) + this.caso() * 0.35; s.k = q.k[(this.caso() * q.k.length) | 0]; s.s = this.caso() * 6.28; s.f = q; } }
    for (const s of this.sb) { if (s.v <= 0) continue; s.v -= d; const o = this.soffio(s.x, s.z), e = s.T - s.v, b = 0.34 * mn(1, e * 0.3); s.x += (o[0] + S(t * 0.9 + s.s * 3 + s.z * 0.4) * b) * d; s.z += (o[1] + K(t * 0.8 + s.s * 2 + s.x * 0.4) * b) * d; s.y += (S(t * 0.7 + s.s) * 0.1 + 0.03) * d; }
  }
  // how much of each note is in the air just here
  aria(x, z, R = 1.5) { const o = {}; let tot = 0, f = null; for (const s of this.sb) { if (s.v <= 0) continue; const dx = s.x - x, dz = s.z - z; if (dx * dx + dz * dz > R * R) continue; const k = s.v / s.T; o[s.k] = (o[s.k] || 0) + k; tot += k; f = s.f; } return { o, tot, f }; }
  // rain takes the trail away, from the old end; what is under cover stays
  lava(fino, riparo, d) { const q = this.piste[0]; for (let i = 0; i < q.P.length; i++) { const [x, z] = q.P[i]; if (i * PASSO < fino && !riparo(x, z)) q.v[i] = mx(0, q.v[i] - d * 0.45); } }
  accordo(k) { return [...k].map((q) => NOTE[q].n); }
}
export const stessi = (a, b) => [...a].sort().join('') === [...b].sort().join('');
