// every note of every track is a real note (no browser): node tests/musica.mjs
import { build } from 'esbuild'; import { pathToFileURL } from 'url'; import { tmpdir } from 'os'; import { join } from 'path';
const out = join(tmpdir(), 'ventora-musica-' + process.pid + '.mjs');
await build({ entryPoints: [new URL('../src/engine/audio.js', import.meta.url).pathname], bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'error' });
const A = await import(pathToFileURL(out)); const P = Object.values(A).find((x) => x?.prototype?.spartito).prototype; let bad = 0, n = 0;
for (const k of Object.keys(A.TRACKS)) {
  const { events, loopLen } = P.spartito.call(P, k); n++; const x = events.filter((e) => ![e.t, e.d, e.v].every(Number.isFinite) || (e.L !== 'drums' && !Number.isFinite(e.n))), melo = events.filter((e) => e.L === 'lead').reduce((m, e) => Math.max(m, e.t), 0);
  const T = A.TRACKS[k], du = (q) => (typeof q === 'string' ? q.trim().split(/\s+/).reduce((a, w) => a + (parseFloat(w.split(':')[1]) || 0), 0) : 0), dl = du(T.lead), dc = du(T.chords); if (dl && dc && Math.abs(dl - dc) > 1e-6 && Math.abs(dc / dl - Math.round(dc / dl)) > 1e-6) { bad++; console.log('FAIL', k, 'melodia', dl, 'accordi', dc); }
  if (x.length || !events.length || !(loopLen > 0) || melo >= loopLen + 1e-6) { bad++; console.log('FAIL', k, x.length, melo, loopLen, JSON.stringify(x[0] || null)); }
}
console.log((bad ? 'ROSSO ' : 'VERDE ') + n + ' brani, guasti ' + bad); process.exit(bad ? 1 : 0);
