// The nine holes of Pertugio the mole, without any drawing: a ball that rolls, flies and bounces on a surface made of formulas.
// Everything is deterministic, so a robot can play every hole a thousand times before anybody holds a club.
// A hole: bordo = the outline (walls all round) and isole = walls inside; H = the height of the ground; suolo = what the ground is made of;
// mosse = things that move with the time; the tee is t, the hole is b.
import { clamp } from '../engine/noise.js';

const { sin: S, cos: K0, PI, hypot, abs, min, max, atan2, sqrt, exp } = Math, G = 9.8;
export const RB = 0.16, RH = 0.32, VMAX = 13.5, PASSO = 1 / 240;
const lis = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, dosso = (x, z, a, b, r, h) => { const d = hypot(x - a, z - b) / r; return d < 1 ? h * (1 - d * d) ** 2 : 0; };
// how each ground slows the ball: a steady drag and one that grows with the speed
export const SUOLO = { erba: [1.05, 0.28], sabbia: [5.2, 0.9], ghiaccio: [0.16, 0.06], neve: [0.62, 0.2], legno: [0.8, 0.2], pelo: [1.35, 0.35], pietra: [0.7, 0.18] };
const rett = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export const BUCHE = [
  { id: 'borgo', nome: 'Il Borgo', t: 'Sotto l\'arco e poi a destra', par: 3, base: 'erba', tee: [0, 11], b: [4.6, -8.6],
    bordo: [[-1.9, 12.6], [1.9, 12.6], [1.9, 1.4], [7.2, -3.6], [7.2, -11], [1.4, -11], [1.4, -6.4], [-1.9, -3.4]], isole: [[[-1.9, 4.6], [-0.85, 4.6]], [[0.85, 4.6], [1.9, 4.6]]], pali: [{ x: 4.1, z: -4.6, r: 0.62, id: 'torre' }], H: (x, z) => 0.35 * lis(3, -6, z) },
  { id: 'mulino', nome: 'Il Mulino', t: 'Una pala, un respiro, un colpo', par: 3, base: 'erba', tee: [0, 12], b: [0, -11.2],
    bordo: [[-2.1, 13.6], [2.1, 13.6], [2.1, 2.2], [5.2, 0.4], [5.2, -6.4], [2.1, -8.2], [2.1, -13], [-2.1, -13]], isole: [[[-2.1, -1.4], [-0.62, -1.4], [-0.62, -4.2], [-2.1, -4.2]], [[2.1, -1.4], [0.62, -1.4], [0.62, -4.2], [2.1, -4.2], [2.1, -1.4]]],
    acqua: { y: -0.35, in: (x, z) => z < 7.6 && z > 5.6 && abs(x + S(z * 0.5) * 0.1) > 0.78 }, H: (x, z) => (z < 7.6 && z > 5.6 && abs(x) > 0.78 ? -0.9 : 0) + 0.18 * (lis(8.4, 7.4, z) - lis(5.8, 4.8, z)) * (abs(x) <= 0.78 || z >= 7.6 || z <= 5.6 ? 1 : 0) + 0.5 * lis(2.1, 3.6, x) * lis(1.8, 0, z) * lis(-7.6, -5.6, z),
    pala: { z: -1.15, w: 0.85, v: 1.25 } },
  { id: 'lago', nome: 'Lago Specchio', t: 'Il coraggio o la passerella', par: 3, base: 'erba', tee: [1.6, 12], b: [1.6, -9],
    bordo: [[-5.6, 13.4], [4.2, 13.4], [4.2, -12], [-5.6, -12]], isole: [[[-1.4, 13.4], [-1.4, 6.4]]], pali: [{ x: -0.2, z: -6.6, r: 0.45, id: 'sasso' }],
    acqua: { y: -0.2, in: (x, z) => z < 5.4 && z > -2.6 && !(x < -3.1 && x > -4.5) }, H: (x, z) => { const riva = z < 5.4 && z > -2.6; if (riva && !(x < -3.1 && x > -4.5)) return -1; const r = x > -1.4 && z >= 5.4 ? clamp((8.8 - z) / 3.4, 0, 1) ** 1.7 : 0; return r * 1.15 + (z < -2.6 ? 0.22 * lis(-3.6, -2.6, z) : 0) + dosso(x, z, 1.6, -11.6, 3, 0.5); } },
  { id: 'brace', nome: 'Monte Brace', t: 'Il cratere sa dove mandarti', par: 3, base: 'pietra', tee: [0, 12.4], b: [0, -11],
    bordo: [[-2.2, 13.8], [2.2, 13.8], [2.8, 8.2], [6.4, 4], [6.4, -4], [3.4, -8.4], [2.6, -12.8], [-2.6, -12.8], [-3.4, -8.4], [-6.4, -4], [-6.4, 4], [-2.8, 8.2]], H: (x, z) => { const d = hypot(x, z), q = clamp(1 - d / 6.2, 0, 1); return 2.5 * q * q * (3 - 2 * q) * 1.12 - (d < 1.25 ? 0.95 * (1 - (d / 1.25) ** 2) : 0); },
    lava: [[4.9, 0, 1.15], [-4.9, 0, 1.15]], cratere: { x: 0, z: 0, r: 0.75, a: [0, -8.6] } },
  { id: 'sabbia', nome: 'Mare di Sabbia', t: 'Le dune spostano i pensieri', par: 3, base: 'erba', tee: [-3.4, 11.6], b: [3.6, -10.4],
    bordo: [[-5.6, 13], [-1.2, 13], [5.6, 7], [5.6, -12.4], [1.4, -12.4], [-5.6, -5.6]], H: (x, z) => 0.5 * (0.5 + 0.5 * S(z * 1.05 + x * 0.35)) * lis(9.6, 7.6, z) * lis(-8.4, -6.4, z), suolo: (x, z) => (hypot(x - 2.7, z - 3.6) < 1.7 || hypot((x + 2.8) * 0.8, z + 0.6) < 1.7 || hypot(x - 0.8, (z + 6.6) * 1.3) < 1.35 ? 'sabbia' : 'erba'), pali: [{ x: 0.2, z: 1.6, r: 0.8, id: 'guglia' }], tromba: { x: (t) => 2.6 * S(t * 0.7), z: (t) => -3.4 + 0.8 * S(t * 1.1), r: 0.7, a: [2.2, -8.8] } },
  { id: 'neve', nome: 'La Prima Neve', t: 'Chi rotola ingrassa: passa dal fuoco', par: 3, base: 'neve', tee: [-2.4, 12.4], b: [2.4, -11.2],
    bordo: [[-4.4, 13.8], [-0.4, 13.8], [5, 7.4], [5, -4], [4.6, -13], [0.2, -13], [-5, -5.6], [-5, 6]], H: (x, z) => 2.6 * lis(-7, 9.5, z) + 0.5 * lis(3.2, 5, abs(x)) * lis(-8, -5, z) + dosso(x, z, 0.4, 3.2, 2.4, 0.5), suolo: (x, z) => (z > 10.4 || z < -7 ? 'erba' : hypot(x + 1.4, z + 2.4) < 2.1 ? 'ghiaccio' : 'neve'), pali: [{ x: -2.6, z: 5.4, r: 0.42, id: 'pino' }, { x: 2.4, z: 4.2, r: 0.42, id: 'pino' }, { x: 0.2, z: 0.4, r: 0.42, id: 'pino' }, { x: 3, z: -1.6, r: 0.42, id: 'pino' }, { x: -2.9, z: -1.8, r: 0.42, id: 'pino' }], cresce: 1, fuoco: { x: 3.6, z: -8, r: 1.7 } },
  { id: 'orologio', nome: 'L\'Ora Zero', t: 'La terra gira sul serio', par: 4, base: 'legno', tee: [-2, 13], b: [1.8, -12],
    bordo: null, isole: [[[-3.6, 10.2], [-3.6, 14.4], [-0.4, 14.4], [-0.4, 10.2]], [[0, -9.4], [0, -13.6], [3.6, -13.6], [3.6, -9.4]]], dischi: [{ x: -1.6, z: 6.7, r: 3.6, w: 0.55 }, { x: 1.9, z: 0.35, r: 3.6, w: -0.5 }, { x: 0.3, z: -6, r: 3, w: 0.7 }], pali: [{ x: -1.6, z: 6.7, r: 0.4, id: 'perno' }, { x: 1.9, z: 0.35, r: 0.4, id: 'perno' }, { x: 0.3, z: -6, r: 0.36, id: 'perno' }],
    H: (x, z) => ((x > -3.6 && x < -0.4 && z > 9.6 && z < 14.4) || (x > 0 && x < 3.6 && z < -8.3 && z > -13.6) || hypot(x + 1.6, z - 6.7) < 3.6 || hypot(x - 1.9, z - 0.35) < 3.6 || hypot(x - 0.3, z + 6) < 3 ? 0 : -3) },
  { id: 'balena', nome: 'La Bocca di Zefira', t: 'Aspetta che sbadigli', par: 3, base: 'legno', tee: [3.4, 12], b: [-3.2, -9.4],
    bordo: null, isole: [[[1.8, 6.2], [1.8, 13.4], [5, 13.4], [5, -6.4], [2.2, -9.2]], [[1.8, 6.2], [0.7, 5.4]], [[3.2, 1.8], [3.2, -5.2], [1.4, -7.2]]], pali: [{ x: -4.9, z: -8, r: 0.4, id: 'palma' }],
    H: (x, z) => { const isola = hypot((x + 2.6) * 0.95, z + 9.2); if (isola < 3.7) return 0.35 * lis(3.7, 2, isola); if (x > 1.8 && x < 5 && z > 5.4 && z < 13.4) return 0; if (x > 3.2 && x < 5 && z > -6.4 && z <= 5.4) return 0; if (x > -2.6 && x <= 3.2 && z > 1.8 && z <= 5.4 && z < 5.4) return 0.05; const u = (x + z * 0.98); if (z <= -5.2 && z > -10 && x < 5.2 && x > -0.4 && abs(x - (3.9 + (z + 5.6) * 0.98)) < 1.05) return 0; void u; return -1; },
    acqua: { y: -0.3, in: () => true }, bocca: { x: -3.1, z: 3.6, w: 1.1, a: [-2.4, -7.4], v: 0.8 } },
  { id: 'zia', nome: 'Zia Talpona', t: 'Piano. Sta dormendo', par: 5, base: 'erba', tee: [0, 13], b: [0, -1.6],
    bordo: [[-2, 14.4], [2, 14.4], [2.6, 10.6], [6.8, 6], [7.4, -2], [5.6, -7.6], [2.6, -10.7], [-2.6, -10.7], [-5.6, -7.6], [-7.4, -2], [-6.8, 6], [-2.6, 10.6]], suolo: (x, z) => (hypot(x / 5.6, (z + 1) / 8.4) < 1 ? 'pelo' : 'erba'),
    H: (x, z, t = 0) => { const q = 1 - hypot(x / 5.6, (z + 1) / 8.4) ** 2, m = q > 0 ? 2.3 * sqrt(q + 0.04) * lis(0, 0.35, q) : 0, a = 1 + 0.045 * S(t * 1.3); return (m - 0.55 * exp(-(((x) / 1.5) ** 2 + ((z + 1.6) / 1.5) ** 2))) * a; }, pali: [{ x: -2.6, z: 3.4, r: 0.55, id: 'zampa' }, { x: 2.6, z: 3.4, r: 0.55, id: 'zampa' }, { x: -3.4, z: -5.4, r: 0.55, id: 'zampa' }, { x: 3.4, z: -5.4, r: 0.55, id: 'zampa' }], russa: { x: 0, z: -9.4, f: 2.6, r: 6 } },
];

const dentro = (P, x, z) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, e] = P[j]; if ((b > z) !== (e > z) && x < (c - a) * (z - b) / (e - b) + a) d = !d; } return d; };

export class Partita {
  constructor(n) { const D = this.D = BUCHE[n]; this.n = n; this.t = 0; this.colpi = 0; this.ev = []; this.muri = []; for (const [L, chiuso] of [[D.bordo, 1], ...(D.isole || []).map((q) => [q, 0])]) if (L) for (let i = 0; i < L.length - (chiuso ? 0 : 1); i++) { const [a, b] = L[i], [c, d] = L[(i + 1) % L.length]; this.muri.push([a, b, c, d]); } this.hb = this.H(D.b[0], D.b[1]); this.posa(D.tee[0], D.tee[1]); this.ferma = true; this.giu = false; this.stelle = 0; }
  H(x, z) { return this.D.H(x, z, this.t); }
  suolo(x, z) { return this.D.suolo ? this.D.suolo(x, z) : this.D.base; }
  posa(x, z) { this.x = x; this.z = z; this.r = RB; this.y = this.H(x, z) + this.r; this.vx = this.vy = this.vz = 0; this.ux = x; this.uz = z; this.volo = null; this.tf = 0; }
  dillo(e, d) { this.ev.push({ e, ...d }); }
  // ang: 0 = towards -z; forza: 0..1
  tira(ang, forza) { if (!this.ferma || this.giu) return false; const v = VMAX * (0.06 + 0.94 * forza); this.ux = this.x; this.uz = this.z; this.colpi++; this.vx = S(ang) * v; this.vz = -K0(ang) * v; this.vy = 0; const e = 0.05, gx = (this.H(this.x + e, this.z) - this.H(this.x - e, this.z)) / 2 / e, gz = (this.H(this.x, this.z + e) - this.H(this.x, this.z - e)) / 2 / e; this.vy = this.vx * gx + this.vz * gz; this.ferma = false; this.tq = 0; this.dillo('colpo', { f: forza }); return true; }
  // back to where it was hit from, one more stroke
  penale(e) { this.colpi++; this.dillo(e, { x: this.x, y: this.y, z: this.z }); this.posa(this.ux, this.uz); this.ferma = true; }
  passo(dt) { this.res = (this.res || 0) + dt; let n = 0; while (this.res >= PASSO && n++ < 60) { this.res -= PASSO; this.uno(PASSO); } if (n >= 60) this.res = 0; }
  paleOra() { const P = this.D.pala, a = (this.t * P.v) % (PI / 2); return a < 0.42 || a > PI / 2 - 0.42; } // is a sail in front of the door
  boccaOra() { return S(this.t * this.D.bocca.v) > -0.15; }
  uno(dt) {
    const D = this.D; this.t += dt; if (this.giu) return;
    if (this.volo) { const v = this.volo; v.t += dt; if (v.t < v.att) return; const k = min(1, (v.t - v.att) / v.d); this.x = v.x0 + (v.x1 - v.x0) * k; this.z = v.z0 + (v.z1 - v.z0) * k; this.y = v.y0 + (v.y1 - v.y0) * k + v.h * 4 * k * (1 - k); if (!v.via) { v.via = 1; this.dillo(v.e, { x: this.x, y: this.y, z: this.z }); } if (k >= 1) { const l = hypot(v.x1 - v.x0, v.z1 - v.z0) || 1; this.vx = (v.x1 - v.x0) / l * 1.2; this.vz = (v.z1 - v.z0) / l * 1.2; this.vy = 0; this.volo = null; this.dillo('atterra', { x: this.x, y: this.y, z: this.z, f: 1 }); } return; }
    if (this.ferma) { for (const d of D.dischi || []) if (hypot(this.x - d.x, this.z - d.z) < d.r) { const a = d.w * dt, X = this.x - d.x, Z = this.z - d.z; this.x = d.x + X * K0(a) + Z * S(a); this.z = d.z + Z * K0(a) - X * S(a); this.gira = d.w; break; } if (D.id === 'zia') this.y = this.H(this.x, this.z) + this.r; return; }
    // moving things
    const T = D.tromba; if (T && this.y < this.H(this.x, this.z) + 1.2 && hypot(this.x - T.x(this.t), this.z - T.z(this.t)) < T.r) return this.lancia('tromba', T.a, 0.35, 1.5, 3.4);
    const C = D.cratere; if (C && hypot(this.x - C.x, this.z - C.z) < C.r && hypot(this.vx, this.vz) < 2.4 && this.y < this.H(this.x, this.z) + 0.5) { this.dillo('cratere', {}); return this.lancia('eruzione', C.a, 1.1, 1.5, 4.5); }
    const Z = D.bocca; if (Z && this.x < Z.x + 0.6 && abs(this.z - Z.z) < Z.w && this.y > -0.4) { if (this.boccaOra()) { this.dillo('gnam', {}); return this.lancia('spruzzo', Z.a, 1.3, 1.6, 5); } if (this.vx < 0) { this.vx = -this.vx * 0.6; this.x = Z.x + 0.62; this.dillo('urto', { f: abs(this.vx), x: this.x, y: this.y, z: this.z, k: 'balena' }); } }
    if (D.russa) { const R = D.russa, dz = this.z - R.z, d = hypot(this.x - R.x, dz), q = max(0, S(this.t * 1.3)); if (d < R.r && this.y < this.H(this.x, this.z) + 0.6) { const f = R.f * q * (1 - d / R.r); this.vx += (this.x - R.x) / (d || 1) * f * dt; this.vz += dz / (d || 1) * f * dt; } }
    this.vy -= G * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt;
    // the hole
    const bx = this.x - D.b[0], bz = this.z - D.b[1], db = hypot(bx, bz); if (db < RH && this.r < 0.27 && this.y < this.hbo() + this.r * 0.45) { this.giu = true; this.dillo('buca', { v: hypot(this.vx, this.vz) }); return; }
    // the ground
    const h = db < RH && this.r < 0.27 ? this.hbo() - 0.6 : this.H(this.x, this.z), A = D.acqua; if (A && this.y - this.r * 0.4 < A.y && A.in(this.x, this.z)) return this.penale('acqua'); if (this.y < -1.6 || abs(this.x) > 16 || abs(this.z) > 22) return this.penale('fuori');
    for (const l of D.lava || []) if (hypot(this.x - l[0], this.z - l[1]) < l[2] && this.y < h + this.r + 0.05) return this.penale('lava');
    let terra = false; if (this.y <= h + this.r) {
      if (h + this.r - this.y > 0.4 && h > -0.9 && this.oy !== undefined) { // it ran into a step from below: bounce back
        this.x -= this.vx * dt * 2; this.z -= this.vz * dt * 2; this.vx *= -0.4; this.vz *= -0.4; } else {
        const e = 0.04, gx = (this.H(this.x + e, this.z) - this.H(this.x - e, this.z)) / 2 / e, gz = (this.H(this.x, this.z + e) - this.H(this.x, this.z - e)) / 2 / e, lisc = abs(gx) < 3 && abs(gz) < 3, nx = lisc ? -gx : 0, nz = lisc ? -gz : 0, l = hypot(nx, 1, nz), vn = (this.vx * nx + this.vy + this.vz * nz) / l; this.y = h + this.r; if (vn < 0) { const r = vn < -1.4 ? 1.42 : 1; if (vn < -1.4) this.dillo('atterra', { f: -vn, x: this.x, y: this.y, z: this.z }); this.vx -= r * vn * nx / l; this.vy -= r * vn / l; this.vz -= r * vn * nz / l; } terra = true; } }
    if (terra) {
      const s = this.suolo(this.x, this.z), [m, q] = SUOLO[s]; let wx = 0, wz = 0, dk = null; for (const d of D.dischi || []) if (hypot(this.x - d.x, this.z - d.z) < d.r) { wx = d.w * (this.z - d.z); wz = -d.w * (this.x - d.x); dk = d; break; } let rx = this.vx - wx, rz = this.vz - wz; const v = hypot(rx, rz), c = max(0, 1 - (m / max(v, 1e-6) + q) * dt); rx *= c; rz *= c; this.vx = rx + wx; this.vz = rz + wz; this.su = s;
      if (D.cresce && s === 'neve' && v > 0.4) this.r = min(0.5, this.r + v * dt * 0.016); const F = D.fuoco; if (F && hypot(this.x - F.x, this.z - F.z) < F.r && this.r > RB) { this.r = max(RB, this.r - dt * 0.55); if (!this.fri) { this.fri = 1; this.dillo('scioglie', {}); } } else this.fri = 0;
      if (v < 0.09) { this.tq += dt; if (this.tq > 0.2) { this.ferma = true; this.vx = this.vy = this.vz = 0; if (F && hypot(this.x - F.x, this.z - F.z) < F.r) this.r = RB; this.dillo('ferma', { disco: dk }); return; } } else this.tq = 0; } else this.tq = 0;
    this.tf += dt; this.oy = h;
    // the walls
    for (const w of this.muri) this.muro(w, 0.09, 0.34); if (D.pala && this.paleOra() && abs(this.z - D.pala.z) < 0.5) this.muro([-D.pala.w, D.pala.z, D.pala.w, D.pala.z], 0.08, 2, 'pala');
    for (const p of D.pali || []) { const dx = this.x - p.x, dz = this.z - p.z, d = hypot(dx, dz), R = p.r + this.r; if (d < R && d > 0) { const nx = dx / d, nz = dz / d, vn = this.vx * nx + this.vz * nz; this.x = p.x + nx * R; this.z = p.z + nz * R; if (vn < 0) { this.vx -= 1.75 * vn * nx; this.vz -= 1.75 * vn * nz; if (vn < -0.3) this.dillo('urto', { f: -vn, x: this.x, y: this.y, z: this.z, k: p.id }); } } }
  }
  hbo() { return this.D.id === 'zia' ? this.H(this.D.b[0], this.D.b[1]) : this.hb; }
  lancia(e, a, att, d, h) { this.volo = { e, t: 0, att, d, h, x0: this.x, y0: this.y, z0: this.z, x1: a[0], z1: a[1], y1: this.H(a[0], a[1]) + this.r }; this.vx = this.vy = this.vz = 0; }
  muro([a, b, c, d], s, alto, k = 'muro') { const ex = c - a, ez = d - b, l2 = ex * ex + ez * ez, t = clamp(((this.x - a) * ex + (this.z - b) * ez) / l2, 0, 1), px = a + ex * t, pz = b + ez * t, dx = this.x - px, dz = this.z - pz, q = hypot(dx, dz), R = this.r + s; if (q >= R || q < 1e-6) return; if (this.y - this.r > max(this.H(px, pz), -0.05) + alto) return; const nx = dx / q, nz = dz / q, vn = this.vx * nx + this.vz * nz; this.x = px + nx * R; this.z = pz + nz * R; if (vn < 0) { this.vx -= 1.72 * vn * nx; this.vz -= 1.72 * vn * nz; if (vn < -0.3) this.dillo('urto', { f: -vn, x: this.x, y: this.y, z: this.z, k }); } }
  // three stars under par, two at par, one for getting there
  voto() { return this.colpi < this.D.par ? 3 : this.colpi === this.D.par ? 2 : 1; }
}
export { dentro };
export const angolo = (dx, dz) => atan2(dx, -dz);
