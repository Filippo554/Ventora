// The shop without pictures: a bot walks every room with the same keys a person has. V=1 prints the steps, N=room.
import { Bottega } from '../src/game/riga/cose.js';
import { STANZE, VIA } from '../src/game/riga/stanze.js';
import { Bot } from '../src/game/riga/bot.js';
let ko = 0; const V = process.env.V, N = process.env.N;
import { Asta, BotAsta } from '../src/game/riga/martello.js';
[...STANZE, VIA].forEach((L, n) => {
  if (N !== undefined && +N !== n) return; const B = new Bottega(L), b = new Bot(B), ev = {}; let last = -1; while (B.t < 400 && !B.fatto && !b.perso && b.n < L.bot.length) { B.passo(1 / 60, b.passo(1 / 60)); for (const e of B.eventi.splice(0)) { ev[e.e] = (ev[e.e] || 0) + 1; if (V && ['rotto', 'caduta', 'piastra', 'piastraSu', 'cera', 'cassa', 'mulino', 'bottone', 'brucia', 'spento'].includes(e.e)) console.log('   ', B.t.toFixed(1), e.e, e.c?.tipo || '', e.i ?? ''); } if (V && b.n !== last) { last = b.n; const c = B.io; console.log(b.n, JSON.stringify(L.bot[b.n] || ''), c.tipo, c.x.toFixed(1), c.y.toFixed(2), c.z.toFixed(1)); } }
  const q = B.B.filter((e) => e.preso).length, ok = B.fatto && q === L.bottoni.length; if (!ok) ko++; console.log(ok ? 'ok  ' : 'FAIL', L.nome, B.t.toFixed(0) + ' s', `bottoni ${q}/${L.bottoni.length}`, B.fatto ? '' : JSON.stringify(b.perso || { passo: b.n, x: B.io.x }), JSON.stringify(ev));
});
if (N === undefined || N === 'asta') for (let k = 0; k < 4; k++) { const B = new Asta(), b = new BotAsta(B), ev = {}; for (let j = 0; j < k * 17; j++) B.passo(1 / 60, {}); while (B.t < 200 && !B.fatto && !B.perso) { B.passo(1 / 60, b.passo(1 / 60)); for (const e of B.eventi.splice(0)) { ev[e.e] = (ev[e.e] || 0) + 1; if (V && ['venduto', 'fase', 'legnata', 'fascia', 'ceppo', 'toc', 'perso'].includes(e.e)) console.log('   ', B.t.toFixed(1), e.e, e.n ?? '', e.c?.tipo || ''); } } if (!B.fatto) ko++; console.log(B.fatto ? 'ok  ' : 'FAIL', 'L\'Asta', B.t.toFixed(0) + ' s', 'fase', B.b.fase, JSON.stringify(ev)); }
console.log(ko ? `FAIL ${ko}` : 'VERDE'); process.exit(ko ? 1 : 0);
