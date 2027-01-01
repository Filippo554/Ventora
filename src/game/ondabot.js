// Somebody who can surf: used by the tests, and for the wave that rides by itself behind the title of each sea.
import { clamp } from '../engine/noise.js';
export class Pilota {
  constructor(o = {}) { this.giu = true; this.t = 0; this.o = { salta: 1, tubo: 1, ...o }; }
  pensa(T, C, d) {
    const L = T.M.L, i = { gira: 0, tuffa: false, frena: false, salta: false, mano: -1, gy: 0 }; this.t += d; if (T.cad > 0) return i; if (T.aria) { const a = T.aria, re = a.T - a.t, giro = a.T > 1.05 ? (a.T > 1.9 ? 4 : 2) : a.T > 0.8 ? 1 : 0, me = giro * Math.PI; if (a.tipo === 1 && a.ry < me - 0.25 && re > 0.2) i.gira = 1; if (a.tipo === 1 && re > 0.3) i.mano = this.k = ((this.k || 0) + (a.t < d * 1.5 ? 1 : 0)) % 3; return i; }
    const p = C?.cose.find((c) => c.k === 'persa' && c.x - T.x < 16 && c.x > T.x - 2), o = C?.cose.find((c) => c.k === 'galla' && Math.abs(c.x - T.x) < 3.2 && Math.abs(c.v - T.v) < 0.13 && !c.toc); if (o && T.scossa <= 0 && Math.hypot(c0(T, o)) < 4.2) { i.salta = true; return i; }
    let mira = null; if (p) mira = clamp((p.v - T.v) * 9, -0.9, 0.9); else if (T.x < L * 0.8 && this.o.tubo && T.x > 1) { mira = clamp((0.3 - T.v) * 7, -0.6, 0.6); if (T.x > L * 0.42) i.frena = T.w > T.M.cs * 0.9; else if (T.x < L * 0.2) i.tuffa = true; if (T.tubo > 4.2) { i.tuffa = true; i.frena = false; } } else { if (this.giu && T.v < 0.19) this.giu = false; if (!this.giu && T.v > 0.5) this.giu = !(this.o.salta && T.x > L * 0.9 && T.w > 8); if (T.v > 0.55) this.giu = true; mira = this.giu ? -1.0 : 1.15; if (T.x < L) i.tuffa = true; }
    if (T.x < 1) { i.tuffa = true; i.frena = false; mira = T.v > 0.3 ? -0.4 : 0.1; } i.gira = clamp((mira - T.th) * 3, -1, 1); return i;
  }
}
const c0 = (T, c) => c.x - T.x;
