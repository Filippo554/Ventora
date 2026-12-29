import * as THREE from 'three';
import { mulberry32, Simplex2, smoothstep, distPolyline } from '../engine/noise.js';
import { GUST } from './ground.js';
import { windUniforms } from './vegetation.js';
import { WORLD, HALF, L } from './terrain.js';

// The meadows. Blades of grass grow in square tiles of four metres; only the tiles in view are drawn, with fewer and
// simpler blades the farther they are. A blade never pops in or out: each has a rank, and shrinks into the ground as the
// share of blades still wanted at that distance falls below it, while the others widen to fill the gap. They take their
// colour from the ground they grow on, so the field goes on where the last blades end.

const TILE = 4;
// how many blades still stand at a distance (the same curve on both sides: here and in the shader)
const SHARE = (d) => 1 / (1 + Math.pow(Math.max(d - 8, 0) / 14, 1.3));
const LOD = [{ from: 0, segs: 3 }, { from: 13, segs: 2 }, { from: 29, segs: 1 }];
export const GRASS = { bassa: { per: 13, reach: 38 }, media: { per: 24, reach: 56 }, alta: { per: 40, reach: 76 }, ultra: { per: 62, reach: 104 } };

// one tile: blades laid out so that any first part of them is still evenly spread, gathered in tufts that fan out
function tileBlades(per) {
  const n = Math.round(per * TILE * TILE), r = mulberry32(99), out = [], C = 5, tufts = [];
  for (let j = 0; j < C; j++) for (let i = 0; i < C; i++) tufts.push([(i + 0.15 + r() * 0.7) / C * TILE, (j + 0.15 + r() * 0.7) / C * TILE, 0.62 + r() * 0.75, r() - 0.5]);
  const cell = TILE / Math.sqrt(n);
  for (let i = 0; i < n; i++) {
    let x = ((0.5 + i * 0.7548776662466927) % 1) * TILE + (r() - 0.5) * cell * 1.5, z = ((0.5 + i * 0.5698402909980532) % 1) * TILE + (r() - 0.5) * cell * 1.5;
    let bd = 1e9, bx = 0, bz = 0, t = null;
    for (const q of tufts) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const dx = q[0] + a * TILE - x, dz = q[1] + b * TILE - z, d = dx * dx + dz * dz; if (d < bd) { bd = d; bx = dx; bz = dz; t = q; } }
    const d = Math.sqrt(bd) + 1e-4, a = r() * 6.2832, k = 0.25 + r() * 0.45;
    x += bx * 0.22; z += bz * 0.22;
    // leaning away from the heart of the tuft, more the farther from it
    const lx = (-bx / d) * Math.min(1, d * 1.6) * 0.55 + Math.cos(a) * k * 0.6, lz = (-bz / d) * Math.min(1, d * 1.6) * 0.55 + Math.sin(a) * k * 0.6;
    out.push([x, z, r() * 6.2832, (i / n) * 0.93, lx, lz, t[2] * (0.72 + r() * 0.56) * (1.12 - d * 0.35), t[3] + (r() - 0.5) * 0.7]);
  }
  return out;
}
function bladeGeometry(blades, segs) {
  const vn = segs * 2 + 1, n = blades.length, pos = new Float32Array(n * vn * 3), A = new Float32Array(n * vn * 4), B = new Float32Array(n * vn * 4), idx = [];
  blades.forEach((b, k) => {
    for (let v = 0; v < vn; v++) {
      const o = k * vn + v, row = v >> 1, t = v === vn - 1 ? 1 : row / (segs + 0.35), w = v === vn - 1 ? 0 : (1 - Math.pow(t, 1.7)) * (row === 0 ? 0.82 : 1);
      pos[o * 3] = (v & 1 ? 1 : -1) * w; pos[o * 3 + 1] = t; A.set(b.slice(0, 4), o * 4); B.set(b.slice(4, 8), o * 4);
    }
    const s = k * vn; for (let q = 0; q < segs - 1; q++) { const a = s + q * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    idx.push(s + segs * 2 - 2, s + segs * 2 - 1, s + segs * 2);
  });
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aA', new THREE.BufferAttribute(A, 4)); g.setAttribute('aB', new THREE.BufferAttribute(B, 4)); g.setIndex(idx);
  return g;
}

// what grass, flowers and reeds have in common: where they stand, the wind, the light that comes through them
const FIELD = `
uniform sampler2D uHeight; uniform sampler2D uMask; uniform sampler2D uTint; uniform sampler2D uCloudTex; uniform vec3 uEye; uniform vec3 uPlayer; uniform float uTime; uniform float uWind; uniform float uWorld; uniform float uHN; uniform vec4 uSnow;
varying float vThru; varying float vShade;
${GUST}
// how far a stem leans: the breeze, the gusts, the feet of whoever walks through
vec2 sway(vec2 p, float y, float rnd, out float gust, out float push){
  gust = gustAt(p, uTime);
  float fl = sin(uTime * 2.3 + dot(p, vec2(0.9, 0.6)) + rnd * 6.2832) * 0.6 + sin(uTime * 5.1 + rnd * 40.0 + p.x * 1.7) * 0.3;
  vec2 w = vec2(0.88, 0.47) * (0.1 + gust * 0.95 + fl * (0.09 + gust * 0.16)) * uWind;
  vec2 dp = p - uPlayer.xz; float dl = length(dp);
  push = (1.0 - smoothstep(0.15, 1.05, dl)) * step(abs(uPlayer.y - y), 1.5);
  return w + dp / max(dl, 0.05) * push * 1.5;
}`;
const THROUGH = `
varying float vThru; varying float vShade;
uniform float uShadowR;
void RE_Direct_Leaf( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float nl = dot( geometryNormal, directLight.direction ), back = saturate( - dot( geometryViewDir, directLight.direction ) );
	vec3 c = directLight.color * RECIPROCAL_PI;
	reflectedLight.directDiffuse += c * material.diffuseColor * ( saturate( ( nl + 0.4 ) / 1.4 ) + back * back * back * vThru * 1.1 );
	vec3 h = normalize( directLight.direction + geometryViewDir );
	reflectedLight.directDiffuse += c * pow( saturate( dot( geometryNormal, h ) ), 26.0 ) * 0.16 * vThru;
}
#undef RE_Direct
#define RE_Direct RE_Direct_Leaf`;
const SHADED = `
	reflectedLight.indirectDiffuse *= vShade;
	{ float fd = length( vViewPosition ); reflectedLight.directDiffuse *= mix( mix( 1.0, vShade, 0.3 ), vShade * vShade, smoothstep( uShadowR * 0.7, uShadowR, fd ) ); }`;
function fieldUniforms(terrain, ground) {
  return { uHeight: { value: terrain.heightTex }, uMask: { value: terrain.maskTex }, uTint: { value: terrain.tintTex }, uWorld: { value: WORLD }, uHN: { value: terrain.N }, uEye: { value: new THREE.Vector3() }, uShadowR: ground.uShadowR, uTime: windUniforms.uTime, uPlayer: windUniforms.uPlayer, uWind: windUniforms.uWind };
}
function leafMaterial(uniforms, { pars, main, params = {}, key, color = 'diffuseColor.rgb = vLeaf;' }) {
  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, ...params });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = `varying vec3 vLeaf;\n${FIELD}\n${pars}\n` + sh.vertexShader.replace('#include <beginnormal_vertex>', main).replace('#include <begin_vertex>', 'vec3 transformed = leafPos;');
    sh.fragmentShader = 'varying vec3 vLeaf;\n' + sh.fragmentShader
      .replace('#include <lights_lambert_pars_fragment>', '#include <lights_lambert_pars_fragment>\n' + THROUGH)
      .replace('#include <color_fragment>', color).replace('#include <aomap_fragment>', SHADED)
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}

export function createGrass(terrain, ground, quality) {
  const Q = GRASS[quality] || GRASS.alta, blades = tileBlades(Q.per), group = new THREE.Group(); group.name = 'erba';
  const uniforms = { ...fieldUniforms(terrain, ground), uReach: ground.uReach, uTile: { value: TILE } };
  ground.uReach.value = Q.reach;
  const mat = leafMaterial(uniforms, {
    key: 'grass-tiles', pars: 'attribute vec4 aA; attribute vec4 aB; attribute vec3 iTile; uniform float uReach; uniform float uTile;',
    main: `
vec2 lp = aA.xy, ln = aB.xy;
if (iTile.z > 1.5) { lp = vec2(uTile) - lp; ln = -ln; }
if (mod(iTile.z, 2.0) > 0.5) { lp = vec2(lp.y, uTile - lp.x); ln = vec2(ln.y, -ln.x); }
vec2 wp = iTile.xy + lp, uv0 = wp / uWorld + 0.5, uvh = (uv0 * (uHN - 1.0) + 0.5) / uHN;
vec4 mk = texture2D(uMask, uv0); float gy = texture2D(uHeight, uvh).r, rnd = fract(aA.z * 1.618 + iTile.x * 0.13 + iTile.y * 0.29);
vec2 fe = wp - uEye.xz; float d = length(fe), share = 1.0 / (1.0 + pow(max(d - 8.0, 0.0) / 14.0, 1.3));
float stand = smoothstep(aA.w, aA.w + 0.07, mk.r * share) * (1.0 - smoothstep(uReach * 0.8, uReach, d)) * step(0.12, gy);
float t = position.y, wild = texture2D(uCloudTex, wp / 43.0).r;
float hh = (0.2 + 0.24 * aB.z) * mix(0.62, 1.12, mk.r) * mix(0.75, 1.4, smoothstep(0.38, 0.72, wild)) * stand;
float gust, push; vec2 lean = ln * (0.55 + 0.5 * rnd) + sway(wp, gy, rnd, gust, push); hh *= (1.0 - push * 0.4) * (1.0 - uSnow.x * (rnd > 0.86 ? 0.25 : 0.72));
float l2 = min(dot(lean, lean), 1.5);
vec2 sd = vec2(cos(aA.z), sin(aA.z)), vr = vec2(-fe.y, fe.x) / max(d, 0.1);
sd = normalize(mix(sd, vr * (dot(sd, vr) < 0.0 ? -1.0 : 1.0), 0.45));
float wd = 0.0205 * (0.75 + 0.6 * rnd) * pow(share, -0.72) * min(1.0, stand * 3.0);
vec3 leafPos = vec3(wp.x, gy - 0.02, wp.y);
leafPos.xz += sd * position.x * wd + lean * hh * t * t * 0.8;
leafPos.y += hh * t * (1.0 - 0.3 * l2 * t);
vec3 tg = vec3(lean.x * 1.6 * t, 1.0 - 0.6 * l2 * t, lean.y * 1.6 * t), sd3 = vec3(sd.x, 0.0, sd.y), bn = normalize(cross(sd3, tg));
bn *= dot(bn, uEye - leafPos) < 0.0 ? -1.0 : 1.0;
vec3 objectNormal = normalize(mix(bn + sd3 * position.x * 0.45, vec3(0.0, 1.0, 0.0), mix(0.5, 0.86, smoothstep(6.0, 40.0, d))));
vec3 g = texture2D(uTint, uvh).rgb; g *= g;
float hue = aB.w; vec3 tip = g * vec3(1.32 + hue * 0.36, 1.22 + hue * 0.12, 0.92) + vec3(0.03, 0.028, 0.0);
tip = mix(tip, vec3(0.52, 0.43, 0.19), step(0.93, rnd) * 0.55);
vLeaf = mix(g * vec3(0.3, 0.37, 0.3), tip, smoothstep(0.0, 1.0, t * 0.75 + 0.25 * t * t));
vLeaf = mix(vLeaf, g * (1.0 + 0.12 * hue), smoothstep(uReach * 0.35, uReach * 0.95, d) * 0.85);
vLeaf += g * gust * t * 0.35;
vLeaf = mix(vLeaf, dot(vLeaf, vec3(0.3, 0.6, 0.1)) * vec3(1.85, 1.08, 0.34), uSnow.z * (0.45 + 0.45 * smoothstep(0.35, 0.65, wild))); vLeaf *= mix(vec3(1.0), vec3(0.95, 1.14, 0.8), uSnow.w);
vThru = t * (1.0 - 0.5 * smoothstep(20.0, 70.0, d)); vShade = mk.a * mix(0.42 + 0.58 * t, 1.0, smoothstep(10.0, 45.0, d));` });
  const levels = LOD.map((l) => {
    const n = Math.ceil(blades.length * Math.min(1, SHARE(l.from) + 0.02)), g = bladeGeometry(blades.slice(0, n), l.segs), cap = 1400, a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3);
    a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iTile', a); g.instanceCount = 0;
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m);
    return { g, a, cap, n: 0, m, tris: (l.segs * 2 - 1) * n };
  });
  // tiles with something growing in them, with the height of their ground
  const NT = Math.ceil(WORLD / TILE), info = new Float32Array(NT * NT * 2);
  const survey = () => {
    const M = terrain.hiMask, R = terrain.MR, k = R / WORLD;
    for (let j = 0; j < NT; j++) for (let i = 0; i < NT; i++) {
      let mx = 0; const x0 = -HALF + i * TILE, z0 = -HALF + j * TILE;
      for (let b = 0; b <= TILE; b += 0.5) for (let a = 0; a <= TILE; a += 0.5) { const q = (Math.min(R - 1, Math.floor((z0 + b + HALF) * k)) * R + Math.min(R - 1, Math.floor((x0 + a + HALF) * k))) * 4; if (M[q] > mx) mx = M[q]; }
      const c = terrain.heightAt(x0 + TILE / 2, z0 + TILE / 2); let mr = 0; for (const [a, b] of [[0, 0], [TILE, 0], [0, TILE], [TILE, TILE]]) mr = Math.max(mr, Math.abs(terrain.heightAt(x0 + a, z0 + b) - c));
      info[(j * NT + i) * 2] = mx > 8 ? c : -999; info[(j * NT + i) * 2 + 1] = mr;
    }
  };
  const fr = new THREE.Frustum(), pm = new THREE.Matrix4(), sp = new THREE.Sphere();
  group.survey = survey;
  // called just before a frame is drawn, when the camera is in its place
  group.aim = (cam) => {
    const e = cam.position; uniforms.uEye.value.copy(e); fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    for (const l of levels) l.n = 0;
    const R = Q.reach, i0 = Math.max(0, Math.floor((e.x - R + HALF) / TILE)), i1 = Math.min(NT - 1, Math.floor((e.x + R + HALF) / TILE)), j0 = Math.max(0, Math.floor((e.z - R + HALF) / TILE)), j1 = Math.min(NT - 1, Math.floor((e.z + R + HALF) / TILE));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const y = info[(j * NT + i) * 2]; if (y < -900) continue;
      const x = -HALF + i * TILE, z = -HALF + j * TILE, d = Math.hypot(x + TILE / 2 - e.x, z + TILE / 2 - e.z) - 2.9; if (d > R) continue;
      sp.center.set(x + TILE / 2, y + 0.3, z + TILE / 2); sp.radius = 3.3 + info[(j * NT + i) * 2 + 1]; if (!fr.intersectsSphere(sp)) continue;
      const l = levels[d < LOD[1].from ? 0 : d < LOD[2].from ? 1 : 2]; if (l.n >= l.cap) continue;
      const a = l.a.array, o = l.n++ * 3; a[o] = x; a[o + 1] = z; a[o + 2] = (i * 7 + j * 13 + ((i * j) & 3)) & 3;
    }
    let tris = 0;
    for (const l of levels) { l.m.visible = l.n > 0; l.g.instanceCount = l.n; l.a.clearUpdateRanges(); if (l.n) { l.a.addUpdateRange(0, l.n * 3); l.a.needsUpdate = true; } tris += l.n * l.tris; }
    group.userData.tris = tris; group.userData.tiles = levels.map((l) => l.n);
  };
  return group;
}

// ---------------------------------------------------------------- flowers
// each kind grows in drifts of its own; petals are bent quads, a stem carries them
const HUES = { margherita: ['#fbf7ea', '#f2b632'], papavero: ['#e8432b', '#2b1c22'], fiordaliso: ['#4f73e6', '#2f3a8e'], ranuncolo: ['#fbd22c', '#d9951c'], lavanda: ['#8d6fdc', '#6d4fbe'], malva: ['#ef8fc0', '#f7dd7a'] };
function flowerGeometry(kind) {
  const P = [], C = [], idx = [], col = (h) => new THREE.Color(h), [pc, cc] = HUES[kind].map(col), green = col('#4e7d33');
  const put = (x, y, z, c, k = 1) => { P.push(x, y, z); C.push(c.r * k, c.g * k, c.b * k); return P.length / 3 - 1; };
  const H = { margherita: 0.42, papavero: 0.5, fiordaliso: 0.46, ranuncolo: 0.34, lavanda: 0.5, malva: 0.44 }[kind];
  { const a = put(-0.008, 0, 0, green, 0.5), b = put(0.008, 0, 0, green, 0.5), c = put(0.006, H, 0, green), d = put(-0.006, H, 0, green); idx.push(a, b, c, a, c, d); const e = put(0, 0, -0.008, green, 0.5), f = put(0, 0, 0.008, green, 0.5), g = put(0, H, 0.006, green), h = put(0, H, -0.006, green); idx.push(e, f, g, e, g, h); }
  // two leaves at the foot
  for (const a of [0.4, 3.3]) { const l = 0.17, s = put(0, 0.02, 0, green, 0.6), m1 = put(Math.cos(a + 0.25) * l * 0.5, 0.1, Math.sin(a + 0.25) * l * 0.5, green, 0.9), m2 = put(Math.cos(a - 0.25) * l * 0.5, 0.1, Math.sin(a - 0.25) * l * 0.5, green, 0.9), e = put(Math.cos(a) * l, 0.12, Math.sin(a) * l, green, 1.1); idx.push(s, m1, m2, m1, e, m2); }
  // n petals: length, half width, how far up they point at the base and at the tip
  const petals = (n, len, wd, up0, up1, y, k = 1, off = 0) => { for (let i = 0; i < n; i++) { const a = ((i + off) / n) * 6.2832, ca = Math.cos(a), sa = Math.sin(a), c = pc, v = 0.9 + 0.2 * ((i * 7) % 5) / 5;
    const s = put(ca * 0.012, y, sa * 0.012, c, 0.62 * k), l = put(ca * len * 0.6 - sa * wd, y + up0 * len * 0.6, sa * len * 0.6 + ca * wd, c, v * k), r = put(ca * len * 0.6 + sa * wd, y + up0 * len * 0.6, sa * len * 0.6 - ca * wd, c, v * k), e = put(ca * len, y + up1 * len, sa * len, c, v * 1.06 * k); idx.push(s, l, r, l, e, r); } };
  const heart = (r, h, y) => { const t = put(0, y + h, 0, cc, 1.15), q = []; for (let i = 0; i < 5; i++) q.push(put(Math.cos(i * 1.2566) * r, y, Math.sin(i * 1.2566) * r, cc, 0.8)); for (let i = 0; i < 5; i++) idx.push(t, q[(i + 1) % 5], q[i]); };
  if (kind === 'margherita') { petals(9, 0.082, 0.017, 0.12, 0.02, H); heart(0.026, 0.02, H); }
  if (kind === 'papavero') { petals(4, 0.088, 0.062, 0.6, 0.92, H); petals(3, 0.07, 0.05, 0.85, 1.1, H, 0.86, 0.4); heart(0.018, 0.03, H + 0.005); }
  if (kind === 'fiordaliso') { petals(8, 0.07, 0.016, 0.55, 0.5, H); petals(5, 0.045, 0.012, 1.0, 1.1, H, 0.75, 0.5); heart(0.014, 0.03, H); }
  if (kind === 'ranuncolo') { petals(5, 0.056, 0.034, 0.5, 0.62, H); heart(0.013, 0.016, H + 0.004); }
  if (kind === 'malva') { petals(5, 0.078, 0.036, 0.32, 0.4, H); heart(0.012, 0.028, H); }
  if (kind === 'lavanda') for (let i = 0; i < 6; i++) { const r = 0.034 * (1 - i * 0.1), y = H * 0.62 + i * 0.036, k = 0.8 + i * 0.07, q = [0, 1, 2].map((j) => { const a = i * 0.9 + j * 2.0944; return put(Math.cos(a) * r, y, Math.sin(a) * r, i & 1 ? pc : cc, k); }), t = put(0, y + 0.052, 0, pc, k * 1.15); idx.push(q[0], t, q[1], q[1], t, q[2], q[2], t, q[0]); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(idx);
  return g;
}
// things that stand still in the fields, gathered in squares so that far ones and those out of view cost nothing
function scatter(geo, mat, spots, group, cell, reach, h = 1) {
  const B = new Map(); for (const s of spots) { const k = Math.floor(s[0] / cell) + ',' + Math.floor(s[2] / cell); if (!B.has(k)) B.set(k, []); B.get(k).push(s); }
  for (const list of B.values()) {
    const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const [n, a] of Object.entries(geo.attributes)) g.setAttribute(n, a);
    const p = new Float32Array(list.length * 4), r = new Float32Array(list.length * 2), box = new THREE.Box3(), v = new THREE.Vector3();
    list.forEach((s, i) => { p.set([s[0], s[1], s[2], s[3]], i * 4); r.set([s[4], s[5]], i * 2); box.expandByPoint(v.set(s[0], s[1], s[2])); });
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(p, 4)); g.setAttribute('iRnd', new THREE.InstancedBufferAttribute(r, 2)); g.instanceCount = list.length;
    box.expandByScalar(h); g.boundingBox = box; g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.reach = reach; group.add(m);
  }
}
const nearOnly = (group) => (cam) => { const e = cam.position; for (const m of group.children) { const s = m.geometry.boundingSphere; m.visible = Math.hypot(s.center.x - e.x, s.center.z - e.z) - s.radius < m.userData.reach; } };

export function createFlowers(terrain, ground, quality) {
  const group = new THREE.Group(); group.name = 'fiori'; const reach = { bassa: 30, media: 42, alta: 56, ultra: 80 }[quality] || 56, thick = { bassa: 0.45, media: 0.75 }[quality] || 1;
  const uniforms = { ...fieldUniforms(terrain, ground), uReachF: { value: reach } };
  const mat = leafMaterial(uniforms, {
    key: 'flowers-2', pars: 'attribute vec3 aCol; attribute vec4 iPos; attribute vec2 iRnd; uniform float uReachF;',
    main: `
vec2 wp = iPos.xz; float d = distance(wp, uEye.xz), gone = step(0.02, texture2D(uMask, wp / uWorld + 0.5).b), gust, push;
float sc = iPos.w * gone * (1.0 - smoothstep(0.25, 0.7, uSnow.x)) * (1.0 - smoothstep(uReachF * 0.7, uReachF, d)) * (1.0 + 0.5 * smoothstep(12.0, 45.0, d)) * (1.0 - uSnow.z * step(0.3, iRnd.x)) * (1.0 + 0.4 * uSnow.w);
vec2 lean = sway(wp, iPos.y, iRnd.x, gust, push) * 0.55 + (iRnd - 0.5) * 0.5;
float ca = cos(iRnd.y * 6.2832), sa = sin(iRnd.y * 6.2832); vec3 q = position * sc; q.xz = mat2(ca, -sa, sa, ca) * q.xz;
float ty = position.y * sc; vec3 leafPos = iPos.xyz + q; leafPos.xz += lean * ty * ty * 1.6; leafPos.y -= dot(lean, lean) * ty * ty * 0.7;
vec3 objectNormal = normalize(vec3(q.x * 2.2 + lean.x * 0.4, 1.0, q.z * 2.2 + lean.y * 0.4));
vLeaf = aCol * (0.86 + 0.28 * iRnd.x); vThru = 0.75 * step(0.1, position.y); vShade = texture2D(uMask, wp / uWorld + 0.5).a * smoothstep(-0.12, 0.3, position.y);` });
  const kinds = Object.keys(HUES), lists = Object.fromEntries(kinds.map((k) => [k, []])), r = mulberry32(7), n1 = new Simplex2(51), n2 = new Simplex2(52), M = terrain.hiMask, R = terrain.MR, step = 0.62;
  for (let z = -HALF + 4; z < HALF - 4; z += step) for (let x = -HALF + 4; x < HALF - 4; x += step) {
    const px = x + r() * step, pz = z + r() * step, a = r(), b = r(), c = r(), e = r();
    const q = (Math.floor(((pz + HALF) / WORLD) * R) * R + Math.floor(((px + HALF) / WORLD) * R)) * 4, m = M[q + 2] / 255; if (m < 0.3) continue;
    // drifts: thick in the middle, a few strays all around
    const f = n1.noise(px * 0.024, pz * 0.024), drift = smoothstep(-0.1, 0.55, n2.noise(px * 0.075, pz * 0.075) + 0.25 * f);
    if (a > (0.06 + drift * 0.75) * m * thick) continue;
    const at = (f * 0.5 + 0.5 + (b < 0.16 ? c : 0)) * kinds.length * 1.35, k = kinds[Math.floor(at) % kinds.length];
    lists[k].push([px, terrain.heightAt(px, pz) - 0.01, pz, 0.8 + e * 0.55, c, b]);
  }
  let count = 0; for (const k of kinds) { count += lists[k].length; if (lists[k].length) scatter(flowerGeometry(k), mat, lists[k], group, 26, reach); }
  group.userData.count = count; const near = nearOnly(group);
  group.aim = (cam) => { uniforms.uEye.value.copy(cam.position); near(cam); };
  return group;
}

// ---------------------------------------------------------------- reeds along the water, lilies on the lake
export function createReeds(terrain, ground, blocked = () => false) {
  const group = new THREE.Group(); group.name = 'canne';
  const P = [], C = [], idx = [], r = mulberry32(31), put = (x, y, z, c, k) => { P.push(x, y, z); C.push(c.r * k, c.g * k, c.b * k); return P.length / 3 - 1; }, green = new THREE.Color('#6f8f3f'), brown = new THREE.Color('#6b4526'), straw = new THREE.Color('#b7a866');
  for (let b = 0; b < 13; b++) {
    const a = r() * 6.2832, ro = r() * 0.3, x = Math.cos(a) * ro, z = Math.sin(a) * ro, h = 0.9 + r() * 0.8, l = 0.12 + r() * 0.3, f = r() * 6.2832, w = 0.013 + r() * 0.012, sx = Math.cos(f) * w, sz = Math.sin(f) * w, cat = b < 3; let pa = -1, pb = -1;
    for (let s = 0; s <= 3; s++) { const t = s / 3, k = cat ? 0.25 : 1, ox = Math.cos(a) * l * k * t * t, oz = Math.sin(a) * l * k * t * t, q = cat ? 0.6 : 1 - t * t, c = b % 4 === 3 ? straw : green, i = put(x + ox - sx * q, h * t, z + oz - sz * q, c, 0.45 + t * 0.7), j = put(x + ox + sx * q, h * t, z + oz + sz * q, c, 0.45 + t * 0.7); if (s) idx.push(pa, pb, i, pb, j, i); pa = i; pb = j; }
    if (cat) { const cx = x + Math.cos(a) * l * 0.25, cz = z + Math.sin(a) * l * 0.25, q = [[], []]; for (let s = 0; s < 2; s++) for (let j = 0; j < 5; j++) q[s].push(put(cx + Math.cos(j * 1.2566) * 0.026, h * 0.93 + s * 0.2, cz + Math.sin(j * 1.2566) * 0.026, brown, 0.75 + s * 0.35)); const t = put(cx, h * 0.93 + 0.23, cz, brown, 1.2); for (let j = 0; j < 5; j++) { const n = (j + 1) % 5; idx.push(q[0][j], q[1][j], q[0][n], q[0][n], q[1][j], q[1][n], q[1][j], t, q[1][n]); } }
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(idx);
  const uniforms = { ...fieldUniforms(terrain, ground), uReachF: { value: 120 } };
  const mat = leafMaterial(uniforms, { key: 'reeds', pars: 'attribute vec3 aCol; attribute vec4 iPos; attribute vec2 iRnd; uniform float uReachF;', main: `
vec2 wp = iPos.xz; float d = distance(wp, uEye.xz), gust, push; vec2 lean = sway(wp, iPos.y, iRnd.x, gust, push) * 0.42;
float ca = cos(iRnd.y * 6.2832), sa = sin(iRnd.y * 6.2832); vec3 q = position * iPos.w * (1.0 - smoothstep(uReachF * 0.75, uReachF, d)); q.xz = mat2(ca, -sa, sa, ca) * q.xz;
vec3 leafPos = iPos.xyz + q; float ty = q.y; leafPos.xz += lean * ty * ty * 0.45; leafPos.y -= dot(lean, lean) * ty * ty * 0.14;
vec3 objectNormal = normalize(vec3(q.x * 1.6, 0.8, q.z * 1.6)); vLeaf = aCol * (0.82 + 0.36 * iRnd.x); vThru = clamp(position.y, 0.0, 1.0); vShade = texture2D(uMask, wp / uWorld + 0.5).a * (0.5 + 0.5 * clamp(position.y * 1.4, 0.0, 1.0));` });
  const spots = [], n = new Simplex2(88);
  for (let i = 0; i < 60000 && spots.length < 1500; i++) {
    const x = (r() * 2 - 1) * 172, z = -50 + r() * 118, a = r(), b = r(), c = r(); if (x < -146) continue;
    const h = terrain.heightAt(x, z); if (h < -0.42 || h > 0.42) continue;
    const river = distPolyline(x, z, L.river), lake = Math.hypot((x - L.lake[0]) * 0.85, z - L.lake[1]); if (river > 14 && lake > L.lakeR + 10) continue;
    if (n.noise(x * 0.06, z * 0.06) < 0.12 || blocked(x, z)) continue;
    spots.push([x, h - 0.05, z, 0.75 + a * 0.5, b, c]);
  }
  scatter(g, mat, spots, group, 40, 120, 2);
  // lilies: round leaves with a notch, some with a flower
  const lp = [], lc = [], li = [], leaf = new THREE.Color('#4f8a3c'), pink = new THREE.Color('#f7b6d2'), gold = new THREE.Color('#ffd257');
  const pl = (x, y, z, c, k = 1) => { lp.push(x, y, z); lc.push(c.r * k, c.g * k, c.b * k); return lp.length / 3 - 1; };
  { const c = pl(0, 0.012, 0, leaf, 0.75), q = []; for (let i = 0; i <= 11; i++) { const a = 0.2 + (i / 11) * 5.88; q.push(pl(Math.cos(a) * 0.3, i % 2 ? 0.02 : 0.012, Math.sin(a) * 0.3, leaf, 0.95 + (i % 3) * 0.08)); } for (let i = 0; i < 11; i++) li.push(c, q[i + 1], q[i]); }
  const pad = new THREE.InstancedBufferGeometry(); pad.setAttribute('position', new THREE.Float32BufferAttribute(lp.slice(), 3)); pad.setAttribute('aCol', new THREE.Float32BufferAttribute(lc.slice(), 3)); pad.setIndex(li.slice());
  for (let k = 0; k < 2; k++) for (let i = 0; i < 7; i++) { const a = ((i + k * 0.5) / 7) * 6.2832, l = k ? 0.075 : 0.11, u = k ? 0.1 : 0.055, w = 0.028, s = pl(0, 0.03, 0, pink, 0.75), m = pl(Math.cos(a) * l * 0.6 - Math.sin(a) * w, 0.03 + u * 0.6, Math.sin(a) * l * 0.6 + Math.cos(a) * w, pink), o = pl(Math.cos(a) * l * 0.6 + Math.sin(a) * w, 0.03 + u * 0.6, Math.sin(a) * l * 0.6 - Math.cos(a) * w, pink), e = pl(Math.cos(a) * l, 0.03 + u, Math.sin(a) * l, pink, 1.12); li.push(s, m, o, m, e, o); }
  { const t = pl(0, 0.085, 0, gold, 1.2), q = [0, 1, 2, 3].map((i) => pl(Math.cos(i * 1.5708) * 0.03, 0.045, Math.sin(i * 1.5708) * 0.03, gold, 0.9)); for (let i = 0; i < 4; i++) li.push(t, q[(i + 1) % 4], q[i]); }
  const bloom = new THREE.InstancedBufferGeometry(); bloom.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); bloom.setAttribute('aCol', new THREE.Float32BufferAttribute(lc, 3)); bloom.setIndex(li);
  const floatMat = leafMaterial(uniforms, { key: 'lilies', pars: 'attribute vec3 aCol; attribute vec4 iPos; attribute vec2 iRnd;', main: `
float ca = cos(iRnd.y * 6.2832), sa = sin(iRnd.y * 6.2832); vec3 q = position * iPos.w; q.xz = mat2(ca, -sa, sa, ca) * q.xz; vec3 leafPos = iPos.xyz + q;
leafPos.y += sin(leafPos.x * 0.35 + uTime * 1.3) * 0.045 + cos(leafPos.z * 0.3 + uTime * 1.1) * 0.045 + 0.035; leafPos.xz += vec2(sin(uTime * 0.4 + iRnd.x * 6.28), cos(uTime * 0.33 + iRnd.y * 6.28)) * 0.05;
vec3 objectNormal = normalize(vec3(q.x * 0.5, 1.0, q.z * 0.5)); vLeaf = aCol * (0.85 + 0.3 * iRnd.x); vThru = 0.4; vShade = 1.0;` });
  const pads = [], blooms = [];
  for (let i = 0; i < 9000 && pads.length + blooms.length < 260; i++) {
    const a = r() * 6.2832, q = Math.sqrt(r()) * (L.lakeR + 4), x = L.lake[0] + (Math.cos(a) * q) / 0.85, z = L.lake[1] + Math.sin(a) * q, b = r(), c = r(), s = r(), f = r(), h = terrain.heightAt(x, z);
    if (h > -0.35 || h < -2.6 || n.noise(x * 0.09 + 40, z * 0.09) < 0.22 || blocked(x, z)) continue;
    (f < 0.17 ? blooms : pads).push([x, 0, z, 0.8 + s * 0.9, b, c]);
  }
  if (pads.length) scatter(pad, floatMat, pads, group, 60, 130); if (blooms.length) scatter(bloom, floatMat, blooms, group, 60, 130);
  for (const m of group.children) if (m.material === floatMat) m.renderOrder = 3;
  const near = nearOnly(group); group.aim = (cam) => { uniforms.uEye.value.copy(cam.position); near(cam); };
  group.userData.count = spots.length + pads.length + blooms.length;
  return group;
}
