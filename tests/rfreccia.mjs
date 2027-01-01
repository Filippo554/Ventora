// The arrow without pictures: every lamp of every town can be reached, every ring passed, and nothing is lost by missing.
import { build } from 'esbuild'; import { pathToFileURL } from 'url'; import { mkdtempSync } from 'fs'; import { tmpdir } from 'os'; import { join } from 'path';
const d = mkdtempSync(join(tmpdir(), 'rf-')), f = join(d, 'r.mjs'); await build({ stdin: { contents: "export * from './src/game/frecciarule.js'; export * from './src/game/borghi.js'; export * from './src/game/frecciabot.js';", resolveDir: process.cwd() }, bundle: true, format: 'esm', outfile: f, logLevel: 'error' }); const { Volo, BORGHI, allo, vie } = await import(pathToFileURL(f));
let ko = 0, n = 0; const ok = (q, c, i = '') => { n++; if (!c) ko++; console.log(c ? 'ok  ' : 'FAIL', q, i); };
const D = process.argv.includes('-v');
for (const [b, T] of BORGHI.entries()) {
  if (process.env.SOLO && !process.env.SOLO.split(',').includes(T.id)) continue;
  const t0 = Date.now(), M = T.fa(); let m = []; for (const [i, l] of M.lumi.entries()) { M.chiudi(); if (M.S.dentro(l.x, l.y, l.z)) m.push('lume ' + i); } if (M.S.dentro(...M.da.p)) m.push('partenza'); for (const [i, r] of M.anelli.entries()) if (M.S.dentro(r.x, r.y, r.z)) m.push('anello ' + i); ok(`${T.nome}: niente è murato`, !m.length, m.join());
  const V = vie(T); if (D) for (const q of V.G) console.log('   da', q.da, '→', q.a.map((e) => e.a + (e.pelo.length ? '(' + e.pelo + ')' : '')).join(' ')); ok(`${T.nome}: tutti i lumi si raggiungono`, V.manca.length === 0, `mancano [${V.manca}]  primi tiri ${V.G[0].a.length}  ${((Date.now() - t0) / 1000).toFixed(1)} s`); ok(`${T.nome}: ogni passaggio stretto si può fare`, V.peli.size === M.anelli.length, [...V.peli].join());
}
{ const M = BORGHI[0].fa(), P = new Volo(M); P.scocca([0, -1, 0]); for (let i = 0; i < 90 && P.st === 'vola'; i++) P.tick(1 / 60); ok('chi tira per terra perde la freccia, non il resto', P.st === 'perso' && P.perche === 'terra'); P.torna(); ok('e torna da dove era partita', P.st === 'mira' && P.p[2] === M.da.p[2]); let g = 0; P.scocca([0, 0.5, -1]); for (let i = 0; i < 60; i++) g += P.sterza(0.1, 0, 1 / 60) * 0.1; ok('la penna si stanca', P.piega < 3 && g < 1.8, g.toFixed(2)); }
if (!process.env.SOLO) for (const T of BORGHI) { const V = vie(allo(T, 0)); ok(`${T.nome}, allo specchio: si finisce`, !V.manca.length && V.peli.size === 3 - (T.id === 'pozzo'), `mancano [${V.manca}] passaggi ${V.peli.size}`); }
console.log(ko ? 'ROSSO' : 'VERDE', n - ko + '/' + n); process.exit(ko ? 1 : 0);
