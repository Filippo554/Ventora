// Cooking: things to gather around the valley (apples under the trees, mushrooms among the pines, berries, wild thyme, eggs by
// Gino's hens, the sugar of the clouds, fish from Marta), a pot at home and three camps outdoors, seven recipes to find out by
// trying. A dish heals and gives one good effect for some minutes; a new dish takes the place of the one before.
// save.food = { bag: { id: n }, known: { dish: true }, taken: { spot: when }, t: seconds spent in the valley }; save.meal = { id, t }
import * as THREE from 'three';
import { VLight } from '../engine/vlights.js';
import { rate } from '../engine/particles.js';
import { noSnow } from '../engine/atmos.js';
import { mulberry32 } from '../engine/noise.js';
import { ISLES, isleY } from '../world/isles.js';
import { wait } from './flute.js';

export const INGR = {
  mela: { name: 'Mela rossa', where: 'Sotto gli alberi dei prati', color: '#d8402e' }, fungo: { name: 'Fungo della selva', where: 'Ai piedi dei pini, nella selva', color: '#c8743a' },
  bacca: { name: 'Bacche blu', where: 'Nei cespugli dei prati', color: '#4a5ad0' }, timo: { name: 'Timo selvatico', where: 'Tra le rocce delle Rupi e delle rovine', color: '#9a7ad0' },
  uovo: { name: 'Uovo fresco', where: 'Vicino al mulino, dove razzolano le galline', color: '#f4e4cc' }, pesce: { name: 'Filetto di pesce', where: 'Pescando al Lago Specchio', color: '#8fc0d0' },
  zucchero: { name: 'Zucchero di nuvola', where: 'Sulle isole nel cielo', color: '#ffd0ea' },
  carota: { name: 'Carota', where: 'Nell\'orto di Arin', color: '#ff8a30' }, fragola: { name: 'Fragola', where: 'Nell\'orto di Arin', color: '#ef3a40' }, pomodoro: { name: 'Pomodoro', where: 'Nell\'orto di Arin', color: '#ec4426' }, cavolo: { name: 'Cavolo', where: 'Nell\'orto di Arin', color: '#a4d07c' }, girasole: { name: 'Girasole', where: 'Nell\'orto di Arin', color: '#ffc52a' }, zucca: { name: 'Zucca', where: 'Nell\'aiuola rotonda dell\'orto', color: '#ff9a2e' },
};
export const DISHES = {
  zuppa: { name: 'Zuppa di funghi', of: ['fungo', 'fungo', 'timo'], eff: 'forza', what: 'I colpi di spada fanno più male', time: 300, color: '#b8743a', hint: 'Due doni della selva e un\'erba di roccia', line: { s: '', t: 'Densa, scura, profumata di bosco. Un cucchiaio, e le braccia sembrano fatte di quercia.' } },
  torta: { name: 'Torta di mele', of: ['mela', 'mela', 'uovo'], eff: 'corazza', what: 'I danni si dimezzano', time: 300, color: '#d89040', hint: 'Due frutti rossi e quello che lasciano le galline', line: { s: '', t: 'La crosta scricchiola, dentro è tutta autunno. Con una fetta così, niente fa più tanta paura.' } },
  trota: { name: 'Pesce alle erbe', of: ['pesce', 'timo'], eff: 'passo', what: 'Si corre più veloci', time: 300, color: '#8fc0d0', hint: 'Il lago e la roccia, nient\'altro', line: { s: '', t: 'Leggero come l\'acqua del lago. Le gambe hanno già voglia di correre.' } },
  frittata: { name: 'Frittata del mugnaio', of: ['uovo', 'uovo', 'fungo'], eff: 'vigore', what: 'I cuori tornano poco a poco', time: 240, color: '#f0c840', hint: 'Una colazione da mulino, con un tocco di selva', line: { s: '', t: 'Alta, dorata, fumante. È la colazione di chi si alza prima del vento.' } },
  macedonia: { name: 'Macedonia dei prati', of: ['mela', 'bacca', 'bacca'], eff: 'fortuna', what: 'Le gemme valgono il doppio', time: 300, color: '#6a5ad8', hint: 'Il rosso e il blu dei prati, più blu che rosso', line: { s: '', t: 'Rosso e blu, dolce e aspro. Chi la mangia trova sempre qualcosa che luccica.' } },
  spuma: { name: 'Spuma di nuvola', of: ['zucchero', 'bacca'], eff: 'piuma', what: 'La vela plana molto più a lungo', time: 360, color: '#ffc0e4', hint: 'Il dolce del cielo e il blu dei prati', line: { s: '', t: 'Non pesa niente. Dopo il primo boccone, nemmeno tu.' } },
  banchetto: { name: 'Banchetto della Valle', of: ['pesce', 'uovo', 'mela'], eff: 'festa', what: 'Cuori al completo, forza e vigore insieme', time: 360, color: '#ffd860', hint: 'Il lago, il mulino e i prati nello stesso piatto', line: { s: '', t: 'Il lago, il mulino e i prati, tutti nello stesso piatto. È il sapore della valle intera.' } },
};
Object.assign(DISHES, {
  minestrone: { name: 'Minestrone dell\'orto', of: ['carota', 'pomodoro', 'cavolo'], eff: 'orto', what: 'Danni dimezzati e cuori che tornano', time: 420, color: '#d8703a', hint: 'Tre verdure dell\'orto: una arancione, una rossa, una verde', line: { s: '', t: 'Fumante, colorato, con l\'orto intero nel cucchiaio. Dopo un piatto così, il freddo se ne va da solo.' } },
  crostata: { name: 'Crostata di fragole', of: ['fragola', 'fragola', 'uovo'], eff: 'dolce', what: 'Si corre più veloci e le gemme valgono doppio', time: 420, color: '#e8465a', hint: 'Due cuori rossi dell\'orto, e l\'uovo di una gallina', line: { s: '', t: 'Lucida come vetro, dolce come un pomeriggio libero. Le gambe partono prima della testa.' } },
  vellutata: { name: 'Vellutata di zucca', of: ['zucca', 'zucca', 'timo'], eff: 'zucca', what: 'Forza, corazza e vigore insieme', time: 420, color: '#f0922e', hint: 'Il gigante dell\'orto, due volte, e un\'erba di roccia', line: { s: '', t: 'Densa e dorata come l\'ultima luce d\'autunno. Con questa dentro, si può affrontare qualunque notte.' } },
});
// Zelia's bread, from the bakery of the village (game/borgo.js): a meal like the others, but not a recipe to find
export const LOAVES = {
  pagnotta: { name: 'Pagnotta di Zelia', eff: 'vigore', what: 'I cuori tornano poco a poco', time: 420, color: '#d89a4a', line: { s: '', t: 'La crosta canta quando la spezzi. Dentro è morbida come un cuscino, e scalda fino alle ginocchia.' } },
  focaccia: { name: 'Focaccia al timo', eff: 'passo', what: 'Si corre più veloci', time: 420, color: '#c8b04a', line: { s: '', t: 'Olio, sale e timo di roccia. Ne resta un pezzo per dopo. No, non ne resta.' } },
  treccia: { name: 'Treccia dolce', eff: 'fortuna', what: 'Le gemme valgono il doppio', time: 420, color: '#f0c060', line: { s: '', t: 'Tre fili di pasta, intrecciati come una promessa. Chi trova la mandorla ha fortuna. Trovata!' } },
};
export const dishById = (id) => DISHES[id] || LOAVES[id];
const MUSH = { name: 'Pappone misterioso', color: '#8a8a6a', line: { s: '', t: 'Grigio, tiepido, con qualcosa che galleggia. Riempie la pancia, e tanto basta.' } };
const GIVES = { forza: ['forza'], corazza: ['corazza'], passo: ['passo'], vigore: ['vigore'], fortuna: ['fortuna'], piuma: ['piuma'], festa: ['forza', 'vigore'], orto: ['corazza', 'vigore'], dolce: ['passo', 'fortuna'], zucca: ['forza', 'corazza', 'vigore'] };
export const food = (S) => S.food || (S.food = { bag: {}, known: {}, taken: {}, t: 0 });
export const knownN = (S) => (S.food ? Object.keys(DISHES).filter((k) => S.food.known[k]).length : 0);
export const mealGives = (S, what) => { const m = S && S.meal; return !!(m && m.t > 0 && dishById(m.id) && GIVES[dishById(m.id).eff].includes(what)); };
const same = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join();
export const dishOf = (list) => Object.keys(DISHES).find((k) => same(DISHES[k].of, list)) || null;

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0, p) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (p) p.add(o); return o; };
const lathe = (pts, n = 24) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);

// a sheet of living flame, drawn by the shader: turned towards the eye outdoors, still in a hearth
export function makeFire(w, h) {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 u; uniform float t, k; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
      void main(){ vec2 p = vec2(u.x * 2. - 1., u.y); float s = n(vec2(p.x * 2.2, p.y * 2. - t * 1.7)) * .62 + n(vec2(p.x * 5. + 3., p.y * 4.4 - t * 3.1)) * .38; float x = p.x + (s - .5) * .75 * p.y; float tongues = .62 + .38 * n(vec2(p.x * 3.1 + 7., t * .9)); float body = 1. - smoothstep(.1, 1.02 * (1. - p.y * .6), abs(x)); float f = body * smoothstep(tongues * k, tongues * k * .08, p.y + (s - .5) * .5); f *= smoothstep(0., .07, p.y) * (1. - smoothstep(.86, 1., abs(p.x)));
      vec3 c = mix(vec3(.85, .1, .01), vec3(1., .42, .05), smoothstep(.08, .5, f)); c = mix(c, vec3(1., .82, .36), smoothstep(.45, .95, f)); gl_FragColor = vec4(c * f * 1.9, f); }` }));
  o.renderOrder = 3; return o;
}
// an iron pot with soup in it; userData.soup is the material of what cooks
export function makePot(k = 1) {
  const g = new THREE.Group(), iron = std('#2b2c32', { metalness: 0.55, roughness: 0.45, side: THREE.DoubleSide }), soup = std('#b8743a', { roughness: 0.25 }); mesh(lathe([[0.001, 0], [0.13, 0.015], [0.2, 0.09], [0.215, 0.18], [0.18, 0.27], [0.2, 0.29], [0.185, 0.3], [0.165, 0.27]]), iron, 0, 0, 0, g); mesh(new THREE.CircleGeometry(0.172, 26).rotateX(-Math.PI / 2), soup, 0, 0.245, 0, g);
  const h = mesh(new THREE.TorusGeometry(0.195, 0.01, 8, 30, Math.PI), iron, 0, 0.28, 0, g); h.castShadow = false; g.userData.soup = soup; g.scale.setScalar(k); return g;
}
// what lies on the ground, waiting to be picked
const model = {
  mela(M) { const g = new THREE.Group(); for (const [x, z, s] of [[0, 0, 1.25], [0.28, 0.1, 1.1], [-0.1, 0.28, 1.05]]) { const a = mesh(lathe([[0.001, 0.02], [0.06, 0], [0.11, 0.07], [0.105, 0.14], [0.05, 0.175], [0.001, 0.15]], 16), M.red, x, 0, z, g); a.scale.setScalar(s); a.rotation.z = x; mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.06, 5), M.wood, x, 0.18 * s, z, g); } return g; },
  fungo(M) { const g = new THREE.Group(); for (const [x, z, s] of [[0, 0, 1.15], [0.2, 0.08, 0.8], [-0.1, 0.18, 0.62]]) { const q = new THREE.Group(); q.position.set(x, 0, z); q.scale.setScalar(s); q.rotation.z = -x * 0.6; mesh(lathe([[0.001, 0], [0.055, 0], [0.04, 0.09], [0.045, 0.16], [0.001, 0.16]], 12), M.cream, 0, 0, 0, q); mesh(lathe([[0.03, 0.13], [0.15, 0.13], [0.145, 0.17], [0.1, 0.23], [0.001, 0.255]], 18), M.cap, 0, 0, 0, q); g.add(q); } return g; },
  bacca(M) { const g = new THREE.Group(); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.3 * Math.sqrt(i / 16), l = mesh(new THREE.IcosahedronGeometry(0.15, 1), i % 3 ? M.leaf : M.leaf2, Math.sin(a) * r, 0.13 + 0.26 * (1 - r * 2.4) + (i % 3) * 0.04, Math.cos(a) * r, g); l.scale.set(1, 0.75, 1); } for (let i = 0; i < 15; i++) { const a = i * 2.4, e = 0.25 + (i % 5) * 0.24; mesh(new THREE.SphereGeometry(0.034, 10, 8), M.blue, Math.sin(a) * Math.cos(e) * 0.4, 0.17 + Math.sin(e) * 0.32, Math.cos(a) * Math.cos(e) * 0.4, g).castShadow = false; } return g; },
  timo(M) { const g = new THREE.Group(); for (let i = 0; i < 18; i++) { const a = i * 2.4, s = mesh(new THREE.ConeGeometry(0.022, 0.32 + (i % 4) * 0.05, 5).translate(0, 0.16, 0), M.sage, Math.sin(a) * 0.07, 0, Math.cos(a) * 0.07, g); s.rotation.set(Math.cos(a) * 0.45 * (i / 18), 0, -Math.sin(a) * 0.45 * (i / 18)); const f = mesh(new THREE.SphereGeometry(0.036, 8, 6), M.violet, 0, 0.32 + (i % 4) * 0.05, 0, s); f.scale.y = 1.4; f.castShadow = false; } return g; },
  uovo(M) { const g = new THREE.Group(); mesh(new THREE.TorusGeometry(0.15, 0.05, 8, 22).rotateX(Math.PI / 2), M.straw, 0, 0.04, 0, g); mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.03, 18), M.straw, 0, 0.02, 0, g); for (const [x, z] of [[-0.05, 0], [0.055, 0.03]]) { const e = mesh(new THREE.SphereGeometry(0.06, 16, 12), M.cream, x, 0.09, z, g); e.scale.set(0.85, 1.12, 0.85); e.rotation.z = x * 6; } return g; },
  zucchero(M) { const g = new THREE.Group(); for (const [x, y, z, r] of [[0, 0.24, 0, 0.17], [0.14, 0.2, 0.03, 0.12], [-0.14, 0.2, 0.02, 0.13], [0.02, 0.34, 0.02, 0.11], [0, 0.18, 0.12, 0.1]]) mesh(new THREE.SphereGeometry(r, 16, 12), M.pink, x, y, z, g); mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.16, 6), M.leaf, 0, 0.06, 0, g); return g; },
};
export const CAMPS = [[-8, -61, 0.55], [84, -40.5, 2.12], [32, 35.5, 2.12]]; // in the woods, on the way to the cliffs, on the road to the lake

export class Cooking {
  constructor(game) { this.game = game; this.spots = []; this.camps = []; this.t = 0; this.busy = false; }
  build(ow) {
    const g = this.game, C = ow.collision, T = ow.terrain, r = mulberry32(731), M = { red: std('#d23a2a', { roughness: 0.35 }), cap: std('#b45a2c', { roughness: 0.55 }), cream: std('#f6ead6', { roughness: 0.8 }), wood: std('#5a3c26'), leaf: std('#5c9c40', { roughness: 0.85, flatShading: true }), leaf2: std('#84bc55', { roughness: 0.85, flatShading: true }), blue: std('#4c5cf0', { roughness: 0.3, emissive: '#1a2478', emissiveIntensity: 0.4 }), sage: std('#8aa67a', { roughness: 0.9 }), violet: std('#a884e0', { roughness: 0.8 }), straw: std('#d8b458', { roughness: 1 }), pink: std('#ffd6ec', { roughness: 0.6, emissive: '#ff9ad0', emissiveIntensity: 0.25 }) };
    const free = (x, z, y, rad = 0.6) => { const h = (a, b) => (y > 55 ? isleY(a, b) : T.heightAt(a, b)); if (y < 0.35) return false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (Math.abs(h(x + a, z + b) - y) > 0.55) return false; const q = C.resolve(x, z, rad, y); return Math.hypot(q.x - x, q.z - z) < 0.01 && Math.abs(C.heightAt(x, z, y + 1) - y) < 0.1; };
    const put = (id, x, z, y) => { const o = model[id](M); o.position.set(x, y - 0.015, z); o.rotation.y = r() * 6.28; o.visible = false; if (y < 55) T.clearFootprint({ type: 'c', x, z, r: 0.22 }, 0.75); ow.scene.add(o); this.spots.push({ id, i: this.spots.length, x, y, z, o, k: 1 }); };
    // around trees of a kind, in some parts of the valley, never crowded
    const trees = ow.treeList.filter((t) => !t.gone && !t.sky).map((t) => [r(), t]).sort((a, b) => a[0] - b[0]).map((a) => a[1]);
    const among = (id, n, ok, gap) => { let k = 0; const mine = []; for (const t of trees) { if (k >= n) break; if (!ok(t) || mine.some((p) => Math.hypot(p[0] - t.x, p[1] - t.z) < gap)) continue; const a = r() * 6.28, d = 1.7 + r() * 0.8, x = t.x + Math.sin(a) * d, z = t.z + Math.cos(a) * d, y = T.heightAt(x, z); if (!free(x, z, y)) continue; put(id, x, z, y); mine.push([t.x, t.z]); k++; } };
    const area = (t) => ow.areaAt(t.x, t.z), low = (t) => Math.hypot(t.x, t.z) < 130 && T.heightAt(t.x, t.z) < 14;
    among('mela', 9, (t) => t.type === 'broad' && low(t) && ['field', 'village', 'lake', 'tree'].includes(area(t)), 16); among('fungo', 12, (t) => low(t) && area(t) === 'forest', 13);
    const scatter = (id, n, ok, gap, cx, cz, R) => { let k = 0; const mine = []; for (let i = 0; i < 1500 && k < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * R, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d, y = T.heightAt(x, z); if (!ok(x, z) || y > 26 || mine.some((p) => Math.hypot(p[0] - x, p[1] - z) < gap) || !free(x, z, y, 0.9)) continue; put(id, x, z, y); mine.push([x, z]); k++; } };
    scatter('bacca', 9, (x, z) => ['field', 'lake'].includes(ow.areaAt(x, z)), 20, 10, 35, 95); scatter('timo', 5, (x, z) => ow.areaAt(x, z) === 'cliffs', 9, 126, -66, 42); scatter('timo', 4, (x, z) => ow.areaAt(x, z) === 'ruins', 7, -98, -18, 27); scatter('uovo', 4, () => true, 3, -46, 66, 13);
    for (const I of ISLES) for (let k = 0; k < 40; k++) { const a = r() * 6.28, d = I.r * (0.35 + r() * 0.4), x = I.x + Math.sin(a) * d, z = I.z + Math.cos(a) * d, y = isleY(x, z); if (y < 55 || !free(x, z, y)) continue; put('zucchero', x, z, y); break; }
    CAMPS.forEach(([x, z, yaw], i) => this.camp(ow, x, z, yaw, i));
  }
  camp(ow, x, z, yaw, i) {
    const g = this.game, T = ow.terrain, y = T.heightAt(x, z), G = new THREE.Group(), r = mulberry32(20 + i), stone = std('#8d8f96', { roughness: 0.95, flatShading: true }), log = std('#6a4a30', { roughness: 1 }), cut = std('#c89a62', { roughness: 1 }), iron = std('#2b2c32', { metalness: 0.5, roughness: 0.5 }), cloth = std(['#c25245', '#3f6ea8', '#5a8a4a'][i], { roughness: 1, side: THREE.DoubleSide }); G.position.set(x, y, z); G.rotation.y = yaw; ow.scene.add(G);
    const at = (lx, lz) => { const p = new THREE.Vector3(lx, 0, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw); return [x + p.x, z + p.z]; }, gy = (lx, lz) => { const [a, b] = at(lx, lz); return T.heightAt(a, b) - y; };
    for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283, s = mesh(new THREE.DodecahedronGeometry(0.15 + r() * 0.05, 0), stone, Math.sin(a) * 0.62, gy(Math.sin(a) * 0.62, Math.cos(a) * 0.62) + 0.06, Math.cos(a) * 0.62, G); s.rotation.set(r() * 3, r() * 3, 0); s.scale.y = 0.75; }
    const ash = mesh(new THREE.CircleGeometry(0.58, 24).rotateX(-Math.PI / 2), std('#2a2422', { roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 0, 0.05, 0, G); ash.castShadow = false; for (const a of [0.2, 1.3, 2.4]) { const l = mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.78, 9).rotateZ(Math.PI / 2), log, 0, 0.13 + a * 0.02, 0, G); l.rotation.y = a; }
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.4, l = mesh(new THREE.CylinderGeometry(0.022, 0.03, 1.75, 8), log, Math.sin(a) * 0.4, 0.76, Math.cos(a) * 0.4, G); l.rotation.set(-Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5); } mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.62, 5), iron, 0, 1.2, 0, G); const pot = makePot(1.05); pot.position.y = 0.55; G.add(pot);
    for (const [lx, lz, ry] of [[1.55, 0.3, 0.15], [-0.4, 1.6, 1.75]]) { const o = new THREE.Group(); o.position.set(lx, gy(lx, lz) + 0.19, lz); o.rotation.y = ry; G.add(o); mesh(new THREE.CylinderGeometry(0.21, 0.23, 1.35, 14).rotateX(Math.PI / 2), log, 0, 0, 0, o); for (const s of [-1, 1]) mesh(new THREE.CircleGeometry(0.2, 14), cut, 0, 0, s * 0.678, o).rotation.y = s < 0 ? Math.PI : 0; const [a, b] = at(lx, lz); ow.collision.addBox(a, b, 0.22, 0.68, yaw + ry, y - 1, y + 0.4, { cam: false }); }
    // a small tent, with a blanket inside
    { const o = new THREE.Group(), tx = -2.3, tz = -1.4; o.position.set(tx, gy(tx, tz) - 0.04, tz); o.rotation.y = 0.95; G.add(o); const sh = new THREE.BufferGeometry(), v = [], id = [], n = 8; for (let a = 0; a <= n; a++) for (let b = 0; b <= n; b++) { const u = a / n * 2 - 1, w = b / n * 2 - 1, sag = Math.sin((1 - Math.abs(u)) * Math.PI) * 0.09 + (1 - Math.abs(u)) * (1 - w * w) * 0.07; v.push(u * 0.95, 1.35 * (1 - Math.abs(u)) - sag, w * 1.1); if (a < n && b < n) { const q = a * (n + 1) + b; id.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } } sh.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); sh.setIndex(id); sh.computeVertexNormals(); mesh(sh, cloth, 0, 0, 0, o); const bk = new THREE.Shape(); bk.moveTo(-0.93, 0); bk.lineTo(0.93, 0); bk.lineTo(0, 1.3); mesh(new THREE.ShapeGeometry(bk), cloth, 0, 0, -1.08, o); for (const s of [-1, 1]) mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.5, 8), log, 0, 0.72, s * 1.1, o); mesh(new THREE.BoxGeometry(0.7, 0.09, 1.7), std('#e8d8b4', { roughness: 1 }), 0, 0.06, 0, o); const [a, b] = at(tx, tz); ow.collision.addBox(a, b, 0.8, 1.05, yaw + 0.95, y - 1, y + 1.3); }
    const fire = makeFire(0.95, 0.85), fl = new VLight('#ff9a48', 0, 15); fire.position.y = 0.1; fl.position.y = 0.95; G.add(fire, fl); noSnow(G); ow.collision.addCircle(x, z, 0.62, y - 1, y + 0.9, { cam: false }); T.clearFootprint({ type: 'c', x, z, r: 1.5 }, 1.3);
    const c = { x, y, z, yaw, G, pot, fire, fl, i }; this.camps.push(c); ow.staticEntities.push({ pos: new THREE.Vector3(x, y, z), alive: true, update() {}, interact: { label: 'Cucina', range: 1.75, can: () => g.player.state === 'normal' && !this.busy, do: () => this.cook(c) } });
  }
  // ---------------------------------------------------------------- by the pot
  async cook(at) {
    const g = this.game, S = g.save, F = food(S), B = F.bag; if (this.busy) return; this.busy = true; try {
      for (;;) {
        const known = Object.keys(DISHES).filter((k) => F.known[k]), can = (k) => { const n = {}; for (const i of DISHES[k].of) n[i] = (n[i] || 0) + 1; return Object.keys(n).every((i) => (B[i] || 0) >= n[i]); }, any = Object.keys(INGR).some((i) => B[i] > 0);
        if (!any) { await g.say([{ s: '', t: 'Il paiolo borbotta, ma dentro c\'è solo acqua. Raccogli qualcosa di buono nella valle, e torna qui.' }]); return; }
        const opts = [...known.map((k) => `${DISHES[k].name} · ${can(k) ? DISHES[k].what.toLowerCase() : 'mancano ingredienti'}`), 'Prova una combinazione', 'Lascia stare'], r = await g.choose(opts, 'Il paiolo'); if (!(r >= 0) || r > known.length) return;
        let list; if (r < known.length) { if (!can(known[r])) { g.audio.play('error'); g.ui.toast('Ti serve: ' + DISHES[known[r]].of.map((i) => INGR[i].name.toLowerCase()).join(', ') + '.', 3200); continue; } list = [...DISHES[known[r]].of]; }
        else { list = []; const left = { ...B }; while (list.length < 3) { const L = Object.keys(INGR).filter((i) => left[i] > 0), o = L.map((i) => `${INGR[i].name} (${left[i]})`); if (list.length) o.push('Cuoci così'); o.push('Annulla'); if (!L.length) break; const q = await g.choose(o, list.length ? 'Nel paiolo: ' + list.map((i) => INGR[i].name.toLowerCase()).join(', ') : 'Cosa metti nel paiolo?'); if (q >= 0 && q < L.length) { list.push(L[q]); left[L[q]]--; g.audio.play('plop', { pitch: 1.1 + list.length * 0.15 }); continue; } if (list.length && q === L.length) break; list = null; break; } if (!list || !list.length) continue; }
        for (const i of list) B[i]--; await this.serve(at, dishOf(list), list); return;
      }
    } finally { this.busy = false; }
  }
  async serve(at, id, list) {
    const g = this.game, S = g.save, F = food(S), D = id ? DISHES[id] : MUSH, isNew = id && !F.known[id], P = new THREE.Vector3(); at.pot.getWorldPosition(P); const p = g.player, dx = p.pos.x - P.x, dz = p.pos.z - P.z, d = Math.hypot(dx, dz) || 1; p.yaw = Math.atan2(-dx, -dz);
    await g.cutscene(async () => {
      g.camRig.setCut(new THREE.Vector3(P.x + dx / d * 2.3 + dz / d * 1.3, P.y + 1.35, P.z + dz / d * 2.3 - dx / d * 1.3), new THREE.Vector3(P.x, P.y + 0.25, P.z), 2.6); const soup = at.pot.userData.soup, c0 = new THREE.Color(INGR[list[0]].color), c1 = new THREE.Color(D.color);
      for (let i = 0; i < 9; i++) { soup.color.lerpColors(c0, c1, i / 8); if (i < list.length) { g.audio.play('plop', { pitch: 0.9 + i * 0.2 }); g.particles.emit({ x: P.x, y: P.y + 0.5, z: P.z, count: 9, spread: 0.08, velSpread: 0.8, vy: 1.4, gravity: 5, color: INGR[list[i]].color, size: 0.08, size1: 0.03, life: 0.6 }); } else g.audio.play('gurgle', { vol: 0.8, pitch: 0.8 + i * 0.05 }); g.particles.emit({ x: P.x, y: P.y + 0.35, z: P.z, count: 3, spread: 0.12, velSpread: 0.12, vy: 0.6, color: '#ffffff', alpha: 0.35, alpha2: 0, size: 0.16, size1: 0.45, life: 1.5 }); await wait(230); }
      g.particles.magic(P.x, P.y + 0.6, P.z, D.color, 46); g.audio.play(isNew ? 'fanfare' : id ? 'smallItem' : 'gurgle'); await wait(700);
    });
    S.hp = Math.min(S.maxHp, id === 'banchetto' ? S.maxHp : S.hp + (id ? 8 : 4)); if (id) { S.meal = { id, t: D.time }; F.known[id] = true; } g.ui.updateHud(); await g.say([{ s: '', t: `${isNew ? 'Hai scoperto una ricetta' : 'Hai cucinato'}: ${D.name}!${id ? `\n${D.what}, per ${Math.round(D.time / 60)} minuti.` : ''}` }, D.line]); g.audio.play('heal'); g.saveGame();
  }
  give(id, n = 1) { const B = food(this.game.save).bag; B[id] = Math.min(20, (B[id] || 0) + n); return B[id]; }
  // ---------------------------------------------------------------- every frame
  update(dt) {
    const g = this.game, S = g.save, ow = g.overworld, p = g.player; if (!S || !this.spots.length) return; const title = g.mode === 'title', F = food(S), t = (this.t += dt), out = g.level === ow;
    if (!title && g.mode === 'play') {
      const m = S.meal; if (m && m.t > 0) { m.t -= dt; if (mealGives(S, 'vigore') && S.hp < S.maxHp && S.hp > 0) { this.regen = (this.regen || 0) + dt; if (this.regen > 6) { this.regen = 0; S.hp++; g.ui.updateHud(); g.particles.emit({ x: p.pos.x, y: p.pos.y + 1.4, z: p.pos.z, count: 3, spread: 0.3, vy: 0.8, color: '#ff8fa8', size: 0.13, size1: 0.02, life: 0.9 }); } } if (m.t <= 0) { g.ui.toast(`L'effetto di «${DISHES[m.id]?.name || ''}» è finito.`, 2400); g.audio.play('select', { pitch: 0.7 }); S.meal = null; } }
      if (out) F.t += dt;
    }
    if (g.ui.showMeal) g.ui.showMeal(title ? null : S.meal);
    if (!out) return; const cam = g.camera.position, dream = g.dream && g.dream.on;
    for (const s of this.spots) {
      const d = Math.hypot(cam.x - s.x, (cam.y - s.y) * 0.7, cam.z - s.z), ripe = F.taken[s.i] === undefined || F.t - F.taken[s.i] > 540, on = !dream && d < 60 && ripe && (s.id !== 'zucchero' || S.flags.skyOpen); s.o.visible = on; if (!on) { s.k = 0; continue; } s.k = Math.min(1, s.k + dt * 2); s.o.scale.setScalar(0.3 + 0.7 * s.k); if (s.id === 'zucchero') s.o.position.y = s.y + 0.06 + Math.sin(t * 1.6 + s.i) * 0.05;
      if (d < 26 && rate(0.9, dt)) g.particles.emit({ x: s.x, y: s.y + 0.35, z: s.z, count: 1, spread: 0.22, velSpread: 0.05, vy: 0.25, color: '#fff2b0', size: 0.075, size1: 0.01, life: 1.1 });
      if (g.mode === 'play' && Math.hypot(p.pos.x - s.x, p.pos.z - s.z) < 0.95 && Math.abs(p.pos.y - s.y) < 1.3 && p.state !== 'dead') { F.taken[s.i] = F.t; const more = s.id === 'fungo' && g.overworld.seasons.now === 'autumn' ? 1 : 0; const n = this.give(s.id, 1 + more), I = INGR[s.id]; g.audio.play('plop', { pitch: 1.5 }); g.audio.play('gem', { pitch: 0.75, vol: 0.5 }); g.particles.emit({ x: s.x, y: s.y + 0.3, z: s.z, count: 10, spread: 0.2, velSpread: 1, vy: 1.8, gravity: 4, color: I.color, size: 0.1, size1: 0.02, life: 0.7 }); if (!F.told) { F.told = true; g.ui.toast(`${I.name}! Gli ingredienti si cucinano nel paiolo di casa o ai falò della valle.`, 5200); } else g.ui.toast(`${I.name} · ne hai ${n}`, 1500); }
    }
    for (const c of this.camps) { const d = Math.hypot(cam.x - c.x, cam.z - c.z); c.fire.visible = d < 90; c.fl.intensity = d < 60 ? (ow.sky.isNight ? 5 : 1.1) * (1 + Math.sin(t * 11 + c.i) * 0.1 + Math.sin(t * 7.1) * 0.08) : 0; if (d > 60) continue; c.fire.material.uniforms.t.value = t + c.i * 9; c.fire.rotation.y = Math.atan2(cam.x - c.x, cam.z - c.z) - c.yaw; if (rate(0.16, dt)) g.particles.emit({ x: c.x, y: c.y + 0.5, z: c.z, count: 1, spread: 0.2, vy: 1.3, velSpread: 0.3, color: '#ffb050', size: 0.05, size1: 0, life: 1.2 }); if (rate(0.22, dt)) g.particles.emit({ x: c.x, y: c.y + 0.95, z: c.z, count: 1, spread: 0.1, vy: 0.55, velSpread: 0.1, color: '#ffffff', alpha: 0.18, alpha2: 0, size: 0.18, size1: 0.6, life: 2 }); if (d < 14 && rate(0.25, dt)) g.audio.play('crackle', { vol: 1 - d / 14 }); }
  }
}
