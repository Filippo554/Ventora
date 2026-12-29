// Autumn and spring over the valley, called by two songs just as winter is. One number each, kept beside the snow's in
// ATMOS.uSnow (z autumn, w spring): crowns turn one tree at a time (seasonLeaf in atmos.js), meadows go gold or fresh green,
// leaves and petals settle on roofs and paths. Here lives what drifts through the air.
import * as THREE from 'three';
import { ATMOS } from '../engine/atmos.js';

const N = 1500, BOX = 40, H = 15, f = (v) => v.toFixed(1);
const vert = `
uniform float uTime; uniform vec3 uCam; uniform float uPx; uniform float uFall; uniform vec2 uWind; uniform float uKind;
attribute vec3 aSeed; varying float vA; varying vec3 vR; varying float vC;
void main(){
  float t = uTime, sp = 0.55 + aSeed.z * 0.75, w = aSeed.x * 40.0;
  vec3 p; p.y = ${f(H)} - mod(t * sp + aSeed.y * ${f(H)} + uCam.y, ${f(H)});
  // a leaf slides from side to side as it comes down, a petal twirls
  float s1 = sin(t * (1.1 + aSeed.z) + w), a = w + t * 0.6, wide = mix(1.1, 0.5, uKind);
  float x = aSeed.x * ${f(BOX)} + uWind.x * t + s1 * wide, z = fract(aSeed.x * 7.13 + aSeed.z * 3.7) * ${f(BOX)} + uWind.y * t + cos(a) * wide * 0.7;
  p.x = mod(x - uCam.x, ${f(BOX)}) - ${f(BOX / 2)}; p.z = mod(z - uCam.z, ${f(BOX)}) - ${f(BOX / 2)};
  vec4 mv = viewMatrix * vec4(uCam.x + p.x, uCam.y - 5.0 + p.y, uCam.z + p.z, 1.0);
  float d = max(-mv.z, 0.1), edge = max(abs(p.x), abs(p.z)) / ${f(BOX / 2)};
  vA = step(fract(aSeed.y * 91.7 + aSeed.x * 13.0), uFall) * smoothstep(1.0, 2.6, d) * (1.0 - smoothstep(0.7, 1.0, edge)) * smoothstep(0.0, 2.0, p.y) * smoothstep(${f(H)}, ${f(H - 3)}, p.y);
  vR = vec3(sin(w + t * (1.3 + aSeed.y)), cos(w + t * (1.3 + aSeed.y)), 0.22 + 0.78 * abs(sin(t * (2.0 + aSeed.z * 2.0) + w * 3.0))); vC = fract(aSeed.x * 31.7 + aSeed.y * 17.3);
  gl_PointSize = clamp(uPx * mix(0.19, 0.13, uKind) * (0.7 + 0.6 * aSeed.y) / d, 1.5, 42.0) * step(0.01, vA);
  gl_Position = projectionMatrix * mv;
}`;
const frag = `
uniform float uKind; uniform vec3 uLight; varying float vA; varying vec3 vR; varying float vC;
void main(){
  vec2 q = (gl_PointCoord - 0.5) * 2.0; q = vec2(q.x * vR.y - q.y * vR.x, q.x * vR.x + q.y * vR.y); q.x /= vR.z;
  // pointed at both ends, with a vein down the middle; the petal is round, with a notch
  float leaf = abs(q.x) - 0.62 * (1.0 - q.y * q.y) * (1.0 - 0.25 * q.y), petal = length(q * vec2(1.25, 1.0)) - 0.8 + 0.3 * smoothstep(0.25, 0.0, abs(q.x)) * step(0.0, q.y);
  float e = mix(leaf, petal, uKind), a = (1.0 - smoothstep(-0.12, 0.04, e)) * vA; if (a < 0.05 || abs(q.y) > 1.0) discard;
  vec3 c = mix(vC < 0.34 ? vec3(1.0, 0.66, 0.14) : vC < 0.68 ? vec3(0.95, 0.42, 0.1) : vC < 0.88 ? vec3(0.78, 0.17, 0.09) : vec3(0.62, 0.42, 0.16), mix(vec3(1.0, 0.52, 0.68), vec3(1.0, 0.84, 0.9), vC), uKind);
  c *= (0.72 + 0.4 * vR.z) * mix(1.0 - 0.35 * smoothstep(0.1, 0.0, abs(q.x)), 1.0, uKind); gl_FragColor = vec4(c * uLight, a);
}`;

export class Seasons {
  constructor(game, ow) {
    this.g = game; this.ow = ow; this.name = null; this.k = { autumn: 0, spring: 0 }; this.rate = 1 / 12; this.fall = 0;
    const geo = new THREE.BufferGeometry(), seed = new Float32Array(N * 3); for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));
    this.u = { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uPx: { value: 700 }, uFall: { value: 0 }, uWind: { value: new THREE.Vector2(1.1, 0.45) }, uKind: { value: 0 }, uLight: { value: new THREE.Color(1, 1, 1) } };
    this.air = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: vert, fragmentShader: frag, transparent: true, depthWrite: false, fog: false }));
    this.air.frustumCulled = false; this.air.renderOrder = 5; this.air.visible = false; this.air.name = 'foglie'; ow.scene.add(this.air);
  }
  // which season the valley has turned to, once it has truly turned
  get now() { return this.k.autumn > 0.6 ? 'autumn' : this.k.spring > 0.6 ? 'spring' : null; }
  set(name, instant = false) { this.name = name || null; if (instant) for (const s in this.k) this.k[s] = s === name ? 1 : 0; }
  update(dt, cam) {
    const K = this.k, U = ATMOS.uSnow.value, sky = this.ow.sky; for (const s in K) { const to = s === this.name ? 1 : 0; K[s] += Math.sign(to - K[s]) * Math.min(Math.abs(to - K[s]), dt * this.rate); }
    U.z = K.autumn; U.w = K.spring; const m = Math.max(K.autumn, K.spring), u = this.u; this.air.visible = m > 0.02; if (!this.air.visible) return;
    u.uKind.value = K.spring > K.autumn ? 1 : 0; u.uTime.value += dt; u.uCam.value.copy(cam.position); u.uPx.value = this.g.renderer.domElement.height * 0.9;
    u.uFall.value = m * (u.uKind.value ? 0.85 : 0.6) * (0.75 + 0.25 * Math.sin(u.uTime.value * 0.21)); const n = sky.isNight ? 0.24 : 0.95 - 0.35 * (this.ow.weather?.k || 0); u.uLight.value.setRGB(n, n, sky.isNight ? n * 1.35 : n);
  }
}
