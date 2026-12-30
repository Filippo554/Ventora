// The Listening Cave, drawn by what is heard. No lamp hangs here: one material covers everything, and it stays black until a sound
// wave goes over it. Behind the front a surface remembers for a couple of seconds, in points and in level lines, and then forgets.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Particles } from '../engine/particles.js';
import { indoorAir } from '../engine/atmos.js';
import { mulberry32, clamp, lerp, smoothstep } from '../engine/noise.js';
import * as B from '../game/buio.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), C = (h) => new THREE.Color(h), PI = Math.PI, TAU = PI * 2;
export const NW = 18;
export const TINTE = { sala: '#8f9cff', ingresso: '#b8a8e8', canne: '#ffb45c', lago: '#4fd8d0', cristalli: '#7cc4ff', muschio: '#8fe070', grilli: '#ff8fb8' };
export const SUONI = { diapason: '#fff0c8', piedi: '#a8b8ff', sonaglio: '#ffd070', cristallo: '#8fe8ff', goccia: '#6fb8ff', nottola: '#c88cff', piccolo: '#ffd24a', grillo: '#c8f06a', tuffo: '#6fe0ff' };

const ONDE = `uniform vec4 uO[${NW}]; uniform vec4 uK[${NW}]; uniform float uT, uNido, uV, uBu, uSc; uniform vec3 uA;
  // what the waves leave on a point: x, y, z = colour that lingers; and the bright edge apart
  void ascolta(vec3 P, vec3 N, out vec3 resta, out vec3 fronte){ resta = vec3(0.0); fronte = vec3(0.0);
    for (int i = 0; i < ${NW}; i++) { vec4 o = uO[i], k = uK[i]; if (o.w <= 0.0) continue; vec3 q = o.xyz - P; float d = length(q), r = k.w * uV; if (d > o.w || d > r) continue; float a = (r - d) / uV, cala = pow(1.0 - d / o.w, 0.55), n = 0.5 + 0.5 * dot(N, q / max(d, 0.001));
      resta += k.rgb * exp(-a * 1.25) * cala * (0.35 + 0.65 * n); float b = (r - d) * uSc; fronte += k.rgb * cala * (exp(-b * b * 14.0) + 0.35 * exp(-pow(b - 1.1, 2.0) * 9.0) + 0.16 * exp(-pow(b - 2.3, 2.0) * 7.0)); }
    float h = length(P); resta += vec3(0.62, 0.66, 1.0) * uNido * exp(-max(0.0, h - 3.0) / (4.0 + uNido * 9.0)) * 0.9; float ha = length(P - uA); resta += vec3(0.5, 0.55, 0.8) * 0.2 * exp(-ha * ha * 0.16); }`;
// lavoro: 0 rock, 1 fur and leather, 2 crystal
export function eco(U, o = {}) {
  return new THREE.ShaderMaterial({ side: o.side ?? THREE.FrontSide, fog: false, uniforms: { ...U, uSe: { value: o.se ?? 0 }, uTi: { value: C(o.color || '#ffffff') }, uAc: o.acceso || { value: 0 } }, defines: { LAVORO: o.lavoro ?? 0 },
    vertexShader: `varying vec3 vP, vN, vC; void main(){ vec4 p = vec4(position, 1.0); vec3 n = normal;
      #ifdef USE_INSTANCING
        p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
      #endif
      vC = vec3(1.0);
      #ifdef USE_COLOR
        vC *= color;
      #endif
      #ifdef USE_INSTANCING_COLOR
        vC *= instanceColor;
      #endif
      p = modelMatrix * p; vP = p.xyz; vN = normalize(mat3(modelMatrix) * n); gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `varying vec3 vP, vN, vC; uniform float uSe, uAc; uniform vec3 uTi; ${ONDE}
      float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float punti(vec2 q, float s){ q *= s; vec2 i = floor(q), f = fract(q) - 0.5, o = (vec2(h2(i), h2(i + 17.3)) - 0.5) * 0.62; float w = max(fwidth(q.x), fwidth(q.y)), r = 0.1 + 0.07 * h2(i + 5.1); return mix(smoothstep(r + w * 0.7, r - w * 0.7, length(f - o)) * step(0.16, h2(i + 9.7)), 0.1, smoothstep(0.35, 0.95, w)); }
      void main(){ vec3 N = normalize(vN); vec3 W = normalize(cameraPosition - vP); if (!gl_FrontFacing) N = -N; vec3 an = abs(N), resta, fronte; ascolta(vP, N, resta, fronte); vec3 c = vC * uTi; float bordo = pow(1.0 - max(0.0, dot(N, W)), 2.4);
      #if LAVORO == 0
        vec2 q = an.y > 0.62 ? vP.xz : an.x > an.z ? vP.zy : vP.xy; q *= uSc; float pu = punti(q, 7.5) + 0.4 * punti(q + 3.3, 15.0); float y = vP.y * 1.9 * uSc + 0.25 * sin(vP.x * 0.9 + vP.z * 0.7), w = fwidth(y), li = (1.0 - smoothstep(w * 0.6, w * 1.9, abs(fract(y) - 0.5) )) * smoothstep(0.92, 0.6, an.y) * smoothstep(0.7, 0.25, w);
        vec3 lu = c * resta * (0.09 + 1.6 * pu + 0.66 * li + 0.4 * bordo); lu += mix(fronte, fronte * c, 0.4) * (0.4 + 1.2 * pu + 0.5 * li);
      #elif LAVORO == 1
        float pu = punti(an.y > 0.62 ? vP.xz : an.x > an.z ? vP.zy : vP.xy, 16.0); vec3 l = resta + vec3(0.5, 0.52, 0.8) * uSe; vec3 lu = c * l * (0.42 + 0.35 * max(0.0, N.y) + 0.5 * bordo + 0.25 * pu) + fronte * c * 0.55 + c * uAc;
      #else
        float fa = pow(abs(dot(N, W)), 3.0); vec3 lu = c * (resta * (0.3 + 1.1 * fa + 1.1 * bordo) + fronte * 0.7 + (0.05 + uAc * (0.55 + 0.9 * fa + 0.8 * bordo)));
      #endif
        { float gr = dot(lu, vec3(0.3, 0.55, 0.15)); lu = max(vec3(0.0), mix(vec3(gr), lu, 1.3)); lu *= 0.3 + 0.7 * exp(-distance(cameraPosition, vP) * uBu); } gl_FragColor = vec4(lu / (1.0 + max(max(lu.r, lu.g), lu.b) * 0.22), 1.0); #include <colorspace_fragment>
      }`.replace('; #include', ';\n#include') });
}
export const acqua = (U) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }', fragmentShader: `varying vec3 vP; ${ONDE}
  void main(){ vec2 g = vec2(0.0); vec3 onda = vec3(0.0); for (int i = 0; i < ${NW}; i++) { vec4 o = uO[i], k = uK[i]; if (o.w <= 0.0) continue; vec2 q = vP.xz - o.xz; float d = length(q), dy = abs(o.y - vP.y), r = sqrt(max(0.0, pow(k.w * uV * 0.62, 2.0) - dy * dy)); if (d > o.w || d > r) continue; float a = (r - d) * uSc, s = exp(-a * 0.42) * pow(1.0 - d / o.w, 0.6), f = sin(a * 5.2); onda += k.rgb * s * (0.12 + 0.88 * pow(0.5 + 0.5 * f, 5.0)); g += q / max(d, 0.01) * cos(a * 5.2) * s * 0.35; }
    g += 0.05 * vec2(sin(vP.x * 1.3 + uT * 0.8) + sin(vP.z * 2.1 - uT * 0.6), cos(vP.z * 1.1 + uT * 0.7) + sin(vP.x * 1.9 + uT * 0.5)); vec3 N = normalize(vec3(-g.x, 1.0, -g.y)), W = normalize(cameraPosition - vP), resta, fronte; ascolta(vP, N, resta, fronte); float fr = 0.06 + 0.94 * pow(1.0 - max(0.0, dot(N, W)), 4.0); vec3 R = reflect(-W, N); float st = pow(max(0.0, R.y), 6.0);
    vec3 c = vec3(0.31, 0.85, 0.82); vec3 lu = c * onda * 0.85 + resta * c * (0.10 + 0.5 * fr) + st * resta * 0.12 + fronte * 0.35; gl_FragColor = vec4(lu, 0.62 + 0.3 * fr);
    #include <colorspace_fragment>
  }` });

// the walls: one skin over the grid of distances, cut in blocks so that only what is in front gets drawn
export function pelle(colore) {
  const D = B.scava(), { x: X, y: Y, z: Z, c, nx, ny, nz } = B.G0, BL = 30, out = [], id = new Int32Array(nx * ny * nz).fill(-1), P = [], N = [], K = [], g = [0, 0, 0], col = C('#fff'), at = (i, j, k) => D[(k * ny + j) * nx + i];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = (k * ny + j) * nx + i, v = [D[o], D[o + 1], D[o + nx], D[o + nx + 1], D[o + nx * ny], D[o + nx * ny + 1], D[o + nx * ny + nx], D[o + nx * ny + nx + 1]]; let m = 0; for (let q = 0; q < 8; q++) if (v[q] > 0) m |= 1 << q; if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) { if (a & b) continue; const e = a | b, va = v[a], vb = v[e]; if ((va > 0) === (vb > 0)) continue; const t = va / (va - vb); x += (a & 1) + (b === 1 ? t : 0); y += ((a >> 1) & 1) + (b === 2 ? t : 0); z += (a >> 2) + (b === 4 ? t : 0); n++; }
    const px = X + (i + x / n) * c, py = Y + (j + y / n) * c, pz = Z + (k + z / n) * c; id[o] = P.length / 3; P.push(px, py, pz); B.pendenza(px, py, pz, g); N.push(...g); colore(px, py, pz, g, col); { const a = clamp(0.35 + 0.33 * (B.aria(px + g[0] * 0.7, py + g[1] * 0.7, pz + g[2] * 0.7) + B.aria(px + g[0] * 1.6, py + g[1] * 1.6, pz + g[2] * 1.6) * 0.45), 0.3, 1); col.multiplyScalar(a); } K.push(col.r, col.g, col.b);
  }
  const bl = new Map(), quad = (i, j, k, a, b, d, e, su) => { if (a < 0 || b < 0 || d < 0 || e < 0) return; const q = Math.floor(i / BL) + ',' + Math.floor(k / BL); let l = bl.get(q); if (!l) bl.set(q, l = []); if (!su) l.push(a, b, d, a, d, e); else l.push(a, d, b, a, e, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const o = (k * ny + j) * nx + i, p = D[o] > 0; const sx = 1, sy = nx, sz = nx * ny; if (p !== D[o + sx] > 0) quad(i, j, k, id[o], id[o - sy], id[o - sy - sz], id[o - sz], p); if (p !== D[o + sy] > 0) quad(i, j, k, id[o], id[o - sz], id[o - sx - sz], id[o - sx], p); if (p !== D[o + sz] > 0) quad(i, j, k, id[o], id[o - sx], id[o - sx - sy], id[o - sy], p); }
  for (const l of bl.values()) { const mp = new Map(), p = [], n = [], k = [], ix = []; for (const q of l) { let r = mp.get(q); if (r === undefined) { r = p.length / 3; mp.set(q, r); for (let a = 0; a < 3; a++) { p.push(P[q * 3 + a]); n.push(N[q * 3 + a]); k.push(K[q * 3 + a]); } } ix.push(r); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(k, 3)); G.setIndex(ix); G.computeBoundingSphere(); out.push(G); }
  return out;
}
const PESI = Object.entries(B.SALE).map(([k, s]) => ({ c: C(TINTE[k === 'cristalli2' ? 'cristalli' : k]), x: s[0], z: s[1], r: { sala: 16, muschio: 17, lago: 17, canne: 11, grilli: 11, ingresso: 7 }[k] || 8 }));
export function tinta(x, y, z, o = C('#fff')) { let r = 0, g = 0, b = 0, s = 0; for (const p of PESI) { const d = Math.max(0, Math.hypot(x - p.x, z - p.z) - p.r), w = Math.exp(-d * d * 0.02) + 1e-5; r += p.c.r * w; g += p.c.g * w; b += p.c.b * w; s += w; } return o.setRGB(r / s, g / s, b / s); }

export class GrottaLevel {
  constructor(game, N) {
    this.name = 'grotta'; this.title = 'La Grotta che Ascolta'; this.subtitle = 'Qui si vede solo quello che si sente'; this.game = game; this.N = N; this.grotta = true; this.piatta = true; this.t = 0; this.entities = []; const S = this.scene = new THREE.Scene(); S.background = C('#020308'); this.killY = -600; this.particles = new Particles(S, 1500); indoorAir(); this.playerSpawn = { x: B.INIZIO[0], z: B.INIZIO[1], yaw: PI }; this.dustColor = '#8890c0'; this.q = { bassa: 0, media: 1, alta: 2, ultra: 3 }[game.settings.quality] ?? 2; this.r = mulberry32(23);
    this.collision = { near: () => [], heightAt: (x, z, y = 3) => { const h = N.suolo(x, z, Math.min(y, 4)); return h < -90 ? 0 : h; }, resolve: (x, z) => ({ x, z, hit: null }), raycast: () => 1, onPlatform: () => null };
    this.U = { uO: { value: Array.from({ length: NW }, () => new THREE.Vector4(0, 0, 0, 0)) }, uK: { value: Array.from({ length: NW }, () => new THREE.Vector4(0, 0, 0, 0)) }, uT: { value: 0 }, uNido: { value: 0 }, uA: { value: V() }, uV: { value: B.VEL }, uBu: { value: 0.022 }, uSc: { value: 1 } };
    this.hemi = new THREE.HemisphereLight('#aab4ff', '#3a3458', 0.95); S.add(this.hemi); this.luce = new THREE.DirectionalLight('#fff0d8', 0.5); this.luce.position.set(2, 5, 3); S.add(this.luce);
    const R = this.R = eco(this.U); R.vertexColors = true; for (const g of pelle((x, y, z, n, c) => { tinta(x, y, z, c); if (n[1] > 0.7 && y < 0.6) c.lerp(BIANCO, 0.22); })) { const m = new THREE.Mesh(g, R); m.matrixAutoUpdate = false; S.add(m); }
    this.canne(); this.denti(); this.cose(); this.cristalli(); this.porta(); this.nido(); this.lago(); this.muschio(); this.bolle();
  }
  get music() { return 'grotta'; } surfaceAt() { return 'stone'; } isUnsafe() { return false; } cutGrassAt() {} cameraFloor() { return -1e3; } heightAt(x, z) { return this.collision.heightAt(x, z, 3); } fires() { return []; } isBlocked() { return false; } waterAt() { return false; } get mapSize() { return 90; } get area() { return 'grotta'; } get outdoors() { return false; } get indoor() { return true; }
  // geometry with one colour, for the shared material
  col(g, c) { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k); const n = g.attributes.position.count, a = new Float32Array(n * 3), q = c.isColor ? c : C(c); for (let i = 0; i < n; i++) { a[i * 3] = q.r; a[i * 3 + 1] = q.g; a[i * 3 + 2] = q.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
  unisci(L, m = this.R, par = this.scene) { const q = new THREE.Mesh(mergeGeometries(L), m); par.add(q); return q; }
  canne() {
    const L = []; for (const s of this.N.stala) { const c = tinta(s.x, 1, s.z), h = s.y - s.y0; if (s.canna) { const pr = [[s.r * 1.25, -0.5], [s.r * 1.2, 0.12], [s.r * 0.95, 0.3], [s.r * 0.92, h * 0.22], [s.r * 1.02, h * 0.24], [s.r * 1.02, h * 0.27], [s.r * 0.88, h * 0.29], [s.r * 0.84, h - 0.24], [s.r * 0.98, h - 0.16], [s.r * 0.98, h - 0.02], [s.r * 0.7, h], [s.r * 0.6, h - 0.35], [0.001, h - 0.4]]; L.push(this.col(new THREE.LatheGeometry(pr.map(([a, b]) => new THREE.Vector2(a, b)), 20).translate(s.x, s.y0, s.z), c)); const g = new THREE.SphereGeometry(s.r * 0.34, 12, 8).scale(1, 1.6, 0.4).rotateY(s.n * 1.9).translate(s.x + Math.sin(s.n * 1.9) * s.r * 0.88, s.y0 + h * 0.4, s.z + Math.cos(s.n * 1.9) * s.r * 0.88); L.push(this.col(g, '#ffffff')); }
      else { const g = new THREE.LatheGeometry([[s.r * 1.5, -0.5], [s.r * 1.3, 0.1], [s.r * 0.95, h * 0.25], [s.r * 0.7, h * 0.5], [s.r * 0.45, h * 0.75], [s.r * 0.18, h * 0.95], [0.001, h]].map(([a, b]) => new THREE.Vector2(a, b)), 14), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = 1 + 0.16 * Math.sin(y * 5 + s.n) + 0.1 * Math.sin(Math.atan2(P.getX(i), P.getZ(i)) * 3 + y * 2); P.setX(i, P.getX(i) * k + Math.sin(y * 0.9 + s.n) * 0.08); P.setZ(i, P.getZ(i) * k); } g.computeVertexNormals(); L.push(this.col(g.translate(s.x, s.y0, s.z), c)); } } this.unisci(L);
  }
  // stalactites wherever there is a ceiling, and pebbles where there is a floor
  denti() {
    const r = this.r, n = [260, 420, 640, 800][this.q], g = new THREE.ConeGeometry(0.34, 1, 9, 5).rotateX(PI).translate(0, -0.5, 0), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = -P.getY(i), k = 0.6 + 0.55 * Math.pow(1 - y, 1.6) + 0.12 * Math.sin(y * 17); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } g.computeVertexNormals(); const M = new THREE.InstancedMesh(g, eco(this.U), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = C('#fff'), S = Object.entries(B.SALE); let k = 0; for (let i = 0; i < n * 14 && k < n; i++) { const [nm, s] = S[Math.floor(r() * S.length)], R = { sala: 16, lago: 15, muschio: 16, canne: 11, grilli: 10 }[nm] || 7, a = r() * TAU, d = Math.sqrt(r()) * R, x = s[0] + Math.sin(a) * d, z = s[1] + Math.cos(a) * d; let y = 4.4; if (B.aria(x, y, z) < 0.4) continue; for (let j = 0; j < 40 && B.aria(x, y, z) > 0.03; j++) y += Math.max(0.05, B.aria(x, y, z) * 0.8); if (y > 19 || B.pendenza(x, y - 0.1, z)[1] > -0.5) continue; const h = (0.5 + Math.pow(r(), 2.2) * 2.9) * (nm === 'sala' ? 1.25 : 1), w = 0.4 + h * 0.34 + r() * 0.25; m.compose(V(x, y + 0.22, z), q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.12, r() * TAU, (r() - 0.5) * 0.12)), V(w, h, w)); M.setMatrixAt(k, m); tinta(x, y, z, c); M.setColorAt(k, c); k++; } M.count = k; M.frustumCulled = false; this.scene.add(M);
    const sg = new THREE.IcosahedronGeometry(0.16, 1).scale(1.2, 0.6, 1), s2 = new THREE.InstancedMesh(sg, M.material, 320); k = 0; for (let i = 0; i < 4000 && k < 320; i++) { const [nm, s] = S[Math.floor(r() * S.length)], a = r() * TAU, d = Math.sqrt(r()) * 13, x = s[0] + Math.sin(a) * d, z = s[1] + Math.cos(a) * d, y = this.N.suolo(x, z, 0.4); if (nm === 'muschio' || y < -0.4 || y > 1 || B.aria(x, y + 0.9, z) > 1.5 || this.N.su) continue; const w = 0.5 + r() * 1.5; m.compose(V(x, y, z), q.setFromEuler(new THREE.Euler(0, r() * TAU, 0)), V(w, w, w)); s2.setMatrixAt(k, m); tinta(x, y, z, c); s2.setColorAt(k, c); k++; } s2.count = k; s2.frustumCulled = false; this.scene.add(s2);
  }
  cose() { const L = []; const fungo = (p, c, gambo) => { const h = gambo, g = new THREE.LatheGeometry([[p.r * 0.2, -h], [p.r * 0.24, -0.5], [p.r * 0.7, -0.36], [p.r * 0.98, -0.2], [p.r, -0.09], [p.r * 0.93, -0.015], [p.r * 0.5, 0], [0.001, 0]].map(([a, b]) => new THREE.Vector2(a, b)), 26); return this.col(g, c); }; for (const p of this.N.gradini) L.push(fungo(p, C('#ffd49a'), p.y + 0.6).translate(p.x, p.y, p.z)); this.unisci(L); this.pietre = this.N.pietre.map((p) => { const g = [fungo(p, C('#b8fff6'), 5.4)]; g.push(this.col(new THREE.TorusGeometry(p.r * 0.62, 0.025, 5, 34).rotateX(PI / 2).translate(0, 0.012, 0), '#ffffff')); const m = this.unisci(g); m.position.set(p.x, p.y, p.z); m.p = p; return m; }); }
  gruppoCristalli(s = 1, n = 6) { const L = [], r = mulberry32(n * 7 + 3); for (let i = 0; i < n; i++) { const h = (i ? 0.45 + r() * 0.5 : 1.25) * s, w = (i ? 0.13 + r() * 0.05 : 0.2) * s, a = i * 2.4, t = i ? 0.5 + r() * 0.3 : 0, g = mergeGeometries([new THREE.CylinderGeometry(w * 0.86, w, h, 6, 1, true).translate(0, h / 2, 0).toNonIndexed(), new THREE.ConeGeometry(w * 0.86, w * 1.7, 6, 1, true).translate(0, h + w * 0.85, 0).toNonIndexed()]); g.rotateZ(t).rotateY(a).translate(-Math.sin(a + PI / 2) * w * 0.8 * (i ? 1 : 0), -0.1, 0); g.computeVertexNormals(); L.push(this.col(g, i % 2 ? '#c8f4ff' : '#9fe0ff')); } return mergeGeometries(L); }
  cristalli() { const NC = ['#ff9a8a', '#ffd06a', '#a8f08a', '#7ad8ff', '#c89aff']; this.cr = this.N.cr.map((c, i) => { const a = { value: 0 }, m = new THREE.Mesh(this.gruppoCristalli(c.sciolto ? 0.62 : 1, c.sciolto ? 4 : 6), eco(this.U, { lavoro: 2, color: c.nota < 0 ? '#f0f4ff' : NC[c.nota], acceso: a })); m.material.vertexColors = true; m.position.set(c.x, c.y - 0.7, c.z); m.rotation.y = i; m.a = a; m.c = c; this.scene.add(m); return m; }); }
  // the stone ear: it hears five notes and rolls aside
  porta() {
    const p = B.PORTA, G = this.or = new THREE.Group(), [ax, az] = B.luogo('cristalli', 55, 10), a = Math.atan2(ax - p.x, az - p.z); G.position.set(p.x + Math.sin(a) * 2.3, 1.5, p.z + Math.cos(a) * 2.3); G.rotation.y = a; const L = [], c = '#a8d4ff', D = new THREE.CylinderGeometry(2.35, 2.35, 0.7, 36).rotateX(PI / 2); L.push(this.col(D, C(c).multiplyScalar(0.55))); const orlo = (pts, r, col) => L.push(this.col(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y, z = 0.42]) => V(x, y, z))), 60, r, 9), col));
    orlo([[0.35, -1.45], [-0.15, -1.5], [-0.45, -1.1], [-0.5, -0.5], [-0.75, 0.1], [-0.95, 0.75], [-0.6, 1.45], [0.15, 1.7], [0.85, 1.35], [1.1, 0.6], [0.95, -0.1], [0.55, -0.5]], 0.17, '#e8f4ff'); orlo([[-0.35, 0.85], [0.05, 1.15], [0.5, 0.95], [0.62, 0.45], [0.35, 0.05], [0.0, -0.1], [-0.05, -0.5], [0.2, -0.8]], 0.12, '#e8f4ff'); this.unisci(L, this.R, G); this.tacche = [0, 1, 2, 3, 4].map((i) => { const q = (i - 2) * 0.36 + PI / 2, v = { value: 0 }, m = new THREE.Mesh(this.col(new THREE.OctahedronGeometry(0.17).scale(1, 1.4, 0.7), '#ffffff'), eco(this.U, { lavoro: 2, color: ['#c89aff', '#7ad8ff', '#a8f08a', '#ffd06a', '#ff9a8a'][i], acceso: v })); m.position.set(Math.cos(q) * 2.02, Math.sin(q) * 2.02, 0.42); m.a = v; m.i = 4 - i; G.add(m); return m; }); this.scene.add(G); this.orA = this.N.aperta ? 1 : 0;
  }
  nido() { const L = [], r = this.r; for (let i = 0; i < 90; i++) { const a = r() * TAU, d = 2.05 + (r() - 0.5) * 0.5, h = r() * 0.42; L.push(this.col(new THREE.CylinderGeometry(0.035 + r() * 0.03, 0.03, 1 + r() * 0.8, 5).rotateZ(PI / 2 + (r() - 0.5) * 0.35).rotateY(a + PI / 2 + (r() - 0.5) * 0.7).translate(Math.sin(a) * d, 0.93 + h, Math.cos(a) * d), i % 3 ? '#c8a0ff' : '#ffe0a0')); } this.unisci(L);
    this.madri = B.RAMI.map((k, i) => { const a = i / 5 * TAU, v = { value: 0 }, m = new THREE.Mesh(this.gruppoCristalli(2.1, 7), eco(this.U, { lavoro: 2, color: TINTE[k], acceso: v })); m.position.set(Math.sin(a) * 5.6, 0.1, Math.cos(a) * 5.6); m.rotation.y = i * 1.3; m.a = v; m.k = k; this.scene.add(m); return m; }); }
  // the wave itself, going through the air: a thin skin of light, seen on its rim
  bolle() { const g = new THREE.IcosahedronGeometry(1, 5); this.bol = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: C('#fff') }, a: { value: 0 } }, vertexShader: 'varying vec3 n, w; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); n = normalize(mat3(modelMatrix) * normal); w = cameraPosition - p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', fragmentShader: 'varying vec3 n, w; uniform vec3 c; uniform float a; void main(){ float d = length(w), f = 1.0 - abs(dot(normalize(n), w / d)); gl_FragColor = vec4(c * a * (pow(f, 5.0) * 0.55 + pow(f, 22.0) * 0.9) * smoothstep(0.2, 2.0, d), 1.0);\n#include <colorspace_fragment>\n }' })); m.visible = false; m.renderOrder = 5; this.scene.add(m); return m; }); }
  lago() { const [x, z] = B.SALE.lago, w = this.acqua = new THREE.Mesh(new THREE.CircleGeometry(17.5, 48).rotateX(-PI / 2), acqua(this.U)); w.position.set(x, B.ACQUA, z); w.renderOrder = 2; this.scene.add(w); }
  // moss: thousands of soft tufts that swallow the steps
  muschio() { const r = this.r, n = [500, 900, 1500, 2200][this.q], g = new THREE.SphereGeometry(0.16, 7, 5).scale(1, 0.62, 1), M = new THREE.InstancedMesh(g, eco(this.U, { lavoro: 1, se: 0.02 }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = C('#fff'); let k = 0; for (let i = 0; i < n * 8 && k < n; i++) { const s = B.SALE.muschio, a = r() * TAU, d = Math.sqrt(r()) * 16.5, x = s[0] + Math.sin(a) * d, z = s[1] + Math.cos(a) * d, y = this.N.suolo(x, z, 0.3); if (y < -1.6) continue; const w = 0.35 + r() * 0.95; m.compose(V(x, y - 0.02, z), q.setFromEuler(new THREE.Euler(0, r() * TAU, 0)), V(w, w * (0.7 + r() * 0.6), w)); M.setMatrixAt(k, m); c.setHSL(0.27 + r() * 0.07, 0.6, 0.45 + r() * 0.2); M.setColorAt(k, c); k++; } M.count = k; M.frustumCulled = false; this.scene.add(M); }

  shot(rig, dt, mouse) { return this.game.grotta.shot(rig, dt, mouse); } seat(o) { this.game.grotta.seat(o); }
  update() {}
  aggiorna(dt, volo = null) {
    const N = volo || this.N, U = this.U; this.t += dt; U.uT.value = this.t; const A = N.A; U.uA.value.set(A.x, A.y + 0.9, A.z); const cam = this.game.camera.position;
    // the loudest and the nearest waves, when there are more than the picture can hold
    const L = N.onde; let l = L; if (L.length > NW) { l = [...L].sort((a, b) => peso(b, cam) - peso(a, cam)).slice(0, NW); } for (let i = 0; i < NW; i++) { const o = l[i], a = U.uO.value[i], b = U.uK.value[i]; if (!o) { a.w = 0; continue; } a.set(o.x, o.y, o.z, o.R); const c = CS[o.chi] || CS.piedi, f = FO[o.chi] || 1; b.set(c.r * f, c.g * f, c.b * f, o.t); }
    { let k = 0; for (let i = L.length - 1; i >= 0 && k < 5; i--) { const o = L[i], r = o.t * U.uV.value; if (r > o.R || r < 0.1 || (o.R < 6 && o.chi !== 'piccolo')) continue; const m = this.bol[k++]; m.visible = true; m.position.set(o.x, o.y, o.z); m.scale.setScalar(r); m.material.uniforms.c.value.copy(CS[o.chi] || CS.piedi); m.material.uniforms.a.value = Math.pow(1 - r / o.R, 1.2) * (FO[o.chi] || 1) * 0.55; } for (; k < 5; k++) this.bol[k].visible = false; }
    if (volo) return; const nn = N.pace ? 1.5 : N.finiti * 0.17; U.uNido.value += (nn - U.uNido.value) * (1 - Math.exp(-dt * 1.2)); for (const m of this.pietre) m.position.y = m.p.y + Math.sin(this.t * 1.1 + m.p.x) * 0.012 + (m.p.t > 1.1 && m.p.g < 0.5 ? Math.sin(this.t * 34) * 0.018 : 0);
    for (const m of this.cr) { const c = m.c, giu = N.porta === 'cristallo' && c.sciolto; m.a.value = 1.5 * Math.exp(-Math.max(0, N.t - c.t) * 1.5) + (c.nota >= 0 && N.seq.length > c.nota && !N.aperta ? 0.3 : 0) + (N.aperta && c.nota >= 0 ? 0.25 : 0) + (c.suona > 0 ? 0.25 : 0); if (!giu) { m.position.set(c.x, c.y - 0.7, c.z); m.visible = true; } }
    this.orA += ((N.aperta ? 1 : 0) - this.orA) * (1 - Math.exp(-dt * 1.3)); this.or.rotation.z = -this.orA * 1.9; this.or.position.x = this.or.x0 ??= this.or.position.x; const a = this.or.rotation.y; this.or.position.x = this.or.x0 + Math.cos(a) * this.orA * 4.2; this.or.position.z = (this.or.z0 ??= this.or.position.z) - Math.sin(a) * this.orA * 4.2; for (const m of this.tacche) m.a.value = N.aperta || N.seq.length > m.i ? 1.1 : 0.05;
    for (const m of this.madri) { const on = N.P[m.k].st === 'nido'; m.a.value += ((on ? 0.55 + 0.25 * Math.sin(this.t * 1.6 + m.position.x) : 0) - m.a.value) * Math.min(1, dt * 1.5); }
  }
}
const BIANCO = C('#ffffff'), CS = Object.fromEntries(Object.entries(SUONI).map(([k, v]) => [k, C(v)])), FO = { diapason: 1.5, sonaglio: 1.25, cristallo: 1.35, nottola: 1.0, goccia: 1.0, piedi: 0.62, piccolo: 1.6, grillo: 1.45, tuffo: 1.3 };
const peso = (o, c) => (o.t * B.VEL > o.R + 18 ? 0.1 : 1) * o.R / (6 + Math.hypot(o.x - c.x, o.z - c.z)) * Math.exp(-Math.max(0, o.t - o.R / B.VEL) * 0.7);
void clamp; void lerp; void smoothstep;
