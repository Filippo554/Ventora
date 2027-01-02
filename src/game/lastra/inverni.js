// The eight winters, one for every line the lake has kept. A metre is a metre; the ice is a round of thirty.
import { passi, via } from './lame.js';
const S = Math.sin, K = Math.cos, PI = Math.PI;
// the last figure: a star of snow with six loops. Half was cut thirty years ago; the other half never
const stella = (da, a) => { const o = []; for (let i = 0; i <= 900; i++) { const t = da + ((a - da) * i) / 900, k = -5 * t + PI; o.push([S(t) * 13 + S(k) * 7.4, K(t) * 13 + K(k) * 7.4]); } return passi(o); };
export const META = { mia: stella(0, PI), sua: stella(PI, 2 * PI), lamp: [1, 3, 5].map((i) => [S((i * PI) / 6) * 17.2, K((i * PI) / 6) * 17.2]) };
export const BANCA = [3.4, 31.6]; // the bench where Orsola sits
export const INVERNI = [
  { id: 'primo', tipo: 'luci', via: [0, 22, PI], aria: 'sera', par: 70, luci: [[0, 13], [-5, 6], [-12, 3], [-18, -5], [-12, -15], [-1, -18], [10, -14], [16, -4], [11, 7], [3, 17]], lus: [[-21, 11], [-22, -15], [1, -26], [22, -13], [21, 12]], balla: 1 },
  { id: 'anelli', tipo: 'anelli', via: [0, 22, PI], aria: 'sera', par: 90, lamp: [[-9, 8], [10, 7], [-15, -9], [14, -11], [0, -4], [0, -20]], lus: [[-21, 6], [21, 0], [-8, -2], [7, -15], [-9, -21]], balla: 1 },
  { id: 'salti', tipo: 'anelli', via: [0, 23, PI], aria: 'alba', par: 100, crepe: [[-31, 11, 31, 8.5, 1.5], [-31, -8, 31, -9.5, 1.7], [1, -9, 0, -31, 1.6]], lamp: [[-12, 1], [13, 0], [-12, -19], [13, -18]], lus: [[0, 9.8, 1], [-22, 10.6, 1], [20, -9.2, 1], [0.6, -19, 1], [-24, -10]] },
  { id: 'piedi', tipo: 'insieme', via: [0, 22, PI], aria: 'notte', par: 75, serve: 30, sua: via([[0, 14], [-9, 10], [-16, 1], [-11, -9], [0, -6], [11, 3], [18, -6], [11, -17], [0, -19], [-12, -20], [-21, -12], [-20, 6], [-9, 19]], true), lus: [[4, 4], [-4, -12.5], [22, 6], [14, -23], [-24, -2]] },
  { id: 'trottole', tipo: 'trottole', via: [0, 22, PI], aria: 'notte', par: 80, giri: 5, oblo: [[-12, 7], [12, 6], [-11, -13], [11, -14], [0, -3]], lus: [[0, 14], [-22, -3], [21, -3], [0, -23], [-3, 5]] },
  { id: 'biscia', tipo: 'biscia', via: [0, 23, PI], aria: 'sera', par: 100, palco: 1, gente: [[-10, 14], [-21, 5], [-20, -11], [-7, -22], [9, -21], [21, -9], [20, 8], [9, 15]], lus: [[-15, -3], [0, -12], [15, 1], [-24, -14], [25, 1]] },
  { id: 'sottile', tipo: 'sottile', via: [0, 24, PI], aria: 'disgelo', par: 75, lamp: [[-8, 15], [-19, 6], [-9, 1], [-17, -12], [-2, -10], [8, -20], [16, -7], [8, 5], [20, 9]], lus: [[-14, 11], [-14, -4], [-9, -17], [12, -14], [13, 2]] },
  { id: 'meta', tipo: 'duetto', via: [0, 24.5, PI], aria: 'notte', par: 120, serve: 20, sua: META.mia, fine: 1, lus: [] },
];
