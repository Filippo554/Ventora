import { CASA, CUCINA } from './casa.js'; import { GIARDINO, MARE } from './giardino.js';
import { AMICI, DANZA } from './danza.js';
import { CITTA, CIELO } from './citta.js';
import { FIERA, NOTTE } from './fiera.js';
const S = { casa: CASA, cucina: CUCINA, giardino: GIARDINO, mare: MARE, fiera: FIERA, notte: NOTTE, citta: CITTA, cielo: CIELO, amici: AMICI, danza: DANZA };
export const TUTTI = Object.entries(S).flatMap(([t, l]) => l.map((d) => Object.assign(d, { tema: t })));
