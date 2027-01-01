// The Gavel. He counts: one, two, and on three he comes down. He has been hitting tables for forty years, and he has never found his block.
import { Bottega } from './cose.js';
const H = Math.hypot, S = Math.sin, K = Math.cos, lim = (v, a, b) => (v < a ? a : v > b ? b : v);
export const SALA = { id: 'asta', nome: 'L\'Asta', sotto: 'e uno, e due...', inizio: 'sedia', boss: true, solo: 'ceppo', par: 110, tema: 5, da: [-9, 9], fondo: -9, zz: 3.9,
  solidi: [{ t: 'pavimento', x: 0, w: 17, y: -3, h: 3, d: 9 }, { t: 'muro', x: -8.7, w: 0.6, y: 0, h: 6, d: 9 }, { t: 'muro', x: 8.7, w: 0.6, y: 0, h: 6, d: 9 }, { t: 'cassa', id: 'cc', x: 5.9, w: 1.5, y: 0, h: 1.3, z: -2.4, d: 1.5 }],
  cose: [{ t: 'sedia', x: -4, z: 1 }, { t: 'calamita', x: -5.5, z: -1.5 }, { t: 'molla', x: -2, z: -2.6 }, { t: 'teiera', x: -6.6, z: 2.4 }, { t: 'ceppo', x: 5.9, z: -2.4 }], bottoni: [], meta: { x: 99, y: 0 } };
const CONTA = [0.78, 0.66, 0.6];
export class Asta extends Bottega {
  constructor(L = SALA) { super(L); this.solo.via = true; this.b = { x: 3.5, y: 0, z: 0, yaw: -1.6, st: 'riposo', t: 0, n: 0, fase: 0, colpi: 0, presa: 0, tx: 0, tz: 0 }; this.onde = []; this.venduti = 0; this.perso = false; this.S.find((s) => s.id === 'cc').duro = true; }
  colpito(c) { if (c.venduto > 0 || this.fatto || (c.salvo || 0) > this.t) return; c.venduto = 11; c.vy = 5; c.terra = false; this.venduti++; this.dici('venduto', { c }); if (c === this.io) { const o = this.C.filter((e) => e !== c && !e.via && !e.c.muta && !(e.venduto > 0)).sort((p, q) => H(p.x - c.x, p.z - c.z) - H(q.x - c.x, q.z - c.z))[0]; if (!o) { this.perso = true; this.dici('perso'); return; } this.entra(o); o.salvo = this.t + 1.2; } }
  vicine() { return super.vicine().filter((o) => !(o.venduto > 0)); }
  entra(o) { return o?.venduto > 0 ? false : super.entra(o); }
  passo(dt, i) {
    super.passo(dt, i); for (const c of this.C) if (c.venduto > 0) { c.venduto -= dt; if (c.venduto <= 0) this.dici('libero', { c }); } if (this.fatto || this.perso) return; const b = this.b, io = this.io, F = b.fase; b.t += dt; const d = H(io.x - b.x, io.z - b.z), ct = CONTA[F], a = Math.atan2(io.x - b.x, io.z - b.z); let g = a - b.yaw; g = Math.atan2(S(g), K(g)); if (b.st !== 'piantato') b.yaw += lim(g, -6 * dt, 6 * dt);
    const va = (st) => { b.st = st; b.t = 0; };
    // the magnet has him by his iron ring
    b.tira = false; if (F === 1 && io.trae && d < 6 && b.st !== 'giu') { b.tira = true; b.presa += dt * (b.st === 'piantato' ? 1.5 : 1); const q = Math.min(2.2 * dt, Math.max(0, d - 1.7)); b.x += (io.x - b.x) / (d || 1) * q; b.z += (io.z - b.z) / (d || 1) * q; if (b.presa > 1.5) { b.presa = 0; b.colpi++; b.y = 0; this.dici('fascia', { x: b.x, y: 2, z: b.z, n: b.colpi }); va('piantato'); b.lungo = 1.2; if (b.colpi >= 2) this.avanti(); return; } } else b.presa = Math.max(0, b.presa - dt * 0.5);
    if (b.st === 'riposo') { if (b.t > 0.7) { va('uno'); this.dici('conta', { n: 1 }); b.px = b.x; b.pz = b.z; } }
    else if (b.st === 'uno' || b.st === 'due') { const u = Math.min(1, b.t / ct), L = Math.min(3.1, Math.max(0, d - 1.2)); if (b.t <= dt * 1.5) { b.px = b.x; b.pz = b.z; b.tx = lim(b.x + S(a) * L, -7.2, 7.2); b.tz = lim(b.z + K(a) * L, -2.9, 2.9); } if (!b.tira) { b.x += ((b.px + (b.tx - b.px) * u) - b.x) * 0.5; b.z += ((b.pz + (b.tz - b.pz) * u) - b.z) * 0.5; } b.y = S(u * Math.PI) * 0.9; if (u >= 1) { b.y = 0; this.dici('passo', { x: b.x, z: b.z }); if (b.st === 'uno') { va('due'); this.dici('conta', { n: 2 }); } else { va('alza'); this.dici('conta', { n: 3 }); } } }
    else if (b.st === 'alza') { const T = ct + 0.35; b.y = Math.min(4.2, b.t * 9); if (b.t < T - 0.3) { const v = 9 * dt; b.x += lim(io.x - b.x, -v, v); b.z += lim(io.z - b.z, -v, v); b.x = lim(b.x, -7.2, 7.2); b.z = lim(b.z, -2.9, 2.9); } if (b.t > T) va('giu'); }
    else if (b.st === 'giu') { b.y -= 26 * dt; if (b.y <= 0.3 && H(io.x - b.x, io.z - b.z) < 0.85 && io.tipo === 'ceppo' && io.terra) { b.y = io.h; this.fatto = true; va('pace'); this.dici('toc', { x: io.x, y: io.h, z: io.z }); this.dici('fine'); return; } if (b.y <= 0) { b.y = 0; va('piantato'); b.lungo = [1.9, 0.9, 1.1][F]; this.dici('tonfo', { x: b.x, z: b.z }); this.onde.push({ x: b.x, z: b.z, r: 0.9, t: 0 }); for (const c of this.C) if (!c.via && H(c.x - b.x, c.z - b.z) < 1.15 + c.w * 0.5 && c.y < 1.5) this.colpito(c); const s = this.S.find((e) => e.id === 'cc'); if (F === 2 && s.on && H(s.x - b.x, s.z - b.z) < 2.1) { s.on = false; this.solo.via = false; this.solo.y = 0.1; this.dici('cassa', { s, x: s.x, y: 0.6, z: s.z }); this.dici('ceppo', { c: this.solo }); } } }
    else if (b.st === 'piantato') { if (F === 0 && io.tipo === 'sedia' && io.carica > 0 && d < 1.75) { io.carica = 0; io.vx *= -0.5; io.vz *= -0.5; b.colpi++; this.dici('legnata', { x: b.x, y: 1, z: b.z, n: b.colpi }); b.t = Math.max(b.t, b.lungo - 0.5); if (b.colpi >= 3) return this.avanti(); b.ferito = this.t; b.lungo = 0; } if (b.t > b.lungo) va('riposo'); }
    // he is a solid thing when he is on the ground
    if (b.y < 1 && b.st !== 'giu') for (const c of this.C) { if (c.via) continue; const e = H(c.x - b.x, c.z - b.z), r = 0.95 + c.w * 0.6; if (e < r && e > 0.01 && c.y < 1.6) { this.muovi(c, 'x', (c.x - b.x) / e * (r - e), false); this.muovi(c, 'z', (c.z - b.z) / e * (r - e), false); } }
    for (const o of this.onde) { o.t += dt; o.r += 6.4 * dt; for (const c of this.C) if (!c.via && !o['c' + c.id] && Math.abs(H(c.x - o.x, c.z - o.z) - o.r) < 0.22 + c.w * 0.3) { o['c' + c.id] = 1; if (c === io && c.y < 0.3 && !(c.salvo > this.t)) { this.colpito(c); } else if (c !== io && c.terra && !c.venduto) { c.vy = 2.6; c.terra = false; } } } this.onde = this.onde.filter((o) => o.r < 7.5);
  }
  avanti() { const b = this.b; b.fase++; b.colpi = 0; b.presa = 0; b.st = 'riposo'; b.t = -1.6; b.y = 0; this.dici('fase', { n: b.fase }); if (b.fase === 2) this.S.find((s) => s.id === 'cc').duro = false; for (const c of this.C) c.salvo = this.t + 2; }
}
export class BotAsta {
  constructor(B) { this.B = B; this.d = 0; }
  passo(dt) {
    const B = this.B, c = B.io, b = B.b, i = { x: 0, z: 0, salto: false, saltoGiu: false, uso: false, usoGiu: false }, vuoi = b.fase === 0 ? 'sedia' : b.fase === 1 ? 'calamita' : B.solo.via ? 'sedia' : 'ceppo', o = B.C.find((e) => e.tipo === vuoi), verso = (x, z) => { const dx = x - c.x, dz = z - c.z, d = H(dx, dz) || 1, f = Math.min(1, d / 0.3); i.x = dx / d * f; i.z = dz / d * f; return d; }; this.d -= dt; if (c !== o && !(o.venduto > 0) && this.d < 0) { this.d = 0.5; B.entra(o); return i; }
    for (const w of B.onde) { const e = H(c.x - w.x, c.z - w.z) - w.r; if (e > 0 && e < 1.15 && c.terra) { i.salto = i.saltoGiu = true; } if (e > -0.5 && e < 1.4 && !c.terra) i.salto = true; }
    if (b.fase === 2 && vuoi === 'sedia') { const s = B.S.find((e) => e.id === 'cc'); if (b.st === 'alza' || b.st === 'giu') { if (b.t < 0.62 && b.st === 'alza') verso(s.x - 1.2, s.z + 1.2); else verso(-3, 2.5); } else verso(s.x - 1.2, s.z + 1.3); return i; }
    if (c.tipo === 'ceppo') { if (b.st !== 'alza' && b.st !== 'giu') verso(2, 0); return i; }
    if (b.st === 'alza' || b.st === 'giu') { if (!(c.tipo === 'calamita' && b.fase === 1)) { const A = Math.atan2(-c.x, -c.z) + 0.9; i.x = S(A); i.z = K(A); } else i.uso = true; if (b.st === 'giu' || b.t > 0.6) { const A = Math.atan2(c.x - b.x, c.z - b.z); const ox = Math.abs(c.x) > 6.5 ? -Math.sign(c.x) : S(A); i.x = ox || 1; i.z = K(A); } return i; }
    if (c.tipo === 'sedia' && b.st === 'piantato' && b.fase === 0) { const d = verso(b.x, b.z); if (d < 3 && c.ris <= 0 && c.terra) i.usoGiu = true; return i; }
    if (c.tipo === 'calamita' && b.fase === 1) { i.uso = H(b.x - c.x, b.z - c.z) < 5.6; if (!i.uso) verso(b.x, b.z); return i; }
    const d = H(b.x - c.x, b.z - c.z); if (d < 3) { const A = Math.atan2(c.x - b.x, c.z - b.z); i.x = S(A) - c.x * 0.15; i.z = K(A); } return i;
  }
}
