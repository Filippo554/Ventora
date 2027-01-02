// The last thing: no north any more. Somebody stands on the rim, the needle points at them, and a boat follows the needle.
const H = Math.hypot, PI = Math.PI, S = Math.sin, K = Math.cos, cl = (v, a, b) => (v < a ? a : v > b ? b : v), gir = (a) => Math.atan2(S(a), K(a));
export const RB = 10.6, RM = 8.6; // the rim one runs on, the edge of the sea
export const PORTI = [[5.6, -2.2], [1.2, 6.2], [-6.4, 2.6], [-3.2, -5.8], [4.2, 3.0]], CASA = [0.6, -7.2], SCOGLI = [[2.6, -5.2, 0.7], [3.4, 0.4, 0.6], [-1.6, 3.4, 0.8], [-5.2, -1.6, 0.7], [0.6, -2.6, 0.55], [-3.4, 5.6, 0.5], [6.6, 1.0, 0.5], [1.8, 3.2, 0.5]];
export class Rotta {
  constructor() { this.th = PI / 2; this.vt = 0; this.an = -PI / 2; this.va = 0; this.x = -0.6; this.z = -6.2; this.dir = PI / 2; this.v = 0; this.i = 0; this.ev = []; this.t = 0; this.c = 0; this.fatto = false; this.sb = 0; }
  get meta() { return this.i < PORTI.length ? PORTI[this.i] : CASA; }
  // i: { x, y } where to run to along the rim (screen), c: -1 | 0 | 1
  passo(d, i) {
    this.t += d; const m = H(i.x, i.y); let w = 0; if (m > 0.2) { const g = gir(Math.atan2(-i.y, i.x) - this.th); w = cl(g * 5, -1, 1) * 1.15 * Math.min(1, m); } this.vt += (w - this.vt) * (1 - Math.exp(-d * 9)); this.th = gir(this.th + this.vt * d); if (i.c !== this.c) { this.c = i.c; this.ev.push({ k: 'cambia', c: i.c }); }
    const q = this.c ? gir(this.th + (this.c < 0 ? PI : 0) - this.an) : 0; this.va += (this.c ? q * 26 - this.va * 5 : S(this.t * 0.9) * 2.2 + S(this.t * 2.3) * 1.6 - this.va * 0.8) * d; this.an = gir(this.an + this.va * d); if (this.fatto) return;
    this.dir = gir(this.dir + cl(gir(this.an - this.dir), -1, 1) * d * 2.1); this.v += ((this.c ? 1.9 : 0.5) - this.v) * d * 1.4; this.sb = Math.max(0, this.sb - d); this.x += K(this.dir) * this.v * d; this.z += S(this.dir) * this.v * d;
    for (const [a, b, r] of SCOGLI) { const l = H(this.x - a, this.z - b), R = r + 0.34; if (l < R) { const n = [(this.x - a) / l, (this.z - b) / l]; this.x = a + n[0] * R; this.z = b + n[1] * R; if (this.sb <= 0) { this.sb = 1.2; this.ev.push({ k: 'tonfo', x: this.x, z: this.z }); } this.v *= 0.4; this.dir = gir(this.dir + gir(Math.atan2(n[1], n[0]) - this.dir) * 0.5); } } const l = H(this.x, this.z); if (l > RM - 0.4) { this.x *= (RM - 0.4) / l; this.z *= (RM - 0.4) / l; }
    const [a, b] = this.meta; if (H(this.x - a, this.z - b) < 1.15) { this.ev.push({ k: 'porto', i: this.i }); this.i++; if (this.i > PORTI.length) this.fatto = true; }
  }
}
// somebody who is good at it
export function nocchiero(N) { const [a, b] = N.meta; let g = Math.atan2(b - N.z, a - N.x); for (const [x, z, r] of SCOGLI) { const dx = x - N.x, dz = z - N.z, l = H(dx, dz), f = dx * K(g) + dz * S(g), s = -dx * S(g) + dz * K(g); if (l < 2.6 && f > 0 && Math.abs(s) < r + 0.75 && H(a - N.x, b - N.z) > l) g += (s > 0 ? -1 : 1) * 0.8 * (1 - l / 3.4); } return { x: K(g), y: -S(g), c: 1 }; }
