// A cable car as it is: a box hung from one point. Whoever is inside tips it, and not by how big they are.
// th > 0: the right side is down.
import { CORSE, GENTE, SEDI } from './corse.js';
const S = Math.sin, cl = (v, a, b) => Math.min(b, Math.max(a, v)), W0 = 1.75, KT = 0.029, ZE = 0.17;
export const MAX = 0.39, BORDO = 3.2, VEL = 5.5;
export class Corsa {
  constructor(n) {
    const T = (this.T = CORSE[n]); this.n = n; this.t = 0; this.tempo = 0; this.s = 0; this.v = 0; this.th = 0; this.w = 0; this.ev = []; this.urti = 0; this.fine = false; this.via = false; this.in = { x: 0, freno: false, ascolta: false, su: 0 }; this.cool = 0; this.frT = 0; this.vento = 0; this.max = 0; this.modo = '';
    this.a = { x: 0, v: 0, m: 1, tetto: 0, y: 0 }; this.P = Object.entries(T.posti).map(([i, k]) => { const g = GENTE[k]; return { k, g, sede: +i, x: SEDI[i], v: 0, b: g.b, c: T.sereni ? 0.1 : g.c, c0: T.sereni ? 0.1 : g.c, s: T.sereni ? 1 : 0, st: 'siede', t: 0 }; }); this.B = T.roba.map(([k, x, m]) => ({ k, x, v: 0, m, w: { baule: 0.55, contrabbasso: 0.5, slitta: 0.55, tamburo: 0.4, sacco: 0.36 }[k] || 0.3 })); this.T_ = { x: 0, c: 0 };
    this.pil = T.piloni.map((s) => ({ s, f: 0 })); this.raf = T.raff.map(([s, k, a, d]) => ({ s, k, a, d, t: -2.2, f: 0 })); this.gel = (T.gelo || []).map((s) => ({ s, hp: 5, f: 0 })); this.scatti = 0; this.latoS = 0; this.man = null; this.asc = null; this.sT = null; this.raccolti = 0;
    for (let i = 0; i < 240; i++) this.fisica(1 / 60); this.ev.length = 0;
  }
  get ganci() { return (this.via ? (this.fine ? 0.35 : cl(this.tempo / 4, 0.04, 1)) : 0.04) * (1 - (this.paceK || 0)); } // in the station two hooks hold her; then they let go
  get somma() { let q = this.a.m * this.a.x; for (const p of this.P) q += (p.b + p.c) * p.x; for (const b of this.B) q += b.m * b.x; return q + (this.T_.c + 1) * this.T_.x; }
  get prossimoPilone() { const p = this.pil.find((q) => !q.f); return p ? p.s - this.s : 1e9; }
  get vivo() { return this.P.filter((p) => p.g.sp !== 'nessuno'); }
  get ascoltati() { return this.P.filter((p) => p.s >= 1).length; }
  // wishes: who wants to sit next to whom, and who would rather not. It may change once they have talked
  voglia(p) { if (p.k === 'iris' && this.T.id === 'orchestra') { const q = this.P.find((e) => e.k === 'saverio'); return { chi: q, lontano: !(p.s >= 1 && q.s >= 1) }; } if (p.k === 'saverio' && this.T.id === 'orchestra') { const q = this.P.find((e) => e.k === 'iris'); return q.s >= 1 && p.s >= 1 ? { chi: q, lontano: false } : null; } return null; }
  contento(p) { const v = this.voglia(p); if (!v) return true; if (p.st !== 'siede' || v.chi.st !== 'siede') return false; const d = Math.abs(p.sede - v.chi.sede), stesso = (p.sede < 4) === (v.chi.sede < 4); return v.lontano ? d >= 3 : d === 1 && stesso; }
  libero(i) { return !this.P.some((p) => p.sede === i && p !== this.man?.p) && !(this.T_.sede === i); }
  // ---------------------------------------------------------------- hands: a person by the hand, a trunk by the handle
  vicino() {
    const a = this.a; if (a.tetto > 0.01) return null; const q = []; for (const p of this.P) if (p.g.sp !== 'nessuno' && p.st === 'siede') q.push({ d: Math.abs(p.x - a.x) * 1.05, p }); for (const b of this.B) q.push({ d: Math.abs(b.x - a.x) + 0.08, b }); q.sort((x, y) => x.d - y.d); return q[0] && q[0].d < 0.62 ? q[0] : null;
  }
  sedeQui() { let b = -1, d = 0.5; SEDI.forEach((x, i) => { const k = Math.abs(x - this.a.x); if (k < d) { d = k; b = i; } }); return b; }
  mano() {
    const a = this.a, m = this.man; if (a.tetto > 0.01 || this.modo === 'spinta') return; if (!m) { const q = this.vicino(); if (!q) return; if (this.modo === 'ultima' && q.p?.st === 'qui') return; this.man = q; if (q.p) { q.p.st = 'segue'; q.p.da = q.p.sede; q.p.sede = -1; this.ev.push('prende'); } else { q.b.man = true; this.ev.push('afferra'); } this.ult = q; return; }
    if (m.b) { m.b.man = false; this.man = null; this.ev.push('posa'); return; } const p = m.p;
    if (this.modo === 'ultima' && a.x > 0.75) { p.st = 'qui'; p.posto = this.raccolti++; this.man = null; this.ult = m; this.ev.push('raccolto'); return; }
    const i = this.sedeQui(); if (i < 0) { this.ev.push('nosede'); return; } const o = this.P.find((e) => e.sede === i && e !== p); if (o && o.g.sp === 'nessuno' && o.s >= 1) { o.sede = -1; o.st = 'via'; o.c = 0; this.siediQui(p, i); return; } if (o && o.g.sp === 'nessuno') { this.ult = { p }; this.ev.push('occupato'); return; } if (this.T_.sede === i) return; p.sede = i; p.st = 'va'; this.man = null; this.ult = { p }; this.ev.push('siede'); if (o) { o.st = 'segue'; o.da = i; o.sede = -1; this.man = { p: o }; this.ev.push('scambio'); }
  }
  siediQui(p, i) { p.sede = i; p.st = 'va'; this.man = null; this.ult = { p }; this.ev.push('siede'); }
  // who is there to be listened to
  orecchio() { const a = this.a; if (a.tetto > 0.01) return null; if (this.modo === 'ultima' && this.T_.sede === 7) return Math.abs(a.x - this.T_.x) < 1.7 && this.raccolti >= 7 ? 'teo' : null; let b = null, d = 0.72; for (const p of this.P) { if (p.s >= 1 || (p.st !== 'siede' && p !== this.man?.p)) continue; const k = Math.abs(p.x - a.x); if (k < d) { d = k; b = p; } } return b; }
  tick(dt) { this.acc = Math.min((this.acc || 0) + dt, 0.1); while (this.acc >= 1 / 60 - 1e-9) { this.acc -= 1 / 60; this.passo(1 / 60); } }
  passo(d) {
    const T = this.T, a = this.a, I = this.in, pz = this.pausa; this.t += d; if (pz) { I.x = 0; I.ascolta = false; } if (this.pace) this.paceK = Math.min(1, (this.paceK || 0) + d * 0.45); if (!this.fine && this.via && !pz) this.tempo += d; this.cool -= d; this.frT -= d;
    // Arin: a floor that slopes is a slide
    { const su = a.tetto > 0.5, gx = cl((I.x || 0), -1, 1) * (su ? 2.4 : this.man?.b ? 2.3 : this.man?.p ? 2.7 : 3.3); a.v += (gx - a.v) * Math.min(1, d * 9); const sl = Math.abs(this.th) > 0.1 ? S(this.th) * 2.9 : 0; a.x = cl(a.x + (a.v + sl * (gx ? 0.55 : Math.abs(this.th) > 0.2 ? 0.5 : 0)) * d, -3.05, 3.05); if (!gx && Math.abs(a.v) < 0.05) a.v = 0; if (a.sale) { a.tetto = cl(a.tetto + a.sale * d * 1.25, 0, 1); a.x += (2.62 - a.x) * Math.min(1, d * 8); a.v = 0; if (a.tetto <= 0 || a.tetto >= 1) a.sale = 0; } }
    this.gente(d); this.roba(d);
    // where along the cable
    const gel = this.gel.find((g) => !g.f), fermo = this.modo === 'spinta' || (gel && this.s >= gel.s - 0.05); let vt = !this.via || this.fine || pz ? 0 : fermo ? 0 : I.freno || this.frT > 0 ? 1.3 : VEL; if (gel) vt = Math.min(vt, Math.max(0, (gel.s - this.s) * 0.9)); if (T.L - this.s < 26) vt = Math.min(vt, Math.max(0.7, (T.L - this.s) * 0.24)); if (this.modo === 'ultima' && !this.pace) vt = Math.min(vt, T.L - 120 - this.s > 0 ? 2.2 : 0); this.v += (vt - this.v) * Math.min(1, d * 1.7); if (this.sT != null) { const k = Math.min(1, d * 5); this.s += (this.sT - this.s) * k; if (this.sT - this.s < 0.02) this.sT = null; } else this.s += this.v * d;
    if (gel && !gel.v && this.s > gel.s - 0.4) { gel.v = 1; this.ev.push('gelo'); }
    for (const p of this.pil) if (!p.f) { const k = p.s - this.s; if (!p.av && k < 34) { p.av = 1; this.ev.push('pilone'); } if (k <= 0) { p.f = 1; const male = Math.abs(this.w) > 0.3 || Math.abs(this.th) > 0.2; this.w += (this.th >= 0 ? 1 : -1) * (male ? 0.62 : 0.1); this.ev.push(male ? 'botta' : 'tocco'); if (male) this.inciampo(2); } }
    this.vento *= Math.exp(-d * 2.4); for (const r of this.raf) { if (!r.f && this.s > r.s) { r.f = 1; r.t = -2.2; this.ev.push('bandiere'); this.ult = r; } if (r.f === 1) { const p = r.t; r.t += d; if (p < 0 && r.t >= 0) this.ev.push('raffica'); if (r.t > 0 && r.t < r.d) this.vento = r.k * r.a * Math.min(1, r.t * 2, (r.d - r.t) * 2); if (r.t > r.d) r.f = 2; } } this.avviso = this.raf.find((r) => r.f === 1) || null;
    if (T.buio && !this.modo && !this.spinto && this.s > T.buio) { this.modo = 'spinta'; this.ev.push('buio'); } if (T.ult && !this.modo && !this.pace && this.s > T.ult) { this.modo = 'ultima'; this.ev.push('alza'); }
    this.fisica(d); if (!pz) this.ascolto(d); else this.asc = null; if (!this.fine && this.via && this.s >= T.L - 0.03) { this.fine = true; this.ev.push('fine'); }
  }
  fisica(d) {
    const lim = this.modo === 'ultima' ? 0.46 : 0.5, eq = cl((this.somma * KT * this.ganci + this.vento) * (this.frT > 0 ? 0.55 : 1), -0.62, 0.62), p = this.w; this.w += (W0 * W0 * (eq - this.th) - 2 * (this.modo === 'spinta' ? 0.09 : ZE) * W0 * this.w) * d; this.th += this.w * d; if (Math.abs(this.th) > lim) { this.th = lim * Math.sign(this.th); this.w *= -0.2; }
    if (this.via && !this.fine) this.max = Math.max(this.max, Math.abs(this.th));
    if (this.modo === 'spinta' && this.spinge && p * this.w < 0 && Math.abs(this.th) > 0.13) { const k = Math.sign(this.th); if (k !== this.latoS) { this.latoS = k; this.scatti++; this.sT = (this.sT ?? this.s) + 5; this.ev.push('scatto'); if (this.scatti >= this.T.scatti) { this.modo = ''; this.spinto = true; this.spinge = false; for (const q of this.P) { q.st = 'va'; q.sede = q.da2 ?? q.sede; }  this.ev.push('riparte'); } } }
    if (this.via && !this.fine && !this.pausa && !this.modo && !this.pace && Math.abs(this.th) > MAX && this.cool <= 0 && !this.a.sale) { this.inciampo(6); this.frT = 4.5; for (const q of this.P) if (q.st === 'siede' && q.g.sp !== 'nessuno') { q.st = 'cade'; q.t = 0; } this.ev.push('crisi'); }
  }
  inciampo(c) { if (!this.via || this.fine) return; this.urti++; this.cool = c; }
  gente(d) {
    const a = this.a, giu = Math.sign(this.th) || 1; let j = 0; for (const p of this.P) { p.t += d; const va = (x, v) => { const k = x - p.x, q = cl(k * 5, -v, v); p.v += (q - p.v) * Math.min(1, d * 10); p.x += p.v * d; return Math.abs(k) < 0.05; };
      if (p.st === 'siede') { p.x = SEDI[p.sede]; p.v = 0; } else if (p.st === 'segue') { const q = a.v > 0.2 ? -1 : a.v < -0.2 ? 1 : p.die || -1; p.die = q; va(a.x + q * 0.62, 3.6); } else if (p.st === 'va') { if (va(SEDI[p.sede], 2.6)) { p.st = 'siede'; p.t = 0; } } else if (p.st === 'cade') { va(giu * (2.95 - (j++ % 4) * 0.42), 3.4); if (p.t > 2.1) { p.st = 'va'; } } else if (p.st === 'corre') { const q = Math.abs(a.x) > 0.7 ? Math.sign(a.x) : p.lc || 1; p.lc = q; va(q * (1.35 + (this.P.indexOf(p) % 4) * 0.5), 3.5); } else if (p.st === 'qui') va([2.3, 1.65, 2.62, 1.3, 1.98, 1.0, 2.05][p.posto % 7], 2.4); }
    if (this.T_.va != null) { const k = this.T_.va - this.T_.x; this.T_.x += cl(k * 2, -1.1, 1.1) * d; }
  }
  roba(d) {
    const a = this.a; for (const b of this.B) { if (b.man) { b.x += (cl(a.x, -BORDO + b.w, BORDO - b.w) - b.x) * Math.min(1, d * 10); b.v = 0; continue; } const k = Math.abs(this.th); if (k > 0.19 || Math.abs(b.v) > 0.05) { b.v += (S(this.th) * 5.5 - Math.sign(b.v || this.th) * (k > 0.19 ? 0.6 : 3.2)) * d; if (k <= 0.19 && Math.abs(b.v) < 0.08) b.v = 0; } const x = b.x; b.x += b.v * d; if (Math.abs(b.x) > BORDO - b.w) { b.x = (BORDO - b.w) * Math.sign(b.x); if (Math.abs(b.v) > 0.7) { this.ev.push('tonfo'); this.ult = { b }; } b.v *= -0.25; } void x; }
    for (let i = 0; i < this.B.length; i++) for (let j = i + 1; j < this.B.length; j++) { const p = this.B[i], q = this.B[j], m = p.w + q.w - Math.abs(p.x - q.x); if (m > 0) { const k = Math.sign(p.x - q.x || 1) * m * 0.5; if (!p.man) p.x += k; if (!q.man) q.x -= k; const u = p.v; p.v = q.v * 0.5; q.v = u * 0.5; } }
  }
  // to listen is to hold up one end of it
  ascolto(d) {
    const o = this.in.ascolta && this.via && !this.fine && this.modo !== 'spinta' ? this.orecchio() : null; if (o !== this.asc) { this.asc = o; if (o && o !== 'teo') this.ev.push('ascolta'); } if (!o) return; if (o === 'teo') { this.tT = (this.tT || 0) + d; if (this.tT > 1.2 && !this.chiesto) { this.chiesto = 1; this.ev.push('teo'); } return; }
    const D = this.durate?.(o.k) || [3.1, 3.1, 3.1], n = D.length, tot = D.reduce((a, b) => a + b, 0), p = o.s, k = d / tot, q = (s) => { let t = s * tot, i = 0; while (i < n - 1 && t >= D[i]) t -= D[i++]; return i; }; o.s = Math.min(1, o.s + k); o.c = o.c0 + (o.g.l - o.c0) * (o.s * o.s * (3 - 2 * o.s)); this.a.m = Math.min(3.2, this.a.m + k * o.c0 * 0.16); const i = q(o.s); if (q(p) !== i || p === 0 || o.ri !== i) { o.ri = i; this.riga = i; this.ult = { p: o }; this.ev.push('riga'); } if (p < 1 && o.s >= 1) { this.ult = { p: o }; this.ev.push('leggero'); }
  }
  sale(k) { const a = this.a; if (a.sale || this.man || !this.gel.length) return; if (k > 0 && a.tetto < 0.5 && Math.abs(a.x - 2.62) < 0.6) { a.sale = 1; this.ev.push('sale'); } else if (k < 0 && a.tetto > 0.5 && Math.abs(a.x - 2.62) < 0.6) { a.sale = -1; this.ev.push('scende'); } }
  // the ice sits where the trolley bites
  batti() { const a = this.a, g = this.gel.find((q) => !q.f); if (a.tetto < 1 || !g || this.s < g.s - 0.5) return false; if (Math.abs(a.x - 0.75) > 0.55) return false; if ((this.bT || 0) > this.t) return true; this.bT = this.t + 0.32; g.hp--; this.w += 0.05; this.ev.push('batte'); if (g.hp <= 0) { g.f = 1; this.ev.push('rotto'); } return true; }
  voto() { let s = 1; if (this.P.every((p) => p.s >= 1 && this.contento(p))) s |= 2; if (this.urti <= (this.T.grazia ?? 2)) s |= 4; return s; }
}
