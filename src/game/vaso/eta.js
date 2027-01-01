// Seven ages of a tree, and what the very small people who live on it ask the sky for. Rules only; the bot at the bottom knows how to hold scissors and wire.
import { clamp } from '../../engine/noise.js';
const H = Math.hypot, S = Math.sin, K = Math.cos;
export const COPERTA = [0.42, 0.34, 0.2]; // where Mina reads: x, z, radius
export const ETA = [
  { id: 'seme', nome: 'Il Seme', da: 0, a: 10, chi: 'Mina, quattro anni', voglia: 'Un albero dritto, più alto della bandiera', misura: 'dritto' },
  { id: 'ombra', nome: 'L\'Ombra', da: 10, a: 26, chi: 'Mina, quattordici anni', voglia: 'Ombra sulla coperta, a mezzogiorno', misura: 'ombra' },
  { id: 'casa', nome: 'La Casa', da: 26, a: 40, chi: 'Mina e Tobia', voglia: 'Un ramo robusto e disteso, per farci una casa', misura: 'casa' },
  { id: 'ponte', nome: 'Il Ponte', da: 40, a: 56, chi: 'Nilo, nove anni', voglia: 'Una casa tutta sua, sul ramo dall\'altra parte', misura: 'ponte' },
  { id: 'neve', nome: 'La Grande Neve', da: 56, a: 68, chi: 'tutto il paese', voglia: 'Rami leggeri: viene una neve che li spezza', misura: 'neve' },
  { id: 'seccume', nome: 'Il Seccume', da: 68, a: 82, chi: 'Mina, settantadue anni', voglia: 'Tagliare il grigio prima che arrivi al tronco', misura: 'seccume' },
  { id: 'fiore', nome: 'La Fioritura', da: 82, a: 100, chi: 'Mina, ottantasei anni', voglia: 'Vederlo fiorire, e un buco di cielo sopra la coperta', misura: 'fiore' },
];
const CASA = { rmin: 0.016, y0: 0.38, y1: 1.75, libero: 0.15, dalT: 0.2 };
export const SU = [0, 1, 0];
// every wish as a number from 0 to 1, with what the panel has to say about it
export function misura(A, i, st = {}) {
  const e = ETA[i].misura;
  if (e === 'dritto') { const h = A.alto(), F = A.foglie([]); let x = 0, z = 0; for (const n of F) { x += n.x; z += n.z; } const d = F.length ? H(x, z) / F.length : 0, a = clamp(h / 0.7, 0, 1), b = clamp(1.6 - d / 0.1, 0, 1); return { v: a * 0.65 + b * 0.35, ok: h >= 0.7 && d <= 0.1, h, d, dx: F.length ? x / F.length : 0, dz: F.length ? z / F.length : 0, righe: [['Altezza', a], ['Dritto', b]] }; }
  if (e === 'ombra') { const c = A.coperto(COPERTA[0], 0.02, COPERTA[1], COPERTA[2], SU); return { v: clamp(c / 0.75, 0, 1), ok: c >= 0.75, c, righe: [['Ombra', clamp(c / 0.75, 0, 1)]] }; }
  if (e === 'casa' || e === 'ponte') { const q = e === 'ponte' && st.casa ? st.casa : null, o = A.piani({ ...CASA, rmin: e === 'ponte' ? 0.0112 : CASA.rmin }).filter((p) => !p.n.protetto && (!q || (p.n.x * q.x + p.n.z * q.z < -0.01 && Math.abs(p.n.y - q.y) < 1 && H(p.n.x - q.x, p.n.z - q.z) > 0.5))), b = o[0]; let v = b ? 1 : 0, ca = b?.n; if (!b) { for (const n of A.nodi) { if (n.secco || !n.p || n.ord === 0 || n.g < 1 || n.protetto) continue; const d = H(n.x, n.z); if (d < CASA.dalT || (q && n.x * q.x + n.z * q.z > -0.01)) continue; const l = H(n.ox, n.oy, n.oz) || 1, w = 0.45 * clamp(n.r / CASA.rmin, 0, 1) + 0.35 * clamp(1.5 - Math.abs(n.oy / l), 0, 1) * (n.y > CASA.y0 && n.y < CASA.y1 ? 1 : 0.4); if (w > v) { v = w; ca = n; } } } return { v, ok: !!b, nodo: ca, tutti: o, righe: [[e === 'casa' ? 'Un ramo per la casa' : 'Un ramo di là', v]] }; }
  if (e === 'neve') { let m = 0, c = 0; for (const n of A.carichi()) { if (n.peso > m) m = n.peso; if (n.peso > 1) c++; } const t = st.casa ? tetto(A, st.casa) : 1, k = clamp(1.35 - m * 0.35, 0, 1); return { v: m <= 1 ? 0.6 + 0.4 * clamp(t / 0.5, 0, 1) : k * 0.6, ok: m <= 1 && t >= 0.5, m, c, t, righe: [['Rami che reggono', m <= 1 ? 1 : clamp(1 / m, 0, 0.97)], ['Riparo sulla casa', clamp(t / 0.5, 0, 1)]] }; }
  if (e === 'seccume') { const g = (st.grigi || []).length, tot = st.grigiTot || 3, p = st.fatti || 0; return { v: clamp(p / tot, 0, 1), ok: p >= tot && !g, righe: [['Rami salvati', clamp(p / tot, 0, 1)]] }; }
  const f = fiori(A), c = 1 - A.coperto(COPERTA[0], 0.02, COPERTA[1], COPERTA[2], SU), q = st.fioriMeta || 54; return { v: 0.6 * clamp(f / q, 0, 1) + 0.4 * clamp(c / 0.6, 0, 1), ok: f >= q && c >= 0.6, f, c, righe: [['Gemme al sole', clamp(f / q, 0, 1)], ['Cielo sulla coperta', clamp(c / 0.6, 0, 1)]] };
}
export const tetto = (A, n) => A.coperto(n.x, n.y + 0.13, n.z, 0.13, SU);
// a bud flowers only if the sun finds it
export function fiori(A) { A.ombra(); let c = 0; for (const n of A.foglie([])) { n.fiore = A.chiaro(n.x, n.y + 0.02, n.z) > 0.42; if (n.fiore) c++; } return c; }
// the grey: it starts at the end of a branch and walks a joint or two every year
export function ammala(A, n = 3, evita = null) { const o = [], c = A.nodi.filter((k) => k.lat && k.ord >= 1 && !k.secco && !k.protetto && k.m >= 7 && k.m < 80).sort((a, b) => b.m - a.m); for (const k of c) { if (o.length >= n) break; if (o.some((q) => H(q.x - k.x, q.z - k.z) < 0.14) || (evita && evita(k)) || A.figlianza(k).some((q) => q.protetto || o.some((u) => u.capo === q))) continue; let t = k; while (t.f.length) t = t.asse || t.f[0]; o.push({ capo: k, x: k.x, z: k.z, punta: t, fronte: t, nodi: new Set([t.id]) }); } return o; }
export function avanza(A, G, passi = 1) { let preso = false; const vivi = new Set(A.nodi); for (const g of G) for (let i = 0; i < passi; i++) { if (!vivi.has(g.fronte)) break; let p = g.fronte.p; if (!p || p.ord === 0) { preso = true; break; } g.fronte = p; for (const n of A.figlianza(p)) { g.nodi.add(n.id); n.secco = n.secco || A.anno; } } return preso; }
// ------------------------------------------------ somebody who knows how
export function giardiniere(A, i, st) {
  const e = ETA[i].misura, m = misura(A, i, st); if (m.ok && e !== 'fiore') return m; const N = A.nodi;
  const via = (n) => { if (n && n.p && !A.figlianza(n).some((q) => q.protetto)) { A.taglia(n); return true; } return false; };
  if (e === 'dritto') { for (const n of N) if (n.ord === 0 && n.p && !n.asse) A.piega(n, 0, n.y + 0.2, 0, 2); }
  if (e === 'ombra') { const q = N.filter((n) => n.ord >= 1 && !n.f.length && !n.secco).sort((a, b) => H(a.x - COPERTA[0], a.z - COPERTA[1]) - H(b.x - COPERTA[0], b.z - COPERTA[1])).slice(0, 9); q.forEach((n, k) => A.piega(n, COPERTA[0] + 0.1 * S(k * 2.4), Math.max(0.4, n.y), COPERTA[1] + 0.1 * K(k * 2.4), 2)); }
  if ((e === 'casa' || e === 'ponte') && m.nodo?.p && m.v > 0.55) { const g = m.nodo, p = g.p, d = H(g.ox, g.oz) || 1, l = H(g.ox, g.oy, g.oz); A.piega(g, p.x + (g.ox / d) * l, p.y + 0.01, p.z + (g.oz / d) * l, 3); for (const n of [...N]) { const dy = n.y - g.y; if (n.p && n.ord > 0 && dy > 0.04 && dy < 0.2 && H(n.x - g.x, n.z - g.z) < 0.1 && A.nodi.includes(n) && !A.figlianza(n).includes(g)) via(n); } }
  else if (e === 'casa' || e === 'ponte') { const q = st.casa, c = N.filter((n) => n.lat && n.ord === 1 && !n.secco && n.y > 0.25 && n.y < 1.5 && !A.figlianza(n).some((u) => u.protetto) && (e === 'casa' || n.ox * q.x + n.oz * q.z < 0.001)).sort((a, b) => b.r - a.r)[0]; if (c) { let t = c; for (let k = 0; k < 4 && t.asse; k++) t = t.asse; const d = H(t.x, t.z) || 1, y = clamp(c.p.y + 0.06, 0.5, 1.5); let ux = t.x / d, uz = t.z / d; if (q) { const l = H(q.x, q.z) || 1; ux = ux * 0.4 - (q.x / l) * 0.6; uz = uz * 0.4 - (q.z / l) * 0.6; } A.piega(t, c.p.x + ux * 0.6, y, c.p.z + uz * 0.6, 4); const g = misura(A, i, st).nodo; if (g) for (const n of [...A.nodi]) { const dy = n.y - g.y; if (n.p && n.ord > 0 && dy > 0.05 && dy < 0.2 && H(n.x - g.x, n.z - g.z) < 0.1 && !A.figlianza(n).includes(g) && A.nodi.includes(n)) { via(n); } } for (const n of A.figlianza(c)) { void n; break; } } }
  if (e === 'neve') { for (let k = 0; k < 14; k++) { const q = misura(A, i, st); if (q.m <= 0.96) break; const w = A.nodi.filter((n) => n.peso > 0.96).sort((a, b) => b.peso - a.peso)[0]; if (!w) break; const f = A.figlianza(w).filter((n) => n !== w && (n.lat || !n.asse) && n.m < 9).sort((a, b) => H(b.x, b.z) - H(a.x, a.z)); if (!f.some((n) => via(n))) break; } }
  if (e === 'seccume') { for (const g of [...st.grigi]) { const n = g.fronte.p && g.fronte.p.ord > 0 ? g.fronte.p : g.fronte; if (A.nodi.includes(n)) via(n); } }
  if (e === 'fiore') { for (let k = 0; k < 8; k++) { const q = misura(A, i, st); if (q.c >= 0.66) break; const f = A.foglie([]).filter((n) => H(n.x - COPERTA[0], n.z - COPERTA[1]) < COPERTA[2] + 0.1).sort((a, b) => H(a.x - COPERTA[0], a.z - COPERTA[1]) - H(b.x - COPERTA[0], b.z - COPERTA[1])); if (!f.some((n) => via(n))) break; } if (misura(A, i, st).f < (st.fioriMeta || 54)) { const s = A.nodi.filter((n) => n.secco && n.lat); s.forEach((n) => via(n)); } }
  return misura(A, i, st);
}
