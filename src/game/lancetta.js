// The last minute of the year, worked out from what has been moved: no graphics here. Everything is a function of the second and
// of the history of nine small objects, so it can be read forwards, backwards, or stopped with the wine in the air.
import { clamp, lerp, smoothstep } from '../engine/noise.js';

const PI = Math.PI, hyp = Math.hypot;
export const FINE = 60, SALA = { x: 12, z: 8 };
// where a thing can be put down: x, height, z, and how it is called
export const POSTI = {
  leggio: { x: -7.75, y: 1.62, z: -4.6, nome: 'sul leggio del pianoforte' }, tavolino: { x: -3.1, y: 0.86, z: -5.7, nome: 'sul tavolino' }, vassoio: { x: 8.9, y: 1.07, z: -0.2, nome: 'sul vassoio' },
  cappelliera: { x: 6.7, y: 1.74, z: 6.75, nome: 'sulla cappelliera' }, gradino: { x: 0, y: 0.42, z: -6.35, nome: 'ai piedi dell\'orologio' }, bancone: { x: 9.3, y: 1.09, z: -6.55, nome: 'sul bancone' },
  finestra: { x: 11.0, y: 0.36, z: 5.6, nome: 'sotto la finestra' }, mensola: { x: -11.35, y: 1.5, z: 3.5, nome: 'sulla mensola del camino' }, lampada: { x: -9.3, y: 0.8, z: 6.6, nome: 'accanto alla lampada' },
  divano: { x: -3.6, y: 0.62, z: 6.75, nome: 'sul divano' }, buffet: { x: 9.6, y: 1.0, z: 1.5, nome: 'sul buffet' }, credenza: { x: 9.6, y: 1.0, z: 3.1, nome: 'in fondo al buffet' }, vaso: { x: 3.5, y: 0.72, z: -6.1, nome: 'nel vaso dell\'arancio' },
};
export const TERRA = [-1.6, 3.2]; // where the grape stops
export const COSE = {
  uva: { nome: 'Un chicco d\'uva', art: 'il chicco d\'uva', H: [[0, 'gemelli'], [7, 'terra']] },
  boccia: { nome: 'Una palla di neve', art: 'la palla di neve', pesa: true, H: [[0, 'mensola']] },
  occhiali: { nome: 'Gli occhiali della Contessa', art: 'gli occhiali', luccica: true, H: [[0, 'naso'], [3.4, 'vaso']] },
  cucchiaio: { nome: 'Un cucchiaino d\'argento', art: 'il cucchiaino', luccica: true, H: [[0, 'buffet']] },
  campanello: { nome: 'Un campanello', art: 'il campanello', luccica: true, suona: true, H: [[0, 'lampada']] },
  rosa: { nome: 'Una rosa', art: 'la rosa', H: [[0, 'finestra']] },
  cuscino: { nome: 'Un cuscino', art: 'il cuscino', H: [[0, 'divano']] },
  sale: { nome: 'Il barattolo del sale', art: 'il sale', pesa: true, H: [[0, 'bancone']] },
  zucchero: { nome: 'Il barattolo dello zucchero', art: 'lo zucchero', pesa: true, H: [[0, 'credenza']] },
};
export const INVITATI = ['pino', 'flaminia', 'generale', 'merlo', 'gufo', 'contessa', 'gemelli', 'gazza', 'cuoca'];
export const NOMI = { pino: 'Pino', flaminia: 'Madama Flaminia', generale: 'Il Generale', merlo: 'Maestro Merlo', gufo: 'Il Dottor Gufo', contessa: 'La Contessa', gemelli: 'I gemelli', gazza: 'La Gazza', cuoca: 'La cuoca', bibi: 'Bibi', lulu: 'Lulù' };

// ---------------------------------------------------------------- the history of things
export class Minuto {
  constructor() { this.H = {}; for (const k in COSE) this.H[k] = COSE[k].H.map((q) => q.slice()); this.mano = null; this.mosse = 0; this.fatti(); }
  // where a thing is, going by its history alone
  dove(k, t) { let p = null; for (const [a, b] of this.H[k]) if (a <= t + 1e-6) p = b; return p; }
  chi(posto, t) { for (const k in this.H) if (this.dove(k, t) === posto) return k; return null; }
  // somebody in the minute may have used it: from then on it is theirs
  usata(k, t) { for (const u of this.F.usi) if (u.k === k && t >= u.t) return u; return null; }
  libera(k, t) { const p = this.dove(k, t); return this.mano !== k && !this.usata(k, t) && (p === 'terra' || !!POSTI[p]) ? p : null; }
  prendi(k, t) { if (this.mano || !this.libera(k, t)) return false; this.H[k] = this.H[k].filter((q) => q[0] < t); this.H[k].push([t, null]); this.mano = k; this.fatti(); return true; }
  // a place is good if nothing is there from this second on
  occupato(p, t) {
    if (p === 'vassoio' && t >= 8) return 'via'; const ora = this.chi(p, t); if (ora && !this.usata(ora, t)) return ora;
    for (const k in this.H) { if (k === this.mano) continue; const h = this.H[k]; for (const [a, b] of h) if (b === p && a > t) return 'poi'; } return null;
  }
  posa(p, t) { const k = this.mano; if (!k || !POSTI[p] || this.occupato(p, t)) return false; this.H[k] = this.H[k].filter((q) => q[0] < t); this.H[k].push([t, p]); this.mano = null; this.mosse++; this.fatti(); return true; }
  // -------------------------------------------------------------- what follows from it
  fatti() {
    const D = (k, t) => (k === this.mano && this.dove(k, t) === null ? null : this.dove(k, t)), al = (p, t) => { for (const k in this.H) if (D(k, t) === p) return k; return null; }, F = { usi: [] }; this.F = F;
    F.leggio = al('leggio', 11); F.valzer = !!F.leggio && !!COSE[F.leggio].pesa; F.vola = !F.valzer;
    F.vassoio = al('vassoio', 8); if (F.vassoio) F.usi.push({ k: F.vassoio, t: 8, chi: 'pino' });
    F.scivola = D('uva', 14) === 'terra'; if (F.scivola) F.usi.push({ k: 'uva', t: 14, chi: 'pino' });
    F.tavolino = al('tavolino', 23); F.rosa = F.tavolino === 'rosa'; if (F.rosa) F.usi.push({ k: 'rosa', t: 23.4, chi: 'generale' });
    F.asciutta = !F.scivola; F.ballo = F.rosa && F.asciutta && F.valzer; F.cade = F.ballo ? null : F.rosa ? 54 : 52;
    F.cappelliera = al('cappelliera', 13); F.occhiali = F.cappelliera === 'occhiali'; if (F.occhiali) F.usi.push({ k: 'occhiali', t: 14, chi: 'contessa' });
    F.gradino = al('gradino', 18); F.luccica = !!F.gradino && !!COSE[F.gradino].luccica; if (F.luccica) F.usi.push({ k: F.gradino, t: 18.4, chi: 'gazza' });
    F.sveglio = !F.scivola && F.vassoio === 'campanello';
    F.finestra = al('finestra', 27); F.cuscino = F.finestra === 'cuscino'; if (F.cuscino) F.usi.push({ k: 'cuscino', t: 27, chi: 'gemelli' });
    F.bancone = al('bancone', 21.4); F.dolce = F.bancone === 'zucchero'; F.salata = F.bancone === 'sale'; if (F.dolce || F.salata) F.usi.push({ k: F.bancone, t: 21.4, chi: 'cuoca' });
    F.tromba = !F.cuscino; F.tirata = !F.occhiali || F.tromba; F.pendolo = F.luccica;
    F.ok = { pino: !F.scivola, flaminia: F.ballo, generale: F.ballo, merlo: F.valzer, gufo: F.sveglio, contessa: F.occhiali && !F.tirata, gemelli: F.cuscino, gazza: F.luccica, cuoca: F.dolce && !F.tirata };
    F.n = INVITATI.filter((k) => F.ok[k]).length; F.tutti = F.n === INVITATI.length; F.tr = {}; return F;
  }
  // -------------------------------------------------------------- who is where: x, z, yaw, how fast, and what they are doing since when
  dov(chi, t) { const T = (this.F.tr[chi] ||= PERCORSI[chi](this.F)), p = punto(T, t); let sx = 0, sz = 0; for (let i = -3; i <= 3; i++) { const q = rotta(T, t + i * 0.1); sx += Math.sin(q); sz += Math.cos(q); } let g = T.g[0], pr = null; for (const q of T.g) if (q[0] <= t && q !== g) { pr = g[1]; g = q; } const e = punto(T, t + 0.05), d = punto(T, t - 0.05); return { x: p[0], z: p[1], yaw: Math.atan2(sx, sz), v: hyp(e[0] - d[0], e[1] - d[1]) / 0.1, st: g[1], pr, u: t - g[0], strada: strada(T, t) }; }
  bolle(t) { return (this.F.bo ||= BATTUTE(this.F)).filter((b) => t >= b.t && t < b.t + b.d); }
}
// ---------------------------------------------------------------- paths: [second, x, z, looking at (yaw) while still], or a dance
const seg = (T, t) => { const K = T.k; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= t) i++; return i; };
const danza = (T, t) => { const e = T.danza; return e && t >= e.t ? e : null; };
function punto(T, t) { const e = danza(T, t); if (e) return ballo(e, t); const i = seg(T, t), a = T.k[i], b = T.k[i + 1]; if (!b || t <= a[0]) return [a[1], a[2]]; const m = (q, w) => q && w && hyp(q[1] - w[1], q[2] - w[2]) > 0.02; let u = clamp((t - a[0]) / (b[0] - a[0]), 0, 1); const p = m(T.k[i - 1], a), n = m(b, T.k[i + 2]); if (!p && !n) u = u * u * (3 - 2 * u); else if (!p) u = u * u * (2 - u); else if (!n) u = u * (1 + u - u * u); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }
function rotta(T, t) { const e = danza(T, t); if (e) { const a = ballo(e, t), b = ballo({ ...e, m: -e.m }, t); return Math.atan2(b[0] - a[0], b[1] - a[1]); } const i = seg(T, t), a = T.k[i], b = T.k[i + 1]; if (b && t > a[0] && hyp(b[1] - a[1], b[2] - a[2]) > 0.05) return Math.atan2(b[1] - a[1], b[2] - a[2]); return a[3] ?? 0; }
function strada(T, t) { let s = 0; const K = T.k, n = seg(T, t); for (let i = 0; i < n; i++) s += hyp(K[i + 1][1] - K[i][1], K[i + 1][2] - K[i][2]); const p = punto(T, t); return s + hyp(p[0] - K[n][1], p[1] - K[n][2]); }
// two of them, round the cake: the pair turns on itself, and the pair turns round the room
const BALLO = { t: 31, x: -3.75, z: 2.05 };
function ballo(e, t) { const u = t - e.t, k = smoothstep(0, 1.6, u), R = lerp(hyp(BALLO.x, BALLO.z), 3.75, k), f = Math.atan2(BALLO.x, BALLO.z) + (u - 0.8 * smoothstep(0, 1.6, u)) * 0.27, g = e.g0 + Math.max(0, u - 0.4) * 1.75; return [Math.sin(f) * R + Math.sin(g) * 0.52 * e.m, Math.cos(f) * R + Math.cos(g) * 0.52 * e.m]; }
const G0 = Math.atan2(0.35, 0.42);
const PERCORSI = {
  pino: (F) => (F.scivola ? { k: [[0, 8.0, -0.2, PI / 2], [8.6, 8.0, -0.2], [11.2, 4.2, 3.0], [14, -1.5, 3.2], [14.6, -2.2, 3.15, -PI / 2]], g: [[0, 'aspetta'], [7.4, 'solleva'], [8.6, 'vassoio'], [14, 'scivola'], [15.6, 'piange']] }
    : { k: [[0, 8.0, -0.2, PI / 2], [8.6, 8.0, -0.2], [11.2, 4.2, 3.0], [14.4, -2.2, 3.3, -2.3], [17.2, -2.2, 3.3], [18.7, -1.9, 1.3], [21.4, -5.2, -3.7, 2.4], [23.4, -5.2, -3.7], [25.4, -5.3, 1.6], [27, -2.6, 5.0], [30, 4.6, 5.2, 0.8], [32.2, 4.6, 5.2], [34.6, -1.4, 5.0], [36.8, -7.0, 3.7, -1.2], [40, -7.0, 3.7], [42, -6.2, 1.2, 1.4]], g: [[0, 'aspetta'], [7.4, 'solleva'], [8.6, 'vassoio'], [14.6, 'offre'], [17.4, 'vassoio'], [21.4, 'offre'], [23.4, 'vassoio'], [30, 'offre'], [32.2, 'vassoio'], [36.8, 'offre'], [39.6, 'vassoio'], [55, 'brinda']] }),
  flaminia: (F) => (!F.asciutta ? { k: [[0, -3.4, 2.4, 1.2], [16.6, -3.4, 2.4], [21, -10.9, -0.8, -PI / 2]], g: [[0, 'ventaglio'], [14.5, 'schizzo'], [16.6, 'corre'], [21, 'piange']] }
    : F.ballo ? { k: [[0, -3.4, 2.4, 1.2], [14.4, -3.4, 2.4, 0.9], [18, -3.4, 2.4, 1.2], [28, -3.4, 2.4, -2.4], [31, -3.4, 2.4, -2.4]], g: [[0, 'ventaglio'], [14.6, 'beve'], [18, 'ventaglio'], [29.4, 'inchino'], [31, 'balla']], danza: { t: 31, m: 1, g0: G0 } }
      : { k: [[0, -3.4, 2.4, 1.2], [14.4, -3.4, 2.4, 0.9], [18, -3.4, 2.4, 1.2], [28, -3.4, 2.4, F.rosa ? -2.4 : 1.2], [34, -3.4, 2.4, 1.2], [38, -3.4, 2.4], [40, -3.9, 5.6, PI]], g: [[0, 'ventaglio'], [14.6, 'beve'], [18, 'ventaglio'], ...(F.rosa ? [[29.4, 'ride'], [34, 'ventaglio']] : []), [38, 'triste']] }),
  generale: (F) => { const A = [[0, 1.5, -3.5, 2.1], [5, 1.5, -3.5], [11, -4.3, -4.9, 0.12], [22, -4.3, -4.9, 2.2], [24.2, -4.3, -4.9, 2.2]], G = [[0, 'saluta'], [2, 'inchino'], [5, 'cammina'], [11, 'sospira'], [22, 'cerca']]; if (!F.rosa) return { k: [...A, [28, -5.2, -7.05, 0.2]], g: [...G, [24.2, 'cammina'], [29, 'appoggiato']] }; G.push([23.4, 'rosa']); const va = [[29, -4.1, 1.7, 0.75]]; if (F.ballo) return { k: [...A, ...va], g: [...G, [29, 'inchinorosa'], [31, 'balla']], danza: { t: 31, m: -1, g0: G0 } }; return { k: [...A, ...va, [33.4, -4.1, 1.7], [38, -5.2, -7.05, 0.2]], g: [...G, [29, F.asciutta ? 'inchinorosa' : 'cerca'], [33.4, 'triste'], [38.6, 'appoggiato']] }; },
  merlo: (F) => ({ k: [[0, -9.35, -4.6, PI / 2]], g: [[0, 'suona'], ...(F.valzer ? [[10, 'spavento'], [11.6, 'suona']] : [[10, 'spavento'], [12.6, 'ninna']])] }),
  gufo: (F) => ({ k: [[0, -9.3, 4.6, 2.0], [37.6, -9.3, 4.6, 1.9]], g: [[0, 'dorme'], ...(F.sveglio ? [[37.6, 'sobbalzo'], [40.4, 'discorso'], [51, 'brinda']] : [])] }),
  contessa: (F) => ({ k: [[0, 2.8, -4.3, -1.0], [5, 2.8, -4.3], [7, 5.6, -1.6], [12, 5.7, 6.0, 1.0], ...(F.occhiali ? [[38.6, 5.7, 6.0]] : [[38.6, 5.7, 6.0]]), [43.6, 0.6, 1.95, PI], [60, 0.6, 1.95, PI]], g: [[0, 'occhialino'], [2, 'inchino'], [4.4, 'tasta'], [12, 'chiacchiera'], ...(F.occhiali ? [[13.4, 'indossa'], [16, 'ride'], [20, 'ventaglio']] : []), [38.6, 'cammina'], ...(F.tirata ? (F.occhiali ? [[43.6, 'taglia'], [45, 'spavento'], [47, 'triste']] : [[43.6, 'tasta'], [45, 'tira'], [47, 'triste']]) : [[43.6, 'taglia'], [47, 'assaggia'], [49.4, F.dolce ? 'felice' : 'smorfia'], [55, F.dolce ? 'brinda' : 'triste']])] }),
  bibi: (F) => gemello(F, -1), lulu: (F) => gemello(F, 1),
  gazza: (F) => ({ k: [[0, 7.2, -7.15, 0.2], [10, 7.2, -7.15], [11.6, 5.4, -6.9], [13, 5.0, -4.7], [15.4, 2.0, -4.6], [17, 0.85, -5.85, -2.6], [19.6, 0.85, -5.85], [21.6, 2.0, -4.6], [23.8, 5.0, -4.7], [25.6, 5.6, -6.7, -0.3]], g: [[0, 'spia'], [10, 'furtiva'], [17, 'guarda'], [18.4, F.luccica ? 'tesoro' : 'ruba'], [19.6, 'furtiva'], [25.6, F.luccica ? 'tesoro' : 'coccola']] }),
  cuoca: (F) => ({ k: [[0, 11.5, -4.2, -PI / 2], [18.6, 11.5, -4.2], [20.4, 9.3, -5.45, PI], [28, 9.3, -5.45], [30.4, 6.3, -3.2], [34.4, 1.35, -1.25, -0.82], [36.4, 1.35, -1.25], [60, 1.35, -1.25, -0.82]], g: [[0, 'nascosta'], [18.6, 'cammina'], [20.4, 'condisce'], [27, 'solleva'], [28, 'torta'], [35.6, 'fiera'], ...(F.tirata ? [[46, 'piange']] : F.dolce ? [[49.4, 'felice'], [55, 'brinda']] : [[49.4, 'piange']])] }),
};
const gemello = (F, m) => {
  const K = [], c = [8.15, 5.9]; K.push([0, 7.5 + m * 0.35, 4.75 + m * 0.2, -1.9], [7.4, 7.5 + m * 0.35, 4.75 + m * 0.2]); for (let i = 0; i <= 26; i++) { const a = i * 0.72 + (m > 0 ? 0 : PI), r = 0.95; K.push([8.6 + i * 0.62, c[0] + Math.sin(a) * r, c[1] + Math.cos(a) * r]); }
  const W = [11.15, 5.6 + m * 0.33, PI / 2]; K.push([26.6, W[0] - 0.55, W[1], PI / 2], [27.2, W[0], W[1], PI / 2]); if (F.cuscino) return { k: K, g: [[0, 'uva'], [5.4, 'lancia'], [7.4, 'corre'], [27.2, 'finestra'], [56, 'felice']] };
  K.push([39, W[0], W[1], PI / 2], [40.4, 8.6, 5.4 + m * 0.3], [43.4, 1.95 + m * 0.3, 1.75 - m * 0.3, -2.2]); return { k: K, g: [[0, 'uva'], [5.4, 'lancia'], [7.4, 'corre'], [27.2, 'saltella'], [33, 'annoiati'], [39, 'furtiva'], [44.2, 'tromba'], [46, 'ride'], [50, 'annoiati']] };
};

// ---------------------------------------------------------------- what they say: second, length, who, words
const BATTUTE = (F) => {
  const B = [], d = (t, dd, chi, s) => B.push({ t, d: dd, chi, s });
  d(1, 2.6, 'generale', 'Contessa! Che <b>splendore</b>.'); d(3.9, 2.6, 'contessa', 'Generale! L\'ho riconosciuta dalla <b>voce</b>.'); d(4.9, 2.4, 'lulu', 'Guarda come <b>vola</b>!'); d(7.3, 2.4, 'bibi', 'Uno a zero per me.'); d(6.8, 2.2, 'contessa', 'Come mai è tutto <b>sfocato</b>?');
  if (F.vassoio) d(8.7, 2.6, 'pino', F.vassoio === 'campanello' ? 'Un campanello? Chi è <b>servito</b>, lo saprà.' : `Bicchieri, tovaglioli, ${COSE[F.vassoio].art}... <b>strano</b>.`); else d(8.7, 2.4, 'pino', 'Dodici calici. Zero <b>gocce</b> a terra. Mai.');
  d(10.3, 2.3, 'merlo', 'La <b>finestra</b>!'); if (F.valzer) d(12.9, 3, 'merlo', F.leggio === 'sale' ? 'Tenuto fermo dal <b>sale</b>. Che spartito saporito.' : 'Fermo, <b>spartito</b>. Bravo. E tre, e quattro!'); else { d(12.8, 3.4, 'merlo', F.leggio ? 'Troppo <b>leggero</b>! I miei fogli!' : 'I miei <b>fogli</b>! A memoria so solo la ninna nanna...'); d(33, 3, 'merlo', 'Dormi, dormi... <b>scusate</b>. Dormi, dormi...'); }
  if (F.scivola) { d(14.1, 1.6, 'pino', 'Oooh<b>ooops</b>!'); d(14.9, 2, 'flaminia', 'Il mio <b>vestito</b>!'); d(17, 3.4, 'pino', 'Un <b>chicco d\'uva</b>. Trent\'anni di servizio, e un chicco d\'uva.'); d(22, 3.6, 'flaminia', 'Resto dietro la <b>tenda</b>. Fino all\'anno prossimo.'); d(44, 3, 'flaminia', 'È già l\'anno prossimo?'); } else { d(15, 2.2, 'pino', 'Madama, il suo <b>calice</b>.'); d(17.8, 2.8, 'flaminia', F.valzer ? 'Che valzer. Mi prudono le <b>zampe</b>.' : 'Che musica. Mi viene... uaah... <b>sonno</b>.'); d(21.6, 1.7, 'pino', 'Generale.'); d(30.2, 2, 'pino', F.occhiali ? 'Contessa. E... <b>signor attaccapanni</b>.' : 'Un calice anche per il Suo... <b>amico</b>?'); }
  d(11.9, 2.4, 'contessa', 'Barone! Che <b>magro</b>!'); if (F.occhiali) { d(14.6, 2.6, 'contessa', 'Ma questi sono i <b>miei</b>...'); d(17.4, 3, 'contessa', 'Lei non è il Barone. È un <b>attaccapanni</b>!'); } else { if (F.cappelliera) d(15, 2.8, 'contessa', `Barone, ha ${COSE[F.cappelliera].art} in <b>testa</b>.`); d(18.6, 3, 'contessa', 'Lei parla poco, Barone. Mi <b>piace</b>.'); d(35, 3, 'contessa', 'E dica: come sta la sua <b>Baronessa</b>?'); }
  d(12.2, 2.6, 'generale', 'Eccola. Laggiù. Più bella di una <b>medaglia</b>.'); d(22.2, 2.6, 'generale', F.rosa ? 'E questa? Una <b>rosa</b>! Coraggio, Tacchini.' : F.tavolino ? `Le offro... ${COSE[F.tavolino].art}? No. <b>No</b>.` : 'A mani <b>vuote</b>? Ci vorrebbe un <b>fiore</b>...'); if (F.rosa) d(29.2, 2.2, 'generale', F.asciutta ? 'Madama. Mi concede questo...' : 'Ma... era <b>qui</b>.');
  if (F.ballo) { d(30.3, 2.2, 'flaminia', 'Credevo non me lo <b>chiedesse</b> più.'); d(39, 2.8, 'generale', 'Ho vinto nove battaglie. Tremavo di <b>meno</b>.'); } else { if (F.rosa && F.asciutta) d(31, 2.6, 'flaminia', 'Generale, su una <b>ninna nanna</b>?'); const a = F.rosa ? 39 : 30.4; d(a, 3.4, 'generale', 'Mi appoggio qui. A questa... <b>corda</b>.'); d(F.cade - 1.3, 1.6, 'generale', 'Che cos\'è che <b>scricchiola</b>?'); }
  if (F.gradino === null) d(17.1, 1.4, 'gazza', 'Oh. Come <b>brilla</b> il pendolo.'); if (F.luccica) { d(18.6, 2.4, 'gazza', `${COSE[F.gradino].art[0].toUpperCase() + COSE[F.gradino].art.slice(1)}! Per <b>me</b>!`); d(27, 3.4, 'gazza', 'Molto meglio di un pendolo. E non fa <b>tic tac</b>.'); } else { d(18.6, 2.4, 'gazza', 'Lo prendo solo un <b>momento</b>. Per sempre.'); d(27, 3.4, 'gazza', 'Luccica, luccica. E fa anche <b>silenzio</b>.'); }
  d(20.6, 2.4, 'cuoca', F.dolce ? 'Una pioggia di <b>zucchero</b>... così.' : F.salata ? 'Lo <b>zucchero</b> sta sempre qui. A occhi chiusi.' : F.bancone ? `Ma questo è... ${COSE[F.bancone].art}?` : 'E lo zucchero? Dov\'è lo <b>zucchero</b>?'); d(36, 2.8, 'cuoca', F.bancone && (F.dolce || F.salata) ? 'Sette piani. Il mio <b>capolavoro</b>.' : 'Senza zucchero. Fate <b>finta</b> di niente.');
  if (F.cuscino) { d(27.8, 2.6, 'bibi', 'Un <b>cuscino</b>! Ora ci arrivo!'); d(31, 3, 'lulu', 'Nevica <b>all\'insù</b>!'); d(48, 3, 'bibi', 'Zitta. Sta per <b>cominciare</b>.'); } else { d(28, 2.8, 'bibi', 'Non ci <b>arrivo</b>. Che c\'è fuori?'); d(33.4, 2.8, 'lulu', 'Che <b>noia</b>. Ho una trombetta.'); d(44.3, 1.6, 'bibi', '<b>PEEEEEE!</b>'); }
  if (F.sveglio) { d(37.7, 2.4, 'gufo', 'Chi è? Sono <b>sveglio</b>! Sveglissimo!'); d(41, 3.4, 'gufo', 'Amici. Un anno è come una <b>torta</b>...'); d(45, 3.4, 'gufo', '...si divide. Se no, resta <b>lì</b>.'); } else { d(20, 3, 'gufo', 'Zzz... e per finire... <b>zzz</b>...'); d(41, 3.4, 'gufo', 'Zzz... cari amici... <b>zzz</b>...'); }
  if (F.tirata) { if (!F.occhiali) d(43.8, 1.8, 'contessa', 'Il mio <b>scialle</b>! Che ci fa qui?'); d(46.3, 2.4, 'cuoca', 'La <b>TORTA</b>!'); d(48, 2.8, 'contessa', F.occhiali ? 'Quella <b>trombetta</b>!' : 'Era una... <b>tovaglia</b>?'); } else { d(44, 2, 'contessa', 'La prima fetta. Che <b>onore</b>.'); d(49.4, 3, 'contessa', F.dolce ? 'È la fine del mondo. No: dell\'<b>anno</b>!' : F.salata ? '<b>Salata</b>!' : 'Sa di... <b>niente</b>.'); d(52, 2.8, 'cuoca', F.dolce ? 'Ha chiesto il <b>bis</b>!' : 'Il mio capolavoro...'); }
  if (F.cade) { d(F.cade + 1.4, 2.2, 'pino', 'Chi ha spento la <b>luce</b>?'); } if (F.tutti) d(55.2, 3.6, 'pino', 'Signori: i <b>calici</b>!'); return B;
};
// the moments worth a mark on the ribbon: when, whose, what happened, and what happens now
export const MOMENTI = [
  { t: 3.4, chi: 'contessa', k: 'cadono', d: 'Gli occhiali finiscono nel vaso' }, { t: 7, chi: 'gemelli', k: 'uva', d: 'Un chicco d\'uva per terra' }, { t: 8, chi: 'pino', k: 'parte', d: 'Il vassoio parte' }, { t: 11, chi: 'merlo', k: 'vento', d: 'Il vento sul pianoforte' }, { t: 13.4, chi: 'contessa', k: 'barone', d: 'La Contessa guarda la cappelliera' }, { t: 14, chi: 'pino', k: 'scivola', d: 'Il passo di Pino' },
  { t: 18.4, chi: 'gazza', k: 'ruba', d: 'La Gazza davanti all\'orologio' }, { t: 21.4, chi: 'cuoca', k: 'zucchero', d: 'La mano sul barattolo' }, { t: 23.4, chi: 'generale', k: 'fiore', d: 'Il Generale cerca un fiore' }, { t: 27, chi: 'gemelli', k: 'finestra', d: 'I gemelli alla finestra' }, { t: 37, chi: 'gufo', k: 'sveglia', d: 'Pino passa accanto al Dottore' }, { t: 45, chi: 'cuoca', k: 'taglio', d: 'Il taglio della torta' }, { t: 52, chi: 'flaminia', k: 'lampadario', d: 'Il lampadario' }, { t: 60, chi: null, k: 'mezzanotte', d: 'Mezzanotte' },
];
// one way of doing it, for the tests: take what, when, put where, when
export const SOLUZIONE = [['sale', 5, 'leggio', 6], ['zucchero', 5, 'bancone', 10], ['uva', 10, 'credenza', 12], ['occhiali', 5, 'cappelliera', 9], ['cucchiaio', 5, 'gradino', 12], ['campanello', 3, 'vassoio', 4], ['rosa', 5, 'tavolino', 12], ['cuscino', 5, 'finestra', 20]];
