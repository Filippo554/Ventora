// The boat of Corrado's grandfather, and those who live on the sea: hull, sails that fill with the wind, the wake behind
// the stern, dolphins and gulls.
import * as THREE from 'three';
import { clamp, lerp, smoothstep, mulberry32 } from '../engine/noise.js';
import { triplanarMaterial } from '../engine/triplanar.js';
import { hullGeo } from '../world/archipelago.js';
import { VLight } from '../engine/vlights.js';
import { noSnow } from '../engine/atmos.js';
import { bakeStatic } from '../world/bake.js';

const std = (o) => new THREE.MeshStandardMaterial(o);
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
export const DECK = 0.36; // the boards above the water line
function sailTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const q = c.getContext('2d'), r = mulberry32(8); q.fillStyle = '#f2e6cb'; q.fillRect(0, 0, 256, 512); for (let i = 0; i < 1500; i++) { q.fillStyle = `rgba(${r() < 0.5 ? '130,100,60' : '255,252,238'},${0.03 + r() * 0.05})`; q.fillRect(r() * 256, r() * 512, 1, 2 + r() * 26); }
  q.fillStyle = '#3f8f9c'; q.fillRect(0, 392, 256, 30); q.fillStyle = '#d8653f'; q.fillRect(0, 430, 256, 14); q.strokeStyle = 'rgba(100,72,40,.4)'; q.lineWidth = 2; for (let y = 60; y < 512; y += 74) { q.beginPath(); q.moveTo(0, y); q.lineTo(256, y); q.stroke(); }
  // a gull with open wings, the mark of the house
  q.strokeStyle = '#3f8f9c'; q.lineWidth = 15; q.lineCap = 'round'; q.beginPath(); q.moveTo(28, 292); q.quadraticCurveTo(62, 236, 100, 290); q.quadraticCurveTo(138, 236, 172, 292); q.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// a three-cornered sail, rebuilt each frame from its corners and the belly the wind gives it
class Sail {
  constructor(mat, N = 11) { this.N = N; const n = (N + 1) * (N + 1), uv = [], idx = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) uv.push(i / N, 1 - j / N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    this.geo = new THREE.BufferGeometry(); this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); this.geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); this.geo.setIndex(idx); this.o = mesh(this.geo, mat); this.o.frustumCulled = false; }
  // head at the top, tack and clew at the foot; side = which way it bellies, flap = how much it shakes, open 0..1 = hoisted
  shape(head, tack, clew, belly, flap, t) {
    const N = this.N, p = this.geo.attributes.position; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const v = j / N, u = i / N, ax = lerp(head.x, tack.x, v), az = lerp(head.z, tack.z, v), bx = lerp(head.x, clew.x, v), bz = lerp(head.z, clew.z, v), b = Math.sin(u * Math.PI * 0.86 + 0.12) * Math.sin(v * Math.PI * 0.8 + 0.25) * belly, f = Math.sin(t * 13 - u * 8 + v * 5) * flap * u * (0.3 + v * 0.7);
      p.setXYZ(j * (N + 1) + i, lerp(ax, bx, u) + b + f, lerp(head.y, lerp(tack.y, clew.y, u), v), lerp(az, bz, u)); } p.needsUpdate = true; this.geo.computeVertexNormals(); }
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function makeBoat() {
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body); const L = 2.95, W = 1.08, H = 1.06, K = -0.42;
  const paint = std({ color: '#2f7f95', roughness: 0.55, side: THREE.DoubleSide }), cream = std({ color: '#f0e4c8', roughness: 0.7 }), wood = triplanarMaterial('planks', 0.9, { color: '#b58a5c', roughness: 0.8, side: THREE.DoubleSide }) || std({ color: '#a87c4e', roughness: 0.8, side: THREE.DoubleSide }), spar = std({ color: '#8a5c34', roughness: 0.7 }), brass = std({ color: '#d8a848', metalness: 0.8, roughness: 0.3 }), rope = std({ color: '#cdb98c', roughness: 0.95 });
  const hull = mesh(hullGeo(L, W, H, 1, 0.3), paint, 0, K, 0), inn = mesh(hullGeo(L, W, H, 0.93, 0.3), wood, 0, K, 0); body.add(hull, inn);
  // rub rail along the sheer, in cream, with a line of gold under it
  const rail = (dy, r, m, out) => { for (const s of [-1, 1]) { const pts = []; for (let j = 0; j <= 30; j++) { const u = j / 30 * 2 - 1, bow = u > 0, w = W * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), bow ? 2.1 : 5)), bow ? 0.75 : 0.5) * (bow ? 1 : 1 - 0.22 * u * u) + out; pts.push(V(s * w, K + H + 0.3 * u * u * (bow ? 1.5 : 0.6) + dy, u * L * 0.998)); } body.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, r, 7), m)); } }; rail(0.01, 0.05, cream, 0.01); rail(-0.15, 0.02, brass, 0.0);
  const deck = new THREE.Shape(); deck.moveTo(0, -L * 0.93); for (let j = 0; j <= 24; j++) { const u = j / 24 * 1.86 - 0.93, bow = u > 0; deck.lineTo(W * 0.9 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), bow ? 2.1 : 5)), bow ? 0.75 : 0.5), u * L); } for (let j = 24; j >= 0; j--) { const u = j / 24 * 1.86 - 0.93, bow = u > 0; deck.lineTo(-W * 0.9 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), bow ? 2.1 : 5)), bow ? 0.75 : 0.5), u * L); }
  body.add(mesh(new THREE.ExtrudeGeometry(deck, { depth: 0.05, bevelEnabled: false }).rotateX(Math.PI / 2), wood, 0, DECK, 0)); body.add(mesh(new THREE.BoxGeometry(W * 1.62, 0.07, 0.34), wood, 0, DECK + 0.2, 0.35), mesh(new THREE.BoxGeometry(W * 1.4, 0.24, 0.42), wood, 0, DECK + 0.12, -2.25));
  // a sea chest, a coil of rope, a barrel
  body.add(mesh(new THREE.BoxGeometry(0.6, 0.34, 0.4), spar, 0.3, DECK + 0.17, 1.55)); for (let i = 0; i < 3; i++) body.add(mesh(new THREE.TorusGeometry(0.2 - i * 0.02, 0.035, 8, 22).rotateX(Math.PI / 2), rope, -0.42, DECK + 0.05 + i * 0.06, 1.35));
  const M = 0.85, mast = mesh(new THREE.CylinderGeometry(0.05, 0.085, 5.6, 12), spar, 0, DECK + 2.7, M); body.add(mast, mesh(new THREE.SphereGeometry(0.09, 12, 9), brass, 0, DECK + 5.55, M)); const sprit = mesh(new THREE.CylinderGeometry(0.035, 0.055, 1.3, 8).rotateX(Math.PI / 2), spar, 0, 0.98, L + 0.35); sprit.rotation.x = -0.22; body.add(sprit);
  const boom = new THREE.Group(); boom.position.set(0, DECK + 1.3, M); const bs = mesh(new THREE.CylinderGeometry(0.04, 0.045, 2.75, 9).rotateX(Math.PI / 2), spar, 0, 0, -1.37); boom.add(bs); body.add(boom);
  const stay = (a, b) => { const d = b.clone().sub(a), o = mesh(new THREE.CylinderGeometry(0.012, 0.012, d.length(), 5), rope); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); body.add(o); }; for (const s of [-1, 1]) stay(V(s * W * 0.95, 0.72, M - 0.25), V(0, DECK + 5.2, M)); stay(V(0, 1.14, L + 0.9), V(0, DECK + 5.35, M));
  const cloth = std({ map: sailTex(), side: THREE.DoubleSide, roughness: 0.9, emissive: '#7a6a48', emissiveIntensity: 0.16 }), plain = std({ color: '#efe3c6', side: THREE.DoubleSide, roughness: 0.9, emissive: '#7a6a48', emissiveIntensity: 0.14 }), main = new Sail(cloth), jib = new Sail(plain, 9); boom.add(main.o); body.add(jib.o);
  const flag = new Sail(std({ color: '#d8553f', side: THREE.DoubleSide, roughness: 0.9 }), 7), pole = new THREE.Group(); pole.position.set(0, DECK + 5.45, M); pole.add(flag.o); body.add(pole);
  const tiller = new THREE.Group(); tiller.position.set(0, DECK + 0.42, -L + 0.12); tiller.add(mesh(new THREE.CylinderGeometry(0.03, 0.045, 1.15, 8).rotateX(Math.PI / 2), spar, 0, 0.12, 0.5), mesh(new THREE.BoxGeometry(0.07, 1.1, 0.34), spar, 0, -0.5, -0.24)); body.add(tiller);
  const lamp = new THREE.Group(), gl = std({ color: '#ffe6b0', emissive: '#ffa840', emissiveIntensity: 0, roughness: 0.4 }); lamp.position.set(0.52, 1.05, -L + 0.25); lamp.add(mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.75, 7), brass, 0, 0.15, 0), mesh(new THREE.SphereGeometry(0.1, 14, 10), gl, 0, 0.62, 0), mesh(new THREE.ConeGeometry(0.13, 0.12, 12), brass, 0, 0.76, 0)); const light = new VLight('#ffb868', 0, 11); light.position.y = 0.7; lamp.add(light); body.add(lamp);
  // the name on both sides of the bow
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const nm = new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), plates = [];
  { const tr = mesh(new THREE.PlaneGeometry(1.02, 0.19), nm, 0, 0.62, -L - 0.03); tr.rotation.y = Math.PI; tr.castShadow = false; body.add(tr); plates.push(tr); const back = mesh(new THREE.BoxGeometry(1.08, 0.27, 0.05), cream, 0, 0.62, -L + 0.01); body.add(back); }
  bakeStatic(body, [boom, jib.o, pole, tiller, lamp]); noSnow(root); let trim = 0;
  root.userData = { body, lamp: gl, light, tiller,
    name(s) { const q = cv.getContext('2d'); q.clearRect(0, 0, 512, 96); q.fillStyle = '#23505e'; q.font = '700 58px Cinzel, Georgia, serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(s, 256, 52, 490); tx.needsUpdate = true; },
    // rel = where the wind blows to, seen from the boat; fill 0..1; open 0..1
    sails(t, rel, fill, open, dt) { const side = Math.sin(rel) >= 0 ? 1 : -1, want = side * lerp(0.28, 1.25, clamp(0.5 + 0.5 * Math.cos(rel), 0, 1)); trim += (want - trim) * Math.min(1, dt * 2.4); boom.rotation.y = -trim; const b = side * (0.1 + 0.42 * fill), fl = (1 - fill) * 0.09 + 0.012, top = lerp(0.35, 4.05, open); main.shape(V(0, top, -0.06), V(0, 0.05, -0.06), V(0, 0.06, -2.62), b, fl, t); main.o.visible = open > 0.03; jib.shape(V(0, DECK + lerp(1.2, 4.9, open), M + 0.14), V(0, 1.12, L + 0.78), V(-Math.sin(trim) * 0.75, 1.06, M + 0.35), side * (0.08 + 0.34 * fill), fl, t + 2); jib.o.visible = open > 0.03; pole.rotation.y = rel; flag.shape(V(0, 0.16, 0), V(0, -0.12, 0), V(0, 0.02, 0.85), 0, 0.1, t * 0.8); } };
  return root;
}

// the wake: two foaming edges that open behind the stern and fade
const WV = 'attribute float aA; varying float vA; varying vec2 vUv; void main(){ vA = aA; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const WF = `varying float vA; varying vec2 vUv; uniform float uT; uniform vec3 uC; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ float f = n(vec2(vUv.x * 9.0, vUv.y * 1.6)) * 0.5 + n(vec2(vUv.x * 21.0, vUv.y * 4.3)) * 0.3 + n(vec2(vUv.x * 47.0, vUv.y * 10.0)) * 0.2, x = abs(vUv.x * 2.0 - 1.0) + (f - 0.5) * 0.22, edge = smoothstep(0.3, 0.8, x) * smoothstep(1.02, 0.82, x), mid = 0.7 * smoothstep(0.75, 0.0, x) * vA; float a = (edge * smoothstep(0.62 - vA * 0.3, 0.98 - vA * 0.12, f + 0.14) + mid * smoothstep(0.42, 0.75, f)) * vA; gl_FragColor = vec4(uC, a * 0.72); }`;
export class Wake {
  constructor(scene, height) { this.N = 46; this.pts = []; this.height = height; this.geo = new THREE.BufferGeometry(); const idx = []; const W = 5; this.W = W;
    const tot = this.N * W; this.geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tot * 3), 3)); this.geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(tot * 2), 2)); this.geo.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(tot), 1)); for (let i = 0; i < this.N - 1; i++) for (let j = 0; j < W - 1; j++) { const a = i * W + j, b = a + W; idx.push(a, a + 1, b, b, a + 1, b + 1); } this.geo.setIndex(idx);
    this.mat = new THREE.ShaderMaterial({ vertexShader: WV, fragmentShader: WF, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(1, 1, 1) } } }); this.o = new THREE.Mesh(this.geo, this.mat); this.o.frustumCulled = false; this.o.renderOrder = 3; scene.add(this.o); this.run = 0; }
  update(dt, x, z, yaw, speed, on) {
    const P = this.pts; for (const p of P) p.t += dt; const l = P[0], sx = x - Math.sin(yaw) * 2.6, sz = z - Math.cos(yaw) * 2.6; if (l && Math.hypot(l.x - sx, l.z - sz) > 15) P.length = 0; if (on && speed > 0.6 && (!P[0] || Math.hypot(P[0].x - sx, P[0].z - sz) > 0.55)) { this.run += l ? Math.hypot(l.x - sx, l.z - sz) : 0; P.unshift({ x: sx, z: sz, yaw, t: 0, k: clamp(speed / 10, 0, 1), v: this.run }); if (P.length > this.N) P.pop(); } while (P.length && P[P.length - 1].t > 5) P.pop();
    this.o.visible = P.length > 2; if (!this.o.visible) return; const pos = this.geo.attributes.position, uv = this.geo.attributes.uv, aA = this.geo.attributes.aA, W = this.W;
    for (let i = 0; i < this.N; i++) { const p = P[Math.min(i, P.length - 1)], w = 0.55 + p.t * (0.55 + p.k * 0.5), a = i < P.length ? p.k * Math.pow(Math.max(0, 1 - p.t / 4.6), 1.4) : 0, c = Math.cos(p.yaw), s = Math.sin(p.yaw); for (let j = 0; j < W; j++) { const u = j / (W - 1), q = (u - 0.5) * 2 * w, X = p.x + c * q, Z = p.z - s * q, k = i * W + j; pos.setXYZ(k, X, this.height(X, Z) + 0.05, Z); uv.setXY(k, u, p.v); aA.setX(k, a); } } pos.needsUpdate = uv.needsUpdate = aA.needsUpdate = true;
  }
}

export function makeDolphin() {
  const g = new THREE.Group(), N = 40, M = 22, pos = [], col = [], idx = [], c = new THREE.Color(), A = new THREE.Color('#47687e'), B = new THREE.Color('#dfeaef'), prof = (t) => (t < 0.1 ? 0.045 + 0.045 * Math.sin(t / 0.1 * Math.PI / 2) : t < 0.16 ? lerp(0.09, 0.2, smoothstep(0.1, 0.16, t)) : 0.2 + 0.15 * Math.sin(smoothstep(0.16, 0.42, t) * Math.PI / 2) - 0.31 * Math.pow(smoothstep(0.42, 1, t), 1.25));
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const t = i / N, a = j / M * 6.28318, r = i === 0 ? 0.004 : prof(t), z = 1.25 - t * 2.5, x = Math.sin(a) * r * 0.86 * (t > 0.8 ? 1 - (t - 0.8) * 1.6 : 1), y = Math.cos(a) * r * (t < 0.14 ? 0.8 : 1) - 0.05 * smoothstep(0.2, 0, t); pos.push(x, y, z); c.copy(B).lerp(A, smoothstep(-0.55, 0.25, Math.cos(a) + (t > 0.7 ? 0.5 : 0) + Math.sin(t * 9) * 0.12)); col.push(c.r, c.g, c.b); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); q.setIndex(idx); q.computeVertexNormals();
  const skin = std({ vertexColors: true, roughness: 0.22, side: THREE.DoubleSide }), fin = std({ color: '#3f5f74', roughness: 0.28 }), blade = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) s.quadraticCurveTo(...p); return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 12 }).translate(0, 0, -0.015); };
  g.add(mesh(q, skin)); const dorsal = mesh(blade([[0.2, 0], [0.02, 0.3, -0.2, 0.36], [-0.1, 0.16, -0.16, 0], [0, -0.04, 0.2, 0]]).rotateY(-Math.PI / 2), fin, 0, 0.31, -0.08); g.add(dorsal); for (const s of [-1, 1]) { const f = mesh(blade([[0.11, 0], [0.12, 0.28, -0.12, 0.46], [-0.1, 0.2, -0.12, 0], [0, -0.03, 0.11, 0]]).rotateY(-Math.PI / 2), fin, s * 0.2, -0.13, 0.45); f.rotation.z = -s * 2.1; g.add(f); const e = mesh(new THREE.SphereGeometry(0.022, 10, 8), std({ color: '#0c1216', roughness: 0.1 }), s * 0.165, 0.03, 0.86); g.add(e); }
  const tail = new THREE.Group(); tail.position.set(0, 0, -1.2); for (const s of [-1, 1]) { const f = mesh(blade([[0.1, 0], [0.02, 0.3, -0.26, 0.48], [-0.12, 0.2, -0.1, 0], [0, 0, 0.1, 0]]).rotateY(-Math.PI / 2).rotateZ(-s * Math.PI / 2), fin); tail.add(f); } g.add(tail); g.userData.tail = tail; return noSnow(g);
}

// gulls: a body and two bent wings; they wheel over the islands and follow the boat
export function makeGull() {
  const g = new THREE.Group(), w = std({ color: '#f6f7f4', roughness: 0.8 }), gr = std({ color: '#9aa6ae', roughness: 0.85, side: THREE.DoubleSide }), b = mesh(new THREE.SphereGeometry(0.12, 14, 10).scale(0.75, 0.72, 2), w); g.add(b, mesh(new THREE.SphereGeometry(0.075, 12, 9), w, 0, 0.05, 0.25), mesh(new THREE.ConeGeometry(0.022, 0.1, 7).rotateX(Math.PI / 2), std({ color: '#e8a030', roughness: 0.6 }), 0, 0.04, 0.35), mesh(new THREE.ConeGeometry(0.075, 0.2, 5).rotateX(-Math.PI / 2).scale(1.2, 0.3, 1), w, 0, 0, -0.29));
  g.userData.wings = [-1, 1].map((s) => { const a = new THREE.Group(), c = new THREE.Group(), wg = (x0, x1, c0, c1, back) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([x0 * s, 0, c0 / 2, x1 * s, 0, c1 / 2 - back, x0 * s, 0, -c0 / 2, x1 * s, 0, -c1 / 2 - back], 3)); q.setIndex([0, 1, 2, 2, 1, 3]); q.computeVertexNormals(); return mesh(q, gr); }; a.position.set(s * 0.05, 0.04, 0.02); a.add(wg(0, 0.42, 0.2, 0.17, -0.04)); c.position.set(s * 0.42, 0, 0.04); c.add(wg(0, 0.5, 0.17, 0.03, 0.16)); a.add(c); g.add(a); return [a, c, s]; });
  g.userData.flap = (t, k) => { for (const [a, c, s] of g.userData.wings) { a.rotation.z = s * (0.22 + Math.sin(t) * 0.55 * k); c.rotation.z = s * (-0.3 + Math.sin(t - 0.9) * 0.5 * k); } }; return noSnow(g);
}
