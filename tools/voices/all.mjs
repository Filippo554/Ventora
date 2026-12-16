// every spoken line: static ones from the source, plus the variants of the lines that contain numbers or names
import fs from 'fs';
const L = JSON.parse(fs.readFileSync('lines.json', 'utf8'));
const add = (s, t) => L.push({ s, t });
const keys = { KeyF: 'F', KeyR: 'R', KeyQ: 'Q', KeyE: 'E', Space: 'Spazio', Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4', Digit5: '5' };
for (const l of L) if (l.item) l.t = l.t.replace(/\{(\w+)\}/g, (m, c) => keys[c] || m);
for (const t of ['Il tempio è a nord, oltre la Selva Antica. Segui il sentiero di terra battuta.',
  'Tieni premuto il tasto sinistro del mouse per caricare il fendente rotante. Funziona anche contro i nemici con lo scudo.',
  'Se ti senti in pericolo, para con il tasto destro e rotola con la barra spaziatrice.',
  'Nelle Rovine del Sole, a ovest, c\'è una tavola di pietra con una melodia antica. Forse dovresti darle un\'occhiata.',
  'Certe pietre della valle ricordano una melodia: le sue note sono incise nella roccia. Suona loro il canto giusto, e ti mostreranno quello che custodiscono.']) add('Maestra Orla', t);
for (const t of ['Il mulino di Gino non si è mai fermato, nemmeno nelle notti di tempesta.',
  'Dicono che i cespugli della valle nascondano gemme. Prova a tagliarli con la spada!',
  'Hai visto l\'Albero Madre? Una volta i suoi fiori coprivano tutto il villaggio di rosa.']) add('Lena', t);
add('Pia', 'Non hai ancora trovato nessuna lucciola dorata. Si fanno vedere solo di notte!');
for (let n = 1; n <= 4; n++) add('Pia', `Finora hai trovato ${n === 1 ? 'una lucciola dorata' : n + ' lucciole dorate'} su 5. Si fanno vedere solo di notte!`);
for (let n = 1; n <= 4; n++) add('Gino', `${n === 4 ? 'Ne manca ancora una' : 'Ne mancano ancora ' + (5 - n)}. Le ho viste razzolare sulla collina, dietro il mulino.`);
for (let c = 1; c <= 40; c++) add('Marta', `Ancora voglia di pescare? Finora hai preso ${c === 1 ? 'un pesce' : c + ' pesci'}.`);
add('', 'Il Seme di Luce vibra nella tua borsa. Suona il Canto del Risveglio qui, davanti alle radici. (Premi F)');
add('', 'Hai raccolto il quarto Frammento di Cuore!\nI frammenti si uniscono in un Cuore Intero: la tua salute massima aumenta di un cuore.');
for (let n = 1; n <= 3; n++) add('', `Hai trovato un Frammento di Cuore!\nNe hai ${n} su 4: raccoglierne quattro ti darà un cuore in più.`);
const SONGS = { awake: ['Canto del Risveglio', 'Risveglia ciò che dorme: sigilli antichi e radici sopite.'], sun: ['Canto del Sole', 'Fa scorrere il tempo fino all\'alba o al tramonto.'] };
for (const [n, d] of Object.values(SONGS)) add('', `Hai imparato il ${n}!\n${d}`);
const h = (s) => { let x = 0x811c9dc5; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } return x.toString(16).padStart(8, '0'); };
const seen = new Set(), out = [];
for (const l of L) { const k = h(l.s + '|' + l.t); if (seen.has(k)) continue; seen.add(k); out.push({ k, s: l.s, t: l.t }); }
fs.writeFileSync('all.json', JSON.stringify(out, null, 1));
console.log(out.length, 'lines', out.reduce((a, l) => a + l.t.length, 0), 'chars');
const by = {}; for (const l of out) by[l.s] = (by[l.s] || 0) + 1; console.log(by);
