import * as THREE from 'three';
import { mats, box, cyl, house, barrel, crate } from './buildings.js';
import { roundRoof, column, ivy, lanternHead } from './craft.js';
import { bakeStatic } from './bake.js';
import { VLight } from '../engine/vlights.js';
import { damp, mulberry32 } from '../engine/noise.js';

// The lighthouse on the western headland. Dark when the story begins: its great lens has been carried off. Once lit, it
// turns every night over the sea and the valley, and by day the lens throws back the sun.
export const LAMP_H = 14.55; // height of the flame above the ground
const WARM = new THREE.Color('#ffc46a');
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// the great lens: rings of cut glass, one inside the other, on a brass frame. Also what the Re Granchio carries
export function greatLens(s = 1) {
  const g = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: '#cfeef2', roughness: 0.06, metalness: 0, transparent: true, opacity: 0.55, emissive: '#7fd0e0', emissiveIntensity: 0.18, clearcoat: 1, side: THREE.DoubleSide });
  const brass = new THREE.MeshStandardMaterial({ color: '#c9983a', roughness: 0.3, metalness: 0.75 });
  const add = (geo, m, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.z = z; o.castShadow = m === brass; g.add(o); return o; };
  const eye = add(new THREE.SphereGeometry(0.24 * s, 24, 14), glass); eye.scale.z = 0.5;
  for (let i = 0; i < 4; i++) { const r = (0.33 + i * 0.13) * s, t = add(new THREE.TorusGeometry(r, 0.055 * s, 4, 40), glass, (-0.02 - i * 0.035) * s); t.scale.z = 1.5; }
  add(new THREE.TorusGeometry(0.82 * s, 0.05 * s, 8, 40), brass, -0.12 * s);
  for (let i = 0; i < 4; i++) { const b = add(new THREE.BoxGeometry(0.035 * s, 1.6 * s, 0.05 * s), brass, -0.15 * s); b.rotation.z = (i / 4) * Math.PI; }
  g.userData.glass = glass; return g;
}

// a shaft of light: a long cone whose edges melt away
function beamMesh(len) {
  const geo = new THREE.CylinderGeometry(len * 0.085, 0.3, len, 28, 1, true); geo.translate(0, len / 2, 0); geo.rotateX(Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uL: { value: len } },
    vertexShader: 'varying float vD; varying float vE; uniform float uL; void main(){ vD = position.z / uL; vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); vE = abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying float vD; varying float vE; uniform float uK; void main(){ float a = (pow(1.0 - vD, 1.7) + 1.6 * exp(-vD * 26.0)) * pow(vE, 2.2) * uK; gl_FragColor = vec4(vec3(1.0, 0.86, 0.58) * a, 1.0); }',
  });
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 6; m.userData.keep = true; return m;
}

// whitewashed brickwork with two broad red bands, worn by the salt
function shaft() {
  const R0 = 2.75, R1 = 1.85, H = 12, S = 48, T = 60, pos = [], col = [], idx = [], r = mulberry32(9), c = new THREE.Color();
  const white = new THREE.Color('#ece5d6'), red = new THREE.Color('#a8372c'), dirt = new THREE.Color('#8b8468');
  for (let j = 0; j <= T; j++) { const v = j / T, rad = R1 + (R0 - R1) * Math.pow(1 - v, 1.5);
    for (let i = 0; i <= S; i++) { const a = (i / S) * Math.PI * 2, k = i % S, n = Math.sin(k * 2.1 + j * 0.7) * 0.5 + Math.sin(k * 0.8 - j * 0.33) * 0.5;
      pos.push(Math.sin(a) * rad, v * H, Math.cos(a) * rad);
      const band = (v > 0.27 && v < 0.47) || (v > 0.67 && v < 0.87); c.copy(band ? red : white).lerp(dirt, Math.max(0, 0.5 - v * 3.5) + Math.max(0, n) * 0.16).multiplyScalar(0.9 + (k === 0 ? 0.05 : r() * 0.1)); col.push(c.r, c.g, c.b); } }
  for (let j = 0; j < T; j++) for (let i = 0; i < S; i++) { const a = j * (S + 1) + i, b = a + S + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// x, y, z = foot of the tower; its door looks towards +z turned by rot
export function lighthouse(x, y, z, rot, ctx) {
  const m = mats(), g = new THREE.Group(), M = (geo, mat, px = 0, py = 0, pz = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(px, py, pz); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  // foot of dressed stone, two steps to the door
  g.add(cyl(3.25, 3.45, 0.9, m.ashlar, 24, 0, 0.1, 0)); g.add(cyl(2.95, 3.05, 0.4, m.ashlar, 24, 0, 0.7, 0));
  g.add(box(1.9, 0.3, 1.0, m.ashlar, 0, 0.12, 3.7)); g.add(box(1.7, 0.6, 0.8, m.ashlar, 0, 0.2, 3.2));
  M(shaft(), m.wall, 0, 0.8, 0);
  // door and the windows of the stair, winding up the tower
  g.add(box(1.5, 2.35, 0.5, m.ashlar, 0, 1.95, 2.55)); g.add(box(1.1, 2.0, 0.2, m.wood, 0, 1.75, 2.78)); for (const yy of [1.2, 2.2]) g.add(box(1.0, 0.08, 0.05, m.iron, 0, yy, 2.9)); g.add(cyl(0.05, 0.05, 0.1, m.gold, 8, 0.36, 1.7, 2.92));
  for (let i = 0; i < 4; i++) { const a = 0.9 + i * 1.7, v = 0.3 + i * 0.17, rad = 1.85 + 0.9 * Math.pow(1 - v, 1.5), w = new THREE.Group(); w.add(box(0.72, 1.06, 0.3, m.ashlar)); w.add(box(0.48, 0.8, 0.1, m.window, 0, 0, 0.14)); w.position.set(Math.sin(a) * rad, 0.8 + v * 12, Math.cos(a) * rad); w.rotation.y = a; g.add(w); }
  // gallery on brackets, with its iron rail
  g.add(cyl(2.15, 1.85, 0.4, m.ashlar, 28, 0, 12.75, 0)); g.add(cyl(2.75, 2.65, 0.18, m.ashlar, 28, 0, 13.0, 0));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, b = box(0.16, 0.5, 0.7, m.ashlar, Math.sin(a) * 2.2, 12.65, Math.cos(a) * 2.2); b.rotation.y = a; g.add(b); }
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.add(cyl(0.028, 0.028, 0.95, m.iron, 5, Math.sin(a) * 2.6, 13.55, Math.cos(a) * 2.6)); }
  for (const yy of [13.4, 13.72, 14.02]) { const t = M(new THREE.TorusGeometry(2.6, yy > 14 ? 0.04 : 0.02, 5, 48), m.iron, 0, yy, 0); t.rotation.x = Math.PI / 2; }
  // lantern room
  g.add(cyl(1.55, 1.6, 0.6, m.ashlar, 20, 0, 13.35, 0));
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; g.add(cyl(0.05, 0.05, 1.9, m.iron, 5, Math.sin(a) * 1.45, 14.55, Math.cos(a) * 1.45)); }
  const pane = M(new THREE.CylinderGeometry(1.43, 1.43, 1.85, 8, 1, true), new THREE.MeshStandardMaterial({ color: '#d8ecf0', transparent: true, opacity: 0.14, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false }), 0, 14.55, 0); pane.castShadow = false; pane.rotation.y = Math.PI / 8; pane.userData.keep = true;
  g.add(cyl(1.85, 1.7, 0.16, m.iron, 24, 0, 15.55, 0));
  { const roof = M(roundRoof('roof', 1.95, 1.75, 44, 0.2), m.tiles, 0, 15.6, 0); roof.receiveShadow = true; M(new THREE.SphereGeometry(0.2, 16, 12), m.gold, 0, 17.42, 0); g.add(cyl(0.02, 0.03, 1.1, m.iron, 5, 0, 18.05, 0)); }
  g.add(ivy((u, v) => { const a = Math.PI * 0.75 + u * 2.2, h = 0.6 + v * 5.2, rad = 1.87 + 0.9 * Math.pow(1 - (h - 0.8) / 12, 1.5); return [V(Math.sin(a) * rad, h, Math.cos(a) * rad), V(Math.sin(a), 0.1, Math.cos(a))]; }, (u, v) => Math.max(0, 1 - v * 1.15 - Math.abs(u - 0.5) * (0.6 + v)) , 30, 71, 0.55, 5));
  // what turns: lamp, lens and the two beams
  const head = new THREE.Group(); head.position.y = LAMP_H; g.add(head);
  const flameM = new THREE.MeshStandardMaterial({ color: '#4a4238', emissive: '#ffb648', emissiveIntensity: 0, roughness: 0.5 }), flame = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), flameM); flame.scale.y = 1.5; head.add(flame);
  const lens = new THREE.Group(); for (const s of [1, -1]) { const l = greatLens(0.86); l.position.z = s * 0.62; if (s < 0) l.rotation.y = Math.PI; lens.add(l); } head.add(lens);
  const b1 = beamMesh(120), b2 = beamMesh(120); b2.rotation.y = Math.PI; b1.material = b2.material; head.add(b1, b2); b1.rotation.x = b2.rotation.x = 0;
  const light = new VLight('#ffc873', 0, 26); light.position.y = LAMP_H; g.add(light);
  g.position.set(x, y, z); g.rotation.y = rot;
  ctx.collision.addCircle(x, z, 3.15, y - 2, y + 18, { cam: true });
  g.userData = { head, lens, flameM, beam: b1.material, light, beams: [b1, b2], k: 0, x, y, z };
  bakeStatic(g, [head, pane]);
  return g;
}

// lit = the story has lit it; night 0..1. Called every frame
export function updateLighthouse(o, dt, { lit, hasLens, night }) {
  const U = o.userData; U.k = damp(U.k, lit ? 1 : 0, 0.9, dt); U.lens.visible = hasLens;
  const on = U.k * (0.12 + 0.88 * night); U.head.rotation.y += dt * 0.32 * U.k;
  U.flameM.emissiveIntensity = U.k * 6; U.light.intensity = U.k * night * 5; U.beam.uniforms.uK.value = U.k * night * 0.42;
  for (const b of U.beams) b.visible = U.k * night > 0.01;
  if (hasLens) for (const l of U.lens.children) { const q = l.userData.glass; q.emissive.set('#7fd0e0').lerp(WARM, on); q.emissiveIntensity = 0.18 + on * 2.2; }
}

// the keeper's cottage, the drying nets, a boat pulled up on the sand
export function keeperYard(cx, cz, ground, ctx) {
  const m = mats(), g = new THREE.Group(), hy = Math.min(ground(cx - 2.5, cz - 2), ground(cx + 2.5, cz + 2), ground(cx, cz)) - 0.1;
  const home = house({ x: cx, z: cz, w: 5.2, d: 4.6, h: 2.9, rh: 2.1, roof: 'roofMoss', seed: 8, y: hy, rot: -0.9 }, ctx); g.add(home);
  g.add(barrel(cx + 3.6, ground(cx + 3.6, cz + 1.2), cz + 1.2, ctx)); g.add(crate(cx + 3.9, ground(cx + 3.9, cz), cz, 0.8, 0.5, ctx));
  return g;
}
export function rowboat(x, y, z, rot, tilt = 0) {
  const m = mats(), g = new THREE.Group(), S = 18, T = 8, L = 1.9, W = 0.72, H = 0.62, make = (k) => { const pos = [], idx = [];
    for (let j = 0; j <= S; j++) { const u = (j / S) * 2 - 1, w = W * Math.pow(1 - Math.pow(Math.abs(u), 2.6), 0.6) * k + 0.02, top = H + 0.22 * u * u, bot = 0.16 * u * u + (1 - k) * 0.6;
      for (let i = 0; i <= T; i++) { const a = (i / T) * Math.PI; pos.push(-Math.cos(a) * w, bot + (top - bot) * (1 - Math.pow(Math.sin(a), 0.75)), u * L * (0.97 + 0.03 * k)); } }
    for (let j = 0; j < S; j++) for (let i = 0; i < T; i++) { const a = j * (T + 1) + i, b = a + T + 1; if (k === 1) idx.push(a, a + 1, b, b, a + 1, b + 1); else idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals(); return q; };
  const hull = new THREE.Mesh(make(1), new THREE.MeshStandardMaterial({ color: '#3f7288', roughness: 0.75, side: THREE.DoubleSide })), inner = new THREE.Mesh(make(0.9), new THREE.MeshStandardMaterial({ color: '#8a6440', roughness: 0.9, side: THREE.DoubleSide }));
  for (const o of [hull, inner]) { o.castShadow = o.receiveShadow = true; g.add(o); }
  for (const zz of [-0.75, 0.15, 0.95]) g.add(box(1.22 - Math.abs(zz) * 0.25, 0.06, 0.26, m.wood, 0, 0.44, zz));
  for (const s of [-1, 1]) { const o = cyl(0.025, 0.03, 2.3, m.wood, 6, s * 0.36, 0.56, 0.1); o.rotation.x = Math.PI / 2; o.rotation.z = s * 0.1; g.add(o); }
  g.position.set(x, y, z); g.rotation.set(0, rot, tilt, 'YXZ'); return g;
}
// a little sailing ship that comes and goes on the horizon once the light is back
export function sailShip() {
  const g = new THREE.Group(), hull = rowboat(0, 0, 0, 0); hull.scale.set(3.2, 3.2, 3.6); g.add(hull);
  const wood = new THREE.MeshStandardMaterial({ color: '#5a3d26', roughness: 0.9 }), cloth = new THREE.MeshStandardMaterial({ color: '#f3ead6', roughness: 0.95, side: THREE.DoubleSide, emissive: '#f3ead6', emissiveIntensity: 0.06 });
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 11, 7), wood); mast.position.y = 6; g.add(mast);
  const sail = (pts) => { const [a, b, c] = pts, N = 8, pos = [], idx = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N - j; i++) { const u = i / N, v = j / N, w = 1 - u - v; pos.push(Math.sin(Math.PI * Math.min(1, 3 * Math.min(u, v, w))) * 0.9, a.y * w + b.y * u + c.y * v, a.z * w + b.z * u + c.z * v); }
    const at = (i, j) => j * (N + 1) - (j * (j - 1)) / 2 + i; for (let j = 0; j < N; j++) for (let i = 0; i < N - j; i++) { idx.push(at(i, j), at(i + 1, j), at(i, j + 1)); if (i < N - j - 1) idx.push(at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals(); g.add(new THREE.Mesh(q, cloth)); };
  sail([V(0, 2.6, 0.2), V(0, 2.8, 5.4), V(0, 11, 0.25)]); sail([V(0, 2.4, -0.3), V(0, 2.5, -6), V(0, 10, -0.3)]);
  return g;
}
