// The Music Box without the game: every room has a way through, it takes the turns it says, and a figurine always does again what was done.
import { STANZE, Giro, Guida, risolvi, stelle, DT } from '../src/game/carillonrule.js';
let ok = 0, no = 0; const t = (n, c, x = '') => { c ? ok++ : no++; console.log(c ? 'ok  ' : 'NO  ', n, x); };
for (const R of STANZE) {
  const { tr, G } = risolvi(R); t(`${R.id}: si risolve`, G.vinta > 0, `${G.vinta.toFixed(1)} s su ${R.T}, oro ${R.oro}, giri ${tr.length}/${R.par}`); t(`${R.id}: tre stelle`, stelle(R, G) === 7, stelle(R, G));
  // without one of the figurines the same plan does not work
  for (let k = 0; k < R.sol.length - 1; k++) { const { G: H } = risolvi({ ...R, sol: R.sol.filter((_, i) => i !== k) }); if (H.vinta) t(`${R.id}: serve la statuina ${k + 1}`, false, H.vinta); }
  // replaying all the tracks as figurines gives the same result
  const H = new Giro(R, tr); while (!H.finito && !H.vinta) H.passo({}); t(`${R.id}: rifatto uguale`, Math.abs(H.vinta - G.vinta) < 0.05, H.vinta.toFixed(2));
}
t('un giro dura quanto dice', (() => { const G = new Giro(STANZE[0]); let n = 0; while (!G.finito) { G.passo({ x: 1 }); n++; } return Math.abs(n * DT - 12) < 0.02; })());
t('nessuno esce dal palco', (() => { for (const R of STANZE) { const G = new Giro(R); let a = 1; while (!G.finito) { a = (a * 16807) % 2147483647; const g = (Math.floor(G.t / 40) * 2.4 + R.T) % 6.28; G.passo({ x: Math.sin(g), z: Math.cos(g), usa: a % 50 === 0 }); if (Math.abs(G.io.x) > 7.4 || Math.abs(G.io.z) > 4.6 || R.vuoti.some((b) => Math.abs(G.io.x - b[0]) < b[2] / 2 && Math.abs(G.io.z - b[1]) < b[3] / 2)) return false; } } return true; })());
console.log(no ? 'ROSSO' : 'VERDE', ok, no); process.exit(no ? 1 : 0);
