// Clouds with a real body: a layer of noise marched ray by ray, lit by the sun through its own thickness. Too much work
// for every frame, so it is drawn a few tiles at a time into a square map of the sky (hemi-octahedral: the whole dome in
// one square, finest along the horizon). Three maps take turns: two finished ones cross-fade on the dome while the third
// is being drawn, so the clouds drift and change shape without a jump. The maps hold how much sun and how much sky light
// a cloud sends back and how thick it is; colours are added on the dome, and follow the hour at once.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { mulberry32 } from '../engine/noise.js';

// ---------------------------------------------------------------- tileable noise
// billowy base shape (red) and fine wisps (green), N³ texels, 2 bytes each
function cloudNoise(N) {
  const rnd = mulberry32(90210), out = new Uint8Array(N * N * N * 2);
  const worley = (f) => {
    const pts = new Float32Array(f * f * f * 3); for (let i = 0; i < pts.length; i++) pts[i] = rnd();
    const v = new Float32Array(N * N * N), q = f / N;
    for (let z = 0, o = 0; z < N; z++) { const pz = (z + 0.5) * q, iz = Math.floor(pz), fz = pz - iz;
      for (let y = 0; y < N; y++) { const py = (y + 0.5) * q, iy = Math.floor(py), fy = py - iy;
        for (let x = 0; x < N; x++, o++) { const px = (x + 0.5) * q, ix = Math.floor(px), fx = px - ix;
          let m = 9;
          for (let c = -1; c <= 1; c++) { const cz = ((iz + c + f) % f) * f * f;
            for (let b = -1; b <= 1; b++) { const cy = ((iy + b + f) % f) * f;
              for (let a = -1; a <= 1; a++) { const k = (cz + cy + ((ix + a + f) % f)) * 3; const dx = a + pts[k] - fx, dy = b + pts[k + 1] - fy, dz = c + pts[k + 2] - fz, d = dx * dx + dy * dy + dz * dz; if (d < m) m = d; } } }
          v[o] = 1 - Math.min(1, Math.sqrt(m)); } } }
    return v;
  };
  const perlin = (f, v, amp) => {
    const n = f * f * f, g = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const u = rnd() * 2 - 1, a = rnd() * 6.2832, s = Math.sqrt(1 - u * u); g[i * 3] = s * Math.cos(a); g[i * 3 + 1] = u; g[i * 3 + 2] = s * Math.sin(a); }
    const q = f / N, fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
    const G = (ix, iy, iz, x, y, z) => { const k = ((iz % f) * f * f + (iy % f) * f + (ix % f)) * 3; return g[k] * x + g[k + 1] * y + g[k + 2] * z; };
    for (let z = 0, o = 0; z < N; z++) { const pz = (z + 0.5) * q, iz = Math.floor(pz), fz = pz - iz, w = fade(fz);
      for (let y = 0; y < N; y++) { const py = (y + 0.5) * q, iy = Math.floor(py), fy = py - iy, vv = fade(fy);
        for (let x = 0; x < N; x++, o++) { const px = (x + 0.5) * q, ix = Math.floor(px), fx = px - ix, u = fade(fx);
          const a = G(ix, iy, iz, fx, fy, fz), b = G(ix + 1, iy, iz, fx - 1, fy, fz), c = G(ix, iy + 1, iz, fx, fy - 1, fz), d = G(ix + 1, iy + 1, iz, fx - 1, fy - 1, fz);
          const e = G(ix, iy, iz + 1, fx, fy, fz - 1), h = G(ix + 1, iy, iz + 1, fx - 1, fy, fz - 1), i = G(ix, iy + 1, iz + 1, fx, fy - 1, fz - 1), j = G(ix + 1, iy + 1, iz + 1, fx - 1, fy - 1, fz - 1);
          const l0 = a + (b - a) * u, l1 = c + (d - c) * u, l2 = e + (h - e) * u, l3 = i + (j - i) * u, m0 = l0 + (l1 - l0) * vv, m1 = l2 + (l3 - l2) * vv;
          v[o] += (m0 + (m1 - m0) * w) * amp; } } }
  };
  const n3 = N * N * N, p = new Float32Array(n3); perlin(3, p, 0.62); perlin(6, p, 0.32); perlin(12, p, 0.16);
  const w1 = worley(4), w2 = worley(8), w3 = worley(16);
  for (let i = 0; i < n3; i++) {
    const wf = w1[i] * 0.625 + w2[i] * 0.25 + w3[i] * 0.125, pf = Math.min(1, Math.max(0, 0.5 + p[i] * 0.95));
    // perlin, swollen into billows by the inverted cells
    const base = (pf - (wf - 1)) / (2 - wf);
    out[i * 2] = Math.max(0, Math.min(255, (base * 0.5 + (pf * 0.45 + wf * 0.55) * 0.5) * 255));
    out[i * 2 + 1] = Math.max(0, Math.min(255, (w2[i] * 0.55 + w3[i] * 0.45) * 255));
  }
  return out;
}
// where the clouds are (red) and how tall they grow (green), a tileable map; also read by the cloud shadows on the ground
function coverMap(N) {
  const rnd = mulberry32(3131), d = new Float32Array(N * N), e = new Float32Array(N * N);
  const oct = (f, amp, v) => {
    const g = new Float32Array(f * f * 2); for (let i = 0; i < f * f; i++) { const a = rnd() * 6.2832; g[i * 2] = Math.cos(a); g[i * 2 + 1] = Math.sin(a); }
    const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const px = ((x + 0.5) / N) * f, py = ((y + 0.5) / N) * f, ix = Math.floor(px), iy = Math.floor(py), fx = px - ix, fy = py - iy, u = fade(fx), w = fade(fy);
      const G = (a, b, X, Y) => { const k = ((b % f) * f + (a % f)) * 2; return g[k] * X + g[k + 1] * Y; };
      const a = G(ix, iy, fx, fy), b = G(ix + 1, iy, fx - 1, fy), c = G(ix, iy + 1, fx, fy - 1), h = G(ix + 1, iy + 1, fx - 1, fy - 1);
      v[y * N + x] += ((a + (b - a) * u) * (1 - w) + (c + (h - c) * u) * w) * amp; }
  };
  oct(4, 0.9, d); oct(9, 0.55, d); oct(19, 0.3, d); oct(41, 0.15, d); oct(3, 1.2, e); oct(7, 0.6, e);
  const out = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) { out[i * 4] = Math.max(0, Math.min(255, (0.5 + d[i] * 0.72) * 255)); out[i * 4 + 1] = Math.max(0, Math.min(255, (0.55 + e[i] * 0.7) * 255)); out[i * 4 + 3] = 255; }
  return out;
}

// direction <-> square (hemi-octahedral)
export const OCTA = `
vec2 octaUv(vec3 d){ vec2 p = d.xz / (abs(d.x) + abs(d.y) + abs(d.z)); return vec2(p.x + p.y, p.x - p.y) * 0.5 + 0.5; }
vec3 octaDir(vec2 uv){ vec2 e = uv * 2.0 - 1.0; vec2 t = vec2(e.x + e.y, e.x - e.y) * 0.5; return normalize(vec3(t.x, 1.0 - abs(t.x) - abs(t.y), t.y)); }`;

const MARCH = `
precision highp float; precision highp sampler3D; precision highp sampler2D;
uniform sampler3D tNoise; uniform sampler2D tCover; uniform vec3 uSun; uniform vec2 uWind; uniform float uCover; uniform float uFrame;
in vec2 vUv; out vec4 outC;
${OCTA}
const float ER = 60000.0, B0 = 900.0, B1 = 2300.0; // the ball the layer lies on (small: the clouds bend down to the horizon), its bottom and top
float remap(float v, float a, float b){ return clamp((v - a) / (b - a), 0.0, 1.0); }
float shell(vec3 d, float h){ float b = ER * d.y; return -b + sqrt(b * b + 2.0 * ER * h + h * h); }
float dens(vec3 p, bool fine, out float hf){
  hf = (length(p + vec3(0.0, ER, 0.0)) - ER - B0) / (B1 - B0);
  if (hf < 0.0 || hf > 1.0) return 0.0;
  vec3 q = p + vec3(uWind.x, 0.0, uWind.y);
  vec2 w = textureLod(tCover, q.xz / 15000.0, 0.0).rg;
  float cov = smoothstep(0.62 - uCover * 0.55, 1.02 - uCover * 0.55, w.r);
  if (cov < 0.01) return 0.0;
  float top = mix(0.3, 1.0, clamp(w.g * cov * 1.5, 0.0, 1.0));
  float prof = smoothstep(0.0, 0.07, hf) * (1.0 - smoothstep(top * 0.35, top, hf));
  float b = textureLod(tNoise, q / 3300.0, 0.0).r;
  float d = remap(b * (0.35 + 0.65 * prof) * step(0.001, prof), 1.0 - cov * (0.35 + 0.45 * prof), 1.0);
  d *= smoothstep(0.0, 0.25, prof);
  if (fine && d > 0.0) { float e = textureLod(tNoise, q / 820.0 + 0.37, 0.0).g * 0.65 + textureLod(tNoise, q / 330.0, 0.0).g * 0.35; e = mix(e, 1.0 - e, clamp(hf * 4.0, 0.0, 1.0)); d = remap(d, e * 0.42, 1.0); }
  return d;
}
void main(){
  vec3 d = octaDir(vUv);
  float t0 = shell(d, B0), t1 = shell(d, B1);
  if (d.y < 0.004) { outC = vec4(0.0); return; }
  const int N = 44;
  float ds = (t1 - t0) / float(N);
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy + uFrame * 5.588238, vec2(0.06711056, 0.00583715))));
  float cs = dot(d, uSun), T = 1.0, S = 0.0, A = 0.0;
  float ph = min(0.34 / pow(1.6 - 1.52 * cs, 1.5), 3.4) * 0.5 + 0.62, soft = 0.4 + 0.1 * cs; // silver lining towards the sun, soft light elsewhere
  const float K = 0.016;
  for (int i = 0; i < N; i++) {
    float t = t0 + (float(i) + j) * ds; vec3 p = d * t; float hf;
    float de = dens(p, true, hf);
    if (de > 0.003) {
      float od = 0.0, l = 70.0, h2; vec3 q = p;
      for (int k = 0; k < 5; k++) { q += uSun * l; od += dens(q, k < 2, h2) * l; l *= 1.65; }
      od *= K;
      float direct = (exp(-od) * ph + exp(-od * 0.16) * soft * 0.6) * (1.0 - 0.4 * exp(-de * 7.0));
      float a = 1.0 - exp(-de * K * ds);
      S += T * a * direct; A += T * a * (0.35 + 0.65 * hf);
      T *= 1.0 - a; if (T < 0.015) { T = 0.0; break; }
    }
  }
  outC = vec4(S, A, 0.0, 1.0 - T);
}`;

let NOISE = null;
function noiseMaps() {
  if (NOISE) return NOISE;
  const n = 64, t3 = new THREE.Data3DTexture(cloudNoise(n), n, n, n);
  t3.format = THREE.RGFormat; t3.type = THREE.UnsignedByteType; t3.minFilter = t3.magFilter = THREE.LinearFilter; t3.wrapS = t3.wrapT = t3.wrapR = THREE.RepeatWrapping; t3.unpackAlignment = 2; t3.needsUpdate = true;
  const cv = new THREE.DataTexture(coverMap(256), 256, 256, THREE.RGBAFormat); cv.wrapS = cv.wrapT = THREE.RepeatWrapping; cv.minFilter = THREE.LinearMipmapLinearFilter; cv.magFilter = THREE.LinearFilter; cv.generateMipmaps = true; cv.needsUpdate = true;
  return (NOISE = [t3, cv]);
}
export class Clouds {
  constructor(res = 768, tiles = 8) {
    this.res = res; this.tiles = tiles; this.wind = new THREE.Vector2(0, 0); this.frame = 0; this.at = -1; this.ready = false;
    const [t3, cv] = noiseMaps(); // the same for every sky
    this.cover = cv;
    this.u = { tNoise: { value: t3 }, tCover: { value: cv }, uSun: { value: new THREE.Vector3(0, 1, 0) }, uWind: { value: new THREE.Vector2() }, uCover: { value: 0.5 }, uFrame: { value: 0 } };
    this.quad = new FullScreenQuad(new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: this.u, vertexShader: 'out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: MARCH, depthTest: false, depthWrite: false, fog: false }));
    this.maps = [0, 1, 2].map(() => this.target(res));
    // what the dome (and the water, which mirrors it) reads: two maps and how far the fade has gone
    this.shared = { tCloudA: { value: this.maps[0].texture }, tCloudB: { value: this.maps[1].texture }, uCloudK: { value: 0 }, uCloudRes: { value: res } };
  }
  target(res) { const t = new THREE.WebGLRenderTarget(res, res, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); t.scissorTest = true; return t; }
  setRes(res) { if (res === this.res) return; this.res = res; for (const m of this.maps) m.setSize(res, res); this.shared.uCloudRes.value = res; this.ready = false; }
  update(dt, sun, cover) { this.wind.x += dt * 14; this.wind.y += dt * 6; this.sun = sun; this.coverage = cover; }
  latch() { this.u.uSun.value.copy(this.sun); if (this.u.uSun.value.y < 0.03) { this.u.uSun.value.y = 0.03; this.u.uSun.value.normalize(); } this.u.uWind.value.copy(this.wind); this.u.uCover.value = this.coverage; this.u.uFrame.value = this.frame = (this.frame + 1) % 64; }
  draw(renderer, map, from, to) {
    const old = renderer.getRenderTarget(), ac = renderer.autoClear; renderer.autoClear = false;
    const n = this.tiles, s = Math.ceil(this.res / n);
    for (let i = from; i < to; i++) { map.scissor.set((i % n) * s, Math.floor(i / n) * s, s, s); renderer.setRenderTarget(map); this.quad.render(renderer); }
    renderer.setRenderTarget(old); renderer.autoClear = ac;
  }
  // once per drawn frame: a few tiles more. The first time, or when the sun has jumped, the whole map at once.
  render(renderer) {
    if (!this.sun) return;
    const all = this.tiles * this.tiles, S = this.shared, jump = this.ready && this.u.uSun.value.angleTo(this.sun) > 0.5 && this.sun.y > 0.03;
    if (!this.ready || jump || Math.abs(this.coverage - this.u.uCover.value) > 0.3) {
      this.latch(); this.draw(renderer, this.maps[0], 0, all); this.draw(renderer, this.maps[1], 0, all);
      this.ready = true; this.at = 0; this.latch(); S.tCloudA.value = this.maps[0].texture; S.tCloudB.value = this.maps[1].texture; S.uCloudK.value = 0; return;
    }
    // sun moving fast (the Canto del Sole): keep up with it
    const step = this.u.uSun.value.angleTo(this.sun) > 0.06 ? 8 : 1;
    const to = Math.min(all, this.at + step); this.draw(renderer, this.maps[2], this.at, to); this.at = to;
    S.uCloudK.value = this.at / all;
    if (this.at >= all) {
      const [a, b, c] = this.maps; this.maps = [b, c, a]; S.tCloudA.value = b.texture; S.tCloudB.value = c.texture; S.uCloudK.value = 0; this.at = 0; this.latch();
    }
  }
}
