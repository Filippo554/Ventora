import * as THREE from 'three';
import { Simplex2, smoothstep, lerp, clamp, distPolyline } from '../engine/noise.js';
import { detailNoise } from '../engine/textures.js';
import { raw, hasAssets } from '../engine/assets.js';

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
  windTemple: [130, -76], windR: 15, windY: 7.5,
  pathWind: [[-5, -38], [30, -44], [70, -48], [100, -52], [118, -58], [130, -62]],
};

const sx = new Simplex2(1337);
const sx2 = new Simplex2(4242);

function rawHeight(x, z) {
  let h = 1.6 + sx.fbm(x * 0.011, z * 0.011, 4) * 4.5 + sx2.fbm(x * 0.045, z * 0.045, 2) * 0.6;
  // rolling hills stronger to the west and east
  h += Math.max(0, sx2.fbm(x * 0.006 + 3, z * 0.006, 3)) * 10 * smoothstep(40, 120, Math.abs(x));
  // mountains around the edge
  const r = Math.max(Math.abs(x) * 0.95, Math.abs(z));
  const mnt = smoothstep(140, 182, r);
  h += mnt * (26 + sx.ridged(x * 0.02, z * 0.02, 4) * 26);
  // forest region slightly lower, bumpier
  const forest = smoothstep(-30, -45, z) * smoothstep(-135, -120, z);
  h += forest * sx2.fbm(x * 0.03, z * 0.03, 3) * 1.2;
  return h;
}

export function terrainHeight(x, z) {
  let h = rawHeight(x, z);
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
  return h;
}

export function slopeAt(x, z) {
  const e = 0.75;
  const dx = terrainHeight(x + e, z) - terrainHeight(x - e, z);
  const dz = terrainHeight(x, z + e) - terrainHeight(x, z - e);
  return Math.hypot(dx, dz) / (2 * e);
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
    this.buildMesh();
    this.buildMaps();
  }
  // exact height following triangulation
  heightAt(x, z) {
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
    const A = this.splA, B = this.splB, N = this.N, s = this.step; if (!A) return 'grass';
    const i = Math.round((x + HALF) / s), j = Math.round((z + HALF) / s);
    if (i < 0 || j < 0 || i >= N || j >= N) return 'grass';
    const k = j * N + i, forest = A[k * 4], dirt = A[k * 4 + 1], stone = A[k * 4 + 2] + B[k], sand = A[k * 4 + 3];
    const grass = Math.max(0, 1 - forest - dirt - stone - sand) + forest;
    const m = Math.max(grass, dirt, stone, sand);
    return m === sand ? 'sand' : m === stone ? 'stone' : m === dirt ? 'dirt' : 'grass';
  }
  // classify surface (0 grass,1 path,2 rock,3 sand,4 forest,5 plaza, 6 stone)
  surface(x, z, h, slope) {
    const dp = Math.min(distPolyline(x, z, L.path), distPolyline(x, z, L.pathRuins), distPolyline(x, z, L.pathLake), distPolyline(x, z, L.pathMill), distPolyline(x, z, L.pathWind));
    return { dp };
  }
  buildMesh() {
    const N = this.N, s = this.step;
    const pos = new Float32Array(N * N * 3), col = new Float32Array(N * N * 3), uv = new Float32Array(N * N * 2);
    const c = new THREE.Color();
    const grassA = new THREE.Color('#5d9a3a'), grassB = new THREE.Color('#86b24a'), grassDry = new THREE.Color('#b0b257');
    const forestC = new THREE.Color('#3f6a2c'), dirt = new THREE.Color('#9c7a52'), rock = new THREE.Color('#8a8580'), rockDark = new THREE.Color('#6b6763');
    const sand = new THREE.Color('#d8c48e'), mud = new THREE.Color('#6c6248'), snow = new THREE.Color('#f2f4f7'), plaza = new THREE.Color('#b8a585'), stone = new THREE.Color('#a8a296');
    this.grassMask = new Uint8Array(N * N * 4);
    const splA = new Float32Array(N * N * 4), splB = new Float32Array(N * N);
    this.splA = splA; this.splB = splB; // kept for the footsteps (surfaceAt)
    // layer weights: 0 grass 1 forest 2 dirt 3 rock 4 sand 5 cobble (sequential lerps, like the colours)
    const w = [0, 0, 0, 0, 0, 0];
    const W = (layer, t) => { if (t <= 0) return; for (let q = 0; q < 6; q++) w[q] *= 1 - t; w[layer] += t; };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i; const x = -HALF + i * s, z = -HALF + j * s; const h = this.h[k];
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z;
      uv[k * 2] = x / 6; uv[k * 2 + 1] = z / 6;
      // slope from grid
      const hl = this.h[j * N + Math.max(0, i - 1)], hr = this.h[j * N + Math.min(N - 1, i + 1)];
      const hd = this.h[Math.max(0, j - 1) * N + i], hu = this.h[Math.min(N - 1, j + 1) * N + i];
      const slope = Math.hypot(hr - hl, hu - hd) / (2 * s);
      const n1 = sx.fbm(x * 0.02, z * 0.02, 3) * 0.5 + 0.5;
      const n2 = sx2.noise(x * 0.08, z * 0.08) * 0.5 + 0.5;
      c.copy(grassA).lerp(grassB, n1);
      c.lerp(grassDry, smoothstep(0.62, 0.85, sx2.fbm(x * 0.01 + 9, z * 0.01, 2) * 0.5 + 0.5) * 0.6);
      w.fill(0); w[0] = 1;
      let grass = 1;
      const forest = smoothstep(-32, -48, z) * smoothstep(-132, -118, z);
      c.lerp(forestC, forest * 0.75); W(1, forest * 0.85);
      const dp = Math.min(distPolyline(x, z, L.path), distPolyline(x, z, L.pathRuins) + 0.6, distPolyline(x, z, L.pathLake) + 0.8, distPolyline(x, z, L.pathMill) + 1, distPolyline(x, z, L.pathWind) + 0.6);
      const pathK = 1 - smoothstep(1.4 + n2 * 1.2, 3.2 + n2, dp);
      c.lerp(dirt, pathK * 0.9); W(2, pathK * 0.95); grass *= 1 - pathK;
      const dv = Math.hypot(x - L.village[0], z - L.village[1]);
      const plazaK = (1 - smoothstep(9, 12 + n2 * 2, dv));
      c.lerp(plaza, plazaK * 0.85); W(5, plazaK * 0.9); grass *= 1 - plazaK;
      const dr = Math.hypot(x - L.ruins[0], z - L.ruins[1]);
      const ruinK = (1 - smoothstep(6, 10 + n2 * 4, dr)) * 0.7; c.lerp(stone, ruinK); W(5, ruinK); grass *= 1 - ruinK * 0.8;
      const dt = Math.hypot((x - L.temple[0]) * 0.9, z - L.temple[1]);
      const templeK = (1 - smoothstep(L.templeR - 6, L.templeR - 2, dt)) * 0.8; c.lerp(stone, templeK * (0.6 + n2 * 0.4)); W(5, templeK * (0.6 + n2 * 0.4)); grass *= 1 - templeK * 0.7;
      const sandK = smoothstep(1.1, 0.4, h); c.lerp(sand, sandK); W(4, sandK); grass *= 1 - sandK;
      c.lerp(mud, smoothstep(-0.3, -1.8, h)); W(4, smoothstep(-0.3, -1.8, h));
      const rockK = smoothstep(0.75, 1.15, slope); c.lerp(n2 > 0.5 ? rock : rockDark, rockK); W(3, rockK); grass *= 1 - rockK;
      const mnt = smoothstep(14, 24, h); c.lerp(rock, mnt * 0.8); W(3, mnt * 0.8); grass *= 1 - mnt;
      c.lerp(snow, smoothstep(34, 40, h + n2 * 3)); W(3, smoothstep(34, 40, h + n2 * 3));
      splA[k * 4] = w[1]; splA[k * 4 + 1] = w[2]; splA[k * 4 + 2] = w[3]; splA[k * 4 + 3] = w[4]; splB[k] = w[5];
      // ambient occlusion-ish darkening in valleys
      const ao = clamp(0.85 + (h - (this.h[Math.max(0, j - 3) * N + i] + this.h[Math.min(N - 1, j + 3) * N + i] + this.h[j * N + Math.max(0, i - 3)] + this.h[j * N + Math.min(N - 1, i + 3)]) / 4) * 0.12, 0.7, 1.08);
      c.multiplyScalar(ao);
      col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b;
      const gm = clamp(grass * (0.55 + n1 * 0.6), 0, 1);
      this.grassMask[k * 4] = gm * 255;
      this.grassMask[k * 4 + 1] = n1 * 255; // colour variation
      // flowers in meadows only
      this.grassMask[k * 4 + 2] = (grass > 0.8 && forest < 0.3 && sx.noise(x * 0.05 + 5, z * 0.05) > 0.25) ? 255 * grass : 0;
      this.grassMask[k * 4 + 3] = 255;
    }
    const idx = [];
    for (let j = 0; j < SEG; j++) for (let i = 0; i < SEG; i++) {
      const a = j * N + i, b = j * N + i + 1, cc = (j + 1) * N + i, d = (j + 1) * N + i + 1;
      // (00,01,10) and (01,11,10) => matches heightAt
      idx.push(a, cc, b, cc, d, b);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('splatA', new THREE.BufferAttribute(splA, 4));
    g.setAttribute('splatB', new THREE.BufferAttribute(splB, 1));
    g.setIndex(idx);
    g.computeVertexNormals();
    let m;
    if (hasAssets() && raw('grass') && raw('dirt') && raw('rock')) m = splatMaterial();
    else {
      const det = detailNoise(21);
      det.map.repeat.set(1, 1); det.normal.repeat.set(1, 1);
      m = new THREE.MeshStandardMaterial({ vertexColors: true, map: det.map, normalMap: det.normal, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.95, metalness: 0 });
    }
    this.mesh = new THREE.Mesh(g, m);
    this.mesh.receiveShadow = true;
    this.mesh.name = 'terrain';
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
    this.maskTex.magFilter = this.maskTex.minFilter = THREE.LinearFilter;
    this.maskTex.needsUpdate = true;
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
    this.maskTex.needsUpdate = true;
  }
}

// Photographic splat material: real textures modulate the painted biome colours
// (albedo = vertexColour * texture / textureAverage), plus blended normal maps.
function splatMaterial() {
  const L = (k, f) => raw(k) || raw(f);
  const layers = { Grass: L('grass'), Forest: L('forest', 'grass'), Dirt: L('dirt'), Rock: L('rock'), Sand: L('sand', 'dirt'), Cobble: L('cobble', 'dirt') };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, metalness: 0 });
  const U = { uNormStr: { value: 0.85 } };
  for (const [n, e] of Object.entries(layers)) { U['t' + n] = { value: e.map }; U['a' + n] = { value: e.avg }; }
  for (const n of ['Grass', 'Dirt', 'Rock', 'Cobble']) U['n' + n] = { value: layers[n].normal || layers.Grass.normal };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 splatA; attribute float splatB; varying vec4 vSplA; varying float vSplB; varying vec3 vWPos; varying vec3 vWNrm;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvSplA = splatA; vSplB = splatB; vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vWNrm = normalize(mat3(modelMatrix) * objectNormal);');
    const decl = ['Grass', 'Forest', 'Dirt', 'Rock', 'Sand', 'Cobble'].map((n) => `uniform sampler2D t${n}; uniform vec3 a${n};`).join('\n') +
      '\nuniform sampler2D nGrass; uniform sampler2D nDirt; uniform sampler2D nRock; uniform sampler2D nCobble; uniform float uNormStr;';
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec4 vSplA; varying float vSplB; varying vec3 vWPos; varying vec3 vWNrm;
${decl}
vec3 sTex(sampler2D t, vec2 u) { return mix(texture2D(t, u).rgb, texture2D(t, u * 0.29 + vec2(0.37, 0.11)).rgb, 0.4); }
vec3 sNrm(sampler2D t, vec2 u) { return texture2D(t, u).xyz * 2.0 - 1.0; }`)
      .replace('#include <map_fragment>', `
vec2 wuv = vWPos.xz;
float wF = vSplA.x, wD = vSplA.y, wR = vSplA.z, wS = vSplA.w, wC = vSplB;
float wG = clamp(1.0 - wF - wD - wR - wS - wC, 0.0, 1.0);
vec3 ratio = vec3(0.0); vec3 tnrm = vec3(0.0);
if (wG > 0.003) { ratio += wG * sTex(tGrass, wuv * 0.45) / aGrass; tnrm += wG * sNrm(nGrass, wuv * 0.45); }
if (wF > 0.003) { ratio += wF * sTex(tForest, wuv * 0.4) / aForest; tnrm += wF * sNrm(nGrass, wuv * 0.4 + 0.5); }
if (wD > 0.003) { ratio += wD * sTex(tDirt, wuv * 0.38) / aDirt; tnrm += wD * sNrm(nDirt, wuv * 0.38); }
if (wS > 0.003) { ratio += wS * sTex(tSand, wuv * 0.3) / aSand; tnrm += wS * sNrm(nDirt, wuv * 0.3 + 0.25) * 0.5; }
if (wC > 0.003) { ratio += wC * texture2D(tCobble, wuv * 0.42).rgb / aCobble; tnrm += wC * sNrm(nCobble, wuv * 0.42); }
if (wR > 0.003) {
  vec3 an = pow(abs(vWNrm), vec3(4.0)); an /= (an.x + an.y + an.z);
  float rs = 0.16;
  vec3 rc = texture2D(tRock, vWPos.zy * rs).rgb * an.x + texture2D(tRock, wuv * rs).rgb * an.y + texture2D(tRock, vWPos.xy * rs).rgb * an.z;
  ratio += wR * rc / aRock; tnrm += wR * an.y * sNrm(nRock, wuv * rs);
}
ratio = clamp(ratio, vec3(0.3), vec3(2.2));
float vd = length(vWPos - cameraPosition);
ratio = mix(ratio, vec3(1.0) + (ratio - 1.0) * 0.7, smoothstep(60.0, 160.0, vd));
diffuseColor.rgb *= ratio;
vec3 terrainTN = tnrm;
`)
      .replace('#include <normal_fragment_maps>', `
{
  vec3 tn = terrainTN; tn.xy *= uNormStr; tn.z = max(tn.z, 0.15); tn = normalize(tn + vec3(0.0, 0.0, 0.001));
  vec3 Tv = normalize((viewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz); vec3 Bv = normalize((viewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz);
  Tv = normalize(Tv - normal * dot(normal, Tv)); Bv = normalize(Bv - normal * dot(normal, Bv));
  normal = normalize(Tv * tn.x + Bv * tn.y + normal * tn.z);
}
`);
  };
  m.customProgramCacheKey = () => 'terrain-splat';
  return m;
}
