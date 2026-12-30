// The Great Descent, without a picture: one mountain, 3900 metres from the ridge to the plain, as a height and a list of things on it,
// and the board that runs down it. s = metres along the run (z = -s), u = metres off its middle.
import * as THREE from 'three';
import { clamp, lerp, damp, smoothstep, mulberry32, Simplex2 } from '../engine/noise.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2, sx = new Simplex2(4417), hyp = Math.hypot;
export const ZONE = [{ s: 0, id: 'cresta', nome: 'La Cresta', sotto: 'Sopra le nuvole' }, { s: 950, id: 'larici', nome: 'Il Bosco dei Larici', sotto: 'Attenzione ai tronchi' }, { s: 1950, id: 'ghiaccio', nome: 'Il Ghiacciaio Blu', sotto: 'Scricchiola, ma tiene' }, { s: 2850, id: 'valanga', nome: 'La Valanga', sotto: 'Non voltarti' }];
export const FINE = 3900, GROTTA = [2290, 2470], G = 19;
export const zona = (s) => (s < 950 ? 0 : s < 1950 ? 1 : s < 2850 ? 2 : 3);

// ---------------------------------------------------------------- the shape of the mountain
export const centro = (s) => { const k = smoothstep(0, 160, s) * (1 - smoothstep(3700, 3950, s)); return k * (30 * Math.sin(s * 0.0046) + 15 * Math.sin(s * 0.0113 + 1.1) + 24 * Math.sin(s * 0.0021 + 0.6)); };
export const rotta = (s) => Math.atan((centro(s + 6) - centro(s - 6)) / 12);
const LW = [[0, 15], [120, 25], [900, 24], [1000, 19], [1900, 20], [2000, 24], [2260, 20], [2300, 8.5], [2460, 8.5], [2520, 22], [2850, 23], [3500, 24], [3800, 60], [1e5, 60]];
export const larga = (s) => { let i = 0; while (i < LW.length - 2 && s > LW[i + 1][0]) i++; const [a, x] = LW[i], [b, y] = LW[i + 1]; return lerp(x, y, clamp((s - a) / (b - a), 0, 1)); };
// jumps of packed snow: { s, u, w half width, l length, h height }   crevasses: { s, l }   rails: { a:[s,u,h], b:[s,u,h], t }
export const SALTI = [{ s: 210, u: 0, w: 6, l: 15, h: 2.6 }, { s: 430, u: -8, w: 5, l: 14, h: 2.8 }, { s: 440, u: 10, w: 4.5, l: 11, h: 1.8 }, { s: 690, u: 3, w: 8, l: 20, h: 4.2 }, { s: 850, u: -6, w: 5, l: 13, h: 2.6 }, { s: 1150, u: 5, w: 4.5, l: 12, h: 2.4 }, { s: 1395, u: -4, w: 5, l: 15, h: 3 }, { s: 1640, u: 3, w: 5, l: 14, h: 2.8 }, { s: 1860, u: 0, w: 7, l: 18, h: 3.8 },
  { s: 2050, u: -4, w: 5, l: 13, h: 2.4 }, { s: 2590, u: 0, w: 7, l: 17, h: 3.6 }, { s: 2770, u: 6, w: 5, l: 13, h: 2.6 }, { s: 2990, u: -5, w: 6, l: 15, h: 3 }, { s: 3170, u: 5, w: 6, l: 16, h: 3.4 }, { s: 3390, u: 0, w: 10, l: 22, h: 5 }];
export const CREPE = [{ s: 2150, l: 8 }, { s: 2240, l: 9 }, { s: 2660, l: 10 }, { s: 3090, l: 9 }];
export const BINARI = [{ a: [560, -3, 1.1], b: [592, 5, 1.6], t: 'cornice' }, { a: [1060, 2, 1], b: [1088, -4, 1.4], t: 'tronco' }, { a: [1275, -6, 1], b: [1310, 3, 1.5], t: 'tronco' }, { a: [1520, 6, 1], b: [1548, -1, 1.3], t: 'tronco' }, { a: [1745, -2, 1.1], b: [1786, -7, 2], t: 'tronco' }, { a: [2510, -5, 1], b: [2548, 4, 1.7], t: 'ghiaccio' }, { a: [2895, 4, 1], b: [2930, -3, 1.6], t: 'tronco' }, { a: [3255, -4, 1.1], b: [3300, 5, 2], t: 'tronco' }];
export const RIFUGI = [{ s: 330, lato: 1, nome: 'Capanna del Vento', chi: 'Ghita', a: 'alla signora che raccoglie le nuvole' }, { s: 770, lato: -1, nome: 'Rifugio Ultima Tegola', chi: 'Bastiano', a: 'a chi ripara i tetti degli altri' }, { s: 1220, lato: -1, nome: 'Baita del Tagliaboschi', chi: 'Orso e Teresa', a: 'ai due che non si parlano da ottobre' }, { s: 1700, lato: 1, nome: 'La Casa sull\'Albero', chi: 'Nina', a: 'alla bambina che aspetta il dentino' },
  { s: 2100, lato: 1, nome: 'Osservatorio', chi: 'Professor Siderio', a: 'al professore, da una stella' }, { s: 2720, lato: -1, nome: 'La Fornace del Ghiaccio', chi: 'Vetra', a: 'a chi soffia i bicchieri' }, { s: 3040, lato: 1, nome: 'Malga Alta', chi: 'Pastore Elmo', a: 'alle pecore (leggere ad alta voce)' }, { s: 3460, lato: -1, nome: 'Il Casello', chi: 'Zia Prima', a: 'all\'ultima casa prima della pianura' }];
export const PORTE = [12, 250, 620, 950, 1330, 1620, 1950, 2120, 2275, 2480, 2700, 2850, 3110, 3420, 3700]; // where one starts again

// how steep it is, metre by metre, summed once
const PROF = new Float32Array(FINE + 402), ripido = (s) => { let k = 0.36 + 0.07 * Math.sin(s * 0.0083) + 0.04 * Math.sin(s * 0.031 + 1); k = lerp(0.2, k, smoothstep(0, 60, s)); for (const j of SALTI) { const d = s - j.s; if (d > 2 && d < 52) k = lerp(k, 0.52, smoothstep(2, 10, d) * (1 - smoothstep(34, 52, d))); else if (d > -34 && d <= 2) k = lerp(k, 0.27, smoothstep(-34, -16, d)); } for (const c of CREPE) { const d = s - c.s; if (d > -60 && d < -10) k = Math.max(k, 0.44); if (d > c.l && d < c.l + 26) k = Math.max(k, 0.48); } if (s > GROTTA[0] && s < GROTTA[1]) k = 0.34; return lerp(k, 0.17, smoothstep(3560, 3800, s)); };
{ let y = 1500; for (let i = 0; i < PROF.length; i++) { PROF[i] = y; y -= ripido(i); } }
export const quota = (s) => { if (s < 0) return 1500 - s * 0.16; const n = PROF.length - 2; if (s >= n) return PROF[n] - (s - n) * 0.17; const i = s | 0; return lerp(PROF[i], PROF[i + 1], s - i); };
const casa = (r) => { r.u = r.lato * (larga(r.s) + 4.5); r.x = centro(r.s) + r.u; r.z = -r.s; };
for (const r of RIFUGI) casa(r);
export function altezza(x, z) {
  const s = -z, u = x - centro(s), w = larga(s), a = Math.abs(u) - w, zo = zona(s); let y = quota(s);
  const gr = smoothstep(GROTTA[0] - 34, GROTTA[0], s) * (1 - smoothstep(GROTTA[1], GROTTA[1] + 34, s)), cr = 1 - smoothstep(780, 1000, s), pia = smoothstep(3600, 3820, s);
  y += lerp(0.0045, 0.055, gr) * u * u * (1 - pia) * (a > 0 ? (w / (w + a)) ** 2 : 1); // a shallow bowl, a pipe in the cave
  if (a > -3) { const q = a + 3, su = q * q * (q < 14 ? 0.045 : 0.045 * (14 / q)) + sx.noise(x * 0.028, z * 0.028) * Math.min(9, q * 0.35); // the sides of the valley
    const giu = 2.6 * Math.exp(-(((a - 1.2) / 2.4) ** 2)) - Math.max(0, a - 2.5) * (0.9 + 0.25 * sx.noise(x * 0.03, z * 0.02)); // the ridge: a cornice, then nothing
    y += lerp(lerp(su, giu, cr), su * 0.12, pia); if (gr > 0) y += gr * q * 1.4; }
  const mo = smoothstep(-2, 6, a) * 1.2 + 0.55; y += sx.noise(x * 0.05, z * 0.036) * 0.75 * mo * (1 - gr) + sx.noise(x * 0.14, z * 0.1 + 7) * 0.05 * (zo === 2 ? 0.5 : 1);
  for (const j of SALTI) { const d = s - j.s; if (d < -j.l - 1 || d > 3) continue; const du = Math.abs(u - j.u); if (du > j.w + 1.6) continue; const t = clamp((d + j.l) / j.l, 0, 1), e = 1 - smoothstep(j.w - 0.4, j.w + 1.4, du); y += j.h * e * (d <= 0 ? t * t * (3 - t * 1.4) / 1.6 : 1 - smoothstep(0, 1.6, d)); }
  for (const c of CREPE) { const d = s - c.s; if (d < -12 || d > c.l + 1) continue; const e = sx.noise(x * 0.12, c.s) * 1.1; if (d < 0) y += 1.5 * smoothstep(-12, 0, d) ** 2; else y -= 34 * smoothstep(0, 1.1, d + e * 0.3) * (1 - smoothstep(c.l - 1.1, c.l, d + e)) - 1.5 * (1 - smoothstep(0, 1, d)); }
  for (const r of RIFUGI) { const d = hyp(x - r.x, z - r.z); if (d < 13) y = lerp(y, quota(r.s) + 0.7, (1 - smoothstep(5.5, 13, d)) * (Math.abs(u) > w - 4 ? 1 : 0.4)); }
  return y;
}
export const terreno = (s) => (s > GROTTA[0] - 20 && s < GROTTA[1] + 10 ? 'ghiaccio' : zona(s) === 2 ? 'misto' : 'neve');

// ---------------------------------------------------------------- what stands on it, forty metres at a time, always the same
export const PASSO = 40; const CEL = new Map();
export function cella(i) {
  let c = CEL.get(i); if (c) return c; c = { i, alberi: [], sassi: [], fiocchi: [] }; CEL.set(i, c); if (i < -2) return c; const r = mulberry32(i * 7919 + 13), s0 = i * PASSO, vicino = (s, u, m) => { for (const j of SALTI) if (s > j.s - j.l - 14 && s < j.s + 46 && Math.abs(u - j.u) < j.w + m) return true; for (const b of BINARI) if (s > b.a[0] - 22 && s < b.b[0] + 16 && Math.abs(u - lerp(b.a[1], b.b[1], clamp((s - b.a[0]) / (b.b[0] - b.a[0]), 0, 1))) < 3.2 + m) return true; for (const k of CREPE) if (s > k.s - 30 && s < k.s + k.l + 20) return true; for (const q of RIFUGI) if (hyp(s - q.s, u - q.u) < 13) return true; for (const p of PORTE) if (s > p - 6 && s < p + 26 && Math.abs(u) < 6) return true; return false; };
  const zo = zona(s0 + 20), metti = (s, u, t, k) => { const x = centro(s) + u, z = -s, o = { x, z, y: altezza(x, z), s, u, r: t === 'a' ? 0.42 * k : 0.95 * k, k, a: r() * TAU, q: r() }; (t === 'a' ? c.alberi : c.sassi).push(o); };
  // on the run
  const nA = [0, 6, 0, s0 < 3560 ? 3 : 0][zo], nS = [2, 0, 2, s0 < 3500 ? 1 : 0][zo]; if (s0 > 90) { for (let n = 0; n < nA; n++) { const s = s0 + r() * PASSO, w = larga(s), u = (r() * 2 - 1) * (w - 1); if (!vicino(s, u, 1.8) && Math.abs(u) > 2.6) metti(s, u, 'a', 0.85 + r() * 0.5); } for (let n = 0; n < nS; n++) { const s = s0 + r() * PASSO, w = larga(s), u = (r() * 2 - 1) * (w - 1); if ((s < GROTTA[0] - 20 || s > GROTTA[1] + 12) && !vicino(s, u, 2.2) && Math.abs(u) > 3.4) metti(s, u, 's', 0.7 + r() * 0.9); } }
  // beside it
  const nB = [0, 30, 0, 26][zo], nC = [3, 1, 5, 2][zo]; for (let n = 0; n < nB; n++) { const s = s0 + r() * PASSO, w = larga(s), l = r() < 0.5 ? -1 : 1, u = l * (w + 1.5 + r() ** 1.5 * 62); if (!vicino(s, u, 1)) metti(s, u, 'a', 0.9 + r() * 0.8); } for (let n = 0; n < nC; n++) { const s = s0 + r() * PASSO, w = larga(s), l = r() < 0.5 ? -1 : 1, u = l * (w + (zo ? 5 : 1) + r() * (zo ? 40 : 4)); if (!vicino(s, u, 2)) metti(s, u, 's', 1.2 + r() * 2.4); }
  // the golden flakes: a line that knows the way, and an arc over every jump
  for (const j of SALTI) if (Math.floor(j.s / PASSO) === i) for (let n = 0; n < 6; n++) { const s = j.s + 3 + n * 4.2, x = centro(j.s) + j.u, y = quota(j.s) + j.h + 2.2 + n * 1.0 - n * n * 0.42; c.fiocchi.push({ x: x + Math.sin(rotta(j.s)) * (s - j.s), y: Math.max(y, altezza(x, -s) + 1.2), z: -s, k: 1 }); }
  if (i % 3 === 1 && s0 > 60 && s0 < 3650) { const f = r() * TAU, am = Math.min(9, larga(s0) * 0.45); for (let n = 0; n < 7; n++) { const s = s0 + n * 5.4, u = Math.sin(f + n * 0.42) * am, x = centro(s) + u; if (c.alberi.some((q) => hyp(q.x - x, q.z + s) < 1.6) || c.sassi.some((q) => hyp(q.x - x, q.z + s) < 2)) continue; if (CREPE.some((k) => s > k.s - 2 && s < k.s + k.l + 1)) continue; c.fiocchi.push({ x, y: altezza(x, -s) + 0.95, z: -s, k: 0 }); } }
  return c;
}
export const vicini = (s, f) => { const i = Math.floor(s / PASSO); for (let k = i - 1; k <= i + 1; k++) f(cella(k)); };
for (const b of BINARI) { const p = ([s, u, h]) => { const x = centro(s) + u; return V(x, altezza(x, -s) + h, -s); }; b.p = p(b.a); b.q = p(b.b); b.d = b.q.clone().sub(b.p); b.l = b.d.length(); b.d.divideScalar(b.l); }

// ---------------------------------------------------------------- the board
export class Discesa {
  constructor(ev = () => {}, o = {}) { this.ev = ev; this.p = V(); this.v = V(); this.n = V(0, 1, 0); this.gara = !!o.gara; this.preso = new Set(); this.punti = 0; this.brio = 0.35; this.lettere = RIFUGI.map(() => 0); this.t = 0; this.moltT = 0; this.molt = 1; this.migliore = 0; this.cadute = 0; this.metti(PORTE[0], 7); }
  metti(s, v = 9) { const x = centro(s); this.a = rotta(s); this.p.set(x, altezza(x, -s), -s); this.v.set(Math.sin(this.a) * v, 0, -Math.cos(this.a) * v); this.terra = true; this.vy = 0; this.aria = 0; this.giro = 0; this.vg = 0; this.capr = 0; this.vc = 0; this.presa = 0; this.sw = false; this.car = 0; this.cad = 0; this.bin = null; this.lean = 0; this.spazzola = 0; this.fermoT = 0; this.porta = PORTE.filter((q) => q <= s + 1).pop() ?? PORTE[0]; this.zo = zona(s); this.sp = s; if (this.val) this.val.s = s - 70; this.n.set(0, 1, 0); }
  get s() { return -this.p.z; } get vel() { return hyp(this.v.x, this.v.z); }
  grad(x, z) { const e = 0.6; return [(altezza(x + e, z) - altezza(x - e, z)) / (2 * e), (altezza(x, z + e) - altezza(x, z - e)) / (2 * e)]; }
  cadi(perche) { if (this.cad > 0) return; this.cad = 1.35; this.cadute++; this.molt = 1; this.moltT = 0; this.giro = this.capr = this.vg = this.vc = 0; this.presa = 0; this.bin = null; this.v.multiplyScalar(0.35); this.ev('caduta', perche); }
  torna() { this.metti(this.porta, 10); this.ev('torna'); }
  segna(nome, n) { const k = Math.round(n * this.molt); this.punti += k; this.migliore = Math.max(this.migliore, k); this.brio = Math.min(1, this.brio + n / 1500); this.ev('trucco', { nome, n: k, molt: this.molt }); this.molt = Math.min(5, this.molt + 1); this.moltT = 5; }
  // the letter: to the next hut, if it is near enough
  bersaglio() { const s = this.s; let b = null; for (let i = 0; i < RIFUGI.length; i++) { const d = RIFUGI[i].s - s; if (!this.lettere[i] && d > -7 && d < 58 && (!b || d < b.d)) b = { i, r: RIFUGI[i], d }; } return b; }
  lancia() { const b = this.bersaglio(); if (!b || this.cad > 0) return null; const q = Math.abs(b.d - 14) < 9 ? 3 : b.d < 36 ? 2 : 1; this.lettere[b.i] = q; const n = [0, 100, 200, 350][q] * (this.terra ? 1 : 2); this.segna((this.terra ? '' : 'Posta aerea: ') + ['', 'sul tetto', 'nella neve davanti', 'dritta nella buca'][q], n); this.ev('lettera', { ...b, q, aria: !this.terra }); return b; }
  passo(dt, c = {}) {
    const n = Math.max(1, Math.ceil(dt / 0.0125)), h = dt / n; for (let i = 0; i < n; i++) this.mini(h, c, i === 0); const s = this.s; this.t += dt; if (this.moltT > 0) { this.moltT -= dt; if (this.moltT <= 0) { this.molt = 1; this.ev('serie'); } }
    for (const q of PORTE) if (this.sp < q && s >= q) { this.porta = q; this.ev('porta', q); } const zo = zona(s); if (zo > this.zo) { this.zo = zo; this.ev('zona', zo); } RIFUGI.forEach((r, i) => { if (!this.lettere[i] && this.sp < r.s + 7 && s >= r.s + 7) { this.lettere[i] = -1; this.ev('persa', { i, r }); } }); if (this.sp < FINE && s >= FINE) this.ev('fine'); this.sp = Math.max(this.sp, s);
    if (zo === 3 && !this.val) { this.val = { s: s - 95, v: 16, d: 95 }; this.ev('sveglia'); } if (this.val && !this.val.ferma) { const W = this.val, d = s - W.s, ultima = !this.gara && s > 3640, tv = clamp(this.vel * 0.55 + 9 + (d - (ultima ? 26 : 40)) * 0.3, 11, 40); W.v = damp(W.v, tv, 2, dt); W.s += W.v * dt; W.d = s - W.s; if (ultima && W.d < 9) { W.s = s - 9; W.d = 9; } if (W.d < 3 && !ultima) { this.ev('presa'); W.s = s - 70; } }
    // at the bottom the only way on is to stop
    if (!this.gara && s > 3700 && this.terra && !this.cad) { this.fermoT = this.vel < 2.2 ? this.fermoT + dt : 0; if (this.fermoT > 0.5 && !this.ferma) { this.ferma = true; this.ev('ferma'); } }
  }
  mini(dt, c, primo) {
    const p = this.p, v = this.v; let st = clamp(c.x || 0, -1, 1), su = clamp(c.y || 0, -1, 1), mano = !!c.presa; if (this.ferma) { v.multiplyScalar(Math.exp(-dt * 6)); st = su = 0; }
    if (this.cad > 0) { this.cad -= dt; st = su = 0; mano = false; if (this.cad <= 0) { this.cad = 0; this.a = rotta(this.s); const k = Math.max(6, this.vel); v.set(Math.sin(this.a) * k, 0, -Math.cos(this.a) * k); this.ev('su'); } }
    if (c.salta && this.cad <= 0) this.car = Math.min(1, this.car + dt / 0.55); const lascia = primo && c.lascia && this.cad <= 0;
    if (this.bin) return this.scivola(dt, st, lascia);
    if (this.terra) {
      const [gx, gz] = this.grad(p.x, p.z), k = 1 + gx * gx + gz * gz, y0 = altezza(p.x, p.z), ice = terreno(this.s), fr = su < 0 && this.cad <= 0; let vel = this.vel; const g = 15.5; this.n.set(-gx, 1, -gz).normalize(); this.vn = 0;
      v.x -= g * gx / k * dt; v.z -= g * gz / k * dt;
      const gr = rotta(this.s); this.a += st * lerp(2.7, 1.3, clamp(vel / 30, 0, 1)) * (fr ? 1.3 : 1) * dt; if (!st) this.a += (gr - this.a) * (1 - Math.exp(-dt * 0.9)); this.a = clamp(this.a, gr - 1.45, gr + 1.45); this.lean = damp(this.lean, st * clamp(vel / 14, 0.3, 1), 7, dt);
      const fx = Math.sin(this.a), fz = -Math.cos(this.a); let vf = v.x * fx + v.z * fz, vs = v.x * -fz + v.z * fx; const pr = vs, grip = this.cad > 0 ? 0.6 : ice === 'ghiaccio' ? 2.6 : ice === 'misto' ? 4.4 : 6.2; vs *= Math.exp(-dt * grip); vf += Math.abs(pr - vs) * 0.8 * Math.sign(vf || 1); this.spazzola = Math.abs(pr - vs) / dt * 0.06 + (fr ? Math.min(3, vel * 0.16) : 0);
      vf -= (0.35 + vf * Math.abs(vf) * (su > 0 ? 0.0074 : 0.0112)) * dt; if (fr) vf -= Math.sign(vf) * Math.min(Math.abs(vf), (vf > 0 ? 13 : 6) * dt); else if (vf < 5 && !this.cad && !this.ferma) vf += 7 * dt; if (this.cad > 0) vf *= Math.exp(-dt * 0.9);
      this.spinge = c.spinta && this.brio > 0 && !this.cad; if (this.spinge) { vf += 13 * dt; this.brio = Math.max(0, this.brio - dt * 0.34); }
      v.x = fx * vf - fz * vs; v.z = fz * vf + fx * vs; vel = this.vel; if (vel > 42) { v.x *= 42 / vel; v.z *= 42 / vel; }
      const vy0 = this.vy; p.x += v.x * dt; p.z += v.z * dt; const y1 = altezza(p.x, p.z), vy = (y1 - y0) / dt; if (y1 - y0 > Math.max(0.7, vel * dt * 2.6)) { p.x -= v.x * dt; p.z -= v.z * dt; v.multiplyScalar(0.3); if (vel > 12) this.cadi('muro'); return; }
      let stacca = (vy0 - vy) / dt > 42 && vel > 7, sal = vy0; if (lascia && !this.cad) { const q = this.car; this.car = 0; stacca = true; const j = SALTI.find((o) => this.s > o.s - 4.5 && this.s < o.s + 1 && Math.abs(p.x - centro(this.s) - o.u) < o.w + 0.5); sal = Math.max(vy0, vy) + 5 + q * 4 + (j ? 1.8 : 0); this.ev('salto', { q, j: !!j }); }
      if (stacca) { this.terra = false; this.aria = 0; v.y = sal; p.y = Math.max(y1, y0 + sal * dt); this.giro = this.capr = 0; this.vg = this.vc = 0; this.presa = 0; this.ya = this.a; this.top = p.y; } else { this.vy = damp(vy0, vy, 40, dt); p.y = y1; if (!c.salta) this.car = 0; }
    } else {
      this.aria += dt; v.y -= G * dt; v.x += st * 3.2 * Math.cos(this.a) * dt; v.z += st * 3.2 * Math.sin(this.a) * dt; v.x *= 1 - 0.06 * dt; v.z *= 1 - 0.06 * dt; p.addScaledVector(v, dt); this.top = Math.max(this.top, p.y); this.lean = damp(this.lean, 0, 5, dt); this.spazzola = 0; const vivo = this.aria > 0.1 && !this.cad;
      this.vg = damp(this.vg, vivo ? st * 7.6 : 0, vivo && st ? 9 : 4, dt); this.vc = damp(this.vc, vivo ? su * 6.6 : 0, vivo && su ? 9 : 4, dt); this.giro += this.vg * dt; this.capr += this.vc * dt; if (vivo && mano) this.presa += dt; this.mano = vivo && mano;
      // close to a whole turn the body finds the rest by itself
      if (!st) { const q = Math.round(this.giro / PI) * PI; if (Math.abs(this.giro - q) < 1.25) this.giro = damp(this.giro, q, 5.5, dt); } if (!su) { const q = Math.round(this.capr / TAU) * TAU; if (Math.abs(this.capr - q) < 1.9) this.capr = damp(this.capr, q, 5.5, dt); }
      for (const b of BINARI) { const l = V1.copy(p).sub(b.p).dot(b.d); if (l < 0 || l > b.l - 1 || v.y > 1) continue; V2.copy(b.p).addScaledVector(b.d, l); if (hyp(p.x - V2.x, p.z - V2.z) < 1.3 && Math.abs(p.y - V2.y) < 0.6) { this.aggancia(b, l); return; } }
      const y = altezza(p.x, p.z); if (p.y <= y) { if (y - p.y > 6) { this.ev('baratro'); this.torna(); return; } this.atterra(y); }
    }
    if (this.terra) for (const b of BINARI) { const l = V1.copy(p).sub(b.p).dot(b.d); if (l < -0.5 || l > 4 || this.cad) continue; V2.copy(b.p).addScaledVector(b.d, Math.max(0, l)); if (hyp(p.x - V2.x, p.z - V2.z) < 0.9) { this.aggancia(b, Math.max(0, l)); return; } }
    this.urti(); if (Math.abs(p.x - centro(this.s)) > larga(this.s) + (this.s < 950 ? 16 : 34) || p.y < quota(this.s) - 13) { this.ev('baratro'); this.torna(); }
  }
  atterra(y) {
    const p = this.p, v = this.v, [gx, gz] = this.grad(p.x, p.z), n = V1.set(-gx, 1, -gz).normalize(), vn = v.dot(n); p.y = y; this.terra = true; const mg = Math.round(this.giro / PI), rg = Math.abs(this.giro - mg * PI), mc = Math.round(this.capr / TAU), rc = Math.abs(this.capr - mc * TAU), aria = this.aria, v0 = this.vel; v.addScaledVector(n, -vn); const vy = v.y, v1 = this.vel; if (v1 > v0 * 1.07) { v.x *= v0 * 1.07 / v1; v.z *= v0 * 1.07 / v1; } this.vy = vy; v.y = 0; this.car = 0; this.mano = false;
    if (this.cad > 0) { this.giro = this.capr = 0; return; } if (rc > 1.15 || rg > 1.2 || vn < -26) { this.ev('atterra', { vn, male: true }); return this.cadi(rc > 1.15 ? 'capriola' : rg > 1.2 ? 'giro' : 'botta'); }
    this.a = Math.atan2(v.x, -v.z); if (mg % 2) this.sw = !this.sw; const G2 = Math.abs(mg), C2 = Math.abs(mc), pres = this.presa > 0.25; let nome = '', k = 0; if (C2) { nome += C2 === 1 ? (mc > 0 ? 'Capriola' : 'Capriola all\'indietro') : C2 === 2 ? 'Doppia capriola' : 'Tripla capriola'; k += C2 * 300 + (C2 - 1) * 150; } if (G2) { nome += (nome ? ' con ' : '') + ['', 'mezzo giro', 'giro intero', 'giro e mezzo', 'doppio giro', 'due giri e mezzo'][Math.min(5, G2)]; k += G2 * 110; } if (pres) { nome += (nome ? ' e presa' : 'Presa di tavola'); k = (k || 90) * 1.4 + this.presa * 60; } if (!nome && aria > 1.25) { nome = 'Gran volo'; k = 60; } k += aria * 45;
    this.giro = this.capr = 0; this.ev('atterra', { vn, aria }); if (nome && aria > 0.35) { this.segna(nome[0].toUpperCase() + nome.slice(1), k); const f = 1 + Math.min(0.22, k / 3500); v.x *= f; v.z *= f; }
  }
  aggancia(b, l) { const cad = !this.terra; this.bin = b; this.bl = l; this.bt = 0; this.bv = Math.max(9, this.v.x * b.d.x + this.v.z * b.d.z); this.terra = false; if (cad && (Math.abs(this.capr - Math.round(this.capr / TAU) * TAU) > 1.2)) { this.bin = null; return this.cadi('capriola'); } this.bg = Math.round(this.giro / PI); this.giro = 0; this.capr = 0; this.ev('binario', b); }
  scivola(dt, st, lascia) {
    const b = this.bin; this.bt += dt; this.bv += 1.2 * dt; this.bl += this.bv * dt; this.lean = damp(this.lean, st * 0.5, 6, dt); this.punti += dt * 60 * this.molt; const via = (sal) => { this.bin = null; this.terra = false; this.aria = 0; this.a = Math.atan2(b.d.x, -b.d.z) + st * 0.1; this.v.set(b.d.x * this.bv, b.d.y * this.bv + sal, b.d.z * this.bv); this.giro = this.capr = this.vg = this.vc = this.presa = 0; this.top = this.p.y; this.car = 0; this.segna(b.t === 'tronco' ? 'Sul tronco' : b.t === 'ghiaccio' ? 'Sulla lama di ghiaccio' : 'Sulla cornice', 80 + this.bt * 160); };
    this.p.copy(b.p).addScaledVector(b.d, Math.min(b.l, this.bl)); this.v.copy(b.d).multiplyScalar(this.bv); this.vy = this.v.y; if (lascia) return via(5.5 + this.car * 3); if (this.bl >= b.l) via(2.4);
  }
  urti() {
    const p = this.p, v = this.v, vel = this.vel; vicini(this.s, (c) => { for (const L of [c.alberi, c.sassi]) for (const o of L) { const dx = p.x - o.x, dz = p.z - o.z, r = o.r + 0.38; if (dx * dx + dz * dz > r * r || p.y > o.y + (L === c.sassi ? o.k * 1.15 : 5 * o.k)) continue; const d = hyp(dx, dz) || 0.01, nx = dx / d, nz = dz / d, vn = v.x * nx + v.z * nz; p.x = o.x + nx * r; p.z = o.z + nz * r; if (vn < 0) { v.x -= vn * 1.25 * nx; v.z -= vn * 1.25 * nz; } if (vn < -8.5) { this.ev('urto', o); this.cadi(L === c.sassi ? 'sasso' : 'albero'); } else if (vn < -2) { this.ev('sfiora', o); this.a = Math.atan2(v.x, -v.z); } }
      for (const f of c.fiocchi) if (!this.preso.has(f) && hyp(p.x - f.x, p.z - f.z) < 1.7 && Math.abs(p.y + 0.9 - f.y) < 2.1) { this.preso.add(f); this.punti += 10 * this.molt; this.brio = Math.min(1, this.brio + 0.025); this.ev('fiocco', f); } }); void vel;
  }
}
const V1 = V(), V2 = V();
