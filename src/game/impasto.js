// The rules of the Giant's birthday, with no picture in them: a cake as big as a hill, made of numbers, that can be eaten anywhere and
// mended with cream. On a grid of half metres every point knows how far the air is and what it is made of. The same numbers draw the
// cake, stop the feet, and remember every spoonful.
import { mulberry32, clamp, damp, dampAngle } from '../engine/noise.js';
import { rum } from './buio.js';

const PI = Math.PI, TAU = PI * 2, hyp = Math.hypot;
// what it is made of: how hard (1 the spoon, 2 a slam from above, 3 a cherry, 9 never), how it treats the feet
export const COSE = [
  { id: 'vaniglia', f: 1, c: '#ffe3a0' }, { id: 'cacao', f: 1, c: '#8a5232' }, { id: 'panna', f: 1, c: '#fff6ea', lento: 0.72 }, { id: 'marmellata', f: 1, c: '#e0284c', lento: 0.6 }, { id: 'fondente', f: 2, c: '#3c2018' },
  { id: 'glassa', f: 1, c: '#ff9ec4' }, { id: 'croccante', f: 3, c: '#d98a2c', liscio: true }, { id: 'biscotto', f: 1, c: '#c98a4c' }, { id: 'gelato', f: 1, c: '#a8e8d0', scivola: true }, { id: 'gelatina', f: 9, c: '#58d060', salta: true }, { id: 'impasto', f: 1, c: '#f4dfb8', lento: 0.8 }, { id: 'crosta', f: 9, c: '#c98a4c' },
];
export const K = Object.fromEntries(COSE.map((q, i) => [q.id, i]));
export const G0 = { x: -31, y: -1.5, z: -31, c: 0.5, nx: 125, ny: 74, nz: 125 }, PIATTO = 37;
export const PIANI = [{ r: 27, a: -1, b: 11 }, { r: 18.5, a: 9, b: 20 }, { r: 10.5, a: 18, b: 27.5 }];
export const TANA = { x: 0, y: 0.4, z: 0, r: 9, h: 7.8 }; // where the Mother Yeast lives
export const INIZIO = [0, 33], CAMINO = { x: -4, z: 4, r: 2.1, a: 6.4, b: 29 }; // the way out she makes: straight up

// the seven candles, each kept in its own way; and the five of the brigade
export const CANDELE = [
  { id: 'fianco', x: 5, y: 3.2, z: 25.4, come: 'lato' }, // sticking out of the side: the first spoonful
  { id: 'fondente', x: -16, y: 7.0, z: 14.5, come: 'cassa' }, // in a chocolate safe: from above, with all one's weight
  { id: 'croccante', x: 21.2, y: 4.2, z: -4, come: 'cella' }, // behind brittle: only a cherry
  { id: 'cialda', x: 25.6, y: 14.6, z: 18.6, come: 'torre' }, // on a wafer tower, too far for legs: whipped cream
  { id: 'palloncino', x: 0, y: 28.6, z: -15, come: 'palla' }, // tied to a balloon, above the jelly
  { id: 'gelato', x: 1.5, y: 22.6, z: -1, come: 'cuore' }, // in the middle of the ice cream
  { id: 'lievito', x: 0, y: 3, z: 0, come: 'pancia' },
];
export const TOPI = [{ id: 'Zenzero', x: -20, y: 3.6, z: 5 }, { id: 'Vaniglia', x: 11, y: 7.4, z: 14 }, { id: 'Cannella', x: -7.6, y: 14, z: 10.6 }, { id: 'Anice', x: 9.6, y: 14.4, z: -9.4 }, { id: 'Cacao', x: -8, y: 5.6, z: -18.5 }];
export const CILIEGIE = [[17, 11, 14.5], [-22.6, 11, -2], [22.8, 11, -7], [3, 11, -22.6], [13.4, 20, 5]].map(([x, y, z]) => ({ x, y, z }));
const GELATINE = [{ x: 0, y: 20, z: -14.6, r: 3.1, h: 1.5 }, { x: -20, y: 11, z: -11, r: 3, h: 1.4 }, { x: 14.6, y: 11, z: 17.4, r: 2.6, h: 1.3 }, { x: -12, y: 20, z: 7.6, r: 2.4, h: 1.2 }];
export const TORRE = { x: 25.6, z: 18.6, r: 1.7, h: 13.6 };
const VUOTI = [...TOPI.map((q) => [q.x, q.y + 0.6, q.z, 1.55]), [-16, 7.6, 14.5, 1.75], [21.2, 4.8, -4, 1.75], [1.5, 23.2, -1, 1.5]], GUSCI = [[-16, 7.6, 14.5, 3.1, K.fondente], [21.2, 4.8, -4, 3.1, K.croccante]];

const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
const tondo = (x, y, z, r, a, b, s) => { const d = hyp(x, z) - r + s, q = Math.max(a - y, y - b) + s; return Math.min(Math.max(d, q), 0) + hyp(Math.max(d, 0), Math.max(q, 0)) - s; };
// how far the air is, before anybody eats: above zero there is air
function aria0(x, y, z) {
  const n = rum(x * 0.22, y * 0.2, z * 0.22) * 0.55 + rum(x * 0.7, y * 0.7, z * 0.7) * 0.14, an = Math.atan2(x, z); let d = 9; for (const [i, p] of PIANI.entries()) { const gola = i === 2 ? 0.5 * Math.cos(an * 8) : 0.28 * Math.cos(an * (i ? 14 : 20)); d = smin(d, tondo(x, y, z, p.r + n + gola * clamp((p.b - y) * 0.6, 0, 1), p.a, p.b + n * 0.5, 1.2), 0.8); }
  for (const g of GELATINE) { const e = hyp((x - g.x) / g.r, (y - g.y) / g.h, (z - g.z) / g.r); d = Math.min(d, (e - 1) * g.h); } d = Math.min(d, Math.max(hyp(x - TORRE.x, z - TORRE.z) - TORRE.r, y - TORRE.h));
  { const f = y - TANA.y - rum(x * 0.4, 9, z * 0.4) * 0.2, e = hyp((x - TANA.x) / TANA.r, (y - TANA.y) / TANA.h, (z - TANA.z) / TANA.r), q = Math.min((1 - e) * TANA.h + n * 0.6, f); d = Math.max(d, q); } for (const v of VUOTI) d = Math.max(d, v[3] - hyp(x - v[0], (y - v[1]) * 1.1, z - v[2]));
  return d;
}
function cosa0(x, y, z, d) {
  if (hyp(x - TORRE.x, z - TORRE.z) < TORRE.r + 0.9) return K.croccante; for (const g of GELATINE) if (y > g.y - 0.6 && hyp(x - g.x, z - g.z) < g.r + 0.8 && hyp((x - g.x) / g.r, (y - g.y) / g.h, (z - g.z) / g.r) < 1.35) return K.gelatina; for (const g of GUSCI) if (hyp(x - g[0], y - g[1], z - g[2]) < g[3]) return g[4];
  const r = hyp(x, z), h = y + rum(x * 0.16, 5, z * 0.16) * 0.7; if (r < TANA.r + 1.6 && y < TANA.y + TANA.h + 1.6 && hyp((x - TANA.x) / (TANA.r + 1.5), (y - TANA.y) / (TANA.h + 1.5), (z - TANA.z) / (TANA.r + 1.5)) < 1) return y < TANA.y + 0.1 ? K.crosta : K.impasto;
  const piano = r > 18.7 || y < 10.4 ? 0 : r > 10.7 || y < 19.4 ? 1 : 2; if (d > -1.15 && r > [23.2, 14.8, 0][piano]) return piano === 1 ? K.panna : K.glassa; if (y > PIANI[piano].b - 0.8 && r > (PIANI[piano + 1]?.r ?? 0)) return piano === 1 ? K.panna : K.glassa;
  if (piano === 2) return h < 20.4 ? K.fondente === 4 && K.cacao : K.gelato; if (piano === 1) { const q = (h - 11) % 3.1; return q < 2.35 ? K.cacao : (Math.floor((h - 11) / 3.1) % 2 ? K.marmellata : K.panna); }
  if (h < 1.35) return K.biscotto; const q = (h - 1.35) % 3.2; return q < 2.45 ? K.vaniglia : (Math.floor((h - 1.35) / 3.2) % 2 ? K.panna : K.marmellata);
}

const OFF = [1, 2, 4];
export class Impasto {
  constructor() {
    const { x: X, y: Y, z: Z, c, nx, ny, nz } = G0, N = nx * ny * nz, D = this.D = new Float32Array(N), M = this.M = new Uint8Array(N); this.sporchi = new Set(); this.tot = 0;
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const o = (k * ny + j) * nx + i, x = X + i * c, y = Y + j * c, z = Z + k * c, bordo = !i || !k || i === nx - 1 || k === nz - 1 || j === ny - 1; const far = hyp(x, z) > 29.6 && hyp(x - TORRE.x, z - TORRE.z) > 3.4; const d = bordo || far ? 1.5 : clamp(aria0(x, y, z), -2.5, 2.5); D[o] = d; if (d < 1) M[o] = cosa0(x, y, z, d); if (d < 0 && y > 0) this.tot++; }
    this.via = 0; this.presi = new Float32Array(COSE.length);
  }
  aria(x, y, z) { return Math.min(y, this.solo(x, y, z)); }
  solo(x, y, z) { const { c, nx, ny, nz } = G0, u = (x - G0.x) / c, v = (y - G0.y) / c, w = (z - G0.z) / c, i = Math.floor(u), j = Math.floor(v), k = Math.floor(w); if (i < 0 || j < 0 || k < 0 || i >= nx - 1 || j >= ny - 1 || k >= nz - 1) return 1.5; const D = this.D, a = u - i, b = v - j, e = w - k, o = (k * ny + j) * nx + i, z1 = nx * ny, l = (p) => D[p] + (D[p + 1] - D[p]) * a, m = (p) => { const q = l(p); return q + (l(p + nx) - q) * b; }, q = m(o); return q + (m(o + z1) - q) * e; }
  cosa(x, y, z) { const { c, nx, ny, nz } = G0, i = Math.round((x - G0.x) / c), j = Math.round((y - G0.y) / c), k = Math.round((z - G0.z) / c); if (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz) return -1; const o = (k * ny + j) * nx + i; if (this.D[o] < 0) return this.M[o]; let b = -1, m = 9; for (let a = -1; a < 2; a++) for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) { const q = o + a + e * nx + f * nx * ny; if (this.D[q] < 0 && a * a + e * e + f * f < m) { m = a * a + e * e + f * f; b = this.M[q]; } } return b; }
  pende(x, y, z, o = [0, 0, 0]) { const e = 0.3; o[0] = this.aria(x + e, y, z) - this.aria(x - e, y, z); o[1] = this.aria(x, y + e, z) - this.aria(x, y - e, z); o[2] = this.aria(x, y, z + e) - this.aria(x, y, z - e); const l = hyp(...o) || 1; o[0] /= l; o[1] /= l; o[2] /= l; return o; }
  raggio(x, y, z, dx, dy, dz, max, r = 0.2) { let t = 0; for (let i = 0; i < 70 && t < max; i++) { const d = this.aria(x + dx * t, y + dy * t, z + dz * t) - r; if (d < 0.02) return t; t += Math.max(0.07, d * 0.65); } return Math.min(t, max); }
  // the ground under a point, looking down from a step above
  suolo(x, y, z, giu = 40) { let h = y + 0.62, t = y - giu; for (let i = 0; i < 160 && h > t; i++) { const d = this.aria(x, h, z); if (d <= 0.015) return h; h -= Math.max(0.03, d * 0.8); } return Math.max(0, h); }
  segna(i0, i1, j0, j1, k0, k1) { const B = BL; for (let k = Math.floor((k0 - 1) / B); k <= Math.floor((k1 + 1) / B); k++) for (let j = Math.floor((j0 - 1) / B); j <= Math.floor((j1 + 1) / B); j++) for (let i = Math.floor((i0 - 1) / B); i <= Math.floor((i1 + 1) / B); i++) if (i >= 0 && j >= 0 && k >= 0) this.sporchi.add(i + j * 32 + k * 1024); }
  // take away a ball of cake. `piano` = [y, slope x, slope z]: nothing under that sloping floor is touched. Returns how much, and of what
  scava(x, y, z, r, forza = 1, piano = null) {
    const { c, nx, ny, nz } = G0, D = this.D, M = this.M, m = r + 1.1, i0 = Math.max(1, Math.floor((x - m - G0.x) / c)), i1 = Math.min(nx - 2, Math.ceil((x + m - G0.x) / c)), j0 = Math.max(1, Math.floor((y - m - G0.y) / c)), j1 = Math.min(ny - 2, Math.ceil((y + m - G0.y) / c)), k0 = Math.max(1, Math.floor((z - m - G0.z) / c)), k1 = Math.min(nz - 2, Math.ceil((z + m - G0.z) / c)); let n = 0, duro = 0, cosa = -1, mm = 0; const per = {};
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const o = (k * ny + j) * nx + i, px = G0.x + i * c, py = G0.y + j * c, pz = G0.z + k * c; let d = r - hyp(px - x, py - y, pz - z); if (piano) d = Math.min(d, py - piano[0] - (px - x) * piano[1] - (pz - z) * piano[2]); if (d <= D[o]) continue; const f = COSE[M[o]].f; if (D[o] < 0 && f > forza) { if (d > 0) duro = Math.max(duro, f); continue; } if (D[o] < 0 && d >= 0) { n++; if (py > 0) this.via++; const q = per[M[o]] = (per[M[o]] || 0) + 1; this.presi[M[o]]++; if (q > mm) { mm = q; cosa = M[o]; } } D[o] = Math.min(d, 2.5); }
    if (n || duro) this.segna(i0, i1, j0, j1, k0, k1); return { n, duro, cosa, per };
  }
  metti(x, y, z, r, cosa = K.panna, piatto = 1) {
    const { c, nx, ny, nz } = G0, D = this.D, M = this.M, m = r + 1.1, i0 = Math.max(1, Math.floor((x - m - G0.x) / c)), i1 = Math.min(nx - 2, Math.ceil((x + m - G0.x) / c)), j0 = Math.max(1, Math.floor((y - m - G0.y) / c)), j1 = Math.min(ny - 2, Math.ceil((y + m - G0.y) / c)), k0 = Math.max(1, Math.floor((z - m - G0.z) / c)), k1 = Math.min(nz - 2, Math.ceil((z + m - G0.z) / c)); let n = 0;
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const o = (k * ny + j) * nx + i, px = G0.x + i * c, py = G0.y + j * c, pz = G0.z + k * c, d = smin(D[o], hyp(px - x, (py - y) * piatto, pz - z) - r, 0.5); if (d >= D[o]) continue; if (D[o] >= 0) { M[o] = cosa; if (d < 0) { n++; if (py > 0) this.via--; } } D[o] = Math.max(d, -2.5); }
    this.segna(i0, i1, j0, j1, k0, k1); return n;
  }
  get mangiata() { return clamp(this.via / this.tot, 0, 1); }
  // ---------------------------------------------------------------- the skin of one block, for whoever draws it
  pelle(bi, bj, bk, TIN) {
    const { x: X, y: Y, z: Z, c, nx, ny, nz } = G0, D = this.D, M = this.M, B = BL, n1 = B + 1, id = PID; id.fill(-1); const P = [], N = [], Q = [], S = [], IX = [], i0 = bi * B, j0 = bj * B, k0 = bk * B, z1 = nx * ny, v = VV, g = [0, 0, 0];
    for (let k = -1; k < B; k++) for (let j = -1; j < B; j++) for (let i = -1; i < B; i++) {
      const a = i0 + i, b = j0 + j, e = k0 + k; if (a < 0 || b < 0 || e < 0 || a >= nx - 1 || b >= ny - 1 || e >= nz - 1) continue; const o = (e * ny + b) * nx + a; v[0] = D[o]; v[1] = D[o + 1]; v[2] = D[o + nx]; v[3] = D[o + nx + 1]; v[4] = D[o + z1]; v[5] = D[o + z1 + 1]; v[6] = D[o + z1 + nx]; v[7] = D[o + z1 + nx + 1]; let m = 0; for (let q = 0; q < 8; q++) if (v[q] > 0) m |= 1 << q; if (m === 0 || m === 255) continue;
      let x = 0, y = 0, z = 0, n = 0, r = 0, gg = 0, bb = 0, s = 0, luc = 0, tipo = 0; for (let q = 0; q < 8; q++) { for (const w of OFF) { if (q & w) continue; const h = q | w, va = v[q], vb = v[h]; if ((va > 0) === (vb > 0)) continue; const t = va / (va - vb); x += (q & 1) + (w === 1 ? t : 0); y += ((q >> 1) & 1) + (w === 2 ? t : 0); z += (q >> 2) + (w === 4 ? t : 0); n++; } if (v[q] <= 0) { const mt = M[o + (q & 1) + ((q >> 1) & 1) * nx + (q >> 2) * z1], w = 1 / (0.25 - v[q]), tt = TIN[mt]; r += tt[0] * w; gg += tt[1] * w; bb += tt[2] * w; luc += tt[3] * w; tipo += tt[4] * w; s += w; } }
      const px = X + (a + x / n) * c, py = Y + (b + y / n) * c, pz = Z + (e + z / n) * c; this.pende(px, py, pz, g); const ao = clamp(0.4 + 0.34 * (this.aria(px + g[0] * 0.7, py + g[1] * 0.7, pz + g[2] * 0.7) + this.aria(px + g[0] * 1.5, py + g[1] * 1.5, pz + g[2] * 1.5) * 0.45), 0.34, 1); id[((k + 1) * (n1) + (j + 1)) * (n1) + i + 1] = P.length / 3; P.push(px, py, pz); N.push(g[0], g[1], g[2]); Q.push(r / s, gg / s, bb / s); S.push(luc / s, tipo / s, ao);
    }
    if (!P.length) return null; const at = (i, j, k) => id[((k + 1) * n1 + (j + 1)) * n1 + i + 1], quad = (a, b, d, e, su) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; if (!su) IX.push(a, b, d, a, d, e); else IX.push(a, d, b, a, e, d); };
    for (let k = 0; k < B; k++) for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) { const a = i0 + i, b = j0 + j, e = k0 + k; if (a >= nx - 1 || b >= ny - 1 || e >= nz - 1) continue; const o = (e * ny + b) * nx + a, p = D[o] > 0; if (p !== D[o + 1] > 0) quad(at(i, j, k), at(i, j - 1, k), at(i, j - 1, k - 1), at(i, j, k - 1), p); if (p !== D[o + nx] > 0) quad(at(i, j, k), at(i, j, k - 1), at(i - 1, j, k - 1), at(i - 1, j, k), p); if (p !== D[o + z1] > 0) quad(at(i, j, k), at(i - 1, j, k), at(i - 1, j - 1, k), at(i, j - 1, k), p); }
    return IX.length ? { P, N, Q, S, IX } : null;
  }
}
export const BL = 14, BLOCCHI = [Math.ceil(G0.nx / BL), Math.ceil(G0.ny / BL), Math.ceil(G0.nz / BL)]; const PID = new Int32Array((BL + 1) ** 3), VV = new Float32Array(8);

// ---------------------------------------------------------------- Arin with a spoon, the brigade, the Mother
const CORPO = 0.37, ALTO = 1.6, GR = [0, 0, 0];
export class Torta {
  constructor(ev, o = {}) {
    this.ev = ev; this.r = mulberry32(o.seme || 5); this.I = o.I || new Impasto(); this.t = 0; this.A = { x: INIZIO[0], y: 0, z: INIZIO[1], vx: 0, vy: 0, vz: 0, yaw: PI, st: 'libero', terra: true, coy: 0, buf: 0, t: 0, vel: 0, passo: 0, su: -1, n: [0, 0, 1], sicuro: [...INIZIO.slice(0, 1), 0, INIZIO[1]] };
    this.cd = 0; this.panna = 2; this.volanti = []; this.ha = null; const f = o.fatte || []; this.candele = CANDELE.map((q) => ({ ...q, presa: f.includes(q.id) })); this.topi = TOPI.map((q) => ({ ...q, libero: (o.topi || []).includes(q.id) })); this.ciliegie = CILIEGIE.map((q) => ({ ...q, via: 0 })); this.cucchiaiate = 0; this.mira = 0; this.L = { x: 0, y: TANA.y, z: 0, vx: 0, vy: 0, vz: 0, r: 2.3, st: 'dorme', t: 0, yaw: 0, salti: 0, sazia: 0, bocca: 0 };
    for (const q of [...this.candele.filter((k) => ['cassa', 'cella', 'cuore'].includes(k.come)), ...this.topi, ...this.ciliegie]) { q.y = this.I.suolo(q.x, q.y + 0.9, q.z, 6); q.cade = true; q.vy = 0; }
    if (this.candele[6].presa) this.L.st = 'contenta';
  }
  get accese() { return this.candele.filter((q) => q.presa).length; }
  // c: { x, z (world direction), mira (-1 down .. 1 up), scava, salta, lancia, prendi }
  passo(dt, c = {}) {
    const A = this.A, I = this.I; this.t += dt; A.t += dt; this.cd = Math.max(0, this.cd - dt); this.mira = c.mira || 0; this.vola(dt); this.madre(dt); this.cadono(dt); for (const q of this.ciliegie) q.via = Math.max(0, q.via - dt); if (A.st === 'pieno') { if (A.t > 1.1) { A.st = 'libero'; I.scava(A.x, A.y + 0.9, A.z, 1.5, 1, [A.y - 0.05, 0, 0]); this.ev('sbuca'); } return; }
    const l = Math.min(1, hyp(c.x || 0, c.z || 0)), nx = l > 0.05 ? c.x / hyp(c.x, c.z) : 0, nz = l > 0.05 ? c.z / hyp(c.x, c.z) : 0, m = COSE[A.su], scivola = A.terra && m?.scivola, sp = l * 5.2 * (A.terra ? m?.lento || 1 : 1) * (this.ha ? 0.85 : 1);
    A.coy = A.terra ? 0.1 : Math.max(0, A.coy - dt); A.buf = c.salta ? 0.13 : Math.max(0, A.buf - dt); if (c.scava && this.cd <= 0) this.cucchiaio(); if (c.lancia) this.lancia(); if (c.prendi) this.prendi();
    if (A.st === 'scala') { this.scala(dt, nx * l, nz * l, c); this.trova(); return; }
    const k = A.terra ? (scivola ? 1.5 : 12) : 3.6; A.vx = damp(A.vx, nx * sp * (scivola ? 1.35 : 1), k, dt); A.vz = damp(A.vz, nz * sp * (scivola ? 1.35 : 1), k, dt); if (scivola) { I.pende(A.x, A.y + 0.1, A.z, GR); A.vx += GR[0] * 7 * dt; A.vz += GR[2] * 7 * dt; } if (l > 0.1) A.yaw = dampAngle(A.yaw, Math.atan2(nx, nz), A.terra ? 12 : 6, dt);
    if (A.buf > 0 && A.coy > 0) { A.vy = 8; A.terra = false; A.coy = A.buf = 0; this.ev('salta'); } if (!A.terra) A.vy = Math.max(A.giu ? -22 : -17, A.vy - (A.giu ? 60 : A.vy > 0 ? 19 : 23) * dt);
    const x0 = A.x, z0 = A.z; A.x += A.vx * dt; A.z += A.vz * dt; this.spingi(); const h = I.suolo(A.x, A.y, A.z, 45);
    if (A.terra) { if (h > A.y - 0.5) { A.y = damp(A.y, h, h > A.y ? 20 : 26, dt); A.su = h < 0.03 ? -1 : I.cosa(A.x, h - 0.2, A.z); } else { A.terra = false; A.vy = Math.min(0, A.vy); } }
    else { A.y += A.vy * dt; if (I.aria(A.x, A.y + ALTO, A.z) < 0.1 && A.vy > 0) A.vy = 0; if (A.vy <= 0 && A.y <= h) { const v = -A.vy; A.y = h; A.su = h < 0.03 ? -1 : I.cosa(A.x, h - 0.2, A.z); if (A.giu) { A.giu = false; this.schianto(); } if (COSE[A.su]?.salta && v > 1.5) { A.vy = clamp(v * 0.72 + (c.tieni ? 7.6 : 3.5), 6, 16.5); this.ev('boing', A.vy); } else { A.terra = true; A.vy = 0; this.ev('atterra', v); } } }
    const v = A.vel = hyp(A.x - x0, A.z - z0) / dt; if (A.terra) { A.passo += v * dt; if (A.passo > 1.5) { A.passo = 0; this.ev('passo', A.su); } if ((A.ts = (A.ts || 0) + dt) > 0.5) { A.ts = 0; A.sicuro = [A.x, A.y, A.z]; } }
    // a wall in front, feet in the air: hands sink into the sponge and hold
    if (!A.terra && !A.giu && l > 0.3 && A.vy < 4.5 && !this.ha) { const d = I.aria(A.x + nx * 0.25, A.y + 0.9, A.z + nz * 0.25); if (d < 0.42) { I.pende(A.x, A.y + 0.9, A.z, GR); const f = -(GR[0] * nx + GR[2] * nz), q = I.cosa(A.x - GR[0] * 0.7, A.y + 0.9 - GR[1] * 0.7, A.z - GR[2] * 0.7); if (f > 0.45 && GR[1] < 0.6 && q >= 0 && !COSE[q].scivola && !COSE[q].salta && !COSE[q].liscio) { A.st = 'scala'; A.t = 0; A.vy = 0; A.n = [...GR]; this.ev('presa'); } } }
    const rr = hyp(A.x, A.z); if (rr > PIATTO - 0.6) { A.x *= (PIATTO - 0.6) / rr; A.z *= (PIATTO - 0.6) / rr; } this.trova();
  }
  scala(dt, x, z, c) {
    const A = this.A, I = this.I, G = I.pende(A.x, A.y + 0.9, A.z, GR); A.n[0] = damp(A.n[0], G[0], 14, dt); A.n[1] = damp(A.n[1], G[1], 14, dt); A.n[2] = damp(A.n[2], G[2], 14, dt); const h = hyp(A.n[0], A.n[2]) || 1, wx = -A.n[0] / h, wz = -A.n[2] / h, av = x * wx + z * wz, la = x * -wz + z * wx, su = av > 0.15 ? 3.7 * av : av < -0.3 ? 3 * av : 0;
    if (A.buf > 0) { A.buf = 0; A.st = 'libero'; A.vx = -wx * 4.4 + -wz * la * 2; A.vz = -wz * 4.4 + wx * la * 2; A.vy = 7; this.ev('salta'); return; } const x0 = A.x, y0 = A.y, z0 = A.z; A.y += su * dt; A.x += -wz * la * 2.8 * dt; A.z += wx * la * 2.8 * dt; const d = I.aria(A.x, A.y + 0.9, A.z); A.x += G[0] * (0.44 - d) * Math.min(1, dt * 14); A.z += G[2] * (0.44 - d) * Math.min(1, dt * 14); if (G[1] < -0.3) A.y += G[1] * (0.44 - d) * Math.min(1, dt * 14); if (I.aria(A.x, A.y + ALTO + 0.1, A.z) < 0.08 && su > 0) A.y = y0;
    A.yaw = dampAngle(A.yaw, Math.atan2(wx, wz), 12, dt); A.vel = hyp(A.x - x0, A.y - y0, A.z - z0) / dt; A.passo += A.vel * dt; if (A.passo > 0.9) { A.passo = 0; this.ev('mano'); } const s = I.suolo(A.x, A.y - 0.5, A.z, 0.3); if (A.y < s + 0.05 && su <= 0 && A.t > 0.15) { A.y = s; A.st = 'libero'; A.terra = true; A.vx = A.vz = 0; return; }
    const alto = I.aria(A.x + wx * 0.55, A.y + 0.75, A.z + wz * 0.55); if ((alto > 0.3 && su > 0) || d > 1) { A.st = 'libero'; A.vy = d > 1 ? Math.max(0, su) : 5.2; A.vx = wx * 3.4; A.vz = wz * 3.4; A.terra = false; this.ev('scavalca'); } const q = I.cosa(A.x + wx * 0.7, A.y + 0.9, A.z + wz * 0.7); if (q >= 0 && (COSE[q].scivola || COSE[q].salta || COSE[q].liscio)) { A.st = 'libero'; A.vy = 0; A.vx = -wx * 1.6; A.vz = -wz * 1.6; this.ev('scivola'); } void c;
  }
  spingi() { const A = this.A, I = this.I; for (let it = 0; it < 2; it++) for (const h of [0.95, 1.35, 0.68]) { const d = I.aria(A.x, A.y + h, A.z); if (d >= CORPO) continue; const g = I.pende(A.x, A.y + h, A.z, GR), o = hyp(g[0], g[2]); if (o < 0.25) continue; const q = Math.min(0.3, CORPO - d); A.x += g[0] / o * q; A.z += g[2] / o * q; const v = A.vx * g[0] / o + A.vz * g[2] / o; if (v < 0) { A.vx -= g[0] / o * v; A.vz -= g[2] / o * v; } } }
  // a spoonful: ahead, up or down as one looks; in the air it becomes a slam
  cucchiaio() {
    const A = this.A, I = this.I; if (this.ha) return this.lancia(); if (A.st === 'libero' && !A.terra && this.mira < 0.2 && I.suolo(A.x, A.y, A.z) < A.y - 1.1) { if (!A.giu) { A.giu = true; A.vy = 3; A.vx *= 0.3; A.vz *= 0.3; this.ev('tuffo'); } return; } this.cd = 0.3; this.cucchiaiate++; const p = this.mira, su = p > 0.3 ? 0.62 : p < -0.3 ? -1.1 : 0, s = Math.sin(A.yaw), q = Math.cos(A.yaw), sc = A.st === 'scala';
    const rr = 1.38, f = su < 0 ? 0.55 : 1.05, y = su < 0 ? A.y - 0.35 : A.y + 1.05 + (su > 0 ? 0.62 : 0); let R = I.scava(A.x + s * f, y, A.z + q * f, rr, 1, su < 0 || sc ? null : [A.y + 0.04 + su * f, s * su, q * su]); if (su > 0) { const b = I.scava(A.x + s * 0.8, A.y + 0.95, A.z + q * 0.8, 1.1, 1, [A.y + 0.04 + su * 0.8, s * su, q * su]); if (b.n > R.n) R.cosa = b.cosa; R.n += b.n; R.duro = Math.max(R.duro, b.duro); } this.gusto(R, A.x + s * (f + 0.4), y, A.z + q * (f + 0.4)); if (!R.n && !R.duro) { R = I.scava(A.x + s * 1.7, y, A.z + q * 1.7, rr, 1, su < 0 || sc ? null : [A.y + 0.04 + su * 1.7, s * su, q * su]); this.gusto(R, A.x + s * 1.9, y, A.z + q * 1.9); } this.ev('cucchiaio', R); if (R.duro && R.n < 3) this.ev('duro', R.duro);
    const L = this.L; if (['salta', 'pensa', 'fame'].includes(L.st) && hyp(L.x - A.x, L.z - A.z) < L.r + 1.8) this.ev('pancia');
  }
  gusto(R, x, y, z) { if (!R.n) return; this.panna = Math.min(8, this.panna + R.n * 0.022); this.ev('morso', { ...R, x, y, z }); }
  schianto() { const A = this.A, R = this.I.scava(A.x, A.y - 0.5, A.z, 2.1, 2); this.gusto(R, A.x, A.y, A.z); A.terra = false; A.vy = 0; this.cd = 0.25; this.ev('schianto', R); }
  prendi() { const A = this.A; if (this.ha) { this.ha = null; return this.lancia(true); } const q = this.vicina(); if (!q) return false; q.via = 9; this.ha = 'ciliegia'; this.miccia = 0; this.ev('ciliegia'); return true; }
  vicina() { const A = this.A; return this.ha ? null : this.ciliegie.find((q) => q.via <= 0 && hyp(q.x - A.x, q.z - A.z) < 1.9 && Math.abs(q.y - A.y) < 2.2) || null; }
  lancia() {
    const A = this.A, s = Math.sin(A.yaw), q = Math.cos(A.yaw), p = this.mira; if (this.ha) { this.ha = null; this.volanti.push({ t: 'ciliegia', x: A.x + s * 0.5, y: A.y + 1.7, z: A.z + q * 0.5, vx: s * 10 + A.vx * 0.4, vy: 4 + p * 6, vz: q * 10 + A.vz * 0.4, e: 0 }); this.ev('lancia', 'ciliegia'); return; } if (this.panna < 1) { this.ev('vuota'); return; }
    if (this.cd > 0) return; this.cd = 0.32; this.panna -= 1; const f = 12.5; this.volanti.push({ t: 'panna', x: A.x + s * 0.7, y: A.y + 1.25, z: A.z + q * 0.7, vx: s * f, vy: 2.6 + p * 9, vz: q * f, e: 0 }); this.ev('lancia', 'panna');
  }
  vola(dt) {
    const I = this.I, A = this.A, L = this.L; for (let i = this.volanti.length - 1; i >= 0; i--) { const o = this.volanti[i]; o.e += dt; o.vy -= (o.t === 'panna' ? 15 : 17) * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt;
      if (o.t === 'panna' && L.st === 'fame' && hyp(o.x - L.x, o.y - L.y - L.r * 0.8, o.z - L.z) < L.r + 0.6) { this.volanti.splice(i, 1); this.mangia(); continue; } const d = I.aria(o.x, o.y, o.z); if (hyp(o.x, o.z) > PIATTO + 6 || o.y < -8) { this.volanti.splice(i, 1); continue; } if (d > (o.t === 'panna' ? 0.3 : 0.35) && o.e < 6) continue; this.volanti.splice(i, 1);
      if (o.t === 'panna') { const vic = hyp(o.x - A.x, o.y - A.y - 0.8, o.z - A.z); if (vic < 1.7) { const k = hyp(o.x - A.x, o.z - A.z) || 1; o.x = A.x + (o.x - A.x) / k * 1.75; o.z = A.z + (o.z - A.z) / k * 1.75; } I.metti(o.x, o.y + 0.1, o.z, 1.3, K.panna, 1.25); this.ev('splat', o); } else { const R = I.scava(o.x, o.y, o.z, 3.3, 3); this.panna = Math.min(8, this.panna + 1); this.ev('botto', { ...o, R }); if (L.st !== 'dorme' && hyp(o.x - L.x, o.z - L.z) < 5) this.ev('pancia'); } }
  }
  trova() { const A = this.A; for (const q of this.candele) if (!q.presa && q.come !== 'pancia' && hyp(q.x - A.x, q.z - A.z) < 1.35 && q.y - A.y < 2.6 && q.y - A.y > -1.6) { q.presa = true; this.ev('candela', q); } for (const q of this.topi) if (!q.libero && hyp(q.x - A.x, q.z - A.z) < 1.5 && Math.abs(q.y - A.y) < 1.9) { q.libero = true; this.ev('topo', q); } }
  // dig under a thing and down it comes
  cadono(dt) { for (const L of [this.candele, this.topi, this.ciliegie]) for (const q of L) { if (!q.cade || q.presa || q.via > 0 || (!q.vy && this.I.aria(q.x, q.y - 0.12, q.z) < 0.09)) continue; q.vy -= 16 * dt; const h = this.I.suolo(q.x, q.y, q.z, 12), y = q.y + q.vy * dt; if (y <= h) { q.y = h; q.vy = 0; this.ev('caduta', q); } else q.y = y; } }
  // the nearest thing still to be found, for the nose
  annusa() { const A = this.A, L = [...this.candele.filter((q) => !q.presa && (q.come !== 'pancia' || this.accese === 6)), ...this.topi.filter((q) => !q.libero).map((q) => ({ ...q, topo: true }))]; let b = null, m = 1e9; for (const q of L) { const d = hyp(q.x - A.x, (q.y - A.y) * 1.3, q.z - A.z) * (q.topo ? 1.25 : 1); if (d < m) { m = d; b = q; } } this.ev('annusa', b); return b; }
  // ---------------------------------------------------------------- the Mother Yeast: she is not angry, she has not had breakfast
  sveglia() { const L = this.L; if (L.st !== 'dorme') return; L.st = 'pensa'; L.t = -1.2; L.salti = 0; this.ev('sveglia'); }
  // she has eaten: one burp, and there is a chimney from her den to the top of the cake, with Arin in it
  camino() { const { x, z, r, a, b } = CAMINO, A = this.A; for (let y = a; y < b; y += 1.2) this.I.scava(x, y, z, r, 3); Object.assign(A, { x, z, y: Math.max(A.y, TANA.y + 1.5), vx: 0, vz: 0, vy: 34, st: 'libero', terra: false, giu: false, coy: 0 }); this.sparo = 3; this.ev('rutto'); }
  mangia() { const L = this.L; L.sazia++; L.r += 0.55; L.st = 'mastica'; L.t = 0; this.ev('gnam', L.sazia); }
  madre(dt) {
    const L = this.L, A = this.A; if (L.st === 'dorme' && hyp(A.x, A.z) < 6.8 && A.y < TANA.y + 1.6 && A.terra) this.sveglia(); if (this.rutto > 0) { this.rutto -= dt; if (this.rutto <= 0) this.camino(); } if (['dorme', 'contenta', 'scena'].includes(L.st)) return; L.t += dt; const dx = A.x - L.x, dz = A.z - L.z, d = hyp(dx, dz) || 1, f = L.sazia; if (L.st !== 'salta') L.yaw = dampAngle(L.yaw, Math.atan2(dx, dz), L.st === 'fame' ? 2.6 : 5, dt); L.bocca = damp(L.bocca, L.st === 'fame' ? 1 : 0, 8, dt);
    if (L.st === 'pensa') { if (L.t > 0.75 - f * 0.15) { const s = Math.min(1, 6.2 / d), tx = clamp(L.x + dx * s, -5.6, 5.6), tz = clamp(L.z + dz * s, -5.6, 5.6), T = 0.86; L.st = 'salta'; L.t = 0; L.vx = (tx - L.x) / T; L.vz = (tz - L.z) / T; L.vy = 11.5; L.yaw = Math.atan2(dx, dz); this.ev('balzo'); } }
    else if (L.st === 'salta') { L.x += L.vx * dt; L.z += L.vz * dt; L.y += L.vy * dt; L.vy -= 26.7 * dt; if (L.y <= TANA.y && L.vy < 0) { L.y = TANA.y; L.vy = 0; L.salti++; L.st = L.salti >= 2 + f ? 'fame' : 'pensa'; L.t = 0; this.ev('tonfo'); if (d < L.r + 3.2 && A.y < L.y + 1.7 && (A.terra || A.y < L.y + 0.4)) this.colpita(dx / d, dz / d, d < L.r + 0.9); if (L.st === 'fame') { L.salti = 0; this.ev('fame'); } } }
    else if (L.st === 'fame') { if (L.t > 5.2 - f * 0.4) { L.st = 'pensa'; L.t = 0; this.ev('brontola'); } } else if (L.st === 'mastica') { if (L.t > 1.9) { if (L.sazia >= 3) { L.st = 'contenta'; const q = this.candele[6]; q.presa = true; this.ev('sazia'); this.ev('candela', q); this.rutto = 1.6; } else { L.st = 'pensa'; L.t = 0; } } }
    if (L.st !== 'salta' && d < L.r + CORPO && A.y < L.y + L.r * 1.5) { A.x = L.x + dx / d * (L.r + CORPO); A.z = L.z + dz / d * (L.r + CORPO); }
  }
  colpita(x, z, sotto) { const A = this.A; if (sotto) { A.st = 'pieno'; A.t = 0; A.vx = A.vz = 0; A.x += x * (this.L.r + 0.7); A.z += z * (this.L.r + 0.7); this.ha = null; this.panna = Math.max(1, this.panna - 1); this.ev('impastato'); } else { A.st = 'libero'; A.vx = x * 9; A.vz = z * 9; A.vy = 6; A.terra = false; this.ev('spinta'); } }
}
void TAU;
