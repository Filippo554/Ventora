// the five houses, rules only: everything fits where it belongs, all together, in the order it comes out of the boxes
import { CASE, COSE, Casa } from '../src/game/scatoloni.js';
let bad = 0; const no = (...a) => { bad++; console.log('FAIL', ...a); };
for (let n = 0; n < CASE.length; n++) {
  const C = CASE[n], ids = C.S.flat(), k = new Casa(n); if (new Set(ids).size !== ids.length || ids.length !== Object.keys(C.chi).length || ids.some((i) => !C.chi[i] || !COSE[i])) no(C.id, 'scatole', ids.filter((i) => !C.chi[i]), Object.keys(C.chi).filter((i) => !ids.includes(i)));
  for (const i in k.O) { const o = k.O[i]; for (const z of o.va) { if (!C.Z[z]) no(C.id, i, 'posto inesistente', z); else if (!k.posto(i, z, 0, 0, 0, 3) && !k.posto(i, z, 0, 0, 1, 3)) no(C.id, i, 'non entra', z); } if (o.testo.length > 92) no(C.id, i, 'lunga', o.testo.length); if (o.con && !k.O[o.con]) no(C.id, i, 'con', o.con); }
  if (!k.O[C.cuore[0]].va.includes(C.cuore[1])) no(C.id, 'cuore');
  // every thing in every one of its places, first come first served; five different fillings
  for (let g = 0; g < 5; g++) { const c = new Casa(n); let r = 7 + g * 13; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647; for (let b = 0; b < c.scatole.length; b++) for (let i; (i = c.apri(b));) { const V = c.O[i].con ? [c.O[c.O[i].con].z, ...c.O[i].va] : c.O[i].va.slice().sort(() => (g ? rnd() - 0.5 : 0)); let ok = null; for (const z of V) { for (const q of [0, 1]) { const p = c.posto(i, z, g ? (rnd() - 0.5) * 1.4 : 0, g ? (rnd() - 0.5) : 0, q, 3); if (p) { ok = c.posa(i, z, ...p, q); break; } } if (ok) break; } if (!ok) no(C.id, 'giro', g, i, 'non trova posto', V); else if (!ok.ok) no(C.id, 'giro', g, i, 'stona'); } if (!c.finita) no(C.id, 'giro', g, 'non finita', c.cantano, c.tot); if (c.stonate) no(C.id, 'stonate', c.stonate); }
  console.log(C.id, ids.length, 'cose');
}
{ const c = new Casa(2); c.apri(0); const p = c.posto('cuscino', 'tavolo', 0, 0, 0); if (!p || c.posa('cuscino', 'tavolo', ...p, 0).ok || c.stonate !== 1) no('stona'); c.prendi('cuscino'); if (c.posto('viola', 'mensola', 0, 0, 0) || c.posto('coperta', 'ganci', 0, 0, 0)) no('entra dove non può'); c.posa('ciabatte2', 'zerbino', 0, 0, 0); if (c.giusta('ciabatte2') || c.stonate !== 1) no('amico'); }
console.log(bad ? 'ROSSO ' + bad : 'VERDE'); process.exit(bad ? 1 : 0);
