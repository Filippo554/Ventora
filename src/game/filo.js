// The thread. Pure rules, no drawing: a wood above the clouds, six rays that leave the middle, and somebody hanging from a thread of
// silk. Everything that swings, bounces, climbs and slides in Il Bosco Sospeso is here, so that it can be tried without the game.
import { clamp, lerp, mulberry32 } from '../engine/noise.js';

const PI = Math.PI, TAU = PI * 2;
class P3 { constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; } set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; } copy(a) { return this.set(a.x, a.y, a.z); } clone() { return new P3(this.x, this.y, this.z); } get l() { return Math.hypot(this.x, this.y, this.z); } get h() { return Math.hypot(this.x, this.z); } }
export const FONDO = -62, NEBBIA = -74, CENTRO = 13, RETE = 34;
// the six rays: name, what one learns there, length, how high it ends, how far apart the bells hang
export const RAGGI = [
  { nome: 'Il Primo Filo', t: 'Tieni, oscilla, lascia', l: 330, y: 8, nota: 0, passo: 22 },
  { nome: 'I Cappelli', t: 'I funghi non reggono: lanciano', l: 370, y: 14, nota: 2, passo: 25 },
  { nome: 'Le Libellule', t: 'Qualcuno, lassù, dà un passaggio', l: 400, y: 22, nota: 4, passo: 24 },
  { nome: 'Il Respiro', t: 'Il bosco respira. Sali con lui', l: 330, y: 100, nota: 5, passo: 23 },
  { nome: 'I Rami Secchi', t: 'Non fermarti. Loro non reggono', l: 380, y: 16, nota: 7, passo: 22 },
  { nome: 'Il Tuffo', t: 'Giù, e poi ancora giù', l: 400, y: -36, nota: 9, passo: 24 },
];
export const N = RAGGI.length;
export const angolo = (k) => k * TAU / N + 0.3;
const liscio = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
// the line one follows along a ray: where the feet pass
export function via(k, u, o = {}) {
  const R = RAGGI[k], a = angolo(k), t = clamp(u / R.l, 0, 1), r = CENTRO + u, sp = Math.sin(t * PI), lat = sp * (Math.sin(u * 0.021 + k * 1.7) * 15) ; let y = lerp(0, R.y, liscio(t));
  if (k === 3) { const n = 3, q = t * n, i = Math.min(n - 1, Math.floor(q)); y = (i + liscio((q - i) * 2.2 - 0.6)) / n * R.y; } if (k === 5) y = R.y * liscio(t * 1.15); if (k === 1) y += Math.sin(t * PI * 4) * 4 * sp;
  o.x = Math.sin(a) * r + Math.cos(a) * lat; o.z = -Math.cos(a) * r + Math.sin(a) * lat; o.y = y; o.a = a; return o;
}
const A0 = {}, A1 = {};
export const verso = (k, u) => { const a = via(k, Math.max(0, u - 1), A0), b = via(k, u + 1, A1); return Math.atan2(b.x - a.x, -(b.z - a.z)); };
const lato = (k, u, d, dy = 0) => { const q = via(k, u, {}), a = verso(k, u); return { x: q.x + Math.cos(a) * d, y: q.y + dy, z: q.z + Math.sin(a) * d }; };

// everything one can touch, always the same
export function bosco() {
  const r = mulberry32(4711), W = { ganci: [], piani: [], tronchi: [], soffi: [], gocce: [], fili: [], capi: [], arrivi: [] };
  const tronco = (x, z, R, o = {}) => { const t = { x, z, r: R, ...o }; W.tronchi.push(t); return t; }, piano = (x, y, z, R, k, o = {}) => { const p = { x, y, z, r: R, k, i: W.piani.length, ...o }; W.piani.push(p); return p; }, gancio = (x, y, z, k, o = {}) => { const g = { x, y, z, k, i: W.ganci.length, x0: x, y0: y, z0: z, vx: 0, vy: 0, vz: 0, ...o }; W.ganci.push(g); return g; };
  W.casa = piano(0, 0, 0, CENTRO, 'casa'); tronco(0, 0, 5.2, { cima: -1.2, casa: true });
  // round the house there is room to swing: no trunk nearer than this
  const lontano = (q) => { const d = Math.hypot(q.x, q.z); if (d < 42) { q.x *= 42 / d; q.z *= 42 / d; } return q; };
  for (let k = 0; k < N; k++) {
    const R = RAGGI[k], a = angolo(k); W.capi.push({ k, x: Math.sin(a) * (CENTRO - 1.6), y: 1.1, z: -Math.cos(a) * (CENTRO - 1.6) }); let s = k % 2 ? 1 : -1; const soste = [];
    // resting places every so often, and the last one
    for (const f of k === 3 ? [0.33, 0.665] : [0.27, 0.52, 0.76]) { const u = R.l * f, q = lato(k, u, 0, -3), p = piano(q.x, q.y, q.z, 4.6, 'foglia', { ray: k, u, a: verso(k, u), sosta: true }); soste.push(u); const b = lato(k, u, s * 13.5); p.tr = tronco(b.x, b.z, 4 + r() * 1.6, { ray: k }); }
    { const q = via(k, R.l + 5, {}), e = piano(q.x + Math.sin(a) * 5, q.y, q.z - Math.cos(a) * 5, 8, 'nido', { ray: k, u: R.l, a, sosta: true }); W.arrivi.push(e); e.tr = tronco(e.x + Math.sin(a) * 10.5, e.z - Math.cos(a) * 10.5, 6.4, { ray: k, meta: true }); e.palo = { x: e.x + Math.sin(a) * 3.2, y: e.y + 1.6, z: e.z - Math.cos(a) * 3.2 }; }
    // the bells one hangs from: every one on a bough, every bough on a trunk
    let n = 0; for (let u = 9; u < R.l - 4; u += R.passo * (0.94 + r() * 0.12), n++) {
      s = -s; const fungo = k === 1 && n % 3 === 1, ali = k === 2 && n > 0 && n % 2 === 0, h = (k === 5 ? 19 : 21) + r() * 2.5, q = lato(k, u, s * (3.4 + r() * 1.6), h), v = verso(k, u); if (k === 3 && Math.abs((u / R.l * 3) % 1 - 0.5) < 0.12) q.y += 6;
      if (fungo) { const f = lato(k, u, s * 1.2, -6); piano(f.x, f.y, f.z, 4.4, 'fungo', { ray: k, u, a: v }); }
      const g = gancio(q.x, q.y + (fungo ? 9 : 0), q.z, ali ? 'libellula' : k === 4 && n % 3 ? 'secco' : 'campana', { ray: k, u, a: v, s }); if (ali) { g.f = r() * TAU; g.am = 9 + r() * 3; }
      if (!ali) { const b = lontano(lato(k, u + (r() - 0.5) * 6, s * (17 + r() * 5))); let near = W.tronchi.find((t) => t.ray === k && Math.hypot(t.x - b.x, t.z - b.z) < 9); near ||= tronco(b.x, b.z, 2.6 + r() * 2.6, { ray: k }); g.tr = near; } else if (n % 4 === 0) { const b = lontano(lato(k, u, -s * (19 + r() * 5))); tronco(b.x, b.z, 3 + r() * 2, { ray: k }); }
      // drops of dew on the arc one would draw
      for (let j = -2; j <= 2; j++) { const e = j / 2, d = lato(k, clamp(u + e * 8, 2, R.l), s * 2.2 * (1 - Math.abs(e)), 1.6 + e * e * 5.4); if (soste.every((o) => Math.abs(o - (u + e * 8)) > 6)) W.gocce.push({ ...d, k, i: W.gocce.length }); }
    }
    if (k === 3) for (const f of [0.18, 0.51, 0.84]) { const q = via(k, R.l * f, {}); W.soffi.push({ x: q.x, z: q.z, r: 6.5, y0: q.y - 16, y1: q.y + 24, f: 34 }); }
  }
  // around the house: eight bells in a ring, for the last act
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.12; gancio(Math.sin(a) * 25, 31 + (i % 2) * 2.5, -Math.cos(a) * 25, 'campana', { anello: true, a, ray: -1 }); }
  // the rest of the wood: far trunks, none of them in the way
  for (let i = 0, g = 0; i < 330 && g < 9000; g++) { const a = r() * TAU, d = 44 + Math.sqrt(r()) * 450, x = Math.sin(a) * d, z = -Math.cos(a) * d, R = 2.4 + r() * r() * 6; let ok = W.tronchi.every((t) => Math.hypot(t.x - x, t.z - z) > t.r + R + 9); if (ok) for (let k = 0; k < N && ok; k++) { const c = angolo(k), l = x * Math.sin(c) - z * Math.cos(c), w = Math.abs(x * Math.cos(c) + z * Math.sin(c)); if (l > 0 && l < RAGGI[k].l + 50 && w < 34 + R) ok = false; } if (!ok) continue; tronco(x, z, R, { sfondo: true }); i++; }
  return W;
}
// a strung thread, from the house to the far nest: it sags a little
export function corda(W, k, t, o = {}) { const c = W.capi[k], e = W.arrivi[k].palo, q = Math.sin(clamp(t, 0, 1) * PI); o.x = lerp(c.x, e.x, t); o.y = lerp(c.y + 0.6, e.y + 0.8, t) - q * 5; o.z = lerp(c.z, e.z, t); if (k === 3) o.y += 4 * q; return o; }

const G = 22, MAX = 34;
export class Filo {
  constructor(ev = () => {}) { this.ev = ev; this.W = bosco(); this.p = new P3(0, 0, 6); this.v = new P3(); this.t = 0; this.st = 'terra'; this.base = this.W.casa; this.yaw = 0; this.A = null; this.L = 0; this.capo = -1; this.tesi = new Array(N).fill(false); this.scia = []; this.presi = new Set(); this.muro = 0; this.fatti = 0; this.cadute = 0; this.sosta = this.W.casa; this.cresce = 0; this.stanco = 0; this.B = null; this.reteOn = false; }
  get vel() { return this.v.l; } get aria() { return this.st !== 'terra'; }
  metti(p, st = 'terra') { this.p.set(p.x, p.y, p.z); this.v.set(0, 0, 0); this.st = st; this.base = st === 'terra' ? this.sotto(this.p, 0.4) : null; this.A = null; this.cor = null; }
  sotto(p, h) { let b = null; for (const q of this.W.piani) if (Math.abs(p.y - q.y) < h && Math.hypot(p.x - q.x, p.z - q.z) < q.r) b = q; return b; }
  vista(x, y, z) { // nothing in between
    const p = this.p; for (const t of this.W.tronchi) { if (t.sfondo) continue; const top = t.cima ?? 1e9, dx = x - p.x, dz = z - p.z, l2 = dx * dx + dz * dz || 1e-6, u = clamp(((t.x - p.x) * dx + (t.z - p.z) * dz) / l2, 0, 1); if (Math.hypot(p.x + dx * u - t.x, p.z + dz * u - t.z) < t.r - 0.3 && p.y + 1 + (y - p.y - 1) * u < top) return false; } return true; }
  // the bell the thread would take: ahead, above, not too far; yaw is where one looks
  mira(yaw, pitch = 0) {
    const p = this.p, v = this.v, h = v.h, fx = Math.sin(yaw), fz = -Math.cos(yaw); let best = null, bs = -1e9; const mx = h > 6 ? lerp(fx, v.x / h, 0.35) : fx, mz = h > 6 ? lerp(fz, v.z / h, 0.35) : fz, m = Math.hypot(mx, mz) || 1;
    for (const a of this.W.ganci) { if (a.rotto > 0 || a === this.ult && this.t < this.ultT) continue; const dx = a.x - p.x, dy = a.y - p.y - 1, dz = a.z - p.z, d = Math.hypot(dx, dy, dz); if (d < 6 || d > 37 || dy < 3.5) continue; const o = Math.hypot(dx, dz) || 0.01, dot = o < 3 ? 0.4 : (dx * mx + dz * mz) / (o * m); if (dot < 0.15) continue; const s = dot * 2.2 - Math.abs(d - 21) / 15 - Math.abs(Math.atan2(dy, o) - 0.9 - pitch * 0.5) * 0.5; if (s > bs && this.vista(a.x, a.y, a.z)) { bs = s; best = a; } }
    return best;
  }
  // where a pull would land: a resting place in front, or the bell itself
  presa(yaw, pitch = 0) {
    const p = this.p, cp = Math.cos(pitch), fx = Math.sin(yaw) * cp, fy = Math.sin(pitch), fz = -Math.cos(yaw) * cp; let best = null, bs = 0.72; const prova = (x, y, z, o, k) => { const dx = x - p.x, dy = y - p.y - 1, dz = z - p.z, d = Math.hypot(dx, dy, dz); if (d < 5 || d > 40) return; const s = (dx * fx + dy * fy + dz * fz) / d + k; if (s > bs && this.vista(x, y, z)) { bs = s; best = { x, y, z, ...o }; } };
    for (const q of this.W.piani) if (q !== this.base && q.k !== 'fungo') { const d = Math.hypot(p.x - q.x, p.z - q.z) || 1, k = Math.min(1, (q.r - 1.6) / d); prova(q.x + (p.x - q.x) * k, q.y + 0.1, q.z + (p.z - q.z) * k, { piano: q }, 0.04); } for (const a of this.W.ganci) if (!(a.rotto > 0)) prova(a.x, a.y - 1.4, a.z, { gancio: a }, -0.03); if (this.B?.capo) { const c = this.B.capo; prova(c.x, c.y, c.z, { bestia: true }, 0.22); } return best;
  }
  attacca(a) { if (!a) return false; const p = this.p, v = this.v, d = Math.hypot(a.x - p.x, a.y - p.y - 1.2, a.z - p.z); this.A = a; this.L = d; this.L1 = clamp(d * 0.88, 7, 30); this.st = 'filo'; this.base = null; this.ap = 0; this.fatti++; if (this.capo >= 0 && this.scia[this.scia.length - 1] !== a) this.scia.push(a); if (a.k === 'secco') a.resta = 1.7;
    // the pull turns the run instead of stopping it
    const nx = (p.x - a.x) / d, ny = (p.y + 1.2 - a.y) / d, nz = (p.z - a.z) / d, o = v.x * nx + v.y * ny + v.z * nz; if (o > 0) { const s = v.l; v.x -= nx * o; v.y -= ny * o; v.z -= nz * o; const n = v.l; if (n > 0.5) { const q = lerp(n, s, 0.85) / n; v.x *= q; v.y *= q; v.z *= q; } } this.ev('filo', a); return true; }
  lascia(salta) { const a = this.A, v = this.v; if (!a) return; this.A = null; this.ult = a; this.ultT = this.t + 0.7; this.st = 'aria'; this.volo = 0; if (v.y > -4) v.y += salta ? 7.5 : 4.2; const h = v.h; if (h > 3) { const q = Math.min(1.07, MAX / h); v.x *= q; v.z *= q; } this.ev('lascia', { a, v: v.l }); }
  salto(f = 11) { this.v.y = f; this.st = 'aria'; this.volo = 0; this.base = null; this.ev('salto'); }
  strappa(q) { if (!q) return false; this.T = q; this.st = 'strappo'; this.A = null; this.base = null; this.cor = null; this.stT = 0; this.ev('strappo', q); return true; }
  // sliding home along a thread already strung
  corri(k, t, d = -1) { this.cor = { k, t, d, v: 9 }; this.st = 'corda'; this.base = null; this.A = null; this.ev('corda', k); }
  vicina() { let b = null, bd = 3.2; const o = {}; for (let k = 0; k < N; k++) if (this.tesi[k]) for (let i = 0; i <= 60; i++) { corda(this.W, k, i / 60, o); const d = Math.hypot(o.x - this.p.x, o.y - this.p.y - 1.6, o.z - this.p.z); if (d < bd) { bd = d; b = { k, t: i / 60 }; } } return b; }
  torna(caduta) { const s = this.sosta; if (caduta) { this.cadute++; this.ev('caduta'); } this.p.set(s.x, s.y + 0.05, s.z); if (s === this.W.casa) { this.p.z += 7.5; } this.v.set(0, 0, 0); this.st = 'terra'; this.base = s; this.A = null; this.cor = null; if (this.capo >= 0) this.scia.length = Math.min(this.scia.length, this.sciaS || 0); this.ev('torna', s); }
  passo(dt, c = {}) { this.colpi = c; let n = Math.max(1, Math.ceil(dt / 0.009)); const h = dt / n; for (let i = 0; i < n; i++) { this.uno(h, c, i === 0); } }
  uno(dt, c, primo) {
    const p = this.p, v = this.v, W = this.W; this.t += dt; const wx = c.x || 0, wz = c.z || 0, wl = Math.hypot(wx, wz); this.muro = Math.max(0, this.muro - dt);
    for (const a of W.ganci) { if (a.k === 'libellula') { const s = this.t * 0.62 + a.f, x0 = a.x, y0 = a.y, z0 = a.z; a.x = a.x0 + Math.sin(a.a) * Math.sin(s) * a.am; a.z = a.z0 - Math.cos(a.a) * Math.sin(s) * a.am; a.y = a.y0 + Math.sin(s * 2) * 1.6; if (a === this.A) { p.x += (a.x - x0) * 0.9; p.y += (a.y - y0) * 0.9; p.z += (a.z - z0) * 0.9; } a.vx = (a.x - x0) / dt; a.vz = (a.z - z0) / dt; } if (a.rotto > 0) a.rotto -= dt; else if (a.resta > 0 && a === this.A) { a.resta -= dt; if (a.resta <= 0) { a.rotto = 7; this.lascia(false); this.ev('crac', a); } } }
    if (primo && c.torna && this.st !== 'terra') return this.torna(false);
    if (primo && c.strappo && this.st !== 'strappo') { const k = this.st === 'terra' && this.base?.k === 'nido' && this.tesi[this.base.ray] ? this.base.ray : -1; if (k >= 0) return this.corri(k, 0.985, -1); if (this.strappa(c.mira2)) return; }
    if (this.st === 'terra') {
      const b = this.base, sp = 8.2, k = 1 - Math.exp(-dt * 11); v.x = lerp(v.x, wx * sp, k); v.z = lerp(v.z, wz * sp, k); v.y = 0; p.x += v.x * dt; p.z += v.z * dt; if (b) p.y = b.y; if (b?.sosta || b === W.casa) { if (this.sosta !== b || this.sciaS !== this.scia.length) { this.sosta = b; this.sciaS = this.scia.length; } }
      if (primo && c.salta) this.salto(11.5); else if (!b || Math.hypot(p.x - b.x, p.z - b.z) > b.r + 0.25) { this.st = 'aria'; this.volo = 0; this.base = null; } else this.urti();
    } else if (this.st === 'filo') {
      const a = this.A; this.ap += dt; this.L = Math.max(this.L1, this.L - dt * 9); v.y -= G * dt; const dx = p.x - a.x, dy = p.y + 1.2 - a.y, dz = p.z - a.z, d = Math.hypot(dx, dy, dz) || 1e-3, nx = dx / d, ny = dy / d, nz = dz / d;
      if (wl > 0.1) { const o = wx * nx + wz * nz, f = 9.5; v.x += (wx - nx * o) * f * dt; v.y -= ny * o * f * dt; v.z += (wz - nz * o) * f * dt; } { const f = 1 - 0.035 * dt; v.x *= f; v.y *= f; v.z *= f; }
      if (d > this.L) { const o = v.x * nx + v.y * ny + v.z * nz; if (o > 0) { v.x -= nx * o; v.y -= ny * o; v.z -= nz * o; } const e = d - this.L; p.x -= nx * e; p.y -= ny * e; p.z -= nz * e; } p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt; this.frena(); this.urti(); this.tocca(v.y);
      if (this.st === 'filo' && (!c.filo || (primo && c.salta && this.ap > 0.12))) this.lascia(c.salta); if (this.st === 'filo' && p.y > a.y + 1) this.lascia(false);
    } else if (this.st === 'aria') {
      this.volo = (this.volo || 0) + dt; v.y -= (v.y > 0 ? 18 : 23) * dt; if (v.y < -34) v.y = -34; if (wl > 0.1) { const f = 13; v.x += wx * f * dt; v.z += wz * f * dt; const h = v.h, m = Math.max(this.vm || 0, 13); if (h > m) { v.x *= lerp(1, m / h, dt * 1.4); v.z *= lerp(1, m / h, dt * 1.4); } }
      for (const s of W.soffi) if (p.y > s.y0 && p.y < s.y1 && Math.hypot(p.x - s.x, p.z - s.z) < s.r) { v.y += (s.f + (v.y < 0 ? 26 : 0)) * dt; if (v.y > 19) v.y = 19; this.sof = this.t; }
      p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt; this.frena(); this.urti(); if (primo && c.salta && this.muro > 0) { v.x = this.mx * 10 + v.x * 0.4; v.z = this.mz * 10 + v.z * 0.4; v.y = 12.5; this.muro = 0; this.ev('muro'); } this.tocca(v.y);
      if (this.st === 'aria' && c.filo) { const q = c.nuovo ? this.vicina() : null; if (q) { const o = corda(W, q.k, Math.max(0, q.t - 0.02), {}), o2 = corda(W, q.k, Math.min(1, q.t + 0.02), {}); this.corri(q.k, q.t, (o2.x - o.x) * v.x + (o2.z - o.z) * v.z > 2 ? 1 : -1); } else if (c.mira && (this.volo > 0.1 || c.nuovo)) this.attacca(c.mira); }
    } else if (this.st === 'strappo') {
      const q = this.T; this.stT += dt; if (q.bestia && this.B?.capo) { q.x = this.B.capo.x; q.y = this.B.capo.y; q.z = this.B.capo.z; } if (q.gancio) { q.x = q.gancio.x; q.y = q.gancio.y - 1.4; q.z = q.gancio.z; } const dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, d = Math.hypot(dx, dy, dz), s = Math.min(36, 14 + this.stT * 90); v.set(dx / d * s, dy / d * s, dz / d * s);
      if (d < s * dt + 0.5 || this.stT > 2.4) { if (q.piano) { p.set(q.x, q.y, q.z); v.set(0, 0, 0); this.st = 'aria'; this.tocca(-1); if (this.st !== 'terra') { this.st = 'terra'; this.base = q.piano; p.y = q.piano.y; } this.ev('posa', q.piano); } else if (q.bestia) { this.st = 'aria'; this.volo = 0; v.set(-dx / d * 6, 13, -dz / d * 6); this.ev('capo'); } else { const o = Math.hypot(dx, dz) || 1; this.st = 'aria'; this.volo = 0; this.ult = q.gancio; this.ultT = this.t + 0.5; v.set(dx / o * 14 * Math.min(1, o), 13.5, dz / o * 14 * Math.min(1, o)); this.ev('balzo'); } } else { p.x += v.x * dt; p.y += v.y * dt; p.z += v.z * dt; }
    } else if (this.st === 'corda') {
      const q = this.cor, a = corda(W, q.k, clamp(q.t - 0.01, 0, 1), A0), b = corda(W, q.k, clamp(q.t + 0.01, 0, 1), A1), l = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) || 1, i = (b.y - a.y) / l * q.d; q.v = clamp(q.v + (11 - i * 16) * dt, 8, 40); q.t += q.d * q.v * dt * 0.02 / l * (q.t < 0.01 || q.t > 0.99 ? 0.5 : 1); const o = corda(W, q.k, clamp(q.t, 0, 1), A0); v.set((b.x - a.x) / l * q.d * q.v, (b.y - a.y) / l * q.d * q.v, (b.z - a.z) / l * q.d * q.v); p.set(o.x, o.y - 1.7, o.z);
      if (primo && c.salta) { this.st = 'aria'; this.volo = 0; this.cor = null; v.y = Math.max(v.y, 0) + 9; this.ev('salto'); } else if (q.t <= 0.02 && q.d < 0 || q.t >= 0.98 && q.d > 0) { { const e = q.d < 0 ? W.casa : W.arrivi[q.k], h = Math.hypot(p.x - e.x, p.z - e.z) || 1, m = Math.min(1, (e.r - 2.4) / h); p.set(e.x + (p.x - e.x) * m, Math.max(p.y, e.y + 0.3), e.z + (p.z - e.z) * m); } this.cor = null; this.st = 'aria'; this.volo = 0; v.x *= 0.28; v.z *= 0.28; v.y = 6; this.ev('finecorda', q.k); }
    }
    this.vm = this.st === 'filo' ? v.h : Math.max(13, (this.vm || 0) - dt * 2); for (const g of W.gocce) if (!this.presi.has(g.i) && Math.abs(g.y - p.y - 1) < 4.2 && Math.hypot(g.x - p.x, g.z - p.z) < 3.8) { this.presi.add(g.i); this.ev('goccia', g); }
    if (this.st === 'terra') { if (this.capo < 0 && !this.quieto) { for (const q of W.capi) if (!this.tesi[q.k] && this.base === W.casa && Math.hypot(q.x - p.x, q.z - p.z) < 1.7) { this.capo = q.k; this.scia = []; this.sciaS = 0; this.ev('prende', q.k); break; } } else if (this.capo >= 0 && this.base === W.arrivi[this.capo]) { const k = this.capo; this.tesi[k] = true; this.capo = -1; this.ev('teso', k); } else if (this.capo >= 0 && this.base === W.casa) for (const q of W.capi) if (!this.tesi[q.k] && q.k !== this.capo && Math.hypot(q.x - p.x, q.z - p.z) < 1.3) { this.capo = q.k; this.scia = []; this.sciaS = 0; this.ev('prende', q.k); break; } }
    if (this.B) this.B.passo(dt, this); if (p.y < FONDO) this.torna(true);
  }
  frena() { const v = this.v, l = v.l; if (l > MAX) { const q = MAX / l; v.x *= q; v.y *= q; v.z *= q; } }
  urti() { const p = this.p, v = this.v; for (const t of this.W.tronchi) { if (t.cima != null && p.y > t.cima - 0.6) continue; const dx = p.x - t.x, dz = p.z - t.z, d = Math.hypot(dx, dz), R = t.r + 0.55; if (d >= R) continue; const nx = dx / (d || 1), nz = dz / (d || 1), o = v.x * nx + v.z * nz; p.x = t.x + nx * R; p.z = t.z + nz * R; if (o < 0) { const s = v.h; v.x -= nx * o; v.z -= nz * o; const n = v.h; if (n > 1) { const q = lerp(n, s, 0.55) / n; v.x *= q; v.z *= q; } if (-o > 5 && this.st !== 'terra') { v.y += Math.min(4, -o * 0.25); this.ev('urto', { o: -o, x: p.x, y: p.y, z: p.z }); } } this.muro = 0.35; this.mx = nx; this.mz = nz; } }
  tocca(vy) { const p = this.p, v = this.v; if (vy > 0.5) return; if (this.reteOn && p.y < -0.4 && p.y > -4 && p.h < RETE && p.h > CENTRO - 1) { p.y = -0.4; const q = Math.min(18, Math.max(12.5, -v.y * 0.7)); if (this.st === 'filo') { if (v.y < 0) v.y = 3; return; } this.st = 'aria'; this.volo = 0; this.A = null; this.ev('rete', { v: v.y }); v.y = q; return; } for (const b of this.W.piani) { if (p.y > b.y + 0.02 || p.y < b.y - 1.15 || Math.hypot(p.x - b.x, p.z - b.z) > b.r) continue; if (this.st === 'filo' && b.k !== 'fungo') { if (v.h > 9) { p.y = b.y + 0.03; if (v.y < 0) v.y = 0; return; } this.A = null; } p.y = b.y; if (b.k === 'fungo') { this.A = null; this.st = 'aria'; this.volo = 0; v.y = 25; const h = v.h || 1, q = Math.max(1, 11 / h); if (h > 3) { v.x *= q; v.z *= q; } this.ev('fungo', b); return; } this.st = 'terra'; this.base = b; this.cor = null; this.ev('terra', { b, vy: v.y }); v.y = 0; return; } }
}

// Il Cervo Volante. He is not to be tied up: he is to be untied. Three turns of an old thread hold his wings shut since he was small;
// Arin takes the loose end and goes round him, the right way, until each one comes off.
export const GIRI = 2.25, SCATTI = [1, -1, 1];
export class Cervo {
  constructor(ev = () => {}) { this.ev = ev; this.yaw = 0; this.n = 0; this.avv = 0; this.tiene = false; this.st = 'calmo'; this.t = 0; this.q = 2.5; this.onda = -1; this.capo = { x: 0, y: 15, z: 0 }; this.y = 0; this.colpi = 0; this.posaCapo(); }
  get dir() { return SCATTI[Math.min(2, this.n)]; } get finito() { return this.n >= 3; }
  posaCapo() { const a = this.yaw + PI + 0.35 * this.dir, r = 6.6; this.capo.x = Math.sin(a) * r; this.capo.z = -Math.cos(a) * r; this.capo.y = 12.6 + this.y; }
  passo(dt, F) {
    if (this.fermo || this.finito) return; const p = F.p, d = p.h, a = Math.atan2(p.x, -p.z); this.t += dt; let e = a - this.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); const gira = this.st === 'calmo' ? 0.5 + this.n * 0.13 : this.st === 'carica' ? 0.75 : 0; this.yaw += clamp(e, -gira * dt, gira * dt); this.posaCapo();
    // the body: one slides off it
    if (p.y > 5 && p.y < 15 && d < 6.4 && F.st !== 'strappo') { const q = d || 1; p.x *= 6.4 / q; p.z *= 6.4 / q; const o = (F.v.x * p.x + F.v.z * p.z) / 6.4; if (o < 0) { F.v.x -= p.x / 6.4 * o; F.v.z -= p.z / 6.4 * o; } }
    if (this.tiene) { let g = a - this.a0; g = Math.atan2(Math.sin(g), Math.cos(g)); this.a0 = a; if (d > 7) { this.avv = Math.max(0, this.avv + g * this.dir / TAU); if (g * this.dir < -0.002) this.storto = (this.storto || 0) + dt; else this.storto = 0; } if (this.avv >= GIRI) { this.n++; this.avv = 0; this.tiene = false; this.st = 'libero'; this.q = 4.2; this.onda = -1; this.ev('giro', this.n); if (this.finito) return; } }
    this.q -= dt; if (this.q <= 0) this.muta(e); if (this.onda >= 0) { const o0 = this.onda; this.onda += dt * 17; if (d > o0 - 0.6 && d < this.onda + 0.6 && p.y < 2.2) this.colpisci(F, 'onda', 9); if (this.onda > RETE + 4) this.onda = -1; }
    if (this.st === 'falcia') { const s = this.sw = (this.sw || 0) + dt * 5.2; let u = a - (this.yaw + (-1.15 + s) * this.vs); u = Math.atan2(Math.sin(u), Math.cos(u)); if (Math.abs(u) < 0.32 && d > 7 && d < 24 && p.y < 15 && p.y > 1) this.colpisci(F, 'corna', 15); }
    if (this.st === 'ali') { const f = 15 * dt / (d || 1); F.v.x += p.x * f; F.v.z += p.z * f; }
  }
  muta(e) { const via = (st, q) => { this.st = st; this.q = q; this.ev(st); }; if (this.st === 'calmo') { this.colpi++; const k = this.n === 2 && this.colpi % 3 === 0 ? 'ali0' : this.colpi % 2 ? 'carica' : 'alza'; this.vs = e > 0 ? 1 : -1; return via(k, k === 'carica' ? 1.15 - this.n * 0.12 : 1); } if (this.st === 'carica') { this.sw = 0; return via('falcia', 0.45); } if (this.st === 'alza') { this.onda = 9; return via('pesta', 1.1); } if (this.st === 'ali0') return via('ali', 2.4); return via('calmo', 3.4 - this.n * 0.5); }
  colpisci(F, k, f) { if (this.inv > F.t) return; this.inv = F.t + 1.6; const p = F.p, d = p.h || 1; F.A = null; F.st = 'aria'; F.volo = 0; F.v.set(p.x / d * f, 11, p.z / d * f); if (this.tiene) { this.tiene = false; this.avv *= 0.6; } this.ev('colpo', k); }
  prendi(F) { if (this.tiene || this.finito) return; this.tiene = true; this.a0 = Math.atan2(F.p.x, -F.p.z); this.storto = 0; this.ev('tiene'); }
}
