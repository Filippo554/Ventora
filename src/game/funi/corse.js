// Eight rides. Seats go from 0 (far left) to 7 (far right), four each side of the driver, who always sits in the middle: nobody ever asked him why.
// b what the body weighs, c what the heart weighs, l what is left of c once somebody has listened
export const SEDI = [-2.96, -2.29, -1.62, -0.95, 0.95, 1.62, 2.29, 2.96];
export const GENTE = {
  clelia: { n: 'Clelia', sp: 'papera', b: 1, c: 1.5, l: 0, a: ['#7a5a9c', '#f0c868'], cap: 'paglia' },
  berto: { n: 'Berto', sp: 'riccio', b: 0.5, c: 1, l: 0, k: 0.74, a: ['#3c8ac0', '#f4e4b8'], cap: 'berretto' },
  zeno: { n: 'Zeno', sp: 'topo', b: 0.3, c: 5, l: -0.1, k: 0.66, a: ['#5a7a5c', '#d8c8a0'], cap: 'sciarpa' },
  gilda: { n: 'Gilda', sp: 'orsa', b: 1.7, c: 0.2, l: -0.2, k: 1.22, a: ['#c8483c', '#f4e8d0'], cap: 'fiore' },
  remo: { n: 'Remo', sp: 'volpe', b: 0.9, c: 3, l: 0, a: ['#2f4a80', '#e0b048'], cap: 'posta' },
  amilcare: { n: 'Amilcare', sp: 'tasso', b: 1.2, c: 2.5, l: 0, k: 1.06, a: ['#8a5a34', '#e8d8b0'], cap: 'coppola' },
  flora: { n: 'Flora', sp: 'lepre', b: 0.8, c: 1.5, l: -0.3, a: ['#e88aa0', '#fff0e0'], cap: 'fiore' },
  saverio: { n: 'Saverio', sp: 'gatto', b: 1, c: 3, l: 0, a: ['#26263a', '#e8e4f0'], cap: 'papillon' },
  iris: { n: 'Iris', sp: 'lontra', b: 0.9, c: 3, l: 0, a: ['#3a7a80', '#f0e0b8'], cap: 'sciarpa' },
  egidio: { n: 'Egidio', sp: 'rana', b: 0.7, c: 1, l: -0.2, k: 0.84, a: ['#b8463c', '#f0d070'], cap: 'papillon' },
  ettore: { n: 'Ettore', sp: 'cane', b: 1.5, c: 3.5, l: 0, k: 1.14, a: ['#d0402c', '#f4f0e8'], cap: 'botte' },
  piera: { n: 'Piera', sp: 'pecora', b: 1, c: 1.5, l: 0, a: ['#6a8ac0', '#f4ecd8'], cap: 'lana' },
  olga: { n: 'Dora', sp: 'talpa', b: 0.8, c: 1, l: 0, k: 0.86, a: ['#6c5a8c', '#e8d090'], cap: 'berretto' },
  amalia: { n: 'Amalia', sp: 'talpa', b: 0.8, c: 0.6, l: -0.2, k: 0.94, a: ['#58485c', '#d8c0c8'], cap: 'scialle' },
  vuoto: { n: 'Il posto vuoto', sp: 'nessuno', b: 0, c: 3.8, l: 0 },
  zoe: { n: 'Zoe', sp: 'volpe', b: 0.4, c: 0.6, l: -0.1, k: 0.68, a: ['#e8a83c', '#f8f0dc'], cap: 'berretto' },
  rocco: { n: 'Rocco', sp: 'castoro', b: 1.3, c: 2, l: 0, k: 1.04, a: ['#4a6a3c', '#e0c890'], cap: 'coppola' },
  cosimo: { n: 'Cosimo', sp: 'riccio', b: 0.9, c: 1.6, l: 0, a: ['#3c4a78', '#e8e0c0'], cap: 'sciarpa' },
  lidia: { n: 'Lidia', sp: 'papera', b: 0.9, c: 2, l: -0.2, a: ['#b03a6c', '#f8dce8'], cap: 'scialle' },
  wanda: { n: 'Wanda', sp: 'gatto', b: 0.9, c: 1.2, l: 0, a: ['#4c8a6c', '#f0e8c8'], cap: 'paglia' },
};
// piloni where the trolley has to go over a tower; raff [where, from which side it pushes down, how hard, for how long]; gelo ice on the cable; buio the motor dies; ult he gets up
export const CORSE = [
  { id: 'prima', aria: 'tramonto', L: 400, piloni: [], raff: [], posti: { 1: 'clelia', 6: 'berto' }, roba: [['baule', -1.35, 2.1]], grazia: 1 },
  { id: 'topo', aria: 'sera', L: 440, piloni: [230], raff: [], posti: { 1: 'zeno', 6: 'gilda' }, roba: [['valigia', 1.2, 0.8]], grazia: 2 },
  { id: 'vento', aria: 'notte', L: 520, piloni: [150, 300, 430], raff: [[95, 1, 0.21, 3.4], [225, -1, 0.25, 3.6], [365, 1, 0.26, 3.4]], posti: { 0: 'remo', 2: 'amilcare', 5: 'flora' }, roba: [['coppa', 1.0, 0.7], ['sacco', 2.5, 1.1]], grazia: 2 },
  { id: 'orchestra', aria: 'stellata', L: 540, piloni: [180, 380], raff: [[285, -1, 0.22, 3]], posti: { 1: 'saverio', 2: 'iris', 6: 'egidio' }, roba: [['contrabbasso', -1.2, 2.3], ['tamburo', 2.2, 0.8]], grazia: 2 },
  { id: 'gelo', aria: 'neve', L: 480, piloni: [290], raff: [[190, 1, 0.2, 3], [400, -1, 0.24, 3.2]], gelo: [120, 250, 350], posti: { 2: 'ettore', 5: 'piera' }, roba: [['slitta', 2.1, 1.4]], grazia: 2 },
  { id: 'posto', aria: 'nebbia', L: 500, piloni: [170, 340], raff: [[255, 1, 0.2, 3]], posti: { 0: 'vuoto', 1: 'amalia', 4: 'zoe', 6: 'rocco' }, roba: [['valigia', 1.3, 0.8]], grazia: 3 },
  { id: 'buio', aria: 'temporale', L: 460, piloni: [110], raff: [[60, -1, 0.19, 3]], buio: 190, scatti: 14, posti: { 1: 'cosimo', 2: 'lidia', 5: 'wanda', 6: 'olga' }, roba: [], grazia: 3 },
  { id: 'ultima', aria: 'alba', L: 460, piloni: [], raff: [], ult: 60, posti: { 0: 'gilda', 1: 'remo', 2: 'zeno', 3: 'amalia', 4: 'iris', 5: 'saverio', 6: 'berto' }, roba: [], grazia: 99, sereni: true },
];
