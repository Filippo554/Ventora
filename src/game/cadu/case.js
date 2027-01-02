// The houses that fall, and what they are made of. Metres; the origin is the middle of the floor, at the height of the boards.
// s: where it goes [x, y, z, quarter turns]; h: half sizes; m: how the air treats it (-1 floats, 0, 1, 2 sinks); sym: how many turns look the same; dopo: what must be there first
// dentro: goes in from above, so there must be no roof; ess: without it, it is not a house
const P = (nome, s, h, m, o = {}) => ({ nome, s, h, m, sym: 1, dopo: [], ...o });
export const MURI = ['davanti', 'dietro', 'fianco', 'fianco2'];
export const PEZZI = {
  davanti: P('la facciata', [0, 1.5, 2.5, 0], [3, 1.5, 0.14], 1, { ess: 1 }),
  dietro: P('il muro dietro', [0, 1.5, -2.5, 0], [3, 1.5, 0.14], 1, { ess: 1, sym: 2 }),
  fianco: P('un fianco', [-3, 1.5, 0, 1], [2.5, 1.5, 0.14], 1, { ess: 1, sym: 2, gr: 'fianco' }),
  fianco2: P('un fianco', [3, 1.5, 0, 1], [2.5, 1.5, 0.14], 1, { ess: 1, sym: 2, gr: 'fianco' }),
  tetto: P('il tetto', [0, 4.05, 0, 0], [3.6, 1.05, 3.1], 1, { ess: 1, sym: 2, dopo: MURI, tetto: 1 }),
  falda: P('mezzo tetto', [0, 4.05, 1.55, 0], [3.6, 1.05, 1.55], 1, { ess: 1, dopo: MURI, tetto: 1, gr: 'falda' }),
  falda2: P('mezzo tetto', [0, 4.05, -1.55, 2], [3.6, 1.05, 1.55], 1, { ess: 1, dopo: MURI, tetto: 1, gr: 'falda' }),
  sopra: P('il piano di sopra', [0, 4.3, 0, 0], [3.05, 1.3, 2.55], 2, { ess: 1, sym: 2, dopo: MURI, tetto: 1 }),
  camino: P('il camino', [1.75, 4.95, -1.3, 0], [0.42, 0.95, 0.42], 1, { sym: 4, dopo: ['tetto', 'falda2'] }),
  porta: P('la porta', [0, 1.06, 2.55, 0], [0.55, 1.05, 0.1], 0, { sym: 2, dopo: ['davanti'] }),
  letto: P('il letto', [-1.85, 0.5, -1.05, 0], [0.85, 0.5, 1.2], 1, { dentro: 1 }),
  tavolo: P('il tavolo', [1.3, 0.45, 0.7, 0], [0.85, 0.45, 0.6], 0, { dentro: 1, sym: 2 }),
  stufa: P('la stufa', [1.95, 0.75, -1.75, 0], [0.5, 0.75, 0.42], 2, { dentro: 1, ferro: 1 }),
  vasca: P('la vasca', [-1.75, 0.4, 0.9, 1], [1.0, 0.42, 0.5], 2, { dentro: 1, ferro: 1, sym: 2 }),
  piano: P('il pianoforte', [1.35, 0.8, -1.7, 0], [0.95, 0.8, 0.5], 2, { dentro: 1 }),
  libreria: P('la libreria', [-0.9, 1.05, -2.1, 0], [0.9, 1.05, 0.22], 1, { dentro: 1 }),
  orologio: P('la pendola', [2.5, 1.1, -1.9, 0], [0.32, 1.1, 0.25], 0, { dentro: 1 }),
  lampada: P('la lampada', [-2.3, 0.9, 1.6, 0], [0.35, 0.9, 0.35], 0, { dentro: 1, sym: 4 }),
  tappeto: P('il tappeto', [0.2, 0.06, 0.5, 0], [1.5, 0.05, 1.0], -1, { dentro: 1, sym: 2 }),
  fiori: P('la fioriera', [1.85, 0.72, 2.82, 0], [0.8, 0.3, 0.22], 0, { sym: 2, dopo: ['davanti'] }),
  parafulmine: P('il parafulmine', [-3.35, 2.9, -2.85, 0], [0.18, 2.9, 0.18], 0, { sym: 4 }),
};
// one of these falls: p [what, x, y, z, quarter turns]
export const CASE = [
  { id: 'lepre', H: 4300, aria: 'mattino', p: [['davanti', 0, -2, 12, 0], ['dietro', -9, 4, -12, 0], ['fianco', -15, -9, 4, 1], ['fianco2', 15, 7, -4, 1], ['tetto', 6, 17, 13, 1], ['porta', -10, -15, 13, 0]] },
  { id: 'talpa', H: 4600, aria: 'vento', vento: [[1, 0.2], [-0.3, 1], [-1, -0.2], [0.5, -0.9], [0.9, 0.5]], p: [['dietro', -13, 2, -11, 1], ['davanti', 14, -6, 10, 2], ['fianco', -16, 10, 7, 0], ['fianco2', 11, 14, -14, 1], ['letto', 3, -17, 16, 0], ['tetto', -12, 22, -6, 0], ['camino', 19, -13, -6, 0]] },
  { id: 'rana', H: 5000, aria: 'oro', p: [['piano', 7, -46, 8, 1], ['tappeto', -9, 38, -8, 0], ['lampada', 13, 22, 9, 0], ['davanti', -12, -12, 12, 3], ['dietro', 12, 6, -13, 1], ['fianco', -17, 3, -5, 0], ['fianco2', 17, -20, 2, 1], ['tetto', 2, 27, -17, 1]] },
  { id: 'pecora', H: 5200, aria: 'nuvola', cieco: 1, p: [['orologio', 9, 3, 12, 0, 'tic'], ['porta', -13, -7, 9, 0, 'campana'], ['dietro', 14, 9, -9, 0], ['davanti', -6, -14, -15, 2], ['fianco', -17, 6, -3, 1], ['fianco2', 16, -11, 5, 0], ['letto', -3, 15, 15, 1, 'molla'], ['tetto', 3, 21, -14, 1]] },
  { id: 'volpe', H: 5600, aria: 'rosa', oche: 1, p: [['davanti', 13, -5, 9, 0], ['dietro', -12, 7, -12, 1], ['fianco', 0, 0, 0, 1, 'oca'], ['fianco2', 0, 0, 0, 0, 'oca'], ['libreria', 0, 0, 0, 0, 'oca'], ['sopra', 8, -24, -15, 1], ['tetto', -11, 25, 9, 0], ['camino', 0, 0, 0, 0, 'oca']] },
  { id: 'gatto', H: 5400, aria: 'temporale', fulmini: 1, p: [['parafulmine', 9, 9, 11, 0], ['stufa', -11, -18, 9, 1], ['vasca', 14, -12, -9, 0], ['dietro', -13, 4, -11, 0], ['davanti', 12, 12, 12, 1], ['fianco', -17, -5, 2, 0], ['fianco2', 18, 2, 3, 1], ['tetto', -5, 24, -14, 1]] },
  { id: 'riccio', H: 5600, aria: 'alba', gira: 1, p: [['dietro', 12, 3, -12, 1], ['davanti', -13, -4, 11, 0], ['fianco', 16, -9, 6, 0], ['fianco2', -16, 8, -5, 1], ['letto', 7, -19, 14, 1], ['tavolo', -9, 14, 14, 0], ['falda', 12, 20, 8, 2], ['falda2', -12, 24, -9, 1]] },
  { id: 'rondo', H: 7000, aria: 'tramonto', amici: 1, p: [['davanti', -9, -4, 13, 0, 'ugo'], ['dietro', 13, 3, -11, 1], ['fianco', -17, 7, -2, 0], ['fianco2', 17, -7, 4, 1], ['letto', 5, -14, 16, 0, 'tosca'], ['tappeto', -11, 24, 9, 0, 'bice'], ['lampada', 14, 14, 10, 0, 'clotilde'], ['falda', 11, 24, -11, 2, 'nerone'], ['falda2', -14, 17, -12, 1, 'pino'], ['camino', -4, 32, -4, 0, 'gaspare']] },
];
