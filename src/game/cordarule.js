// Two on a Rope: a climber on a wall, by numbers. Two hands that hold or let go, feet that look after themselves, a body that hangs, a rope that forgives.
import { clamp, mulberry32 } from '../engine/noise.js';
const S = Math.sin, K = Math.cos, hyp = Math.hypot, PI = Math.PI;
export const BR = 0.88, SP = 0.19, LARGO = 4.7, TE = 0.96; // how far an arm goes, half the shoulders, half the wall, shoulders when standing
// what each kind of hold costs to the fingers, every second
export const TIPI = { buona: 0.03, piccola: 0.1, bagnata: 0.075, viva: 0.05, fragile: 0.05, riposo: -0.4, cima: -0.5, luce: 0.045 };
// the pitches. mix: how often each kind; cen: where the route goes at a height 0..1; vuoto: stretches where the wall gives nothing
export const TIRI = [
  { id: 'scuola', nome: 'Il Primo Metro', h: 14, passo: 0.52, mix: { buona: 1 }, riposi: [7], cen: (u) => S(u * 5) * 1.3, chiodi: 4, extra: 0.9 },
  { id: 'fessura', nome: 'La Fessura', h: 21, passo: 0.56, mix: { buona: 0.5, piccola: 0.5 }, riposi: [5.5, 10.6, 15.8], cen: (u) => -2.6 + u * 5.2 + S(u * 9) * 0.5, chiodi: 4, extra: 0.5 },
  { id: 'nidi', nome: 'Le Case Lente', h: 23, passo: 0.56, mix: { buona: 0.4, viva: 0.6 }, riposi: [6.6, 12.6, 18], cen: (u) => S(u * 7 + 1) * 1.9, chiodi: 5, extra: 0.5 },
  { id: 'cascata', nome: 'Dietro l\'Acqua', h: 23, passo: 0.55, mix: { bagnata: 0.6, buona: 0.4 }, riposi: [4.4, 8.6, 12.8, 17.4], cen: (u) => S(u * 9) * 2.4, chiodi: 6, extra: 0.6, acqua: [[-1.6, 1.1, 0], [1.5, 1.1, 2.6]] },
  { id: 'tetto', nome: 'Il Soffitto', h: 22, passo: 0.56, mix: { buona: 0.5, piccola: 0.15, fragile: 0.35 }, riposi: [6.4, 13.4, 17.4], cen: (u) => 1.8 - u * 3.4 + S(u * 9) * 0.8, chiodi: 6, extra: 0.5, tetto: [8, 12.4], salti: [10.2, 15.4] },
  { id: 'notte', nome: 'La Notte Appesa', h: 24, passo: 0.55, mix: { luce: 0.65, piccola: 0.1, buona: 0.25 }, riposi: [5.8, 11.6, 17.4], cen: (u) => S(u * 7 + 2.2) * 2.2, chiodi: 6, extra: 0.6, buio: 1 },
  { id: 'pendolo', nome: 'Il Pendolo', h: 24, passo: 0.56, mix: { buona: 0.6, piccola: 0.25, fragile: 0.15 }, riposi: [5.8, 15.4, 19.6], cen: (u) => (u < 0.48 ? -2 : 1.9) + S(u * 12) * 0.4, chiodi: 7, extra: 0.35, vento: 1, lancio: 10.6 },
  { id: 'specchio', nome: 'Lo Specchio', h: 14, sicura: true },
  { id: 'libera', nome: 'La Parete Libera', h: 400, passo: 0.57, mix: { buona: 0.5, piccola: 0.25, fragile: 0.13, viva: 0.12 }, riposi: [], cen: (u) => S(u * 90) * 2.1 + S(u * 37 + 1) * 1.2, chiodi: 0, extra: 0.4, libera: true },
];

const scegli = (m, r) => { let a = r; for (const k in m) if ((a -= m[k]) <= 0) return k; return Object.keys(m)[0]; };
// the holds of a pitch: first a route that goes, then something beside it
export function appigli(q, seme = 7) {
  const r = mulberry32(seme * 977 + q.id.length * 31), A = [], via = [], piu = (x, y, t, o = {}) => { const a = { i: A.length, x: clamp(x, -LARGO + 0.3, LARGO - 0.3), y, t, x0: 0, y0: y, f: r() * 6.28, rot: (r() - 0.5) * 0.7, sz: 0.85 + r() * 0.35, ...o }; a.x0 = a.x; A.push(a); return a; }, lon = (x, y, d) => A.every((a) => hyp(a.x - x, a.y - y) > d);
  let y = 1.55, x = q.cen(0), lato = -1, n = 0, rip = [...q.riposi], salti = [...(q.salti || [])], lan = q.lancio; if (q.libera) for (let k = 7; k < q.h; k += 7 + (k / 60)) rip.push(k);
  while (y < q.h - 0.5) {
    const u = y / q.h, cx = clamp(q.cen(u), -LARGO + 0.9, LARGO - 0.9); let t = n < 3 ? 'buona' : scegli(q.mix, r()), o = {}; if (rip.length && y >= rip[0]) { t = 'riposo'; rip.shift(); } if (t === 'viva') o = { am: 0.16 + r() * 0.16, fr: 0.25 + r() * 0.25 };
    const px = x + clamp(cx + lato * 0.31 - x, -0.64, 0.64) + (r() - 0.5) * 0.08, a = piu(px, y, t, o); via.push(a.i); x = a.x; lato = -lato; n++;
    if (salti.length && y >= salti[0]) { salti.shift(); a.t = 'buona'; const b = piu(x + 0.28, y + 0.04, 'buona'); via.push(b.i); y += 1.5; a.salto = b.salto = 1; } // a gap one has to jump
    else if (lan && y >= lan) { lan = 0; a.t = 'buona'; a.lancio = 1; x = 0.72; y -= 1.3; n = 0; lato = 1; } // the wall ends here, and goes on over there
    else y += q.passo * (0.86 + r() * 0.26);
  }
  const top = piu(clamp(x, -3, 3), q.h, 'cima'); via.push(top.i);
  // something beside the route: where to put the feet, where to change one's mind
  const m = Math.round(q.h * q.extra * 2.4), vu = (x, y) => (q.salti || []).some((s) => y > s + 0.2 && y < s + 1.5) || (q.lancio && x > -1.55 && x < 0.6 && y > q.lancio - 2.4 && y < q.lancio + 1.2); for (let i = 0; i < m; i++) { const yy = 0.4 + r() * (q.h - 1.2), xx = q.cen(yy / q.h) + (r() - 0.5) * 3.4; if (!vu(xx, yy) && lon(xx, yy, 0.4)) piu(xx, yy, r() < 0.5 ? 'piccola' : 'buona', { sec: 1 }); }
  for (const i of via.slice(0, -1)) { const a = A[i], yy = a.y - 0.78 + (r() - 0.5) * 0.1, xx = a.x + (r() - 0.5) * 0.3; if (yy > 0.25 && !vu(xx, yy) && lon(xx, yy, 0.3) && r() < 0.5) piu(xx, yy, 'piccola', { sec: 1 }); }
  // three pieces of shell, a little off the road
  const G = []; for (let k = 0; k < (q.libera ? 0 : 3); k++) { const a = A[via[Math.floor(via.length * (0.24 + k * 0.26))]], e = a.x > 0 ? -1 : 1, gx = clamp(a.x + e * (1.05 + r() * 0.25), -LARGO + 0.5, LARGO - 0.5), gy = a.y + 0.25; G.push({ x: gx, y: gy, si: false }); for (const d of [0.52, 0.02]) if (lon(gx - e * d, gy - 0.12 - d * 0.2, 0.3)) piu(gx - e * d, gy - 0.12 - d * 0.2, 'buona', { sec: 1 }); }
  return { A, via, G };
}

export class Scalata {
  constructor(q, seme = 7) {
    this.q = q; const W = appigli(q, seme); this.A = W.A; this.via = W.via; this.G = W.G; this.t = 0; this.st = 'terra'; const x = this.A[this.via[0]].x; this.p = { x, y: TE }; this.v = { x: 0, y: 0 }; this.x0 = x;
    this.mani = [-1, 1].map((e) => ({ e, x: x + e * 0.3, y: 0.62, h: -1, da: -1, va: false, forza: 1, mira: -1 })); this.piedi = [-1, 1].map((e) => ({ e, x: x + e * 0.15, y: 0.06, h: -1 }));
    this.chiodi = [{ x, y: 0.5, base: 1 }]; this.scorta = q.chiodi; this.L = 1; this.cadute = 0; this.fatto = false; this.eventi = []; this.alto = TE; this.raf = 0; this.px = x; this.py = 2; this.sost = 1; this.salti = 0; this.aria = 0;
  }
  di(e, o = {}) { this.eventi.push({ e, ...o }); }
  spalla(s, p = this.p) { return { x: p.x + this.mani[s].e * SP, y: p.y }; }
  get tiene() { return this.mani.filter((m) => m.h >= 0); } get ultimo() { return this.chiodi[this.chiodi.length - 1]; } get gusci() { return this.G.filter((g) => g.si).length; }
  tetto(y) { const t = this.q.tetto; return !!t && y > t[0] && y < t[1]; }
  buono(a) { return a && !(a.rotto > 0); }
  vicino(x, y, d, no = -1) { let b = -1, m = d; for (const a of this.A) { if (a.i === no || !this.buono(a)) continue; const k = hyp(a.x - x, a.y - y); if (k < m) { m = k; b = a.i; } } return b; }
  // jets of water: seconds to the next one, and whether it is pouring now
  getto(j) { const T = 5.2, u = (this.t + j[2]) % T; return u < 1.5 ? 1 : u > T - 1 ? -(u - T + 1) : 0; }
  sotto(x) { for (const j of this.q.acqua || []) if (Math.abs(x - j[0]) < j[1] && this.getto(j) > 0) return true; return false; }
  // m: which hands are asked to reach, px py: where. salta, chiodo, su -1..1, dond -1..1
  passo(dt, { m = [0, 0], px = this.px, py = this.py, salta = 0, chiodo = 0, su = 0, dond = 0 } = {}) {
    if (this.fatto) return; this.t += dt; this.px = px; this.py = py; const { p, v, mani } = this, q = this.q;
    for (const a of this.A) { if (a.t === 'viva') a.x = a.x0 + S(this.t * a.fr * 2 * PI * 0.5 + a.f) * a.am; if (a.rotto > 0 && (a.rotto -= dt) <= 0) { a.rotto = 0; a.uso = 0; } }
    // the hands
    mani.forEach((h, s) => {
      const o = mani[1 - s], sp = this.spalla(s), A = this.A[h.h]; if (h.h >= 0) { h.x = A.x; h.y = A.y; if (A.t === 'fragile') { A.uso = (A.uso || 0) + dt; if (A.uso > 1.6 && !A.avv) { A.avv = 1; this.di('scricchiola', { i: A.i }); } if (A.uso > 3.4) { A.rotto = 14; A.avv = 0; h.h = -1; this.di('rompe', { i: A.i }); } } }
      const vuole = !!m[s], libero = o.h >= 0 || this.st === 'terra' || this.st === 'corda';
      if (vuole && !h.va && libero && this.st !== 'salto' && this.st !== 'caduta') { h.va = true; h.da = h.h; h.h = -1; this.di('stacca', { s }); }
      if (h.va) { let dx = px - sp.x, dy = py - sp.y; const l = hyp(dx, dy); if (l > BR) { dx *= BR / l; dy *= BR / l; } const k = 1 - Math.exp(-dt * 10); h.x += (sp.x + dx - h.x) * k; h.y += (sp.y + dy - h.y) * k; h.mira = this.vicino(h.x, h.y, 0.26, o.h);
        if (!vuole) { h.va = false; if (h.mira >= 0) { h.h = h.mira; this.di('prende', { s, i: h.h, t: this.A[h.h].t }); } else if (h.da >= 0 && this.buono(this.A[h.da]) && hyp(this.A[h.da].x - sp.x, this.A[h.da].y - sp.y) < BR * 1.06) { h.h = h.da; this.di('torna', { s }); } h.mira = -1; }
      } else if (h.h < 0) { const k = 1 - Math.exp(-dt * 8); h.x += (sp.x + h.e * 0.14 - h.x) * k; h.y += (sp.y + (this.st === 'caduta' ? 0.45 : -0.42) - h.y) * k; h.mira = -1; }
    });
    const T = this.tiene, n = T.length; if (n && this.st !== 'parete') { if (this.st !== 'terra') this.di('ripresa'); this.st = 'parete'; } this.aria = this.st === 'salto' || this.st === 'caduta' ? this.aria + dt : 0;
    if (!n && this.st === 'parete') { const c = this.ultimo; if (p.y < TE + 0.12 && this.terraSotto()) this.st = 'terra'; else if (!this.calato) this.cade(); void c; }
    // the body
    if (this.st === 'parete') {
      let tx = 0, ty = 0; for (const h of T) { tx += h.x / n; ty += h.y / n; } ty -= n > 1 ? 0.5 : 0.64; if (n === 1) tx -= T[0].e * 0.1; const R = mani.find((h) => h.va); if (R) { let dx = px - tx, dy = py - ty; const l = hyp(dx, dy) || 1, k = Math.min(l, 0.62) / l; tx += dx * k; ty += dy * k; } else { ty += clamp((py - ty) * 0.14, -0.14, 0.2); tx += clamp((px - tx) * 0.1, -0.12, 0.12); }
      if (this.raf) tx += this.raf * 0.22; v.x += ((tx - p.x) * 70 - v.x * 13) * dt; v.y += ((ty - p.y) * 70 - v.y * 13) * dt; p.x += v.x * dt; p.y += v.y * dt;
      for (let k = 0; k < 4; k++) for (const h of T) { const sx = p.x + h.e * SP, dx = sx - h.x, dy = p.y - h.y, l = hyp(dx, dy); if (l > BR) { const c = (l - BR) / l; p.x -= dx * c; p.y -= dy * c; } } if (p.y < TE) { p.y = TE; v.y = Math.max(0, v.y); }
      if (salta) this.salta(px, py); else if (chiodo) this.pianta(); else if (su < 0 && hyp(this.ultimo.x - p.x, this.ultimo.y - p.y) < 1.7 && !this.ultimo.base) { mani.forEach((h) => { h.h = -1; h.va = false; }); this.st = 'corda'; this.L = Math.max(0.5, hyp(this.ultimo.x - p.x, this.ultimo.y - p.y) + 0.05); this.di('cala'); }
    } else if (this.st === 'terra') { const t = this.x0, k = clamp(px - p.x, -1, 1); v.x = mani.some((h) => h.va) ? k * 1.2 : 0; p.x = clamp(p.x + v.x * dt, t - 1.6, t + 1.6); p.y += (TE - p.y) * Math.min(1, dt * 10); v.y = 0; if (salta) this.salta(px, py); }
    else { // the air, or the rope
      v.y -= 9.4 * dt; if (this.st === 'corda') { v.x += dond * 3.6 * dt; if (su) { const o = this.L; this.L = clamp(this.L - su * 0.9 * dt, 0.45, 4.2); if (o !== this.L && (this.tir = (this.tir || 0) - dt) < 0) { this.tir = 0.42; this.di('tira'); } } const f = Math.exp(-dt * 0.22); v.x *= f; v.y *= f; } p.x += v.x * dt; p.y += v.y * dt; const c = this.ultimo;
      if (this.st !== 'salto') { const dx = p.x - c.x, dy = p.y - c.y, l = hyp(dx, dy); if (l > this.L) { const nx = dx / l, ny = dy / l; p.x = c.x + nx * this.L; p.y = c.y + ny * this.L; const w = v.x * nx + v.y * ny; if (w > 0) { v.x -= nx * w; v.y -= ny * w; if (this.st === 'caduta') { this.di('strappo', { f: w }); v.x *= 0.55; v.y *= 0.55; } } if (this.st === 'caduta') this.st = 'corda'; } }
      if (p.y < TE && v.y <= 0 && !this.q.libera) { p.y = TE; v.x = v.y = 0; this.st = 'terra'; mani.forEach((h) => { h.forza = Math.max(h.forza, 0.7); }); this.di('atterra'); }
      if (this.st === 'salto') { if (this.aria > 0.1) { const b = this.vicino(p.x + clamp(px - p.x, -0.5, 0.5), p.y + 0.45, 0.62, -1); if (b >= 0) { const a = this.A[b], s = a.x < p.x ? 0 : 1, h = mani[s]; h.h = b; h.x = a.x; h.y = a.y; const w = this.vicino(p.x + mani[1 - s].e * 0.25, p.y + 0.4, 0.5, b); if (w >= 0) { mani[1 - s].h = w; } this.st = 'parete'; v.x *= 0.3; v.y *= 0.3; this.di('acchiappa', { i: b }); } } if (this.st === 'salto' && (v.y < -3.4 || this.aria > 1.5)) this.cade(); }
    }
    if (q.libera && n === 2 && p.y - this.ultimo.y > 4) { this.chiodi.push({ x: p.x, y: p.y - 0.4 }); this.di('chiodo', { x: p.x, y: p.y - 0.4, suo: 1 }); }
    p.x = clamp(p.x, -LARGO + 0.1, LARGO - 0.1); this.alto = Math.max(this.alto, p.y); if (this.st !== 'corda') this.calato = false;
    // the feet: the nearest thing under them, or the bare wall, or nothing at all
    const te = this.tetto(p.y); let so = 0; this.piedi.forEach((f, s) => { const bx = p.x + f.e * 0.19, by = p.y - 0.8; let i = -1; if (this.st === 'parete' && !te) { i = f.h; const a = this.A[i]; if (!this.buono(a) || hyp(a.x - bx, a.y - by) > 0.42 || i === this.piedi[1 - s].h) i = this.vicino(bx, by, 0.34, this.piedi[1 - s].h); if (i >= 0 && mani.some((h) => h.h === i)) i = -1; } f.h = i; const a = this.A[i], gx = a ? a.x : bx, gy = a ? a.y + 0.05 : this.st === 'terra' ? 0.06 : by + (this.st === 'parete' && !te ? 0.08 : -0.05), k = 1 - Math.exp(-dt * 12); f.x += (gx - f.x) * k; f.y += (gy - f.y) * k; so += i >= 0 ? 1 : this.st === 'parete' && !te ? 0.35 : 0; }); this.sost = so / 2;
    // the strength of the fingers
    const rip = T.some((h) => ['riposo', 'cima'].includes(this.A[h.h]?.t)); mani.forEach((h) => { if (h.h < 0) { h.forza = Math.min(1, h.forza + dt * (this.st === 'terra' ? 0.8 : 0.3)); return; } const a = this.A[h.h]; let c = TIPI[a.t] * (T.length < 2 ? 1.7 : 1); if (c > 0) { c *= 1.35 - this.sost * 0.75; if (te) c *= 1.5; if (q.libera) c *= 1 + this.alto / 60; if (this.sotto(a.x)) { c = c * 3 + 0.1; this.bagna = this.t; } if (rip) c = -0.22; else if (a.t === 'buona' && T.length > 1 && this.sost > 0.9) c = -0.05; } h.forza = clamp(h.forza - c * dt, 0, 1); if (h.forza <= 0) { h.h = -1; h.forza = 0.12; this.di('scivola', { s: h.e > 0 ? 1 : 0 }); } });
    for (const g of this.G) if (!g.si && (mani.some((h) => hyp(h.x - g.x, h.y - g.y) < 0.34) || hyp(p.x - g.x, p.y - g.y) < 0.4)) { g.si = true; this.di('guscio', { x: g.x, y: g.y, n: this.gusci }); }
    if (q.vento) { const u = (this.t % 7.5) / 7.5, d = Math.floor(this.t / 7.5) % 2 ? 1 : -1; this.raf = u > 0.72 ? d * S((u - 0.72) / 0.28 * PI) : 0; if (this.st === 'corda') v.x += this.raf * 1.4 * dt; }
    if (T.some((h) => this.A[h.h]?.t === 'cima')) { this.fatto = true; this.di('cima'); } else if (q.libera && this.cadute && this.st === 'corda') { this.fatto = true; this.di('fine', { h: this.alto }); }
  }
  terraSotto() { return true; }
  salta(px, py) { const { p, v } = this, dx = px - p.x, dy = py - p.y, l = hyp(dx, dy) || 1, f = clamp(l * 3.1, 2.4, 5.6); if (this.mani.some((h) => h.h >= 0 && h.forza < 0.15)) return; this.mani.forEach((h) => { h.h = -1; h.va = false; h.forza = Math.max(0.05, h.forza - 0.1); }); v.x = dx / l * f * 0.8; v.y = Math.max(1.2, dy / l * f) + 1.0; this.st = 'salto'; this.aria = 0; this.salti++; this.di('salto'); }
  cade() { const c = this.ultimo; this.st = 'caduta'; this.cadute++; this.L = Math.max(0.9, hyp(c.x - this.p.x, c.y - this.p.y) + 0.12); this.mani.forEach((h) => { h.h = -1; h.va = false; }); this.di('cade', { n: this.cadute }); }
  pianta() { const { p } = this, c = this.ultimo; if (!this.scorta || this.tiene.length < 1) { this.di('niente'); return false; } if (hyp(c.x - p.x, c.y - p.y) < 0.9) { this.di('vicino'); return false; } this.scorta--; this.chiodi.push({ x: p.x, y: p.y + 0.12 }); this.di('chiodo', { x: p.x, y: p.y + 0.12 }); return true; }
  get stelle() { return 1 | (this.cadute === 0 ? 2 : 0) | (this.G.length && this.gusci === 3 ? 4 : 0); }
}

// the last pitch: it is the other one who climbs, and the rope is in our hands
export class Sicura {
  constructor(q) { this.q = q; this.t = 0; this.y = 0; this.lasco = 0.1; this.paura = 0; this.guarda = 0; this.pros = 4; this.fermo = 0; this.spaventi = 0; this.eventi = []; this.fatto = false; this.rnd = mulberry32(11); this.passoT = 0; this.cal = 1; }
  di(e, o = {}) { this.eventi.push({ e, ...o }); }
  // da: gives rope, prende: takes it in, parla: a word, at the right time
  passo(dt, { da = 0, prende = 0, parla = 0 } = {}) {
    if (this.fatto) return; this.t += dt; this.lasco = clamp(this.lasco + (da ? 0.62 : 0) * dt - (prende ? 0.62 : 0) * dt, -1, 1); const male = Math.max(0, Math.abs(this.lasco) - 0.34);
    if (this.guarda > 0) { this.guarda -= dt; this.paura = Math.min(1, this.paura + dt * 0.3); if (parla) { this.guarda = 0; this.pros = 5 + this.rnd() * 4; this.paura = Math.max(0, this.paura - 0.35); this.di('ascolta'); } else if (this.guarda <= 0) { this.pros = 4 + this.rnd() * 3; } } else if ((this.pros -= dt) <= 0) { this.guarda = 3.2; this.di('guarda'); }
    this.paura = clamp(this.paura + (male * 1.1 - 0.1) * dt, 0, 1); if (this.paura >= 1 && this.fermo <= 0) { this.fermo = 2.4; this.spaventi++; this.di('gela'); } if (this.fermo > 0) { this.fermo -= dt; this.y = Math.max(0, this.y - dt * 0.012); this.paura = Math.max(0.35, this.paura - dt * 0.28); return; }
    if (this.guarda > 0) return; const va = (1 - male * 1.6) * (1 - this.paura * 0.5); if (va > 0) { this.y = Math.min(1, this.y + dt * va / 42); this.lasco -= dt * va * 0.17 * (1 + 0.6 * S(this.t * 0.9)); if ((this.passoT -= dt * va) < 0) { this.passoT = 0.5; this.di('zampa'); } } if (this.y >= 1) { this.fatto = true; this.di('cima'); }
  }
  get stelle() { return 7; }
}

// someone who has climbed before: one hand, the other, a piton now and then, and a rest when the fingers burn
export class Alpinista {
  constructor(C, lento = 0.1) { this.C = C; this.lento = lento; this.k = 0; this.att = null; this.t = 0; this.fer = 0; }
  passo(dt) {
    const C = this.C, { p, mani, via, A, q } = C, o = { m: [0, 0], px: p.x, py: p.y + 0.3 }; this.t += dt; if (C.st === 'caduta' || C.st === 'salto') { this.att = null; const k = A[via[Math.min(via.length - 1, this.k)]]; return { ...o, px: k.x, py: k.y }; }
    while (this.k < via.length - 1 && mani.some((h) => h.h === via[this.k])) this.k++; const a = A[via[this.k]], da = A[via[this.k - 1]];
    if (C.st === 'corda') { if (da?.lancio || this.pend) { this.pend = 1; const b = [this.k, this.k + 1, this.k + 2, this.k + 3].map((i) => A[via[i]]).filter(Boolean); for (const e of b) for (let s = 0; s < 2; s++) { const z = C.spalla(s); if (hyp(e.x - z.x, e.y - z.y) < BR * 0.98) { o.m[s] = 1; o.px = e.x; o.py = e.y; if (C.mani[s].mira === e.i) { o.m[s] = 0; this.k = via.indexOf(e.i); } return o; } } o.su = C.L < 2.5 ? -1 : 0; o.dond = C.v.x > 0.02 ? 1 : C.v.x < -0.02 ? -1 : 1; return o; } o.su = 1; let j = C.vicino(p.x, p.y + 0.3, 0.9); if (j >= 0) { const e = A[j], s = e.x < p.x ? 0 : 1; o.m[s] = mani[s].mira === j ? 0 : 1; o.px = e.x; o.py = e.y; if (!o.m[s]) { this.k = Math.max(0, via.findIndex((i) => A[i].y > e.y - 0.3)); } } return o; }
    this.pend = 0; if (this.att) { const { s, i } = this.att, e = A[i]; o.px = e.x; o.py = e.y; this.att.t += dt; if ((mani[s].mira === i && this.att.t > this.lento * 0.7) || this.att.t > 1.6) { o.m[s] = 0; this.att = null; this.fer = this.lento; return o; } o.m[s] = 1; return o; }
    if ((this.fer -= dt) > 0) return o; const rip = C.tiene.some((h) => A[h.h].t === 'riposo'); if (rip && mani.some((h) => h.forza < 0.95)) return o;
    if (C.st === 'parete' && C.scorta && hyp(C.ultimo.x - p.x, C.ultimo.y - p.y) > (da?.lancio ? 0.92 : q.h / (q.chiodi + 1)) && !da?.salto) { this.fer = 0.3; return { ...o, chiodo: 1 }; }
    if (da?.lancio && C.st === 'parete' && a.x > da.x + 1.5) { if (!C.ultimo.base && hyp(C.ultimo.x - p.x, C.ultimo.y - p.y) < 1.6) return { ...o, su: -1 }; }
    // wait for the water to stop
    if (q.acqua && C.st === 'parete' && q.acqua.some((j) => Math.abs(a.x - j[0]) < j[1] && C.getto(j) !== 0) && !C.sotto(p.x) && mani.every((h) => h.forza > 0.3)) return o;
    const d = (s) => { const z = C.spalla(s); return hyp(a.x - z.x, a.y - z.y); }, lib = mani.findIndex((h) => h.h < 0); let s = lib >= 0 ? lib : mani[0].y < mani[1].y ? 0 : 1; if (a.y - p.y > 1.35 && C.st === 'parete' && C.tiene.length) { o.px = a.x; o.py = a.y + 0.35; return { ...o, salta: 1 }; } void d; this.att = { s, i: a.i, t: 0 }; o.m[s] = 1; o.px = a.x; o.py = a.y; return o;
  }
}
