// Cento Scarpe, the rules: whoever knows how wins every box; whoever does nothing loses it (unless nothing is what was asked).
// node tests/rscarpe.mjs [id,id]
import { register } from 'node:module';
const SOLO = process.argv[2]?.split(','); void register;
const { Scena } = await import('../src/game/scarpe/scena.js'); const { TUTTI } = await import('../src/game/scarpe/tutti.js');
let ok = 0, ko = 0; const no = (t) => { ko++; console.log('FAIL', t); };
const gioca = (D, seme, liv, chi) => { const s = new Scena(D, { seme, liv }); let n = 0; while (!s.esito && n++ < 2400) s.step(1 / 60, chi === 'bot' ? s.mano(1 / 60) : { m: { x: 0, y: 2.2 }, giu: 0, x: 0, y: 0 }); const e = s.esito, t = s.t; for (let i = 0; i < 50; i++) s.step(1 / 60, { m: { x: 0, y: 2 }, giu: 0, x: 0, y: 0 }); if (s.esito !== e) no(`${D.id}: cambia idea`); return [e, t]; };
const id = new Set(), L = TUTTI.filter((d) => !SOLO || SOLO.includes(d.id));
for (const D of L) {
  if (id.has(D.id)) no('doppio ' + D.id); id.add(D.id); if (!D.cmd || !D.ctl || !D.T) no('incompleto ' + D.id); let v = 0, z = 0, n = 0, tm = 0;
  try { for (let liv = 0; liv < 3; liv++) for (let k = 0; k < 12; k++) { n++; const [e, t] = gioca(D, k * 31 + liv * 7 + 1, liv, 'bot'); if (e > 0) { v++; tm = Math.max(tm, t); } if (gioca(D, k * 31 + liv * 7 + 1, liv, 'niente')[0] > 0) z++; } } catch (e) { no(`${D.id}: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); continue; }
  const b = v / n >= 0.97 && (D.niente ? z / n >= 0.97 : z / n <= 0.1); if (b) ok++; else no(`${D.id}: chi sa vince ${v}/${n}, chi non fa niente ${z}/${n}`); if (SOLO) console.log(D.id, `vince ${v}/${n} niente ${z}/${n} t max ${tm.toFixed(2)} di ${D.T}`);
}
if (!SOLO && TUTTI.length !== 100) no('sono ' + TUTTI.length);
console.log(ko ? `ROSSO ${ko}` : `VERDE ${ok}`); process.exit(ko ? 1 : 0);
