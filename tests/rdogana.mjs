// The Dream Customs without pictures: every queue is fair, every fault can be seen, the careful one makes no mistakes and the careless one wakes the valley.
import { coda, DORMIENTI, GENERI, giudica, infrazioni, LUNE, MAX, NOTTI, registro, SEGNI, Turno } from '../src/game/dogana/regole.js';
let ko = 0; const V = process.env.V, t = (n, v, x = '') => { if (!v) ko++; if (!v || V) console.log(v ? 'ok  ' : 'FAIL', n, x); };
t('chi dorme ha orari e gusti tutti suoi', new Set(DORMIENTI.map((d) => d.nome)).size === 12 && DORMIENTI.every((d) => d.a > d.da + 3 && (GENERI.includes(d.no) || d.no === 'incubo'))); t('ogni segno ha una regola', NOTTI.every((n) => n.regole.every((r) => SEGNI[r])) && LUNE.length === 5);
for (let n = 0; n < 7; n++) for (let s = 0; s < 60; s++) {
  const N = NOTTI[n], Q = coda(n, s); let male = ''; const T = new Turno(n, s), visti = [];
  for (let k = T.prossimo(); k; k = T.prossimo()) {
    const g = T.guasti(), c = k.codice; visti.push(c); if (c === 'ok' || c === 'incubo') { if (g.length) male += ` ${c}:${g}`; } else if (c === 'buio') { if ((N.buio === null) !== (g.length === 0) || (N.buio && !g.includes(N.buio))) male += ` buio:${g}`; } else if (!(g.length === 1 && g[0] === c)) male += ` ${c}:${g}(${k.nome} ${k.ora} ${k.genere})`;
    if (!(k.ora >= 18 && k.ora < 38) || !(k.peso >= 1 && k.peso + k.extra <= 12)) male += ` numeri:${k.ora},${k.peso}`; if (!N.regole.includes('peso') && k.extra) male += ' peso'; if (!N.regole.includes('ombra') && k.ombra !== k.tipo) male += ' ombra'; if (c !== 'buio' && k.tipo !== k.genere && c !== 'genere') male += ' tipo'; if (k.nome !== 'Ghirigoro' && c !== 'nome' && !registro(n).some((d) => d.nome === k.nome) && c !== 'buio') male += ' chi';
    let d = giudica(T); if (d.fa === 'valigia') { if (T.apri() !== 'pensiero' || !T.presa()) male += ' valigia'; d = giudica(T); } if (d.segno) T.segna(d.segno); const e = T.timbra(d.fa); if (!e.giusto || !e.esatto) male += ` giudizio:${c}`;
  }
  const no = Q.filter((k) => infrazioni(k, n).length).length; if (male || T.stelle !== 7 || Q.length !== N.lista.length + 1) t(`notte ${n + 1}, fila ${s}`, false, male + ' ' + T.stelle); else if (!s) t(`notte ${n + 1}: ${Q.length} in fila, ${no} da fermare, chi legge tutto prende tre stelle`, true);
}
// careless: lets everybody through
for (let n = 0; n < 7; n++) { const T = new Turno(n); for (let k = T.prossimo(); k && !T.perso; k = T.prossimo()) T.timbra('passa'); t(`notte ${n + 1}: passare tutti non basta`, n === 0 ? T.errori > 2 : T.perso, T.errori); }
{ const T = new Turno(0); T.prossimo(); t('il timbro rosso vuole un motivo', T.timbra('torna').serve === 'segno'); T.segna('ora'); const e = T.timbra('torna'); t('mandare indietro chi è in regola è un errore', !e.giusto && T.errori === 1 && T.stelle === 3); t('un timbro solo a testa', T.timbra('passa') === null); }
{ const T = new Turno(6); for (let k = T.prossimo(); k; k = T.prossimo()) { if (k.buio) { T.segna('sogno'); t('all\'ultimo il timbro rosso non ha più inchiostro', T.timbra('torna').serve === 'inchiostro' && T.timbra('passa').giusto); } else T.timbra('passa'); } void MAX; }
console.log(ko ? `ROSSO ${ko}` : 'VERDE'); process.exit(ko ? 1 : 0);
