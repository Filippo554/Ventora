import * as THREE from 'three';
import { Simplex2, smoothstep, lerp, clamp, distPolyline, mulberry32 } from '../engine/noise.js';
import { detailNoise } from '../engine/textures.js';
import { raw, hasAssets } from '../engine/assets.js';
import { groundMaterial } from './ground.js';

export const WORLD = 380;           // size in metres
export const HALF = WORLD / 2;
export const SEG = 256;             // grid segments
export const WATER_Y = 0;

export const L = {
  village: [0, 40], villageR: 36,
  tree: [0, 92],
  ruins: [-98, -18], ruinsR: 20,
  lake: [100, 30], lakeR: 30,
  temple: [0, -146], templeR: 24,
  mill: [-48, 60],
  river: [[-200, -2], [-130, -8], [-70, 0], [-25, -6], [0, -10], [30, -16], [62, -6], [84, 12]],
  path: [[0, 70], [0, 20], [0, -10], [-5, -38], [6, -70], [-3, -98], [0, -114], [0, -126]],
  pathRuins: [[-5, -30], [-40, -32], [-70, -24], [-92, -18]],
  pathLake: [[6, 30], [40, 28], [72, 30]],
  pathMill: [[-10, 50], [-30, 56], [-44, 60]],
  light: [-150, 57], coast: [-147, 59], coastR: 13, coastY: 6.3, crabKing: [-150, 27],
  pathLight: [[-30, 56], [-46, 46], [-70, 44], [-100, 48], [-124, 54], [-143, 57.5]],
  race: [[-58, 43], [-75, 49], [-92, 45], [-104, 33], [-117, 46], [-116, 61], [-102, 63], [-88, 68], [-81, 81], [-82, 92], [-70, 98], [-58, 98], [-61, 85], [-67, 75], [-61, 63]], // the gates of the race of the meadows, in order
  windTemple: [130, -76], windR: 15, windY: 7.5,
  mount: [112, 104], ember: [84, 100], emberR: 9, emberY: 6.5, pools: [[79, 114.5, 3.4, 5.9], [72.4, 109.2, 2.7, 4.8]], // Monte Brace: the cone, the terrace of the temple, the hot springs
  forge: [50, 88], // Brando's smithy, beside the road to Monte Brace
  pathEmber: [[33, 40], [37, 53], [43, 68], [56, 83], [70, 96], [79, 100]],
  tower: [-65, -70], towerYaw: -0.12, pathTower: [[-66, -25], [-61, -37], [-68, -49], [-66, -62]], // the Tower of Echoes, alone in the western wood
  mine: [84, 121], mineYaw: -1.45, // the old mine, in the western flank of Monte Brace
  den: [17, -65], orto: [-27.9, 21.2], // the garden beside Arin's house // the fox's den, off the path to the temple
  pathWind: [[-5, -38], [30, -44], [70, -48], [100, -52], [118, -58], [130, -62]],
};

const sx = new Simplex2(1337);
const sx2 = new Simplex2(4242);

// The rim of the valley: wooded foothills that break into cliffs, and behind them the high peaks, too far to reach.
// To the west the rim opens: the river meets the sea there, and the sun sets over the water, with other lands beyond.
const seaMask = (x, z) => { if (x > -124) return 0; const o = Math.max(0, -150 - x), half = 32 + o * 0.6; return smoothstep(half + 24 + o * 0.22, half, Math.abs(z - 10)) * smoothstep(-126, -158, x); };
// mountains: each finer layer of noise counts less where the ground is already steep, as if water had worn it. The
// flanks come out smooth and the crests broken
const HX = new Float32Array(65536); { const r = mulberry32(8080); for (let i = 0; i < 65536; i++) HX[i] = r(); }
const lat = (i, j) => HX[((i & 255) << 8) | (j & 255)];
function worn(x, z, oct) {
  let a = 0, b = 0.5, dx = 0, dz = 0;
  for (let o = 0; o < oct; o++) {
    const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j;
    const su = u * u * u * (u * (u * 6 - 15) + 10), sv = v * v * v * (v * (v * 6 - 15) + 10), du = 30 * u * u * (u * (u - 2) + 1), dv = 30 * v * v * (v * (v - 2) + 1);
    const n0 = lat(i, j), n1 = lat(i + 1, j), n2 = lat(i, j + 1), n3 = lat(i + 1, j + 1), k1 = n1 - n0, k2 = n2 - n0, k3 = n0 - n1 - n2 + n3;
    dx += (k1 + k3 * sv) * du; dz += (k2 + k3 * su) * dv;
    a += (b * (n0 + k1 * su + k2 * sv + k3 * su * sv)) / (1 + dx * dx + dz * dz); b *= 0.5;
    const t = 1.6 * x - 1.2 * z; z = 1.2 * x + 1.6 * z + 17.3; x = t + 5.1;
  }
  return a; // about 0.05..0.75
}
function rim(x, z, r) {
  const k = smoothstep(140, 186, r + sx2.noise(x * 0.02 + 3, z * 0.02) * 6);
  const m = worn(x * 0.0105 + 40, z * 0.0105 + 40, 5), wide = 0.72 + 0.5 * sx2.noise(x * 0.007 + 20, z * 0.007);
  let h = k * (7 + wide * (4 + 46 * m));
  // a wall of rock runs all around: too steep to climb, it is where the valley ends
  const e = r + sx.noise(x * 0.018, z * 0.018 + 9) * 7 + sx2.noise(x * 0.07, z * 0.07) * 1.6;
  h += smoothstep(164, 170.5, e) * (8 + 6 * wide);
  if (r > 200) h += peaks(x, z);
  return h;
}
function peaks(x, z) {
  const d = Math.hypot(x, z), env = smoothstep(205, 470, d) * (1 - smoothstep(880, 1260, d)); if (env <= 0) return 0;
  const m = worn(x * 0.0036 + 9.2, z * 0.0036 + 3.7, 8), big = 0.75 + 0.4 * sx.noise(x * 0.0017 + 2, z * 0.0017 + 8);
  return env * (6 + big * 255 * Math.pow(m, 1.25));
}

// first = the valley as it was laid out at the beginning. Woods and rocks were sown on that shape, one random number
// after the other: it still decides where they grow, so that nothing moves from where the player knows it
function rawHeight(x, z, first = false) {
  let h = 1.6 + sx.fbm(x * 0.011, z * 0.011, 4) * 4.5 + sx2.fbm(x * 0.045, z * 0.045, 2) * 0.6;
  // rolling hills stronger to the west and east
  h += Math.max(0, sx2.fbm(x * 0.006 + 3, z * 0.006, 3)) * 10 * smoothstep(40, 120, Math.abs(x));
  // mountains around the edge
  const r = Math.max(Math.abs(x) * 0.95, Math.abs(z));
  if (first) { const mnt = smoothstep(140, 182, r); h += mnt * (26 + sx.ridged(x * 0.02, z * 0.02, 4) * 26); }
  else if (r > 138) h += rim(x, z, r);
  // forest region slightly lower, bumpier
  const forest = smoothstep(-30, -45, z) * smoothstep(-135, -120, z);
  h += forest * sx2.fbm(x * 0.03, z * 0.03, 3) * 1.2;
  return h;
}

export function terrainHeight(x, z, first = false) {
  let h = rawHeight(x, z, first);
  // windmill hill
  { const d = Math.hypot(x - L.mill[0], z - L.mill[1]); h += 7 * (1 - smoothstep(4, 26, d)); if (d < 7) h = lerp(h, rawHeight(L.mill[0], L.mill[1]) + 7, smoothstep(7, 4, d)); }
  // village flatten
  { const d = Math.hypot(x - L.village[0], z - L.village[1]); h = lerp(h, 2.2 + sx2.noise(x * 0.05, z * 0.05) * 0.25, 1 - smoothstep(L.villageR - 6, L.villageR + 10, d)); }
  // great tree mound
  { const d = Math.hypot(x - L.tree[0], z - L.tree[1]); h = Math.max(h, lerp(h, 5.5 - d * d * 0.004, 1 - smoothstep(14, 30, d))); }
  // ruins
  { const d = Math.hypot(x - L.ruins[0], z - L.ruins[1]); h = lerp(h, 3.2, 1 - smoothstep(L.ruinsR - 4, L.ruinsR + 10, d)); }
  // temple plateau with cliffs
  {
    const d = Math.hypot((x - L.temple[0]) * 0.9, z - L.temple[1]);
    const plateau = 1 - smoothstep(L.templeR, L.templeR + 5, d);
    h = lerp(h, 10.5, plateau);
    // back cliffs behind temple
    h += smoothstep(-150, -175, z) * smoothstep(60, 20, Math.abs(x)) * 16;
  }
  // wind temple: a ledge under the eastern cliffs, rock wall rising behind the tower
  {
    const d = Math.hypot(x - L.windTemple[0], z - L.windTemple[1]);
    h += smoothstep(-86, -100, z) * smoothstep(34, 14, Math.abs(x - L.windTemple[0])) * 14;
    h = lerp(h, L.windY, 1 - smoothstep(L.windR, L.windR + 9, d));
    const dp = distPolyline(x, z, L.pathWind);
    // the last stretch climbs a broad hill, not a narrow embankment: the rise fades out over ~20 m on both sides
    if (d < L.windR + 30) {
      const m = smoothstep(L.windR + 30, L.windR + 4, d), w = 1 - smoothstep(3, 20, dp);
      h = lerp(h, Math.max(h, lerp(h, L.windY, m)), w);
    }
    const k = 1 - smoothstep(2.2, 5.5, dp);
    if (k > 0 && d >= L.windR + 30) h = lerp(h, h * 0.85 + 0.3, k * 0.5);
  }
  // path: flatten + ramp to temple
  {
    const dp = distPolyline(x, z, L.path);
    const k = 1 - smoothstep(2.2, 5.5, dp);
    if (k > 0) {
      let target = h;
      if (z < -100) target = lerp(rawHeight(x, -100), 10.5, smoothstep(-104, -124, z));
      h = lerp(h, z < -100 ? target : h * 0.85 + 0.3, k * (z < -100 ? 1 : 0.5));
    }
  }
  // river
  {
    const d = distPolyline(x, z, L.river);
    const w = 6.5 + sx.noise(x * 0.03, z * 0.03) * 1.5;
    if (d < w + 6) {
      const bank = smoothstep(w + 6, w, d);
      h = lerp(h, Math.min(h, 0.8), bank);
      h = lerp(h, -2.4, smoothstep(w, w * 0.35, d));
    }
  }
  // lake
  {
    const d = Math.hypot((x - L.lake[0]) * 0.85, z - L.lake[1]) + sx.noise(x * 0.04, z * 0.04) * 4;
    if (d < L.lakeR + 12) {
      h = lerp(h, Math.min(h, 0.7), smoothstep(L.lakeR + 12, L.lakeR, d));
      h = lerp(h, -4.5, smoothstep(L.lakeR, L.lakeR * 0.4, d));
    }
  }
  // Monte Brace: a small volcano gone cold, a terrace on its western flank, two basins for the springs
  if (!first && x > 14 && z > 42) {
    const d = Math.hypot(x - L.mount[0], z - L.mount[1]), a = Math.atan2(z - L.mount[1], x - L.mount[0]);
    if (d < 50) {
      const e = d + sx.noise(x * 0.05, z * 0.05) * 3.2, rib = Math.pow(Math.abs(Math.sin(a * 5.5 + sx2.noise(x * 0.03, z * 0.03) * 1.6)), 0.7), k = clamp(1 - e / 47, 0, 1);
      let c = 47 * Math.pow(k, 1.62) * (0.84 + 0.2 * rib * smoothstep(3, 20, d)); if (d < 12) c = lerp(c, 24, smoothstep(9.8, 5.5, e));
      h = Math.max(h, h * (1 - k) + c + 1.5 * k);
    }
    const dt = Math.hypot(x - L.ember[0], z - L.ember[1]); if (dt < L.emberR + 14) { const bx = Math.max(0, 86 - x, x - 99.2), bz = Math.max(0, Math.abs(z - L.ember[1]) - 12.5), box = 1 - smoothstep(0, 5, Math.hypot(bx, bz)); h = lerp(h, L.emberY, Math.max(box, x > 86 ? 0 : 1 - smoothstep(L.emberR - 1, L.emberR + 7, dt))); }
    const dp = distPolyline(x, z, L.pathEmber), w = 1 - smoothstep(2.4, 9, dp); if (w > 0 && dt > L.emberR - 2) { const u = smoothstep(46, 80, x), hp = lerp(Math.min(h, 3.4), L.emberY, u); h = lerp(h, x > 46 ? hp : h * 0.9 + 0.25, w * (x > 46 ? 0.92 : 0.5)); }
    for (const [px, pz, r, y] of L.pools) { const q = Math.hypot(x - px, z - pz); if (q < r + 5) { h = lerp(h, y, 1 - smoothstep(r + 1.4, r + 5, q)); h -= 1.05 * (1 - smoothstep(r * 0.45, r + 0.5, q)); } }
  }
  // the bay: dunes, a beach, then the sea and far lands on the other side
  if (!first && x < -124) {
    const g = seaMask(x, z);
    if (g > 0) {
      const shore = -157 + sx.noise(z * 0.03, 2) * 6, t = shore - x;
      let b = t < 0 ? 0.45 + Math.min(2.4, -t * 0.085) + sx2.noise(x * 0.09, z * 0.09) * 0.35 * smoothstep(-4, -18, t) : 0.45 - Math.min(8, t * 0.13);
      if (x < -700) { const d = Math.hypot(x, z), e = smoothstep(860, 1080, d + sx.noise(x * 0.004, z * 0.004) * 60) * (1 - smoothstep(1240, 1420, d)); if (e > 0) b += e * (8 + 210 * Math.pow(worn(x * 0.0042 + 60, z * 0.0042 + 60, 7), 1.2)); }
      h = lerp(h, t < 0 ? Math.min(h, b) : b, g);
    }
    // the headland of the lighthouse: a level terrace above the beach
    { const d = Math.hypot(x - L.coast[0], z - L.coast[1]); if (d < L.coastR + 9) h = lerp(h, L.coastY + sx2.noise(x * 0.12, z * 0.12) * 0.12, 1 - smoothstep(L.coastR - 2, L.coastR + 9, d)); }
  }
  return h;
}

export function slopeAt(x, z, first = false) {
  const e = 0.75;
  const dx = terrainHeight(x + e, z, first) - terrainHeight(x - e, z, first);
  const dz = terrainHeight(x, z + e, first) - terrainHeight(x, z - e, first);
  return Math.hypot(dx, dz) / (2 * e);
}

// how thick the woods are on the mountains around the valley, 0..1: clearings, no trees on cliffs, none above the tree line
export function woodland(x, z, h, slope) {
  const n = sx.fbm(x * 0.0085 + 31, z * 0.0085, 3) * 0.5 + 0.5, line = 72 + (sx2.noise(x * 0.012, z * 0.012 + 5)) * 14;
  return smoothstep(0.36, 0.56, n) * smoothstep(line, line - 26, h) * smoothstep(1.25, 0.8, slope) * smoothstep(3, 6, h);
}
// What the ground is made of at a point. w = weights of the layers: 0 meadow, 1 forest floor, 2 path, 3 rock, 4 sand,
// 5 cobbles, laid one over the other; tint = the colour of the meadow there; map = all of it in one colour, for the map;
// grass = how thick the blades grow
const PC = Object.fromEntries(Object.entries({ grassA: '#4f9138', grassB: '#86b344', grassDry: '#b7b357', lush: '#3c8240', forest: '#3d6a2c', woods: '#2f5a2e', alp: '#8f9a58', dirt: '#9c7a52', basalt: '#57504f', rock: '#8a8580', rockDark: '#6b6763', sand: '#d8c48e', mud: '#6c6248', snow: '#f2f4f7', plaza: '#b8a585', stone: '#a8a296' }).map(([k, v]) => [k, new THREE.Color(v)]));
function paint(x, z, h, slope, o) {
  const c = o.tint, m = o.map, w = o.w, r = Math.max(Math.abs(x), Math.abs(z)), far = r > HALF;
  const W = (layer, t, col) => { if (t <= 0) return; for (let q = 0; q < 6; q++) w[q] *= 1 - t; w[layer] += t; m.lerp(col, t); };
  const n1 = sx.fbm(x * 0.02, z * 0.02, 3) * 0.5 + 0.5, n2 = sx2.noise(x * 0.08, z * 0.08) * 0.5 + 0.5, n3 = sx2.fbm(x * 0.01 + 9, z * 0.01, 2) * 0.5 + 0.5;
  w.fill(0); w[0] = 1; let grass = 1;
  const forest = smoothstep(-32, -48, z) * smoothstep(-132, -118, z) * smoothstep(176, 150, Math.abs(x));
  c.copy(PC.grassA).lerp(PC.grassB, n1).lerp(PC.lush, smoothstep(0.55, 0.2, n3) * 0.5).lerp(PC.grassDry, smoothstep(0.62, 0.85, n3) * 0.6).lerp(PC.forest, forest * 0.75);
  // up on the rim: woods seen from afar, then high pastures
  const up = smoothstep(6, 14, h) * smoothstep(138, 158, r), trees = up > 0 ? woodland(x, z, h, slope) : 0; c.lerp(PC.woods, up * (0.25 + 0.7 * trees) * smoothstep(80, 52, h)).lerp(PC.alp, smoothstep(50, 78, h) * 0.8);
  m.copy(c);
  W(1, forest * 0.85, PC.forest); W(1, trees * 0.85, PC.woods);
  if (!far) {
    const dp = Math.min(distPolyline(x, z, L.path), distPolyline(x, z, L.pathRuins) + 0.6, distPolyline(x, z, L.pathLake) + 0.8, distPolyline(x, z, L.pathMill) + 1, distPolyline(x, z, L.pathWind) + 0.6, distPolyline(x, z, L.pathLight) + 1, distPolyline(x, z, L.pathEmber) + 0.7, distPolyline(x, z, L.pathTower) + 1.1);
    const pathK = 1 - smoothstep(1.4 + n2 * 1.2, 3.2 + n2, dp); W(2, pathK * 0.95, PC.dirt); grass *= 1 - pathK;
    const plazaK = 1 - smoothstep(9, 12 + n2 * 2, Math.hypot(x - L.village[0], z - L.village[1])); W(5, plazaK * 0.9, PC.plaza); grass *= 1 - plazaK;
    const ruinK = (1 - smoothstep(6, 10 + n2 * 4, Math.hypot(x - L.ruins[0], z - L.ruins[1]))) * 0.7; W(5, ruinK, PC.stone); grass *= 1 - ruinK * 0.8;
    const templeK = (1 - smoothstep(L.templeR - 6, L.templeR - 2, Math.hypot((x - L.temple[0]) * 0.9, z - L.temple[1]))) * 0.8; W(5, templeK * (0.6 + n2 * 0.4), PC.stone); grass *= 1 - templeK * 0.7;
  }
  // ash and black rock on the volcano
  { const d = Math.hypot(x - L.mount[0], z - L.mount[1]); if (d < 52) { const k = (1 - smoothstep(19 + n2 * 9, 38 + n2 * 8, d)) * 0.95; W(3, k * 0.75, PC.basalt); W(2, k * 0.5 * n1, PC.basalt); m.lerp(PC.basalt, k * 0.7); grass *= 1 - k; const t = 1 - smoothstep(L.emberR - 2.5, L.emberR + 0.5, Math.hypot(x - L.ember[0], z - L.ember[1])); W(5, t * 0.85, PC.stone); grass *= 1 - t; } for (const [px, pz, r] of L.pools) { const t = 1 - smoothstep(r + 0.4, r + 2.2, Math.hypot(x - px, z - pz)); if (t > 0) { W(4, t * 0.8, PC.sand); grass *= 1 - t; } } }
  const dune = x < -128 ? seaMask(x, z) : 0, sandK = Math.max(smoothstep(1.1, 0.4, h), dune * smoothstep(3.4, 1.7, h + n2)); W(4, sandK, PC.sand); grass *= 1 - sandK;
  W(4, smoothstep(-0.3, -1.8, h), PC.mud);
  const rockK = smoothstep(0.75, 1.15, slope); W(3, rockK, n2 > 0.5 ? PC.rock : PC.rockDark); grass *= 1 - rockK;
  const high = smoothstep(58, 92, h + n2 * 14 + slope * 16) * 0.85; W(3, high, PC.rock); grass *= 1 - smoothstep(40, 60, h);
  m.lerp(PC.snow, smoothstep(88, 110, h));
  o.grass = grass; o.n1 = n1; o.forest = forest;
}

export class Terrain {
  constructor() {
    const N = SEG + 1;
    this.N = N; this.step = WORLD / SEG;
    this.h = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = -HALF + i * this.step, z = -HALF + j * this.step;
      this.h[j * N + i] = terrainHeight(x, z);
    }
    // the first shape, where it differs
    this.h0 = this.h.slice();
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -HALF + i * this.step, z = -HALF + j * this.step; if (Math.max(Math.abs(x) * 0.95, Math.abs(z)) > 134 || x < -108 || (x > 14 && z > 42)) this.h0[j * N + i] = terrainHeight(x, z, true); }
    this.buildMesh();
    this.buildMaps();
    this.buildSurface();
    this.outer = this.buildOuter();
  }
  // height of the first shape of the valley (see rawHeight)
  heightAt0(x, z) { const h = this.h; this.h = this.h0; const v = this.heightAt(x, z); this.h = h; return v; }
  // exact height following triangulation
  heightAt(x, z) {
    if (x < -191 && this.far) return this.far(x, z);
    const N = this.N, s = this.step;
    let fx = (x + HALF) / s, fz = (z + HALF) / s;
    fx = clamp(fx, 0, SEG - 0.0001); fz = clamp(fz, 0, SEG - 0.0001);
    const i = Math.floor(fx), j = Math.floor(fz); const u = fx - i, v = fz - j;
    const h00 = this.h[j * N + i], h10 = this.h[j * N + i + 1], h01 = this.h[(j + 1) * N + i], h11 = this.h[(j + 1) * N + i + 1];
    // triangles: (00,01,10) and (01,11,10)
    if (u + v < 1) return h00 + (h10 - h00) * u + (h01 - h00) * v;
    return h11 + (h01 - h11) * (1 - u) + (h10 - h11) * (1 - v);
  }
  normalAt(x, z) {
    const e = 0.5;
    const dx = this.heightAt(x + e, z) - this.heightAt(x - e, z);
    const dz = this.heightAt(x, z + e) - this.heightAt(x, z - e);
    return new THREE.Vector3(-dx, 2 * e, -dz).normalize();
  }
  // what the ground is made of at a point, from the same layer weights that paint it: 'grass' (meadow or forest
  // floor), 'dirt' (paths), 'stone' (rock and cobbles) or 'sand' (shores)
  surfaceAt(x, z) {
    if (x < -191 && this.far) return this.far(x, z) < 1.35 ? 'sand' : 'grass';
    const A = this.splA, B = this.splB, N = this.N, s = this.step; if (!A) return 'grass';
    const i = Math.round((x + HALF) / s), j = Math.round((z + HALF) / s);
    if (i < 0 || j < 0 || i >= N || j >= N) return 'grass';
    const k = j * N + i, forest = A[k * 4], dirt = A[k * 4 + 1], stone = A[k * 4 + 2] + B[k], sand = A[k * 4 + 3];
    const grass = Math.max(0, 1 - forest - dirt - stone - sand) + forest;
    const m = Math.max(grass, dirt, stone, sand);
    return m === sand ? 'sand' : m === stone ? 'stone' : m === dirt ? 'dirt' : 'grass';
  }
  // height anywhere: on the grid of the valley, or out in the mountains
  heightAny(x, z) { return Math.abs(x) < HALF && Math.abs(z) < HALF ? this.heightAt(x, z) : terrainHeight(x, z); }
  buildMesh() {
    const N = this.N, s = this.step;
    const pos = new Float32Array(N * N * 3), col = new Float32Array(N * N * 3), tint = new Float32Array(N * N * 3);
    this.grassMask = new Uint8Array(N * N * 4);
    const splA = new Float32Array(N * N * 4), splB = new Float32Array(N * N), extra = new Float32Array(N * N * 2);
    this.splA = splA; this.splB = splB; // kept for the footsteps (surfaceAt)
    const o = { tint: new THREE.Color(), map: new THREE.Color(), w: [0, 0, 0, 0, 0, 0] }, w = o.w;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i; const x = -HALF + i * s, z = -HALF + j * s; const h = this.h[k];
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z;
      // slope from grid
      const hl = this.h[j * N + Math.max(0, i - 1)], hr = this.h[j * N + Math.min(N - 1, i + 1)];
      const hd = this.h[Math.max(0, j - 1) * N + i], hu = this.h[Math.min(N - 1, j + 1) * N + i];
      paint(x, z, h, Math.hypot(hr - hl, hu - hd) / (2 * s), o);
      splA[k * 4] = w[1]; splA[k * 4 + 1] = w[2]; splA[k * 4 + 2] = w[3]; splA[k * 4 + 3] = w[4]; splB[k] = w[5];
      // hollows see less of the sky
      const ao = clamp(0.9 + (h - (this.h[Math.max(0, j - 3) * N + i] + this.h[Math.min(N - 1, j + 3) * N + i] + this.h[j * N + Math.max(0, i - 3)] + this.h[j * N + Math.min(N - 1, i + 3)]) / 4) * 0.12, 0.62, 1.05);
      extra[k * 2] = w[5]; extra[k * 2 + 1] = ao;
      o.tint.toArray(tint, k * 3); o.map.multiplyScalar(ao).toArray(col, k * 3);
      this.grassMask[k * 4] = clamp(o.grass * (0.55 + o.n1 * 0.6), 0, 1) * 255;
      this.grassMask[k * 4 + 1] = o.n1 * 255; // colour variation
      // flowers in meadows only
      this.grassMask[k * 4 + 2] = (o.grass > 0.8 && o.forest < 0.3 && sx.noise(x * 0.05 + 5, z * 0.05) > 0.25) ? 255 * o.grass : 0;
      this.grassMask[k * 4 + 3] = 255;
    }
    this.mapCol = col; this.tint = tint;
    const idx = [];
    for (let j = 0; j < SEG; j++) for (let i = 0; i < SEG; i++) {
      const a = j * N + i, b = j * N + i + 1, cc = (j + 1) * N + i, d = (j + 1) * N + i + 1;
      // (00,01,10) and (01,11,10) => matches heightAt
      idx.push(a, cc, b, cc, d, b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(tint, 3));
    g.setAttribute('splatA', new THREE.BufferAttribute(splA, 4));
    g.setAttribute('splatB', new THREE.BufferAttribute(extra, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    this.geo = g;
  }
  // once the maps are ready: the material reads them
  buildSurface() {
    let m;
    if (hasAssets() && raw('grass') && raw('dirt') && raw('rock')) m = groundMaterial(this, WORLD);
    else {
      // no photographs at hand: the painted colours alone
      const det = detailNoise(21), uv = new Float32Array(this.N * this.N * 2), p = this.geo.attributes.position; for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / 6; uv[i * 2 + 1] = p.getZ(i) / 6; }
      this.geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); this.geo.setAttribute('color', new THREE.BufferAttribute(this.mapCol, 3));
      det.map.repeat.set(1, 1); det.normal.repeat.set(1, 1);
      m = new THREE.MeshStandardMaterial({ vertexColors: true, map: det.map, normalMap: det.normal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.95, metalness: 0 });
    }
    this.mat = m;
    this.mesh = new THREE.Mesh(this.geo, m);
    this.mesh.receiveShadow = true;
    this.mesh.name = 'terrain';
  }
  // the land beyond the valley: rings that grow from its square border to a wide circle, cut in slices so that only
  // what is in view gets drawn. It starts a little inside the border and below the ground, so no gap can show
  buildOuter() {
    const M = 512, R = [183, 187]; { const K = 92; for (let k = 0; k < K; k++) R.push(HALF * Math.pow(1450 / HALF, k / (K - 1))); }
    const K = R.length, W = M + 1, pos = new Float32Array(W * K * 3), H = new Float32Array(W * K);
    for (let k = 0; k < K; k++) { const t = smoothstep(HALF, 430, R[k]);
      for (let i = 0; i <= M; i++) {
        const a = (i / M) * Math.PI * 2, cx = Math.cos(a), cz = Math.sin(a), q = 1 / Math.max(Math.abs(cx), Math.abs(cz)), f = R[k] * lerp(q, 1.1, t), x = cx * f, z = cz * f, o = k * W + i;
        const h = i === M ? H[k * W] : k < 2 ? this.heightAt(x, z) - (k ? 0.6 : 1.6) : terrainHeight(clamp(x, -1700, 1700), z);
        H[o] = h; pos[o * 3] = x; pos[o * 3 + 1] = h; pos[o * 3 + 2] = z;
      } }
    const tint = new Float32Array(W * K * 3), A = new Float32Array(W * K * 4), B = new Float32Array(W * K * 2), nrm = new Float32Array(W * K * 3), n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    const o = { tint: new THREE.Color(), map: new THREE.Color(), w: [0, 0, 0, 0, 0, 0] };
    const at = (k, i) => clamp(k, 0, K - 1) * W + ((i % M) + M) % M;
    for (let k = 0; k < K; k++) for (let i = 0; i <= M; i++) {
      const c = k * W + i, a = at(k, i - 1), b = at(k, i + 1), d = at(k - 1, i), f = at(k + 1, i);
      e1.set(pos[b * 3] - pos[a * 3], H[b] - H[a], pos[b * 3 + 2] - pos[a * 3 + 2]); e2.set(pos[f * 3] - pos[d * 3], H[f] - H[d], pos[f * 3 + 2] - pos[d * 3 + 2]);
      n.crossVectors(e1, e2); if (n.y < 0) n.negate(); n.normalize(); n.toArray(nrm, c * 3);
      const x = pos[c * 3], z = pos[c * 3 + 2], q = k < 2 ? H[c] + 1 : H[c];
      paint(x, z, q, Math.sqrt(Math.max(0, 1 - n.y * n.y)) / Math.max(0.05, n.y), o);
      o.tint.toArray(tint, c * 3); const w = o.w; A[c * 4] = w[1]; A[c * 4 + 1] = w[2]; A[c * 4 + 2] = w[3]; A[c * 4 + 3] = w[4]; B[c * 2] = w[5];
      const sp = Math.max(4, (R[Math.min(K - 1, k + 1)] - R[Math.max(0, k - 1)]) * 0.5) * 3, av = (H[at(k - 3, i)] + H[at(k + 3, i)] + H[at(k, i - 5)] + H[at(k, i + 5)]) / 4;
      B[c * 2 + 1] = clamp(0.92 + ((H[c] - av) / sp) * 1.5, 0.45, 1.1);
    }
    const group = new THREE.Group(), S = 16, per = M / S, attr = { position: [pos, 3], normal: [nrm, 3], color: [tint, 3], splatA: [A, 4], splatB: [B, 2] };
    for (let q = 0; q < S; q++) {
      const g = new THREE.BufferGeometry(), idx = [], w = per + 1;
      for (const [name, [src, n]] of Object.entries(attr)) { const d = new Float32Array(w * K * n); for (let k = 0; k < K; k++) d.set(src.subarray((k * W + q * per) * n, (k * W + q * per + w) * n), k * w * n); g.setAttribute(name, new THREE.BufferAttribute(d, n)); }
      for (let k = 0; k < K - 1; k++) for (let i = 0; i < per; i++) { const a = k * w + i, b = a + 1, c = a + w, d = c + 1; idx.push(a, b, c, b, d, c); }
      g.setIndex(idx); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, this.mat); m.receiveShadow = false; m.matrixAutoUpdate = false; m.name = 'monti'; group.add(m);
    }
    group.name = 'outer';
    return group;
  }
  buildMaps() {
    const N = this.N;
    // half float height texture for grass placement
    const hd = new Uint16Array(N * N);
    for (let i = 0; i < N * N; i++) hd[i] = THREE.DataUtils.toHalfFloat(this.h[i]);
    this.heightTex = new THREE.DataTexture(hd, N, N, THREE.RedFormat, THREE.HalfFloatType);
    this.heightTex.magFilter = this.heightTex.minFilter = THREE.LinearFilter;
    this.heightTex.needsUpdate = true;
    // high-resolution grass mask (~19 cm per texel), bilinearly upsampled from the vertex mask
    const R = this.MR = 2048; const hi = this.hiMask = new Uint8Array(R * R * 4); const lo = this.grassMask;
    const s = this.step;
    for (let j = 0; j < R; j++) {
      const fz = ((j + 0.5) / R) * WORLD / s; const j0 = Math.min(N - 2, Math.floor(fz)); const v = fz - j0;
      for (let i = 0; i < R; i++) {
        const fx = ((i + 0.5) / R) * WORLD / s; const i0 = Math.min(N - 2, Math.floor(fx)); const u = fx - i0;
        const a = (j0 * N + i0) * 4, b = a + 4, c = a + N * 4, d = c + 4; const o = (j * R + i) * 4;
        for (let k = 0; k < 3; k++) hi[o + k] = (lo[a + k] * (1 - u) + lo[b + k] * u) * (1 - v) + (lo[c + k] * (1 - u) + lo[d + k] * u) * v;
        hi[o + 3] = 255;
      }
    }
    this.maskTex = new THREE.DataTexture(hi, R, R, THREE.RGBAFormat);
    this.maskTex.magFilter = THREE.LinearFilter; this.maskTex.minFilter = THREE.LinearMipmapLinearFilter; this.maskTex.generateMipmaps = true;
    this.maskTex.needsUpdate = true;
    // the colour of the meadow, for the blades of grass that grow on it (stored as square roots: 8 bits are enough)
    const tc = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) { for (let k = 0; k < 3; k++) tc[i * 4 + k] = Math.min(255, Math.sqrt(Math.max(0, this.tint[i * 3 + k])) * 255); tc[i * 4 + 3] = clamp(this.splA[i * 4], 0, 1) * 255; }
    this.tintTex = new THREE.DataTexture(tc, N, N, THREE.RGBAFormat); this.tintTex.magFilter = this.tintTex.minFilter = THREE.LinearFilter; this.tintTex.needsUpdate = true;
  }
  // soft shade on the ground (kept in the mask's fourth channel): under the crowns, along walls, around boulders
  shadeSpot(x, z, r, k, core = 0) {
    const m = this.hiMask;
    this._maskRect(x - r, x + r, z - r, z + r, (px, pz, idx) => { const d = Math.hypot(px - x, pz - z) / r; if (d >= 1) return; const t = d <= core ? 1 : 1 - (d - core) / (1 - core); m[idx + 3] = Math.max(70, m[idx + 3] * (1 - k * t * t * (3 - 2 * t))); });
  }
  shadeWall(o, reach = 1.3, k = 0.45) {
    if (o.type === 'c') { this.shadeSpot(o.x, o.z, o.r + reach, k, o.r / (o.r + reach)); return; }
    const m = this.hiMask, R = Math.hypot(o.hx, o.hz) + reach;
    this._maskRect(o.cx - R, o.cx + R, o.cz - R, o.cz + R, (px, pz, idx) => {
      const dx = px - o.cx, dz = pz - o.cz, lx = Math.max(0, Math.abs(dx * o.cos - dz * o.sin) - o.hx), lz = Math.max(0, Math.abs(dx * o.sin + dz * o.cos) - o.hz), d = Math.hypot(lx, lz) / reach;
      if (d < 1) { const t = 1 - d; m[idx + 3] = Math.max(70, m[idx + 3] * (1 - k * t * t)); }
    });
  }
  // send only the changed corner of the mask to the graphics card: the whole of it is 16 MB
  flushMask(x0, x1, z0, z1) {
    const g = this.renderer, p = g && g.properties.get(this.maskTex), R = this.MR, k = R / WORLD;
    if (!p || !p.__webglTexture || p.__version !== this.maskTex.version) { this.maskTex.needsUpdate = true; return; }
    const i0 = clamp(Math.floor((x0 + HALF) * k), 0, R - 1), i1 = clamp(Math.ceil((x1 + HALF) * k), 0, R - 1), j0 = clamp(Math.floor((z0 + HALF) * k), 0, R - 1), j1 = clamp(Math.ceil((z1 + HALF) * k), 0, R - 1), w = i1 - i0 + 1, h = j1 - j0 + 1;
    const d = new Uint8Array(w * h * 4); for (let j = 0; j < h; j++) d.set(this.hiMask.subarray(((j0 + j) * R + i0) * 4, ((j0 + j) * R + i0 + w) * 4), j * w * 4);
    const gl = g.getContext(); g.state.activeTexture(gl.TEXTURE0); g.state.bindTexture(gl.TEXTURE_2D, p.__webglTexture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, i0, j0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
    g.state.unbindTexture();
  }
  // iterate hi-res mask texels inside a world-space AABB
  _maskRect(x0, x1, z0, z1, fn) {
    const R = this.MR, k = R / WORLD;
    const i0 = Math.max(0, Math.floor((x0 + HALF) * k)), i1 = Math.min(R - 1, Math.ceil((x1 + HALF) * k));
    const j0 = Math.max(0, Math.floor((z0 + HALF) * k)), j1 = Math.min(R - 1, Math.ceil((z1 + HALF) * k));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn((i + 0.5) / k - HALF, (j + 0.5) / k - HALF, (j * R + i) * 4);
  }
  // remove grass completely under a structure footprint (box or circle), with a soft margin
  clearFootprint(o, margin = 0.35) {
    const m = this.hiMask;
    if (o.type === 'c') {
      const r = o.r + margin;
      this._maskRect(o.x - r, o.x + r, o.z - r, o.z + r, (px, pz, idx) => {
        const d = Math.hypot(px - o.x, pz - o.z) - o.r; if (d > margin) return;
        const k = Math.max(0, Math.min(1, d / margin)); m[idx] = Math.min(m[idx], m[idx] * k * k); if (d < margin * 0.5) m[idx + 2] = 0;
      });
    } else {
      const R = Math.hypot(o.hx, o.hz) + margin;
      this._maskRect(o.cx - R, o.cx + R, o.cz - R, o.cz + R, (px, pz, idx) => {
        const dx = px - o.cx, dz = pz - o.cz;
        const lx = Math.abs(dx * o.cos - dz * o.sin) - o.hx, lz = Math.abs(dx * o.sin + dz * o.cos) - o.hz;
        const d = Math.max(lx, lz); if (d > margin) return;
        const k = Math.max(0, Math.min(1, d / margin)); m[idx] = m[idx] * k * k; if (d < margin * 0.5) m[idx + 2] = 0;
      });
    }
    this.maskTex.needsUpdate = true;
  }
  // cut grass around a point (for bushes / grass cutting) — updates mask
  clearGrass(x, z, r) {
    const m = this.hiMask;
    this._maskRect(x - r, x + r, z - r, z + r, (px, pz, idx) => { if (Math.hypot(px - x, pz - z) < r) { m[idx] *= 0.15; m[idx + 2] = 0; } });
    this.flushMask(x - r, x + r, z - r, z + r);
  }
}
