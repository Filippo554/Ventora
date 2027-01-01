// The long wave without pictures: every sea can be surfed to the end, with everything in it, and nobody is punished for not knowing how.
import { build } from 'esbuild'; import { pathToFileURL } from 'url'; import { mkdtempSync } from 'fs'; import { tmpdir } from 'os'; import { join } from 'path';
const d = mkdtempSync(join(tmpdir(), 'ro-')), f = join(d, 'r.mjs'); await build({ stdin: { contents: "export * from './src/engine/mareggio.js'; export * from './src/game/tavola.js'; export * from './src/game/ondabot.js'; export { MARI } from './src/world/onda.js'; export { SOGLIE, TUBO } from './src/game/ondavoci.js';", resolveDir: process.cwd() }, bundle: true, format: 'esm', outfile: f, logLevel: 'error' });
const { Mareggio, Tavola, Corrente, Pilota, MARI, SOGLIE, TUBO } = await import(pathToFileURL(f).href);
let ko = 0, n = 0; const ok = (q, c, i = '') => { n++; if (!c) ko++; console.log(c ? 'ok  ' : 'FAIL', q, i); }, DT = 1 / 60;
const corre = (R, seme, mano) => { const M = Object.create(Mareggio.prototype); Object.assign(M, { H: R.H, L: R.L, B: 1, cs: R.cs, cw: R.cw, o: {} }); const T = new Tavola(M), C = new Corrente(M, R, seme); let male = 0; for (let t = 0; t < R.durata; t += DT) { T.step(DT, mano(T, C, t, DT)); C.step(DT, [T]); if (![T.x, T.v, T.w, T.punti].every(Number.isFinite) || T.x < -12 || T.x > M.L * 4.1) male++; } T.incassa(); return { T, C, male }; };
const caso = (seme) => () => (seme = (seme * 16807) % 2147483647) / 2147483647;
// somebody who has just picked up the keys: late, too much, and sometimes the wrong one
const alleprime = (seme) => { const a = caso(seme); let k = {}, t1 = 0, giu = 1; return (T, C, t) => { k.salta = false; if (t > t1) { t1 = t + 0.28 + 0.3 * a(); if (T.v < 0.2) giu = 0; if (T.v > 0.48) giu = 1; k = { gira: a() < 0.25 ? 0 : giu ? -1 : 1, tuffa: a() < 0.3, frena: T.x > T.M.L && C.aperto && a() < 0.6, salta: a() < 0.06, mano: a() < 0.3 ? 1 : -1, gy: 0 }; if (T.aria) k.gira = a() < 0.5 ? 1 : 0; } return k; }; };
for (const [i, R] of MARI.entries()) {
  const S = [11, 12, 13, 14, 15, 16], A = S.map((s) => { const P = new Pilota(); return corre(R, s, (T, C, t, dt) => P.pensa(T, C, dt)); });
  ok(`${R.nome}: si arriva in fondo, e si trova tutto`, A.every((q) => !q.male && q.C.prese.length === (R.cose?.length || 0)), A.map((q) => q.C.prese.length).join(' '));
  ok(`${R.nome}: le conchiglie si possono prendere`, A.filter((q) => q.T.punti >= SOGLIE[i]).length >= 4 && A.filter((q) => q.T.tubi >= TUBO[i]).length >= 4, A.map((q) => `${Math.round(q.T.punti / 1000)}k/${q.T.tubi.toFixed(0)}s`).join(' '));
  const B = S.map((s) => corre(R, s, alleprime(s))); ok(`${R.nome}: alle prime armi si cade poco`, B.every((q) => !q.male && q.T.cadute <= 5) && B.some((q) => !R.cose?.length || q.C.prese.length), B.map((q) => `${q.T.cadute}c ${Math.round(q.T.punti / 1000)}k`).join(' '));
  const Z = corre(R, 11, () => ({})); ok(`${R.nome}: chi lascia i tasti resta in piedi`, !Z.male && Z.T.cadute <= 1, Z.T.cadute + ' cadute');
}
console.log(ko ? 'ROSSO' : 'VERDE', n - ko + '/' + n); process.exit(ko ? 1 : 0);
