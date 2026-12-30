// The rules of the Listening Cave, with no picture in them: a cave made of distances, sounds that travel, and Nottola, who hears them.
// Nothing here can be seen until a sound reaches it. Every sound is a wave: where it starts, how far it goes, how loud it is for her.
// A place is read along its own gallery: `luogo(ramo, avanti, lato)` -> [x, z].
import { mulberry32, clamp, lerp, damp, dampAngle } from '../engine/noise.js';

const PI = Math.PI, TAU = PI * 2, hyp = Math.hypot;
export const VEL = 17, CORPO = 0.36, ALTO = 1.62, PASSO = 0.56; // speed of sound here, Arin's girth and height, the highest step
const ANG = { ingresso: 0, canne: PI / 3, lago: TAU / 3, cristalli: PI, muschio: 4 * PI / 3, grilli: 5 * PI / 3 };
export const RAMI = ['canne', 'lago', 'cristalli', 'muschio', 'grilli'];
export const luogo = (r, a, l = 0) => { const q = ANG[r], s = Math.sin(q), c = Math.cos(q); return [s * a + c * l, c * a - s * l]; };
export const verso = (r) => ANG[r];
export const ACQUA = -0.45, NIDO = [0, 0.86, 0];

// ---------------------------------------------------------------- what the cave is made of
const VOL = [], SOL = [], sala = (x, z, f, rx, h, rz = rx) => VOL.push({ t: 's', x, z, f, rx, rz, h, lim: [x - rx, x + rx, f - 0.5, f + h, z - rz, z + rz] });
const via = (a, b, fa, fb, r, alta = false) => VOL.push({ t: 'v', a, b, fa, fb, r, alta, lim: [Math.min(a[0], b[0]) - r, Math.max(a[0], b[0]) + r, Math.min(fa, fb) - (alta ? r : 0.5), Math.max(fa, fb) + r * 1.6, Math.min(a[1], b[1]) - r, Math.max(a[1], b[1]) + r] });
const masso = (x, z, r, top, giu = -20) => SOL.push({ t: 'c', x, z, r, top, lim: [x - r, x + r, giu, top, z - r, z + r] });
const cresta = (a, b, w, top) => SOL.push({ t: 'k', a, b, w, top, lim: [Math.min(a[0], b[0]) - w * 3, Math.max(a[0], b[0]) + w * 3, -20, top, Math.min(a[1], b[1]) - w * 3, Math.max(a[1], b[1]) + w * 3] });
const L = luogo;
export const SALE = { ingresso: [...L('ingresso', 38), 0], sala: [0, 0, 0], canne: [...L('canne', 35), 0], lago: [...L('lago', 42), 0], cristalli: [...L('cristalli', 29), 0], cristalli2: [...L('cristalli', 50, 8), 0], muschio: [...L('muschio', 41), 0], grilli: [...L('grilli', 33), 0] };
sala(0, 0, 0, 17, 17); sala(...L('ingresso', 38), 0, 6.5, 6.5); via(L('ingresso', 34), L('ingresso', 13), 0, 0, 2.3);
via(L('canne', 13), L('canne', 27), 0, 0, 2.3); sala(...L('canne', 35), 0, 11.5, 13); masso(...L('canne', 43.4, 0.5), 2.9, 3.7);
via(L('lago', 13), L('lago', 27), 0, 0, 2.3); sala(...L('lago', 42), -5, 16.5, 17.5); masso(...L('lago', 28.4), 5.2, 0); masso(...L('lago', 53, -2.6), 3.6, 0.25);
via(L('cristalli', 13), L('cristalli', 24), 0, 0, 2.4); sala(...L('cristalli', 29), 0, 7.8, 11); via(L('cristalli', 34), L('cristalli', 45, 6), 0, 0, 2.5); sala(...L('cristalli', 50, 8), 0, 8, 11); via(L('cristalli', 55, 10), L('cristalli', 63, 12.4), 0, 0, 2.1); sala(...L('cristalli', 66, 13.4), 0, 4.4, 5);
via(L('muschio', 13), L('muschio', 27), 0, 0, 2.3); sala(...L('muschio', 41), -13, 17, 25); masso(...L('muschio', 27.6), 4.4, 0); masso(...L('muschio', 55.2, -1), 3.7, 0);
export const SENTIERO = [[31, 0], [35, -4], [39.6, -4.6], [42.2, -0.4], [46, 3.4], [50, 2.4], [53, -0.6]].map(([a, l]) => L('muschio', a, l)); for (let i = 1; i < SENTIERO.length; i++) cresta(SENTIERO[i - 1], SENTIERO[i], 0.95, 0);
via(L('grilli', 13), L('grilli', 25), 0, 0, 2.3); sala(...L('grilli', 33), 0, 10.5, 12);
export const NICCHIE = [-1.32, -0.45, 0.45, 1.32].map((q) => L('grilli', 33 + Math.cos(q) * 12.6, Math.sin(q) * 12.6)); for (const [i, q] of [-1.32, -0.45, 0.45, 1.32].entries()) { via(L('grilli', 33 + Math.cos(q) * 7, Math.sin(q) * 7), NICCHIE[i], 0, 0, 1.75); sala(...NICCHIE[i], 0, 2.7, 3.4); }
masso(0, 0, 4.1, 0.42); masso(0, 0, 3.1, 0.86);
// the high roads, for wings: they never come down where feet can go
const ALTO_Y = 10.2; for (const r of ['canne', 'lago', 'cristalli', 'muschio', 'grilli']) via([SALE[r][0] * 0.24, SALE[r][1] * 0.24], SALE[r], ALTO_Y, ALTO_Y - 1.4, 3.7, true); via(SALE.cristalli, SALE.cristalli2, ALTO_Y - 1.6, ALTO_Y - 1.6, 3.2, true);

// noise that both the picture and the feet agree on
const H = new Float32Array(4096); { const r = mulberry32(77); for (let i = 0; i < 4096; i++) H[i] = r() * 2 - 1; }
const hh = (i, j, k) => H[(i * 73 + j * 179 + k * 283) & 4095];
export function rum(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const a = (p, q) => lerp(hh(i, j + p, k + q), hh(i + 1, j + p, k + q), u); return lerp(lerp(a(0, 0), a(1, 0), v), lerp(a(0, 1), a(1, 1), v), w); }
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; }, smin = (a, b, k) => -smax(-a, -b, k);
const segm = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1); return [hyp(x - a[0] - dx * t, z - a[1] - dz * t), t]; };
// how far a point is from the rock: above zero there is air
export function aria0(x, y, z, vol = VOL, sol = SOL) {
  let d = -3; const n = rum(x * 0.42, y * 0.42, z * 0.42) * 0.75 + rum(x * 1.1, y * 1.1, z * 1.1) * 0.24, fl = rum(x * 0.6, 3, z * 0.6) * 0.07;
  for (const v of vol) {
    let q;
    if (v.t === 's') { const cy = v.f + v.h * 0.3, sy = v.h * 0.7, e = hyp((x - v.x) / v.rx, (y - cy) / sy, (z - v.z) / v.rz); q = (1 - e) * Math.min(v.rx, sy, v.rz) + n; q = smin(q, y - v.f - fl, 0.5); }
    else { const [h, t] = segm(x, z, v.a, v.b), f = lerp(v.fa, v.fb, t); if (v.alta) q = v.r - hyp(h, y - f) + n; else q = smin(v.r - hyp(h, (y - f - v.r * 0.55) * 0.9) + n * 0.55, y - f - fl, 0.35); }
    d = smax(d, q, 0.9);
  }
  for (const s of sol) { let q; if (s.t === 'c') { const g = Math.max(0, s.top - y); q = Math.max(hyp(x - s.x, z - s.z) - s.r - g * 0.1 - (g > 0.6 ? n * 0.5 : 0), y - s.top - fl); } else { const [h] = segm(x, z, s.a, s.b), g = Math.max(0, s.top - y); q = Math.max(h - s.w - g * 0.16 - (g > 0.8 ? n * 0.5 : 0), y - s.top - fl); } d = Math.min(d, q); }
  return d;
}
// the whole cave, once, on a grid: the same numbers draw the walls and stop the feet
export const G0 = { x: -60, y: -13.5, z: -76, c: 0.5, nx: 236, ny: 66, nz: 246 }; let griglia = null;
export function scava() {
  if (griglia) return griglia; const { x: X, y: Y, z: Z, c, nx, ny, nz } = G0, D = new Int16Array(nx * ny * nz).fill(-6000), B = 8, tocca = (b, x, y, z, s, m) => b[0] - m < x + s && b[1] + m > x && b[2] - m < y + s && b[3] + m > y && b[4] - m < z + s && b[5] + m > z;
  for (let bz = 0; bz < nz; bz += B) for (let by = 0; by < ny; by += B) for (let bx = 0; bx < nx; bx += B) {
    const x0 = X + bx * c, y0 = Y + by * c, z0 = Z + bz * c, S = B * c, v = VOL.filter((q) => tocca(q.lim, x0, y0, z0, S, 2)); if (!v.length) continue; const s = SOL.filter((q) => tocca(q.lim, x0, y0, z0, S, 2));
    for (let k = bz; k < Math.min(nz, bz + B); k++) for (let j = by; j < Math.min(ny, by + B); j++) for (let i = bx; i < Math.min(nx, bx + B); i++) { if (!i || !j || !k || i === nx - 1 || j === ny - 1 || k === nz - 1) continue; D[(k * ny + j) * nx + i] = clamp(aria0(X + i * c, Y + j * c, Z + k * c, v, s), -8, 8) * 4000 | 0; }
  }
  return (griglia = D);
}
export const lascia = () => { griglia = null; };
export function aria(x, y, z) {
  const D = griglia || scava(), { c, nx, ny, nz } = G0, u = (x - G0.x) / c, v = (y - G0.y) / c, w = (z - G0.z) / c, i = Math.floor(u), j = Math.floor(v), k = Math.floor(w); if (i < 0 || j < 0 || k < 0 || i >= nx - 1 || j >= ny - 1 || k >= nz - 1) return -1.5; const a = u - i, b = v - j, e = w - k, o = (k * ny + j) * nx + i, y1 = nx, z1 = nx * ny, l = (p) => D[p] + (D[p + 1] - D[p]) * a, m = (p) => { const q = l(p); return q + (l(p + y1) - q) * b; }, q = m(o); return (q + (m(o + z1) - q) * e) / 4000;
}
export function pendenza(x, y, z, o = [0, 0, 0]) { const e = 0.22; o[0] = aria(x + e, y, z) - aria(x - e, y, z); o[1] = aria(x, y + e, z) - aria(x, y - e, z); o[2] = aria(x, y, z + e) - aria(x, y, z - e); const l = hyp(...o) || 1; o[0] /= l; o[1] /= l; o[2] /= l; return o; }
// how far one sees along a line before the rock
export function raggio(x, y, z, dx, dy, dz, max, r = 0.2) { let t = 0; for (let i = 0; i < 48 && t < max; i++) { const d = aria(x + dx * t, y + dy * t, z + dz * t) - r; if (d < 0.02) return t; t += Math.max(0.06, d * 0.7); } return Math.min(t, max); }

// ---------------------------------------------------------------- what stands in it
const DI = (r, a, l, top, rr, x = {}) => { const [x0, z0] = L(r, a, l); return { x: x0, z: z0, r: rr, y0: top - 0.5, y: top, top: true, ...x }; };
export const GRADINI = [DI('canne', 35.6, -2.2, 0.95, 1.15), DI('canne', 38.2, -4.4, 1.9, 1.15), DI('canne', 40.5, -2.7, 2.85, 1.15)];
export const PIETRE = [[35.3, 0.6], [38.2, -0.9], [40.8, 1.1], [43.7, 2.1], [46.2, 0.2], [48.4, -1.9]].map(([a, l]) => DI('lago', a, l, 0.02, 1.0, { pietra: true, t: 0, g: 0 }));
export const STALA = (() => { const o = [], r = mulberry32(5), libero = (x, z, m) => !GRADINI.some((g) => hyp(x - g.x, z - g.z) < g.r + m); // the stone pipes, and the teeth of the other rooms
  const metti = (ramo, a0, l0, R, n, h0, h1, vie) => { for (let i = 0, k = 0; i < 400 && k < n; i++) { const q = r() * TAU, d = Math.sqrt(r()) * R, a = a0 + Math.cos(q) * d, l = l0 + Math.sin(q) * d, [x, z] = L(ramo, a, l), s = 0.32 + r() * 0.34; if (vie.some(([p, u, w]) => segm(a, l, p, u)[0] < w) || !libero(x, z, 1.1) || o.some((e) => hyp(x - e.x, z - e.z) < 1.5) || aria(x, 1.2, z) < 0.6 || aria(x, 0.35, z) > 0.6) continue; k++; o.push({ x, z, r: s, y0: 0, y: h0 + r() * (h1 - h0), ramo, canna: ramo === 'canne', n: k }); } };
  metti('canne', 35, 0, 10, 26, 2.2, 6.5, [[[24, 0], [36, 0], 1.7], [[36, 0], [35.6, -2.2], 1.8], [[35.6, -2.2], [43, 0], 2.4]]); metti('cristalli', 29, 0, 6.6, 7, 0.9, 2.2, [[[22, 0], [35, 0], 1.9]]); metti('cristalli', 50, 8, 6.8, 7, 0.9, 2.4, [[[44, 5], [57, 10.5], 1.9]]); metti('grilli', 33, 0, 9, 9, 0.8, 2.4, [[[24, 0], [33, 0], 2], ...[-1.32, -0.45, 0.45, 1.32].map((q) => [[33, 0], [33 + Math.cos(q) * 12, Math.sin(q) * 12], 1.7])]);
  for (let i = 0; i < 14; i++) { const q = (i + 0.5) / 14 * TAU + (r() - 0.5) * 0.2, d = 13.2 + r() * 1.4; if ([0, 1, 2, 3, 4, 5].some((k) => Math.abs(Math.atan2(Math.sin(q - k * PI / 3), Math.cos(q - k * PI / 3))) < 0.25)) continue; o.push({ x: Math.sin(q) * d, z: Math.cos(q) * d, r: 0.5 + r() * 0.3, y0: 0, y: 1.6 + r() * 2.4, ramo: 'sala', n: i }); } return o; });
const CRI = (a, l, nota, x = {}) => { const [x0, z0] = L('cristalli', a, l); return { x: x0, y: 0.7, z: z0, nota, R: 9, t: -9, suona: 0, ...x }; };
export const NOTE_C = [62, 66, 69, 74, 78], CRISTALLI = () => [CRI(24.4, 1.4, 0), CRI(30, -3.7, 1), CRI(36.4, 2.6, 2), CRI(49.4, 6.6, 3), CRI(55, 11.2, 4), CRI(31.6, 4.4, -1, { sciolto: true, R: 9 })];
export const PORTA = (() => { const [x, z] = L('cristalli', 59, 11.2); return { x, z, r: 2.3, y0: -1, y: 6 }; })();
const GO = (r, a, l, T, f, R = 3.6, y = 0) => { const [x, z] = L(r, a, l); return { x, y, z, T, f, R, t: -9 }; };
export const GOCCE = () => [...SENTIERO.map(([x, z], i) => ({ x, y: 0, z, T: 2.4, f: i * 0.34, R: 3.7, t: -9 })), GO('muschio', 27.6, 0, 2.4, 2.1, 4), GO('muschio', 55, -1, 2.4, 2.0, 4), GO('lago', 31, 3, 3.6, 0, 4.4), GO('lago', 44, -7, 4.4, 1, 6, ACQUA), GO('lago', 48, 8, 5.2, 2.2, 6, ACQUA), GO('lago', 53, -4, 3.9, 0.7, 4.2, 0.25), GO('ingresso', 26, 0.6, 3.4, 1.2, 3.4), GO('canne', 21, -0.6, 4.1, 0.4, 3.4), GO('cristalli', 19, 0.5, 3.8, 1.9, 3.4), GO('grilli', 20, 0.4, 4.4, 2.6, 3.4)];
export const TANE = { canne: [...L('canne', 44, 0.8), 3.7], lago: [...L('lago', 53.4, -2.8), 0.25], cristalli: [...L('cristalli', 66.4, 13.6), 0], muschio: [...L('muschio', 55.6, -1.2), 0] };
export const INIZIO = [...L('ingresso', 39), 0], CANTO = { canne: 67, lago: 71, cristalli: 74, muschio: 76, grilli: 79 };
export const zona = (x, z) => { let b = 'sala', m = hyp(x, z) - 17; for (const k in SALE) { const s = SALE[k], d = hyp(x - s[0], z - s[1]) - (k === 'muschio' || k === 'lago' ? 17 : k === 'canne' || k === 'grilli' ? 11 : 8); if (k !== 'sala' && d < m) { m = d; b = k; } } return b === 'cristalli2' ? 'cristalli' : b; };
export const sordo = (x, z) => { const s = SALE.muschio; return hyp(x - s[0], z - s[1]) < 15.5; }; // felt moss: it eats every step

export class Buio {
  constructor(ev = () => {}, o = {}) {
    this.ev = ev; this.r = mulberry32(o.seme || 11); this.t = 0; scava(); this.onde = []; this.stala = STALA(); this.cr = CRISTALLI(); this.gocce = GOCCE(); this.pietre = PIETRE.map((p) => ({ ...p })); this.gradini = GRADINI; this.aperta = false; this.cil = [...this.stala, ...this.gradini, ...this.pietre]; this.seq = []; this.colpi = 0; this.presa = 0;
    this.A = { x: INIZIO[0], y: 0, z: INIZIO[1], vx: 0, vy: 0, vz: 0, yaw: PI, terra: true, coy: 0, buf: 0, passo: 0, sicuro: [INIZIO[0], 0, INIZIO[1]], st: 'libero', t: 0, vel: 0, fermo: 9 }; this.son = []; this.sonagli = 3; this.cd = 0; this.porta = null; // what Arin carries: a pup's branch, or 'cristallo'
    const fatti = o.fatti || []; this.vero = Math.floor(this.r() * 4); this.nido = 0; this.P = {}; for (const k of RAMI) { const f = fatti.includes(k), [x, z, y] = k === 'grilli' ? [...NICCHIE[this.vero], 0] : TANE[k]; this.P[k] = { k, x, y, z, casa: [x, y, z], st: f ? 'nido' : 'tana', t: -9, eco: 0, col: 0 }; if (f) this.annida(k, true); } if (fatti.includes('cristalli')) this.aperta = true;
    this.grilli = NICCHIE.map(([x, z], i) => ({ x, y: 0, z, i, t: -9, eco: 0, via: 0 })).filter((q) => q.i !== this.vero); this.N = { x: 9, y: 10, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, st: 'sala', t: 0, a: 0, via: [], son: 2, meta: null, imp: 0 }; this.pace = false;
  }
  get finiti() { return RAMI.filter((k) => this.P[k].st === 'nido').length; }
  // a sound: where, how far, how loud for her ears, what made it
  onda(x, y, z, R, forte, chi, x2 = {}) { if (sordo(x, z) && !['goccia', 'nottola', 'piccolo'].includes(chi)) { R *= 0.3; forte *= 0.45; } const o = { x, y, z, R, forte, chi, t: 0, sentiti: new Set(), ...x2 }; this.onde.push(o); if (this.onde.length > 40) this.onde.shift(); this.ev('onda', o); if (forte && !this.pace) this.ode(o); return o; }
  // the ground under a point, from a height
  suolo(x, z, y) { let h = -99; const s = y + PASSO; if (aria(x, s, z) > 0) { let q = s; for (let i = 0; i < 60; i++) { const d = aria(x, q, z); if (d < 0.015) { h = q - d * 0.5; break; } q -= Math.max(0.03, d * 0.8); if (q < -13) break; } } else h = s; let su = null; for (const c of this.cil) { if (!c.top || c.y > s || c.y < h) continue; if (hyp(x - c.x, z - c.z) < c.r) { h = c.y; su = c; } } this.su = su; return h; }
  spingi(o, y, r) { for (let k = 0; k < 3; k++) { let q = 0; for (const h of [PASSO + r * 0.9, ALTO - r]) { const d = aria(o.x, y + h, o.z); if (d < r) { const g = pendenza(o.x, y + h, o.z, GR), l = hyp(g[0], g[2]); if (l > 0.12) { const m = Math.min(0.3, (r - d) / Math.max(0.5, l)); o.x += g[0] / l * m; o.z += g[2] / l * m; q = 1; } } } for (const c of this.cil) { if (c.y <= y + PASSO || c.y0 > y + ALTO) continue; const dx = o.x - c.x, dz = o.z - c.z, d = hyp(dx, dz), m = c.r * (c.top ? 1 : 0.95) + r; if (d < m && d > 1e-4) { o.x = c.x + dx / d * m; o.z = c.z + dz / d * m; q = 1; } } if (!this.aperta) { const c = PORTA, dx = o.x - c.x, dz = o.z - c.z, d = hyp(dx, dz), m = c.r + r; if (d < m && d > 1e-4) { o.x = c.x + dx / d * m; o.z = c.z + dz / d * m; q = 1; } } if (!q) break; } }
  // one instant. c: { x, z (world direction), felpa, salta, suona, lancia, prendi }
  passo(dt, c = {}) {
    this.t += dt; this.cd = Math.max(0, this.cd - dt); const A = this.A; A.t += dt; this.suoni(dt); this.cose(dt); this.nottola(dt); if (A.st === 'portato') return; if (A.st === 'cade') { if (A.t > 0.75) { const s = A.sicuro; Object.assign(A, { x: s[0], y: s[1], z: s[2], vx: 0, vy: 0, vz: 0, st: 'libero', terra: true, t: 0 }); this.ev('torna'); } return; }
    const l = Math.min(1, hyp(c.x || 0, c.z || 0)), sp = l * (c.felpa ? 1.9 : this.porta === 'cristallo' ? 3.4 : 4.7), n = l || 1, k = A.terra ? 12 : 3.4; A.vx = damp(A.vx, (c.x || 0) / n * sp, k, dt); A.vz = damp(A.vz, (c.z || 0) / n * sp, k, dt); if (l > 0.1) A.yaw = dampAngle(A.yaw, Math.atan2(c.x || 0, c.z || 0), A.terra ? 11 : 5, dt);
    if (c.suona && this.cd <= 0) this.suona(); if (c.lancia) this.lancia(); if (c.prendi) this.prendi();
    A.coy = A.terra ? 0.1 : Math.max(0, A.coy - dt); A.buf = c.salta ? 0.13 : Math.max(0, A.buf - dt); if (A.buf > 0 && A.coy > 0) { A.vy = 7.3; A.terra = false; A.coy = A.buf = 0; this.ev('salta'); } if (!A.terra) A.vy = Math.max(-16, A.vy - (A.vy > 0 ? 19 : 23) * dt);
    const x0 = A.x, z0 = A.z; A.x += A.vx * dt; A.z += A.vz * dt; this.spingi(A, A.y, CORPO); let h = this.suolo(A.x, A.z, A.y); if (aria(A.x, A.y + ALTO, A.z) < 0.12 && A.vy > 0) A.vy = 0;
    if (A.terra) { if (h > A.y - 0.42) { A.y = damp(A.y, h, h > A.y ? 22 : 30, dt); if (Math.abs(A.y - h) < 0.01) A.y = h; A.su = this.su; } else { A.terra = false; A.vy = 0; A.su = null; } } else { A.y += A.vy * dt; if (A.vy <= 0 && A.y <= h) { const v = -A.vy; A.y = h; A.vy = 0; A.terra = true; A.su = this.su; this.ev('atterra', v); if (!c.felpa || v > 8) this.onda(A.x, A.y + 0.1, A.z, clamp(2 + v * 0.6, 3, 8), clamp(v * 0.55, 2, 7), 'piedi'); A.passo = 0; } }
    const v = A.vel = hyp(A.x - x0, A.z - z0) / dt; A.fermo = v < 0.35 && A.terra ? A.fermo + dt : 0; if (A.terra) { A.passo += v * dt; if (A.passo > (c.felpa ? 0.95 : 1.55)) { A.passo = 0; if (!c.felpa) this.onda(A.x, A.y + 0.05, A.z, 4.6, 3.4, 'piedi'); this.ev('passo', c.felpa ? 0.3 : 1); } if (!A.su?.pietra && h > -0.6 && !(zona(A.x, A.z) === 'muschio' && hyp(A.x - SENTIERO[0][0], A.z - SENTIERO[0][1]) > 6 && hyp(A.x - TANE.muschio[0], A.z - TANE.muschio[1]) > 3 && !SENTIERO.some((p) => hyp(A.x - p[0], A.z - p[1]) < 0.9))) { if ((A.ts = (A.ts || 0) + dt) > 0.4) { A.ts = 0; A.sicuro = [A.x, A.y, A.z]; } } }
    if (this.porta && this.porta !== 'cristallo') { const p = this.P[this.porta]; p.x = A.x; p.y = A.y + 1.35; p.z = A.z; if ((p.pigola = (p.pigola || 5) - dt) < 0) { p.pigola = 6.5; this.onda(p.x, p.y, p.z, 6, 3, 'piccolo', { k: p.k, addosso: true }); } if (A.terra && hyp(A.x, A.z) < 3.4 && A.y > 0.5) this.annida(this.porta); }
    const lago = zona(A.x, A.z) === 'lago' && A.y < ACQUA - 0.35, giu = A.y < -5.5; if (lago || giu) { A.st = 'cade'; A.t = 0; A.vx = A.vz = 0; this.ev(lago ? 'tuffo' : 'vuoto'); if (lago) this.onda(A.x, ACQUA, A.z, 13, 11, 'tuffo'); }
  }
  suona() { const A = this.A; this.cd = 0.95; this.colpi++; this.onda(A.x, A.y + 1.1, A.z, 26, 26, 'diapason'); this.ev('diapason'); }
  lancia() { const A = this.A; if (this.sonagli <= 0) { this.ev('vuoto_son'); return; } this.sonagli--; const s = Math.sin(A.yaw), k = Math.cos(A.yaw); this.son.push({ x: A.x + s * 0.4, y: A.y + 1.35, z: A.z + k * 0.4, vx: s * 8.5 + A.vx * 0.4, vy: 5.4, vz: k * 8.5 + A.vz * 0.4, n: 0, t: 0 }); this.ev('lancia'); }
  // what one hand can reach
  vicino() { const A = this.A; let b = null, m = 1.75; if (this.porta) return this.porta === 'cristallo' ? { t: 'posa' } : null; for (const k of RAMI) { const p = this.P[k]; if (p.st === 'tana') { const d = hyp(p.x - A.x, p.z - A.z); if (d < m && Math.abs(p.y - A.y) < 1.4) { m = d; b = { t: 'piccolo', k, p }; } } } for (const q of this.grilli) if (q.via <= 0) { const d = hyp(q.x - A.x, q.z - A.z); if (d < m) { m = d; b = { t: 'grillo', q }; } } const c = this.cr[5], d = hyp(c.x - A.x, c.z - A.z); if (d < m && !this.aperta) { m = d; b = { t: 'cristallo', c }; } return b; }
  prendi() { const v = this.vicino(), A = this.A; if (!v) return false; if (v.t === 'piccolo') { v.p.st = 'addosso'; v.p.pigola = 4; this.porta = v.k; this.ev('preso', v.k); } else if (v.t === 'grillo') { v.q.via = 14; this.onda(v.q.x, 0.6, v.q.z, 20, 22, 'grillo', { ride: true }); this.ev('burla', v.q); } else if (v.t === 'cristallo') { this.porta = 'cristallo'; this.ev('presocr'); } else { const c = this.cr[5]; c.x = A.x + Math.sin(A.yaw) * 0.8; c.z = A.z + Math.cos(A.yaw) * 0.8; if (aria(c.x, A.y + 0.6, c.z) < 0.35) { c.x = A.x; c.z = A.z; } c.y = A.y + 0.7; this.porta = null; this.ev('posacr'); } return true; }
  molla() { if (!this.porta) return; if (this.porta === 'cristallo') { const c = this.cr[5], [x, z] = L('cristalli', 31.6, 4.4); Object.assign(c, { x, y: 0.7, z }); } else { const p = this.P[this.porta]; p.st = 'tana'; [p.x, p.y, p.z] = p.casa; p.t = this.t; this.ev('scappa', p.k); } this.porta = null; }
  annida(k, zitto = false) { const p = this.P[k], i = RAMI.indexOf(k), a = i / 5 * TAU; p.st = 'nido'; p.x = Math.sin(a) * 1.25; p.z = Math.cos(a) * 1.25; p.y = NIDO[1] + 0.12; if (zitto) return; this.porta = null; this.onda(p.x, p.y + 0.4, p.z, 24, 0, 'piccolo', { k, festa: true }); this.ev('nido', k); if (this.finiti === 5) { this.pace = true; this.ev('tutti'); } }

  // ---------------------------------------------------------------- the sounds go, and things answer
  suoni(dt) {
    for (let i = this.onde.length - 1; i >= 0; i--) { const o = this.onde[i], r0 = o.t * VEL; o.t += dt; const r = o.t * VEL; if (r0 > o.R) { if (o.t > o.R / VEL + 4) this.onde.splice(i, 1); continue; } const tocca = (q) => { const d = hyp(q.x - o.x, (q.y ?? 0) + 0.4 - o.y, q.z - o.z); return d >= r0 && d < r && d <= o.R; };
      if (['diapason', 'sonaglio', 'cristallo', 'tuffo', 'grillo'].includes(o.chi)) { for (const c of this.cr) if (!(this.porta === 'cristallo' && c.sciolto) && o.da !== c && this.t - c.t > 2.2 && !c.suona && (o.chi === 'cristallo' || hyp(c.x - o.x, c.z - o.z) < 7.5) && tocca(c)) c.suona = 0.3; }
      if (['diapason', 'sonaglio', 'cristallo', 'tuffo'].includes(o.chi)) { for (const k of RAMI) { const p = this.P[k]; if (p.st === 'tana' && !p.eco && this.t - p.t > 1.4 && tocca(p)) p.eco = 0.34; } for (const q of this.grilli) if (q.via <= 0 && !q.eco && this.t - q.t > 1.4 && tocca(q)) q.eco = 0.34 + q.i * 0.03; }
    }
    for (const c of this.cr) if (c.suona > 0 && (c.suona -= dt) <= 0) { c.suona = 0; c.t = this.t; this.onda(c.x, c.y + 0.3, c.z, c.R, 0, 'cristallo', { da: c, nota: c.nota }); this.nota(c); }
    for (const k of RAMI) { const p = this.P[k]; if (p.eco > 0 && (p.eco -= dt) <= 0) { p.eco = 0; p.t = this.t; this.onda(p.x, p.y + 0.4, p.z, 6.5, 0, 'piccolo', { k }); } } for (const q of this.grilli) { q.via = Math.max(0, q.via - dt); if (q.eco > 0 && (q.eco -= dt) <= 0) { q.eco = 0; q.t = this.t; this.onda(q.x, 0.5, q.z, 6.5, 0, 'grillo', { finto: true }); } }
    for (const g of this.gocce) { const f = (this.t + g.f) % g.T; if (f < (g.f0 ?? 9)) { if (g.f0 !== undefined) { g.t = this.t; this.onda(g.x, g.y + 0.05, g.z, g.R, 0, 'goccia'); } } g.f0 = f; }
  }
  // the ear of stone: five notes, going up, without losing the breath
  nota(c) { if (this.aperta || c.nota < 0) return; const s = this.seq; if (c.nota === 0) this.seq = [this.t]; else if (s.length === c.nota && this.t - s[s.length - 1] < 5) { s.push(this.t); if (s.length === 5) { this.aperta = true; this.ev('porta'); return; } } else if (s.length && c.nota !== s.length - 1) { this.seq = []; this.ev('stona'); } this.ev('nota', this.seq.length); }
  cose(dt) {
    for (let i = this.son.length - 1; i >= 0; i--) { const s = this.son[i]; s.t += dt; if (s.t > 7) { this.son.splice(i, 1); this.sonagli++; this.ev('sonaglio_torna'); continue; } if (s.posa) continue; s.vy -= 17 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; const d = aria(s.x, s.y, s.z); let b = 0; if (d < 0.14) { const g = pendenza(s.x, s.y, s.z, GR), v = s.vx * g[0] + s.vy * g[1] + s.vz * g[2]; if (v < 0) { s.vx -= 1.55 * v * g[0]; s.vy -= 1.55 * v * g[1]; s.vz -= 1.55 * v * g[2]; s.x += g[0] * (0.15 - d); s.y += g[1] * (0.15 - d); s.z += g[2] * (0.15 - d); s.vx *= 0.8; s.vz *= 0.8; b = -v; } } for (const c of this.cil) { const q = hyp(s.x - c.x, s.z - c.z); if (c.top && q < c.r && s.y < c.y + 0.1 && s.y > c.y - 0.5 && s.vy < 0) { s.y = c.y + 0.1; b = -s.vy; s.vy *= -0.5; } else if (!c.top && q < c.r * 0.95 + 0.1 && s.y < c.y) { const v = (s.vx * (s.x - c.x) + s.vz * (s.z - c.z)) / (q || 1); if (v < 0) { s.vx -= 1.6 * v * (s.x - c.x) / q; s.vz -= 1.6 * v * (s.z - c.z) / q; b = -v; } } }
      if (s.y < ACQUA && zona(s.x, s.z) === 'lago') { this.onda(s.x, ACQUA, s.z, 12, 10, 'sonaglio'); this.ev('plin', s); s.posa = true; s.y = -9; s.t = 4; } else if (b > 0.9) { s.n++; this.onda(s.x, s.y, s.z, s.n === 1 ? 14 : 8, s.n === 1 ? 16 : 6, 'sonaglio'); this.ev('din', s); } if (b > 0 && hyp(s.vx, s.vy, s.vz) < 0.9) s.posa = true; if (s.y < -12) { s.posa = true; s.t = Math.max(s.t, 5); } }
    for (const p of this.pietre) { const su = this.A.terra && this.A.su === p; p.t = su ? p.t + dt : Math.max(0, p.t - dt * 2); const g = p.t > 2.2 ? Math.min(1, (p.t - 2.2) / 1.1) : 0; p.g = damp(p.g, g, 6, dt); p.y = 0.02 - p.g * 1.1; if (su && p.t > 1.1 && p.t - dt <= 1.1) this.ev('trema', p); }
  }

  // ---------------------------------------------------------------- Nottola. She is not hunting: she is looking for her own
  ode(o) { const N = this.N; if (['prende', 'porta'].includes(N.st)) return; const d = hyp(o.x - N.x, o.z - N.z); if (o.forte < 8 && d > o.forte * 2.4) return; if (o.forte < 8 && N.st !== 'cerca') return; if (d > 95) return; N.meta = [o.x, o.y, o.z]; if (N.st === 'sala' || N.st === 'torna') { N.st = 'ode'; N.t = 0; this.ev('orecchie'); } else if (N.st === 'viene') this.strada(); else if (N.st === 'cerca' && o.forte >= 8) { N.st = 'viene'; N.t = 0; this.strada(); } }
  nodo(x, z) { let b = 'sala', m = 1e9; for (const k in SALE) { if (k === 'ingresso') continue; const d = hyp(x - SALE[k][0], z - SALE[k][1]); if (d < m) { m = d; b = k; } } return b; }
  strada() { const N = this.N, [mx, my, mz] = N.meta, a = this.nodo(N.x, N.z), b = this.nodo(mx, mz), P = [], su = (k) => [SALE[k][0], k === 'sala' ? 9.6 : 8.2, SALE[k][1]], ver = (k) => k === 'cristalli2' ? ['cristalli2', 'cristalli', 'sala'] : k === 'sala' ? ['sala'] : [k, 'sala']; if (a !== b) { const A = ver(a), B = ver(b); while (A.length > 1 && B.length > 1 && A[A.length - 1] === B[B.length - 1] && A[A.length - 2] === B[B.length - 2]) { A.pop(); B.pop(); } B.pop(); for (const k of A) P.push(su(k)); for (const k of B.reverse()) P.push(su(k)); } const s = SALE[b], R = { sala: 12, canne: 7.5, lago: 12, cristalli: 4.4, cristalli2: 4.4, muschio: 12, grilli: 6.4 }[b]; let dx = mx - s[0], dz = mz - s[1]; const l = hyp(dx, dz); if (l > R) { dx *= R / l; dz *= R / l; } P.push([s[0] + dx, Math.max(3.4, my + 3), s[1] + dz]); N.via = P; }
  verso(p, v, dt) { const N = this.N, dx = p[0] - N.x, dy = p[1] - N.y, dz = p[2] - N.z, d = hyp(dx, dy, dz) || 1, s = Math.min(v, d * 3.2 + 1); N.vx = damp(N.vx, dx / d * s, 5, dt); N.vy = damp(N.vy, dy / d * s, 5, dt); N.vz = damp(N.vz, dz / d * s, 5, dt); N.x += N.vx * dt; N.y += N.vy * dt; N.z += N.vz * dt; if (hyp(N.vx, N.vz) > 0.8) N.yaw = dampAngle(N.yaw, Math.atan2(N.vx, N.vz), 4, dt); return d; }
  nottola(dt) {
    const N = this.N, A = this.A; N.t += dt;
    if (N.st === 'sala') { N.a += dt * 0.42; this.verso([Math.sin(N.a) * 9, 9.6 + Math.sin(this.t * 0.7) * 0.8, Math.cos(N.a) * 9], 5.4, dt); if ((N.son -= dt) < 0) { N.son = 5.5; this.onda(N.x, N.y, N.z, 21, 0, 'nottola'); } }
    else if (N.st === 'ode') { this.verso([N.x, 9.8, N.z], 2, dt); if (N.meta) N.yaw = dampAngle(N.yaw, Math.atan2(N.meta[0] - N.x, N.meta[2] - N.z), 5, dt); if (N.t > 0.9) { N.st = 'viene'; N.t = 0; this.strada(); this.ev('viene'); } }
    else if (N.st === 'viene') { const p = N.via[0]; if (!p) { N.st = 'cerca'; N.t = 0; N.imp = 0; } else if (this.verso(p, 12.5, dt) < (N.via.length > 1 ? 3.4 : 0.8)) { N.via.shift(); if (!N.via.length) { N.st = 'cerca'; N.t = 0; N.imp = 0; } } }
    else if (N.st === 'cerca') { this.verso([N.x + Math.sin(this.t * 1.3) * 0.4, Math.max(3.2, N.meta[1] + 2.6), N.z + Math.cos(this.t * 1.1) * 0.4], 2, dt); if (N.meta) N.yaw = dampAngle(N.yaw, Math.atan2(A.x - N.x, A.z - N.z), 0.8, dt); if (N.t > 0.55 + N.imp * 1.15) { N.imp++; if (N.imp > 4) { N.st = 'torna'; N.t = 0; N.meta = [0, 7, 0]; this.strada(); this.ev('va'); } else { this.onda(N.x, N.y, N.z, 12, 0, 'nottola', { cerca: true }); this.ev('cerca', N.imp); } } for (const o of this.onde) if (o.cerca && !o.visto && A.st === 'libero') { const d = hyp(A.x - o.x, A.y + 0.8 - o.y, A.z - o.z); if (o.t * VEL >= d) { o.visto = true; const vede = A.fermo > 0.1 ? 0 : A.vel < 2.3 ? 6.2 : 11.5; if (d < vede && raggio(o.x, o.y, o.z, (A.x - o.x) / d, (A.y + 1 - o.y) / d, (A.z - o.z) / d, d - 0.5, 0.05) > d - 1.2) { N.st = 'prende'; N.t = 0; this.presa++; this.ev('vista'); } else if (d < 11.5) this.ev('scampata', d); } } }
    else if (N.st === 'prende') { if (this.verso([A.x, A.y + 1.7, A.z], 15, dt) < 0.9 || N.t > 1.6) { N.st = 'porta'; N.t = 0; if (A.st !== 'portato') { this.molla(); A.st = 'portato'; A.t = 0; this.ev('portato'); } } }
    else if (N.st === 'porta') { this.verso([N.x, N.y + 3, N.z], 7, dt); A.x = N.x; A.y = N.y - 1.9; A.z = N.z; if (N.t > 1.15) { N.st = 'sala'; N.t = 0; N.a = 2.2; Object.assign(N, { x: Math.sin(2.2) * 7, y: 8, z: Math.cos(2.2) * 7, son: 1.2 }); Object.assign(A, { x: 0, y: NIDO[1], z: 0.4, vx: 0, vy: 0, vz: 0, yaw: 0, st: 'libero', terra: true, t: 0, sicuro: [0, NIDO[1], 0.4], fermo: 0 }); this.ev('nidoArin'); } }
    else if (N.st === 'torna') { const p = N.via[0]; if (!p || (this.verso(p, 9, dt) < (N.via.length > 1 ? 3.4 : 1.5) && (N.via.shift(), !N.via.length))) { N.st = 'sala'; N.t = 0; N.a = Math.atan2(N.x, N.z); } }
  }
}
const GR = [0, 0, 0];
