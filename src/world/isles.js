// The islands above the valley: where they are, how high the ground is on them, and what they are made of.
// Each is a disc of meadow with a wandering rim on top of a hanging cone of rock. isleY() is the ground under the feet:
// the collision world asks it only when something is already up there.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Simplex2, clamp, lerp, smoothstep, mulberry32 } from '../engine/noise.js';
import { triplanarMaterial } from '../engine/triplanar.js';
import { windUniforms } from './vegetation.js';
import { bushGeometries, foliageMaterial, leafTexture } from './trees.js';
import { column, goldenSun } from './craft.js';
import { noSnow } from '../engine/atmos.js';

export const ISLES = [
  { id: 'approdo', x: -58, z: 6, y: 64, r: 17, s: 1.3 },
  { id: 'giardino', x: -16, z: -34, y: 74, r: 19, s: 4.1 },
  { id: 'rovine', x: 40, z: -14, y: 82, r: 18, s: 2.2 },
  { id: 'scoglio', x: 50, z: 42, y: 90, r: 11.5, s: 5.7 },
  { id: 'santuario', x: 2, z: 20, y: 98, r: 21, s: 3.4 },
];
export const SKY_Y = 55; // above this, one is among the islands
const sx = new Simplex2(77);
export const rimOf = (I, a) => I.r * (1 + 0.09 * Math.sin(a * 2 + I.s) + 0.06 * Math.sin(a * 3 - I.s * 2) + 0.035 * Math.sin(a * 7 + I.s * 5));
export function topOf(I, x, z) {
  const dx = x - I.x, dz = z - I.z, d = Math.hypot(dx, dz), t = d / rimOf(I, Math.atan2(dx, dz)); if (t > 1) return -1e9;
  const flat = I.flat ? smoothstep(I.flat, I.flat + 3, d) : 1; const y = I.y + (sx.noise(x * 0.09 + I.s, z * 0.09) * 0.55 + sx.noise(x * 0.23, z * 0.23 + I.s) * 0.14) * flat - smoothstep(0.84, 1, t) * 0.9; if (I.pond) { const q = Math.hypot(x - I.pond[0], z - I.pond[1]); if (q < 5.5) return lerp(I.y - 0.3 * smoothstep(2.6, 1.2, q), y, smoothstep(2.6, 5.5, q)); } return y;
}
ISLES[4].flat = 10.5; ISLES[0].pond = [ISLES[0].x - 5.5, ISLES[0].z + 3]; // the spring lies in its own hollow
 ISLES[2].flat = 0;
export function isleAt(x, z, pad = 0) { for (const I of ISLES) { const dx = x - I.x, dz = z - I.z; if (Math.hypot(dx, dz) < rimOf(I, Math.atan2(dx, dz)) + pad) return I; } return null; }
export const isleY = (x, z) => { const I = isleAt(x, z); return I ? topOf(I, x, z) : -1e9; };

// ---------------------------------------------------------------- the ground and the rock below it
function topGeo(I) {
  const N = 26, M = 110, pos = [], col = [], idx = [], c = new THREE.Color(), A = new THREE.Color('#5f8f34'), B = new THREE.Color('#84ab48'), D = new THREE.Color('#8a7350');
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const t = Math.pow(i / N, 0.8), a = j / M * Math.PI * 2, R = rimOf(I, a) * t * 0.9995, x = Math.sin(a) * R, z = Math.cos(a) * R, y = topOf(I, I.x + x, I.z + z) - I.y; pos.push(x, y, z);
    c.copy(A).lerp(B, clamp(0.5 + sx.noise((I.x + x) * 0.12, (I.z + z) * 0.12) * 0.7, 0, 1)).lerp(D, smoothstep(0.9, 1, t + sx.noise(x * 0.5, z * 0.5) * 0.03)); col.push(c.r, c.g, c.b); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function rockGeo(I) {
  const N = 34, M = 120, pos = [], col = [], idx = [], c = new THREE.Color(), rock = new THREE.Color('#9a8c78'), dark = new THREE.Color('#5f5a5c'), soil = new THREE.Color('#6d5236'), moss = new THREE.Color('#5c7d34'), DEEP = I.r * 1.25;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    const v = i / N, a = j / M * Math.PI * 2, ca = Math.sin(a), sa = Math.cos(a), R0 = rimOf(I, a), n = sx.fbm(ca * 2.1 + I.s, sa * 2.1 + v * 2.4, 3), rib = Math.abs(sx.noise(ca * 5 + I.s * 3, sa * 5)) ;
    // first a short overhang of soil, then the rock narrows in steps down to a few hanging points
    const shelf = Math.floor(v * 5) / 5, w = lerp(v, shelf + 0.1, 0.35), q = Math.pow(1 - clamp(w, 0, 1), 0.72) * (1 + n * 0.34 * Math.sin(v * Math.PI)) - rib * 0.16 * Math.sin(v * Math.PI), R = R0 * clamp(q * (v < 0.06 ? 1 : 0.97), 0.005, 1.1);
    const down = DEEP * Math.pow(v, 1.12) * (0.8 + 0.5 * Math.abs(n) + rib * 0.35), y = (v === 0 ? topOf(I, I.x + ca * R0 * 0.999, I.z + sa * R0 * 0.999) - I.y : -0.9 - down);
    pos.push(ca * (v === 0 ? R0 : R), y, sa * (v === 0 ? R0 : R)); c.copy(rock).lerp(dark, clamp(0.35 + n * 0.9 + v * 0.35, 0, 1)); c.lerp(soil, smoothstep(0.1, 0.02, v)); c.lerp(moss, clamp((0.24 - v) * 5, 0, 1) * clamp(0.2 + n * 2, 0, 1) * 0.8); col.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ---------------------------------------------------------------- grass and flowers
export function tuftGeo() {
  const pos = [], col = [], idx = [], nor = [], r = mulberry32(9), lo = new THREE.Color('#3f6420'), hi = new THREE.Color('#9cc654'), c = new THREE.Color();
  for (let b = 0; b < 9; b++) { const a = r() * 6.28, q = Math.sqrt(r()) * 0.24, bx = Math.sin(a) * q, bz = Math.cos(a) * q, h = 0.3 + r() * 0.26, w = 0.021 + r() * 0.012, f = r() * 6.28, lean = 0.1 + r() * 0.2, fx = Math.cos(f), fz = -Math.sin(f), k0 = pos.length / 3;
    for (let i = 0; i <= 3; i++) { const t = i / 3, ww = w * (1 - t * t * 0.96), l = lean * t * t; for (const s of [-1, 1]) { pos.push(bx + fx * ww * s + Math.sin(f) * l, h * t, bz + fz * ww * s + Math.cos(f) * l); c.copy(lo).lerp(hi, t); col.push(c.r, c.g, c.b); nor.push(Math.sin(f) * 0.25, 0.95, Math.cos(f) * 0.25); } if (i) { const k = k0 + i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
let bladeM = null;
export function bladeMaterial() {
  if (bladeM) return bladeM; bladeM = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  bladeM.onBeforeCompile = (sh) => { sh.uniforms.uTime = windUniforms.uTime; sh.uniforms.uWind = windUniforms.uWind; sh.vertexShader = 'uniform float uTime, uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = vec3(position);
    #ifdef USE_INSTANCING
      vec3 ip = instanceMatrix[3].xyz; float ph = ip.x * 0.5 + ip.z * 0.35, g = 0.5 + 0.5 * sin(uTime * 0.7 + ph * 0.3); transformed.x += (sin(uTime * 2.2 + ph) * 0.06 + 0.09 * g) * position.y * 1.6 * (0.5 + uWind * 0.6); transformed.z += cos(uTime * 1.7 + ph) * 0.05 * position.y * 1.6;
      transformed *= smoothstep(0.9, 2.6, distance(cameraPosition, (modelMatrix * vec4(ip, 1.0)).xyz)); // nothing grows right in front of the camera
    #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
  bladeM.customProgramCacheKey = () => 'filo-isola'; return bladeM;
}
export function flowerGeo(petal, heart = '#ffd24a') {
  const parts = [], paint = (g, c) => { const C = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([C.r, C.g, C.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
  parts.push(paint(new THREE.CylinderGeometry(0.008, 0.012, 0.34, 4).translate(0, 0.17, 0), '#4d7a2a')); for (let i = 0; i < 6; i++) parts.push(paint(new THREE.CircleGeometry(0.05, 7).scale(0.72, 1.25, 1).translate(0, 0.066, 0).rotateX(-1.15).rotateY(i * Math.PI / 3).translate(0, 0.35, 0), petal)); parts.push(paint(new THREE.SphereGeometry(0.03, 7, 5).scale(1, 0.7, 1).translate(0, 0.365, 0), heart)); return mergeGeometries(parts);
}
// spots spread over an island, away from what stands on it
function sow(I, n, seed, clear, edge = 0.95) { const r = mulberry32(seed), out = []; for (let k = 0; k < n * 3 && out.length < n; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * edge, R = rimOf(I, a) * d, x = I.x + Math.sin(a) * R, z = I.z + Math.cos(a) * R; if (clear(x, z)) continue; out.push([x, topOf(I, x, z), z, 0.75 + r() * 0.6, r() * 6.28]); } return out; }
export function instanced(geo, mat, list, k = 1, tint = null) { const im = new THREE.InstancedMesh(geo, mat, list.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), c = new THREE.Color(); list.forEach(([x, y, z, s, a], i) => { m.compose(new THREE.Vector3(x, y - 0.02, z), q.setFromAxisAngle(U, a), new THREE.Vector3(s * k, s * k, s * k)); im.setMatrixAt(i, m); if (tint) { const v = 0.82 + 0.36 * (sx.noise(x * 0.12, z * 0.12) * 0.5 + 0.5); im.setColorAt(i, c.setRGB(v * 1.02, v, v * 0.9)); } }); im.computeBoundingSphere(); im.receiveShadow = true; return im; }

// ---------------------------------------------------------------- clouds and falling water
const PV = `attribute vec4 at; varying vec2 vUv; varying float vA; uniform float uT;
void main(){ vUv = uv; vec3 p = at.xyz; p.x += sin(uT * 0.05 + at.z) * 2.5; vec4 m = viewMatrix * vec4(p, 1.0); float d = -m.z; vA = smoothstep(4.0, 22.0, d); m.xy += position.xy * at.w; gl_Position = projectionMatrix * m; }`;
const PF = `uniform sampler2D uTex; uniform vec3 uLit, uShade; uniform float uA; varying vec2 vUv; varying float vA;
void main(){ vec4 t = texture2D(uTex, vUv); gl_FragColor = vec4(mix(uShade, uLit, clamp(t.r * 0.6 + vUv.y * 0.6, 0.0, 1.0)), t.a * vA * uA); #include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
function puffTexture() {
  const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const q = c.getContext('2d'), im = q.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S * 2 - 1, v = y / S * 2 - 1, r = Math.hypot(u, v * 1.25), n = sx.fbm(u * 1.7 + 4, v * 1.7, 4), a = clamp((0.72 - r + n * 0.5) * 1.7, 0, 1) * clamp((1 - Math.hypot(u, v)) * 5, 0, 1), k = (y * S + x) * 4, s = clamp(0.62 + sx.fbm(u * 2.6, v * 2.6 + 0.3, 3) * 0.9, 0, 1) * 255; im.data[k] = im.data[k + 1] = im.data[k + 2] = s; im.data[k + 3] = a * a * (3 - 2 * a) * 255; }
  q.putImageData(im, 0, 0); return new THREE.CanvasTexture(c);
}
export function cloudPuffs(list) {
  const base = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.setAttribute('uv', base.attributes.uv); g.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(list.flat()), 4)); g.instanceCount = list.length;
  const m = new THREE.ShaderMaterial({ vertexShader: PV, fragmentShader: PF.replace('#include <tonemapping_fragment>', '\n#include <tonemapping_fragment>'), transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uTex: { value: puffTexture() }, uA: { value: 0.75 }, uLit: { value: new THREE.Color(1, 1, 1) }, uShade: { value: new THREE.Color(0.6, 0.68, 0.8) } } });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 4; return o;
}
const WV = 'varying vec2 vUv; varying float vD; uniform float uT; void main(){ vUv = uv; vec3 p = position; float k = 1.0 - uv.y; p.x += sin(k * 7.0 - uT * 3.0) * 0.12 * k; vec4 m = modelViewMatrix * vec4(p, 1.0); vD = length(m.xyz); gl_Position = projectionMatrix * m; }';
const WF = `uniform float uT; uniform vec3 uLit; varying vec2 vUv; varying float vD; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ float k = 1.0 - vUv.y, x = vUv.x * 2.0 - 1.0, s = n(vec2(vUv.x * 11.0, k * -5.0 + 0.0) + vec2(0.0, uT * 5.5 * 0.0)) , a = n(vec2(vUv.x * 13.0, vUv.y * 9.0 + uT * 4.2)) * 0.6 + n(vec2(vUv.x * 29.0, vUv.y * 21.0 + uT * 7.0)) * 0.4;
  float edge = 1.0 - smoothstep(0.35 + 0.4 * a, 0.95, abs(x)), body = mix(0.8, 0.28, k) + a * 0.5; float al = edge * body * (1.0 - smoothstep(0.35, 1.0, k + (a - 0.5) * 0.35)); gl_FragColor = vec4(uLit * mix(vec3(0.62, 0.84, 0.95), vec3(1.0), a), clamp(al, 0.0, 1.0) * 0.9);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
export function fallSheet(w, h, out = 1.2) { const g = new THREE.PlaneGeometry(w, h, 6, 26).translate(0, -h / 2, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = -p.getY(i) / h; p.setZ(i, out * Math.sqrt(k) + Math.cos(p.getX(i) / w * 3) * 0.12); p.setX(i, p.getX(i) * (1 + k * 1.3)); } return new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: WV, fragmentShader: WF, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uLit: { value: new THREE.Color(1, 1, 1) } } })); }

// ---------------------------------------------------------------- what the trees of the overworld list gets from the islands
export function isleTrees() {
  const T = []; const put = (I, a, d, type, s) => { const R = rimOf(I, a) * d, x = I.x + Math.sin(a) * R, z = I.z + Math.cos(a) * R; T.push({ x, z, y: topOf(I, x, z), type, s, rot: a * 5, sky: true }); };
  const [A, B, C, , E] = ISLES; put(A, 2.2, 0.62, 'broad', 0.85); put(A, 2.9, 0.72, 'birch', 0.9); put(A, 3.6, 0.6, 'broad', 0.7); put(A, 5.3, 0.74, 'birch', 0.8);
  put(B, 0.5, 0.75, 'broad', 0.9); put(B, 1.7, 0.8, 'birch', 1); put(B, 2.1, 0.72, 'birch', 0.8); put(B, 4.4, 0.76, 'broad', 0.75); put(B, 5.6, 0.8, 'birch', 0.95);
  put(C, 3.9, 0.78, 'pine', 0.6); put(C, 4.3, 0.7, 'pine', 0.75); put(C, 0.3, 0.8, 'birch', 0.7);
  for (let i = 0; i < 6; i++) put(E, i * 1.047 + 0.35, 0.83, i % 2 ? 'broad' : 'birch', i % 2 ? 0.8 : 0.95); return T;
}
export const isleClear = [];

export function buildIsles(scene, C, quality) {
  const root = new THREE.Group(); root.name = 'isole'; const std = (o) => new THREE.MeshStandardMaterial(o), grass = triplanarMaterial('grass', 0.22, { color: '#ffffff', vertexColors: true, roughness: 1, normalStrength: 0.7 }) || std({ vertexColors: true, roughness: 1 }), rock = triplanarMaterial('cliff', 0.13, { color: '#ffffff', vertexColors: true, roughness: 0.95, normalStrength: 1.3 }) || std({ vertexColors: true, roughness: 1 }), stone = triplanarMaterial('cliff', 0.3, { color: '#a3988a', roughness: 0.95, normalStrength: 1 }) || std({ color: '#8d8478', roughness: 1 }), ashlar = triplanarMaterial('rock', 0.42, { color: '#cfc7b4', roughness: 0.9, normalStrength: 0.55 }) || std({ color: '#cfc7b4', roughness: 0.9 }), gold = std({ color: '#e8b84a', metalness: 0.75, roughness: 0.3, emissive: '#6a4408', emissiveIntensity: 0.35 });
  const add = (geo, mat, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; root.add(o); return o; };
  const isles = ISLES.map((I) => {
    const g = new THREE.Group(); g.position.set(I.x, I.y, I.z); const top = new THREE.Mesh(topGeo(I), grass), und = new THREE.Mesh(rockGeo(I), rock); top.receiveShadow = und.receiveShadow = true; und.castShadow = true; g.add(top, und); root.add(g);
    // the body of the island stops whatever flies into it; its top is walked on through topOf()
    C.addCircle(I.x, I.z, I.r * 0.86, I.y - I.r * 0.55, I.y - 1.6, { cam: true, isle: true }); C.addCircle(I.x, I.z, I.r * 0.5, I.y - I.r * 1.2, I.y - I.r * 0.5, { cam: true, isle: true }); return { I, g };
  });
  const [A, , R, K, S] = ISLES, pier = (x, z, h, r = 0.42, head = true) => { const y = topOf(R, x, z) > -1e8 ? topOf(R, x, z) : topOf(S, x, z), geos = column(r, h, 14); add(geos[0], ashlar, x, y - 0.1, z); add(geos[1], ashlar, x, y - 0.1, z); if (head) add(geos[2], ashlar, x, y - 0.1, z); C.addCircle(x, z, r * 1.4, y - 1, y + h, { cam: false }); };
  // the ruins: a colonnade half fallen, a stretch of wall, and one pillar still very tall
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.3, h = [4.2, 1.5, 4.2, 4.2, 2.4, 0.9, 4.2, 3.1, 1.2][i]; pier(R.x + Math.sin(a) * 9, R.z + Math.cos(a) * 9, h, 0.45, h > 4); }
  for (const [i, j] of [[2, 3]]) { const a = i / 9 * 6.283 + 0.3, b = j / 9 * 6.283 + 0.3, x0 = R.x + Math.sin(a) * 9, z0 = R.z + Math.cos(a) * 9, x1 = R.x + Math.sin(b) * 9, z1 = R.z + Math.cos(b) * 9, y = topOf(R, x0, z0) + 4.95; const o = add(new THREE.BoxGeometry(1, 0.55, Math.hypot(x1 - x0, z1 - z0) + 1.4), ashlar, (x0 + x1) / 2, y, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0)); o.rotation.x = -(topOf(R, x1, z1) - topOf(R, x0, z0)) / 6; }
  { const r = mulberry32(12); for (let i = 0; i < 12; i++) { const a = r() * 6.28, d = 4 + r() * 9, x = R.x + Math.sin(a) * d, z = R.z + Math.cos(a) * d, s = 0.35 + r() * 0.5; const o = add(i % 3 ? new THREE.BoxGeometry(s * 1.6, s, s * 1.1) : new THREE.CylinderGeometry(0.42, 0.42, s * 1.8, 18).rotateZ(Math.PI / 2), ashlar, x, topOf(R, x, z) + (i % 3 ? s * 0.32 : 0.3), z, r() * 3); o.rotation.z = i % 3 ? (r() - 0.5) * 0.4 : 0; C.addCircle(x, z, s * 0.8, topOf(R, x, z) - 1, topOf(R, x, z) + s * 0.8, { cam: false }); } }
  // the shrine: a round floor of three steps, twelve columns under a ring of stone, and the altar of the whale
  const sy = S.y; for (let i = 0; i < 3; i++) { const q = 9.6 - i * 0.7; add(new THREE.CylinderGeometry(q, q + 0.08, 0.26, 72), ashlar, S.x, sy + 0.05 + i * 0.24, S.z); C.addCircle(S.x, S.z, q, sy - 1, sy + 0.18 + i * 0.24, { top: true, cam: false, surf: 'stone' }); }
  const floor = sy + 0.66; { const cols = column(0.44, 4.6, 14), im = cols.map((g) => new THREE.InstancedMesh(g, ashlar, 12)), m = new THREE.Matrix4(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + 0.262, x = S.x + Math.sin(a) * 7.3, z = S.z + Math.cos(a) * 7.3; m.makeTranslation(x, floor, z); for (const o of im) o.setMatrixAt(i, m); C.addCircle(x, z, 0.6, floor - 1, floor + 5, { cam: false }); } for (const o of im) { o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); root.add(o); } }
  { const ring = (r0, r1, h) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, 0, 6.2832, false); const q = new THREE.Path(); q.absarc(0, 0, r0, 0, 6.2832, true); s.holes.push(q); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 1, curveSegments: 72 }).rotateX(-Math.PI / 2); }; add(ring(6.75, 7.85, 0.5), ashlar, S.x, floor + 5.25, S.z); add(ring(6.6, 8.05, 0.22), ashlar, S.x, floor + 5.85, S.z); add(new THREE.TorusGeometry(7.86, 0.05, 8, 96).rotateX(Math.PI / 2), gold, S.x, floor + 5.5, S.z); add(new THREE.TorusGeometry(5.2, 0.045, 6, 90).rotateX(Math.PI / 2), gold, S.x, floor + 0.0, S.z); }
  const sun = goldenSun(1.15); for (const g of sun) { const o = add(g.clone().rotateX(-Math.PI / 2), gold, S.x, floor + 0.95, S.z); o.castShadow = false; } add(new THREE.CylinderGeometry(1.35, 1.5, 0.95, 12), ashlar, S.x, floor + 0.47, S.z); C.addCircle(S.x, S.z, 1.45, floor - 1, floor + 2.6, { cam: true });
  // the landing: an arch of two leaning stones, and a spring that runs to the edge and falls
  const pond = A.pond; { const y = A.y - 0.04; const w = new THREE.Mesh(new THREE.CircleGeometry(2.5, 40).rotateX(-Math.PI / 2), std({ color: '#3f97a8', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.86, emissive: '#1c5060', emissiveIntensity: 0.25 })); w.position.set(pond[0], y, pond[1]); w.receiveShadow = true; noSnow(w); root.add(w); const r = mulberry32(5); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, s = 0.28 + r() * 0.3, x = pond[0] + Math.sin(a) * 2.6, z = pond[1] + Math.cos(a) * 2.6; if (Math.abs(a - 4.85) < 0.25) continue; add(new THREE.DodecahedronGeometry(s, 1).scale(1.2, 0.7, 1), stone, x, topOf(A, x, z) + s * 0.1, z, r() * 6); } }
  const falls = []; const spill = (I, a, w, h) => { const q = rimOf(I, a), x = I.x + Math.sin(a) * q * 0.985, z = I.z + Math.cos(a) * q * 0.985, o = fallSheet(w, h); o.position.set(x, topOf(I, x, z) + 0.12, z); o.rotation.y = a; o.renderOrder = 3; noSnow(o); root.add(o); falls.push(o); return [x, z]; };
  { const a = 4.85, [ex, ez] = spill(A, a, 1.5, 30); const n = 14, pos = [], idx = [], uv = [], sxp = pond[0] + Math.sin(a) * 2.2, szp = pond[1] + Math.cos(a) * 2.2; for (let i = 0; i <= n; i++) { const t = i / n, x = lerp(sxp, ex, t), z = lerp(szp, ez, t) , nx = Math.cos(a), nz = -Math.sin(a), w = 0.62 + 0.13 * t, y = Math.max(topOf(A, x - Math.sin(a) * 0.1, z - Math.cos(a) * 0.1), I0(A)) + 0.09; pos.push(x - nx * w, y, z - nz * w, x + nx * w, y, z + nz * w); uv.push(0, t, 1, t); if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const o = new THREE.Mesh(g, std({ color: '#6fc0cc', roughness: 0.08, transparent: true, opacity: 0.8, side: THREE.DoubleSide, emissive: '#2a6a78', emissiveIntensity: 0.25 })); noSnow(o); root.add(o); }
  spill(S, 1.9, 2.2, 40); spill(S, 4.6, 1.6, 34); spill(ISLES[1], 3.4, 1.3, 28);
  // the needle: stones like teeth around the wheel
  { const r = mulberry32(8); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + 0.4, x = K.x + Math.sin(a) * 7.6, z = K.z + Math.cos(a) * 7.6, h = 1.2 + r() * 2.2, o = add(new THREE.CylinderGeometry(0.16, 0.62, h, 6, 3), stone, x, topOf(K, x, z) + h * 0.42, z, r() * 6); o.rotation.z = (r() - 0.5) * 0.4; C.addCircle(x, z, 0.6, K.y - 1, topOf(K, x, z) + h * 0.8, { cam: false }); } }
  // bushes, grass and flowers
  const bm = foliageMaterial(leafTexture('small'), 0.4, 'bush'), bushes = []; ISLES.forEach((I, k) => bushes.push(...sow(I, k === 3 ? 3 : 8, 40 + k, (x, z) => Math.hypot(x - I.x, z - I.z) < I.r * 0.68, 0.9)));
  bushGeometries().forEach((g, i) => { const l = bushes.filter((_, j) => j % bushGeometries().length === i); if (l.length) { const o = instanced(g, bm, l.map(([x, y, z, s, a]) => [x, y - 0.12, z, s * 0.75, a])); o.castShadow = true; root.add(o); } });
  const near = [], dens = { bassa: 1.2, media: 2.4, alta: 4.6, ultra: 6.5 }[quality] || 4, tg = tuftGeo(), cols = ['#ffffff', '#ffd84a', '#b48af0', '#ff9ab8', '#8ac8ff'];
  ISLES.forEach((I, k) => {
    const bare = (x, z) => { const d = Math.hypot(x - I.x, z - I.z); if (k === 4 && d < 9.9) return true; if (k === 0 && (Math.hypot(x - pond[0], z - pond[1]) < 2.9 || (Math.abs((x - pond[0]) * Math.cos(4.85) - (z - pond[1]) * Math.sin(4.85)) < 0.9 && x < pond[0]))) return true; return isleClear.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r); };
    const g = new THREE.Group(), list = sow(I, Math.round(I.r * I.r * Math.PI * dens), 100 + k, bare, 0.97); g.add(instanced(tg, bladeMaterial(), list, 1, true));
    const n = k === 1 ? 420 : k === 3 ? 50 : 170, sets = k === 1 ? [0, 1, 2, 3, 4] : [k % 5, (k + 2) % 5]; for (const c of sets) { const f = sow(I, Math.round(n / sets.length), 200 + k * 9 + c, (x, z) => bare(x, z) || sx.noise(x * 0.16 + c * 5, z * 0.16) < 0.05, 0.93); if (f.length) g.add(instanced(flowerGeo(cols[c], c === 1 ? '#c86a10' : '#ffd24a'), bladeMaterial(), f, 1.15)); }
    root.add(g); near.push({ I, g });
  });
  // soft clouds gathered under and around each island
  const r = mulberry32(31), puffs = []; for (const I of ISLES) for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + r(), d = I.r * (0.75 + r() * 0.75); puffs.push([I.x + Math.sin(a) * d, I.y - I.r * (0.3 + r() * 0.75), I.z + Math.cos(a) * d, 11 + r() * 15]); }
  const clouds = cloudPuffs(puffs); root.add(clouds); scene.add(root);
  return { root, near, clouds, falls, floor, altar: new THREE.Vector3(S.x, floor, S.z) };
}
const I0 = (I) => I.y - 0.75;
