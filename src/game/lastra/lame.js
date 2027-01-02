// Two blades on the ice, and the line they leave. Nothing here draws: it only moves, remembers, and notices when a line closes on itself.
import { clamp, damp } from '../../engine/noise.js';
const S = Math.sin, K = Math.cos, H = Math.hypot, PI = Math.PI, giro = (a) => Math.atan2(S(a), K(a));
export const R = 30; // where the ice ends and the snow begins

// how far a point is from a stretch (0..1 along it is returned too)
export const daTratto = (x, z, [a, b, c, d]) => { const ux = c - a, uz = d - b, l2 = ux * ux + uz * uz, t = l2 ? clamp(((x - a) * ux + (z - b) * uz) / l2, 0, 1) : 0; return [H(x - a - ux * t, z - b - uz * t), t]; };

export class Lama {
  constructor(x, z, yaw) { Object.assign(this, { x, z, yaw, vx: 0, vz: 0, y: 0, vy: 0, om: 0, giu: 0, aria: 0, avv: 0, trot: 0, w: 0, giri: 0, passoT: 0, lato: 1, bar: 0, ev: [] }); }
  get v() { return H(this.vx, this.vz); }
  get dir() { return this.v > 0.4 ? Math.atan2(this.vx, this.vz) : this.yaw; }
  // c: sterzo (left +), spinta, freno, giu (crouch), trottola; W: ostacoli [{x,z,r}], crepe [[x1,z1,x2,z2,w]]
  passo(d, c, W = {}) {
    const v0 = this.v; if (this.bar > 0) this.bar -= d; if (this.y > 0 || this.vy > 0) { // in the air the body turns, the way does not
      this.aria += d; this.vy -= 10.5 * d; this.y += this.vy * d; const k = c.sterzo ? c.sterzo * 11.5 : 0; this.w = damp(this.w, k, k ? 9 : 3, d); this.yaw += this.w * d; this.avv += this.w * d; if (!c.sterzo) { const e = this.dritto(); this.yaw += clamp(e, -5 * d, 5 * d); } if (this.y <= 0) { this.y = 0; this.vy = 0; const e = Math.abs(this.dritto()), ok = e < 0.75; if (ok) { this.vx *= 1.04; this.vz *= 1.04; } else { this.vx *= 0.5; this.vz *= 0.5; this.bar = 0.7; } this.yaw = this.dir; this.om = this.w = 0; this.ev.push(['atterra', ok, Math.abs(this.avv) / (2 * PI), this.aria]); this.aria = this.avv = 0; } }
    else if (c.trottola && !this.giu) { // on the spot: what was speed becomes turning
      if (!this.trot) { this.trot = 1; this.w = (c.sterzo < 0 ? -1 : 1) * (7 + v0 * 1.5); this.giri = 0; this.ev.push(['trottola']); } const a = -Math.log(1.0) + 1.9; this.vx *= Math.exp(-a * d); this.vz *= Math.exp(-a * d); this.w *= Math.exp(-0.16 * d); this.yaw += this.w * d; this.giri += Math.abs(this.w) * d / (2 * PI); if (Math.abs(this.w) < 2.5) this.w = Math.sign(this.w) * 2.5; }
    else {
      if (this.trot) { this.trot = 0; this.w = 0; if (v0 > 0.5) this.yaw = this.dir; this.ev.push(['fuori', this.giri]); }
      const fx = S(this.yaw), fz = K(this.yaw); let f = this.vx * fx + this.vz * fz, lx = this.vx - fx * f, lz = this.vz - fz * f; const m0 = v0;
      this.om = damp(this.om, this.bar > 0 ? 0 : c.sterzo * (c.freno ? 3.4 : 2.9 - Math.min(f, 9) * 0.12), 9, d); this.yaw += this.om * d; const e = Math.exp(-5.2 * d); lx *= e; lz *= e; f -= f * 0.085 * d + Math.sign(f) * Math.min(Math.abs(f), 0.1 * d);
      if (c.spinta && !this.giu && this.bar <= 0) { this.passoT += d; if (this.passoT > 0.56) { this.passoT = 0; this.lato = -this.lato; this.ev.push(['spinta', f]); } const k = S((this.passoT / 0.56) * PI); f += Math.max(0, 8.2 - f) * 1.25 * k * d + (f < 2 ? 3.2 * d : 0); } else this.passoT = damp(this.passoT, 0, 4, d);
      if (c.freno) { f -= Math.sign(f) * Math.min(Math.abs(f), 9.5 * d); if (v0 > 1.5) this.ev.push(['freno', v0]); }
      const gx = S(this.yaw), gz = K(this.yaw); this.vx = gx * f + lx; this.vz = gz * f + lz; const m1 = this.v; if (m1 > 0.5 && m0 > m1 && !c.freno) { const k = 1 + (m0 / m1 - 1) * 0.8; this.vx *= k; this.vz *= k; } // a good edge gives back what the turn takes
      if (c.giu) this.giu = Math.min(1, this.giu + d * 2.4); else if (this.giu > 0) { this.vy = 3.0 + this.giu * 2.3; this.giu = 0; this.y = 0.01; this.aria = this.avv = 0; this.w = this.om; this.ev.push(['salto', this.vy]); }
    }
    let x = this.x + this.vx * d, z = this.z + this.vz * d; const l = H(x, z), b = R - 0.5; if (l > b) { const nx = x / l, nz = z / l, q = this.vx * nx + this.vz * nz; x = nx * b; z = nz * b; if (q > 0) { this.vx -= nx * q * 1.25; this.vz -= nz * q * 1.25; if (q > 2.2) this.ev.push(['sponda', q]); } }
    for (const o of W.ostacoli || []) { const a = x - o.x, e = z - o.z, r = H(a, e); if (r < o.r && r > 1e-4) { const nx = a / r, nz = e / r, q = this.vx * nx + this.vz * nz; x = o.x + nx * o.r; z = o.z + nz * o.r; if (q < 0) { this.vx -= nx * q * 1.3; this.vz -= nz * q * 1.3; if (q < -2.2) this.ev.push(['urto', -q]); } } }
    this.x = x; this.z = z; if (this.y <= 0) for (const q of W.crepe || []) { const [r, t] = daTratto(x, z, q); if (r < q[4] / 2 - 0.12 && t > 0 && t < 1) { this.ev.push(['crepa', q]); break; } }
  }
  // how much the body is off its way; going backwards is a way too
  dritto() { const e = giro(this.dir - this.yaw), i = giro(e + PI); return Math.abs(e) < Math.abs(i) ? e : i; }
  eventi() { const e = this.ev; this.ev = []; return e; }
}

const lato = (ax, az, bx, bz, px, pz) => (bx - ax) * (pz - az) - (bz - az) * (px - ax);
const incrocia = (a, b, c, d, e, f, g, h) => { const p = lato(a, b, c, d, e, f), q = lato(a, b, c, d, g, h), r = lato(e, f, g, h, a, b), s = lato(e, f, g, h, c, d); return p * q < 0 && r * s < 0; };
export const area = (P) => { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += (P[j][0] + P[i][0]) * (P[j][1] - P[i][1]); return Math.abs(a / 2); };
export const dentro = (P, x, z) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) k = !k; } return k; };

export const PASSO = 0.28;
export class Solco {
  constructor(max = 7200) { this.max = max; this.P = new Float32Array(max * 2); this.B = new Uint8Array(max); this.n = 0; this.da = 0; this.stacca = true; }
  // a new point, if the blade has gone far enough; gives back the ring, when there is one
  punto(x, z) {
    const P = this.P, n = this.n; this.nuovo = false; if (n && !this.stacca && H(P[n * 2 - 2] - x, P[n * 2 - 1] - z) < PASSO) return null; if (n >= this.max) { this.n = this.da = 0; this.stacca = true; return this.punto(x, z); } P[n * 2] = x; P[n * 2 + 1] = z; this.B[n] = this.stacca ? 1 : 0; this.nuovo = true; this.n = n + 1; if (this.stacca) { this.stacca = false; this.da = n; return null; }
    for (let i = n - 3; i >= this.da; i--) { const a = P[i * 2], b = P[i * 2 + 1], si = i > this.da && incrocia(a, b, P[i * 2 - 2], P[i * 2 - 1], P[n * 2 - 2], P[n * 2 - 1], x, z), qui = (n - i) * PASSO > 7.5 && H(a - x, b - z) < 0.62; if (si || qui) { const Q = []; for (let j = i; j <= n; j++) Q.push([P[j * 2], P[j * 2 + 1]]); const A = area(Q); if (A > 2.2) { this.da = n; return { P: Q, A }; } if (si) this.da = Math.max(this.da, i); } } return null;
  }
  alza() { this.stacca = true; }
  // has the last piece gone over something already cut?
  sopra(salta = 8) { const P = this.P, n = this.n - 1; if (n < salta || this.B[n]) return -1; const a = P[n * 2 - 2], b = P[n * 2 - 1], c = P[n * 2], d = P[n * 2 + 1]; for (let i = n - salta; i > 0; i--) { if (this.B[i]) continue; if (incrocia(P[i * 2 - 2], P[i * 2 - 1], P[i * 2], P[i * 2 + 1], a, b, c, d)) return i; } return -1; }
  torna(n) { this.n = n; this.da = Math.min(this.da, Math.max(0, n - 1)); this.stacca = true; }
}

// a way made of points a quarter of a metre apart, from a few given ones
export function via(Q, chiusa = false) {
  const n = Q.length, o = [], c = (i) => (chiusa ? Q[((i % n) + n) % n] : Q[clamp(i, 0, n - 1)]), m = chiusa ? n : n - 1; for (let i = 0; i < m; i++) { const a = c(i - 1), b = c(i), e = c(i + 1), f = c(i + 2); for (let j = 0; j < 40; j++) { const t = j / 40, t2 = t * t, t3 = t2 * t, g = (k) => 0.5 * (2 * b[k] + (e[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * e[k] - f[k]) * t2 + (3 * b[k] - a[k] - 3 * e[k] + f[k]) * t3); o.push([g(0), g(1)]); } } if (!chiusa) o.push(Q[n - 1].slice(0, 2)); return passi(o, chiusa);
}
export function passi(o, chiusa = false, p = 0.25) { const L = [0]; const q = chiusa ? [...o, o[0]] : o; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + H(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const T = L[L.length - 1], n = Math.round(T / p), r = []; let j = 0; for (let i = 0; i <= n - (chiusa ? 1 : 0); i++) { const s = (i / n) * T; while (j < L.length - 2 && L[j + 1] < s) j++; const k = (s - L[j]) / Math.max(1e-6, L[j + 1] - L[j]); r.push([q[j][0] + (q[j + 1][0] - q[j][0]) * k, q[j][1] + (q[j + 1][1] - q[j][1]) * k]); } return r; }

// the one who dances underneath: goes along her way, slows down in the bends, and waits for whoever is behind
export class Sotto {
  constructor(P, { v = 4.7, chiusa = true, segni = [] } = {}) { this.P = P; this.s = 0; this.v0 = v; this.v = 0; this.chiusa = chiusa; this.segni = segni; this.fatti = 0; this.metti(); this.yaw = this.verso(0); this.om = 0; this.y = 0; this.t = 0; this.trot = 0; this.ev = []; }
  i(s) { const n = this.P.length, k = s / 0.25; return this.chiusa ? ((k % n) + n) % n : clamp(k, 0, n - 1.001); }
  qui(s) { const n = this.P.length, k = this.i(s), a = Math.floor(k), f = k - a, p = this.P[a], q = this.P[(a + 1) % n]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; }
  verso(s) { const [a, b] = this.qui(s - 0.3), [c, d] = this.qui(s + 0.5); return Math.atan2(c - a, d - b); }
  metti() { [this.x, this.z] = this.qui(this.s); }
  get lung() { return this.P.length * 0.25; } get fine() { return !this.chiusa && this.s >= this.lung - 0.6; }
  passo(d, lontano, via = true) {
    this.t += d; const a = this.yaw, b = this.verso(this.s), c = Math.abs(giro(this.verso(this.s + 1.6) - b)), att = clamp(1.3 - lontano / 5.5, 0.12, 1.1), m = this.segni[this.fatti]; let vv = via ? this.v0 * att * (1 - clamp(c - 0.45, 0, 1) * 0.42) : 0;
    if (m && this.s >= m.s) { if (m.k === 'salto') { this.y = 0.01; this.vy = 4.6; this.fatti++; this.ev.push(m); } else if (m.k === 'trottola') { this.trot += d; vv = 0; if (this.trot > m.t) { this.trot = 0; this.fatti++; } } } if (this.y > 0) { this.vy -= 10.5 * d; this.y = Math.max(0, this.y + this.vy * d); vv = Math.max(vv, this.v0 * 0.9); }
    this.v = damp(this.v, vv, 3.5, d); this.s += this.v * d; if (this.chiusa && this.s > this.lung) { this.s -= this.lung; this.fatti = 0; } this.metti(); this.yaw = this.trot ? this.yaw + 15 * d : b; this.om = damp(this.om, giro(b - a) / Math.max(d, 1e-3), 6, d);
  }
}
