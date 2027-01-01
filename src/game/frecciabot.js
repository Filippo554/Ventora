// Somebody who tries: used by the tests, and to be certain that a town made today can be finished.
import { Volo, norma, angolo, LENTO } from './frecciarule.js';
const ang = (d) => [Math.atan2(d[0], d[2]), Math.asin(Math.max(-1, Math.min(1, d[1])))], giro = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// put the player on lamp i (or at the start), with everything else as new
export const posa = (T, i, t = 0) => { const M = T.fa(), P = new Volo(M); M.chiudi(); P.t = t; P.M.muovi(t); if (i >= 0) { P.nodo = i; P.accesi.add(i); P.p = [...P.lume(i)]; } return P; };
// one shot: first direction d0, then toward each point of giri in turn, then the lamp a
export const tenta = (P, d0, giri, a, o = {}) => {
  const M = P.M, dt = 1 / 40, lento = o.lento ? LENTO : 1; if (!P.scocca(d0)) return null; let k = 0, n = 0; const meta = () => (k < giri.length ? giri[k] : a >= 0 ? P.lume(a) : null), L = []; let prima = 99;
  while (P.st === 'vola' && n++ < 260 / lento) { const q = meta(); if (q) { const v = [q[0] - P.p[0], q[1] - P.p[1], q[2] - P.p[2]], l = Math.hypot(...v); if (k < giri.length && (l < 0.6 || (l < 2 && l > prima))) { k++; prima = 99; } else { prima = l; const [y, p] = ang(norma(v)), [y0, p0] = ang(P.d); P.sterza(giro(y - y0), p - p0, dt); } } P.tick(dt, lento); }
  for (const e of P.ev) if (e.t === 'pelo') L.push(e.i); return { st: P.st, a: P.st === 'perso' ? -1 : P.nodo, peli: L };
};
// who can be reached from whom, aiming wide and then bending
export function vie(T, { giri = 70 } = {}) {
  const M0 = T.fa(), N = M0.lumi.length, G = [], peli = new Set(), tagli = new Set(); let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const P = posa(T, -1), azzera = (i, t) => { for (const g of P.fatti.reverse()) g?.(); for (const c of P.M.corde) if (c.rotta) { c.rotta = false; c.disfa?.(); } for (const o of P.M.S.L) o.on = true; for (const c of tagli) { P.M.corde[c].rotta = true; P.M.corde[c].fa?.(); } P.fatti = []; P.ev = []; P.presi.clear(); P.accesi.clear(); P.tratti = []; P.nodo = i; P.st = 'mira'; P.t = t; P.M.muovi(t); P.p = i < 0 ? [...P.M.da.p] : [...P.lume(i)]; if (i >= 0) P.accesi.add(i); P.carica(); };
  const nuovi = new Set(); for (let giro2 = 0; giro2 < 2; giro2++) { G.length = 0; for (const c of nuovi) tagli.add(c); for (let i = -1; i < N; i++) { const E = new Map(), q = { da: i, a: [] }; G.push(q); const da = i < 0 ? P.M.da.p : [P.M.lumi[i].x, P.M.lumi[i].y, P.M.lumi[i].z];
    const prova = (d0, g, a) => { azzera(i, r() * 8); const e = tenta(P, norma(d0), g, a, { lento: g.length && r() < 0.6 }); if (e.a >= 0) { for (const k of e.peli) peli.add(k); for (const v of P.ev) if (v.t === 'corda' && P.M.corde[v.i].v) nuovi.add(v.i); } if (e.a >= 0 && e.a !== i) { const v = E.get(e.a); if (!v) E.set(e.a, { a: e.a, pelo: e.peli }); else if (e.peli.length > v.pelo.length) v.pelo = e.peli; } };
    for (let j = 0; j < N; j++) { if (j === i) continue; const L = P.M.lumi[j], v = [L.x - da[0], L.y - da[1], L.z - da[2]]; prova(v, [], j); if (!giro2) for (const c of P.M.corde) if (c.v) for (const u of [0.25, 0.5, 0.75]) { const m = [0, 1, 2].map((k) => c.a[k] + (c.b[k] - c.a[k]) * u - (k === 1 ? c.giu : 0)); prova([m[0] - da[0], m[1] - da[1], m[2] - da[2]], [m], j); } for (const R of P.M.anelli) prova([R.x - da[0], R.y - da[1], R.z - da[2]], [[R.x - R.n[0] * 1.5 * Math.sign((R.x - da[0]) * -R.n[0] + (R.y - da[1]) * -R.n[1] + (R.z - da[2]) * -R.n[2] || 1) * -1 || R.x, R.y, R.z], [R.x, R.y, R.z]], j); for (let k = 0; k < giri && (k < 12 || !E.has(j)); k++) { const m = [da[0] + v[0] * 0.5 + (r() - 0.5) * 16, Math.max(1, da[1] + v[1] * 0.5 + (r() - 0.3) * 9), da[2] + v[2] * 0.5 + (r() - 0.5) * 16], g = [m]; if (k % 3 === 0) g.push([L.x + (r() - 0.5) * 7, Math.max(1, L.y + (r() - 0.3) * 5), L.z + (r() - 0.5) * 7]); prova([m[0] - da[0], m[1] - da[1], m[2] - da[2]], g, j); } }
    q.a = [...E.values()].sort((a, b) => a.a - b.a); } }
  const V = new Set(), coda = [-1]; while (coda.length) { const i = coda.pop(); for (const e of G[i + 1].a) if (!V.has(e.a)) { V.add(e.a); coda.push(e.a); } } const manca = []; for (let i = 0; i < N; i++) if (!V.has(i)) manca.push(i);
  return { G, peli, manca, tagli };
}
export { angolo };
