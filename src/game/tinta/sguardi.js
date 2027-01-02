// What somebody sees when they look at you. From their eye, through your body, to whatever is behind it: if it is the same paper you are wearing, there is nobody there.
// Pure arithmetic: the world draws it, the tests solve the rooms with it.
const S = Math.sin, K = Math.cos, H = Math.hypot, TAU = Math.PI * 2, mod = (a, b) => ((a % b) + b) % b;
export const giro = (a) => mod(a + Math.PI, TAU) - Math.PI;
// where the body is asked about: [height, side], the upper half and the lower half
export const SU = [[0.98, -0.2], [0.98, 0.2], [1.2, -0.22], [1.2, 0.22], [1.45, -0.16], [1.45, 0.16]], GIU = [[0.16, -0.16], [0.16, 0.16], [0.42, -0.17], [0.42, 0.17], [0.68, -0.18], [0.68, 0.18]];
export const META = 0.83, GI = 0.5;

// a box may move ({ ax, az, T, f }) and may change its paper ({ alt: [...], T }): this is how it stands at time t
export function posa(b, t) { if (!b.mov) return b; const m = b.mov, q = mod(t / m.T + (m.f || 0), 1), u = q < 0.5 ? q * 2 : 2 - q * 2, f = Math.min(1, Math.max(0, (u - 0.5) * (m.netto || 1.6) + 0.5)), k = f * f * (3 - 2 * f); b.x = b.x0 + (m.x || 0) * k; b.z = b.z0 + (m.z || 0) * k; return b; }
export const quale = (b, t) => (b.alt ? b.alt[Math.floor(mod(t / b.Tg + (b.fg || 0), 1) * b.alt.length)] : b.p);
// how far it has turned towards the next one: 0 still, up to 1
export const voltaK = (b, t) => { if (!b.alt) return 0; const u = mod(t / b.Tg + (b.fg || 0), 1) * b.alt.length, f = u - Math.floor(u), d = 0.9 / (b.Tg / b.alt.length); return f > 1 - d ? (f - 1 + d) / d : 0; };

// while a wall is turning nobody could say what it is
const voltaK2 = (b, t) => { const u = mod(t / b.Tg + (b.fg || 0), 1) * b.alt.length, f = u - Math.floor(u), d = 0.6 / (b.Tg / b.alt.length); return f > 1 - d || f < d; };

export class Stanza {
  constructor(E) {
    this.E = E; this.t = 0; this.R = E.R || []; this.B = E.B.map((b) => { const q = { ...b, y: b.y || 0, h: b.h ?? 4.6 }; q.x0 = q.x; q.z0 = q.z; return q; }); this.F = E.F || []; this.G = E.G;
  }
  a(t) { this.t = t; for (const b of this.B) posa(b, t); return this; }
  // the first thing a ray meets: { t, b, p, n: [nx, ny, nz] }. skip: glass and the like
  raggio(ox, oy, oz, dx, dy, dz, max = 1e9) {
    let T = max, r = null; for (const b of this.B) {
      let a = 1e-5, c = T, ax = -1, sg = 0; const q = [[ox, dx, b.x - b.w / 2, b.x + b.w / 2], [oy, dy, b.y, b.y + b.h], [oz, dz, b.z - b.d / 2, b.z + b.d / 2]]; let no = false; for (let i = 0; i < 3; i++) { const [o, d, l, h] = q[i]; if (Math.abs(d) < 1e-9) { if (o < l || o > h) { no = true; break; } continue; } let u = (l - o) / d, v = (h - o) / d, s = -1; if (u > v) { const k = u; u = v; v = k; s = 1; } if (u > a) { a = u; ax = i; sg = s; } if (v < c) c = v; if (a > c) { no = true; break; } } if (no || ax < 0 || a >= T) continue; T = a; r = { t: a, b, p: b.alt && voltaK2(b, this.t) ? '*' : quale(b, this.t), n: [ax === 0 ? sg : 0, ax === 1 ? sg : 0, ax === 2 ? sg : 0] };
    }
    if (dy < -1e-6) { const u = ((this.E.giu || 0) - oy) / dy; if (u > 1e-5 && u < T) { T = u; r = { t: u, b: null, p: this.suolo(ox + dx * u, oz + dz * u), n: [0, 1, 0] }; } }
    return r;
  }
  suolo(x, z) { for (let i = this.F.length - 1; i >= 0; i--) { const f = this.F[i]; if (Math.abs(x - f[0]) <= f[2] / 2 && Math.abs(z - f[1]) <= f[3] / 2) return f[4]; } return this.E.suolo; }
  // what a guard is doing: a list of [angle in degrees, seconds, 1 if counting with the eyes shut], turning in between. { a: angle, on: eyes open, n: step, u: time left in it }
  fase(g, t = this.t) {
    const R = g.r, q = (i) => (R[i % R.length][0] * Math.PI) / 180, tot = this.giroT(g); let u = mod(t + (g.f || 0), tot);
    for (let i = 0; i < R.length; i++) { if (u < R[i][1]) return { a: q(i), on: !R[i][2], n: i, u: R[i][1] - u, k: u }; u -= R[i][1]; if (u < GI) { const k = u / GI; return { a: q(i) + giro(q(i + 1) - q(i)) * k * k * (3 - 2 * k), on: !R[i][2] && !R[(i + 1) % R.length][2], n: i, u: 0, k: R[i][1], gira: 1 }; } u -= GI; } return { a: q(0), on: true, n: 0, u: 0, k: 0 };
  }
  giroT(g) { return g.r.reduce((a, r) => a + r[1] + GI, 0); }
  // the base, at both ends: nobody looks at who is on the base. It is the one rule everybody has always kept
  tana(z) { return z > -3 || z < -this.E.l + 4; }
  // is a point inside the light of a guard?
  luce(g, x, z, y = 0.9) { if (this.tana(z)) return false; const F = this.fase(g); if (!F.on) return false; const dx = x - g.x, dz = z - g.z, l = H(dx, dz), fo = ((g.fov || 44) * Math.PI) / 360; if (l > (g.lon || 26)) return false; if (Math.abs(giro(Math.atan2(dx, dz) - F.a)) > fo) return false; const k = this.raggio(g.x, g.y, g.z, dx, y - g.y, dz, 0.98); return !k; }
  // how much of Arin is seen by g: wearing a above and b below. { vis: part of the body not covered by anything, su, giu: part that shows against the back, pS, pG: the paper behind each half, R: the ray for the picture }
  vede(g, x, z, a, b, y0 = 0) {
    const dx = x - g.x, dz = z - g.z, l = H(dx, dz) || 1, sx = dz / l, sz = -dx / l, out = { vis: 0, su: 0, giu: 0, pS: null, pG: null, nS: null, nG: null, tot: 0 }; let n = 0, v = 0; const conta = {};
    for (const [meta, Q, w] of [['S', SU, a], ['G', GIU, b]]) { const c = {}; let err = 0, m = 0; for (const [h, e] of Q) { n++; const px = x + sx * e, pz = z + sz * e, ox = px - g.x, oy = y0 + h - g.y, oz = pz - g.z; if (this.raggio(g.x, g.y, g.z, ox, oy, oz, 0.985)) continue; v++; m++; const r = this.raggio(px, y0 + h, pz, ox, oy, oz); const p = r ? r.p : 'x'; c[p] = (c[p] || 0) + 1; if (p !== w && p !== '*') err++; else if (r && !out['n' + meta]) out['n' + meta] = { b: r.b, n: r.n, d: r.n[0] * (px + ox * r.t) + r.n[1] * (y0 + h + oy * r.t) + r.n[2] * (pz + oz * r.t) }; } conta[meta] = c; if (meta === 'S') out.su = err; else out.giu = err; out['p' + meta] = Object.keys(c).sort((i, j) => c[j] - c[i])[0] || null; out['m' + meta] = m; }
    out.vis = v / n; out.tot = (out.su + out.giu) / n; out.conta = conta; return out;
  }
  // what can be taken from here: the first wall in front at the height of the chest and of the knees; the floor, if there is nothing
  copia(x, z, yaw) { let ro = null, rd = 1.35; for (const r of this.R) { const l = H(r[0] - x, r[1] - z); if (l < rd && (l < 0.45 || Math.abs(giro(Math.atan2(r[0] - x, r[1] - z) - yaw)) < 1.5)) { rd = l; ro = r; } } if (ro) { const q = { p: ro[2], n: [0, 0, 1], rot: ro, t: rd }; return { su: q, giu: q }; } const dx = S(yaw), dz = K(yaw), q = (h) => { for (const a of [0, 0.45, -0.45]) { const X = S(yaw + a), Z = K(yaw + a), r = this.raggio(x, h, z, X, 0, Z, 1.9); if (r) return r; } return null; }, f = { p: this.suolo(x + dx * 0.4, z + dz * 0.4), n: [0, 1, 0], b: null, t: 0 }; const st = (r) => (NO.includes(r.p) ? { ...r, p: null } : r); return { su: st(q(1.25) || f), giu: st(q(0.45) || f) }; }
  // what somebody very shy would put on, here: the two papers that fool the most eyes. { a, b, n: how many still see }
  ripara(x, z, P = 'rslfoqc') { const V = this.G.filter((g) => this.luce(g, x, z)).map((g) => this.vede(g, x, z, '?', '?')); let m = null; for (const a of P) for (const b of P) { let n = 0, e = 0; for (const q of V) { const k = (q.mS - (q.conta.S[a] || 0) + q.mG - (q.conta.G[b] || 0)) / 12; e += k; if (k > SOGLIA) n++; } if (!m || n < m.n || (n === m.n && e < m.e - 1e-6)) m = { a, b, n, e, su: V.length }; } return m; }
  libero(x, z, r = 0.34) { if (Math.abs(x) > this.E.w / 2 - r || z > 2.5 || z < -this.E.l + r) return false; for (const q of this.R) if (H(x - q[0], z - q[1]) < r + 0.1) return false; for (const b of this.B) if (b.y < 1.5 && Math.abs(x - b.x) < b.w / 2 + r && Math.abs(z - b.z) < b.d / 2 + r) return false; return true; }
}
export const SOGLIA = 0.26, NO = 'px'; // wood and bare plaster are not papers: they do not come off
