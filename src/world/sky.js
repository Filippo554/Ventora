import * as THREE from 'three';
import { smoothstep } from '../engine/noise.js';
import { ATMOS } from '../engine/atmos.js';
import { Clouds, OCTA } from './clouds.js';

// What any shader needs to know the colour of the sky in a direction: the dome uses it, and the water mirrors it.
export const SKY_PARS = `
uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uSunDir; uniform vec3 uSunColor; uniform float uGlowK;
uniform vec3 uCloudSun; uniform vec3 uCloudAmb; uniform sampler2D uCloudTex; uniform sampler2D tCloudA; uniform sampler2D tCloudB; uniform float uCloudK;
${OCTA}
vec3 skyBase(vec3 d){
  float h = max(d.y, 0.0), sd = max(dot(d, uSunDir), 0.0);
  vec3 c = mix(uHorizon, uTop, pow(1.0 - exp(-h * 3.6), 0.85));
  // the air glows around the sun, widest along the horizon
  c += uSunColor * uGlowK * (0.07 * pow(sd, 5.0) + 0.16 * pow(sd, 32.0) + 0.4 * pow(sd, 420.0));
  return mix(c, uAirSun, exp(-h * 6.0) * (0.25 * sd * sd + 0.55 * pow(sd, 8.0)) * uGlowK);
}
// clouds over the colour behind them; far ones sink into the haze
vec3 skyClouds(vec3 d, vec3 c){
  if (d.y < 0.004) return c;
  vec2 u = octaUv(d); vec4 m = mix(texture2D(tCloudA, u), texture2D(tCloudB, u), uCloudK);
  float a = m.a * smoothstep(0.004, 0.035, d.y);
  // the maps are soft: fine wisps are cut into the thin edges here, on screen
  vec2 q = d.xz / (d.y + 0.16); float n = texture2D(uCloudTex, q * 1.7).r * 0.6 + texture2D(uCloudTex, q * 4.3 + 0.4).r * 0.4;
  a = clamp(a + (n - 0.5) * 4.6 * a * (1.0 - a), 0.0, 1.0);
  vec3 cc = (uCloudSun * m.r + uCloudAmb * m.g) * (a / max(m.a, 1e-3));
  float hz = 1.0 - exp(-0.1 / (d.y + 0.05));
  return c * (1.0 - a) + mix(cc, c * a, hz);
}`;

const skyVert = `
varying vec3 vDir;
void main(){
  vDir = position;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww; // at far plane
}`;
const skyFrag = `
uniform vec3 uAirSun; uniform vec3 uBottom; uniform vec3 uMoonDir; uniform float uTime; uniform float uStars; uniform float uVeil; uniform float uOrto;
varying vec3 vDir;
${SKY_PARS}
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 hash3(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
// one star per cell of a grid laid on the faces of a cube
vec3 stars(vec3 d, float scale, float share){
  vec3 a = abs(d); vec2 p; float f;
  if (a.y > a.x && a.y > a.z) { p = d.xz / a.y; f = 3.0; } else if (a.x > a.z) { p = d.yz / a.x; f = d.x > 0.0 ? 17.0 : 31.0; } else { p = d.xy / a.z; f = d.z > 0.0 ? 47.0 : 61.0; }
  p *= scale; vec2 g = floor(p), q = fract(p) - 0.5;
  vec3 r = hash3(vec3(g, f)); if (r.x > share) return vec3(0.0);
  float m = r.x / share, big = pow(m, 9.0);
  float l = smoothstep(0.07 + big * 0.09, 0.0, length(q - (r.yz - 0.5) * 0.7));
  float tw = 0.75 + 0.25 * sin(uTime * (1.5 + r.y * 3.0) + r.z * 40.0);
  return mix(vec3(0.75, 0.85, 1.25), vec3(1.2, 0.95, 0.72), fract(r.y * 13.7)) * l * l * (0.18 + 2.6 * big) * tw;
}
void main(){
  vec3 d = normalize(vDir); float h = d.y;
  vec3 col = skyBase(d);
  if (uStars > 0.01 && h > -0.02) {
    float lift = smoothstep(0.0, 0.22, h) * uStars;
    float bd = dot(d, normalize(vec3(0.45, 0.3, 0.84))), band = exp(-bd * bd * 11.0);
    float dust = fbm(d.xz * 3.1 + d.y * 2.0), fine = fbm(d.zx * 9.0 - d.y * 5.0);
    col += (stars(d, 62.0, 0.32) + stars(d.zxy, 120.0, 0.22 + band * 0.35) * 0.55) * lift;
    col += mix(vec3(0.03, 0.045, 0.1), vec3(0.085, 0.08, 0.13), fine) * band * smoothstep(0.3, 0.75, dust * 0.6 + fine * 0.5) * lift * 1.1;
    // the moon: a lit ball with its seas, and the glow around it
    float md = max(dot(d, uMoonDir), 0.0);
    col += vec3(0.42, 0.52, 0.8) * (pow(md, 700.0) * 0.5 + pow(md, 60.0) * 0.12) * uStars;
    if (md > 0.99) {
      vec3 mx = normalize(cross(vec3(0.0, 1.0, 0.0), uMoonDir)), my = cross(uMoonDir, mx);
      vec2 q = vec2(dot(d, mx), dot(d, my)) / 0.034; float r2 = dot(q, q);
      if (r2 < 1.0) {
        vec3 n = vec3(q, sqrt(1.0 - r2)); float lit = smoothstep(-0.12, 0.35, dot(n, normalize(vec3(-0.62, 0.3, 0.55))));
        float sea = smoothstep(0.42, 0.62, fbm(q * 1.5 + n.z + 4.0)), pit = fbm(q * 6.0 + 11.0);
        vec3 mc = mix(vec3(1.5, 1.52, 1.5), vec3(0.72, 0.78, 0.9), sea) * (0.8 + 0.4 * pit) * (0.05 + 0.95 * lit);
        col = mix(col, mc, smoothstep(1.0, 0.93, r2) * uStars);
      }
    }
  }
  // Ersilia's orchard: three little ripe moons beside the great one
  if (uOrto > 0.01 && uStars > 0.01) { vec3 ox = normalize(cross(vec3(0.0, 1.0, 0.0), uMoonDir)), oy = cross(uMoonDir, ox);
    for (int i = 0; i < 3; i++) { float fi = float(i), an = 0.5 + fi * 1.35 + uTime * 0.004; vec3 c = normalize(uMoonDir + (ox * cos(an) + oy * sin(an)) * (0.075 + fi * 0.026)); float rr = 0.0088 - fi * 0.0018; vec2 q = vec2(dot(d, ox) - dot(c, ox), dot(d, oy) - dot(c, oy)) / rr; float r2 = dot(q, q); if (dot(d, uMoonDir) > 0.5) { col += vec3(0.9, 0.66, 0.3) * exp(-r2 * 0.16) * 0.10 * uStars * uOrto; if (r2 < 1.0) { vec3 n = vec3(q, sqrt(1.0 - r2)); vec3 mc = vec3(1.5, 1.22, 0.62) * (0.8 + 0.35 * fbm(q * 1.8 + fi * 7.0)) * (0.15 + 0.85 * smoothstep(-0.2, 0.5, dot(n, normalize(vec3(-0.62, 0.3, 0.55))))); col = mix(col, mc, smoothstep(1.0, 0.8, r2) * uStars * uOrto); } } } }
  // the sun
  float sd = dot(d, uSunDir);
  col += uSunColor * smoothstep(0.99962, 0.99978, sd) * 16.0 * smoothstep(-0.02, 0.01, h);
  // high thin veils, combed by the wind
  if (h > 0.02) {
    vec2 q = d.xz / (h + 0.42); q += (texture2D(uCloudTex, q * 0.16).rg - 0.5) * 0.7;
    float v = texture2D(uCloudTex, vec2(q.x * 0.11 + q.y * 0.05 + uTime * 0.0005, q.y * 0.42 - q.x * 0.12)).r * 0.65 + texture2D(uCloudTex, vec2(q.x * 0.33, q.y * 1.7)).r * 0.35;
    v = smoothstep(0.47, 0.8, v) * smoothstep(0.03, 0.4, h) * uVeil;
    col = mix(col, uCloudSun * 0.55 + uCloudAmb * 0.45, v);
  }
  col = skyClouds(d, col);
  col = mix(col, uBottom, smoothstep(0.0, -0.05, h));
  gl_FragColor = vec4(col, 1.0);
}`;

// the light of the valley across the day. Colours: top of the sky, horizon, sun or moon and its strength, light from the
// sky and from the ground and their strength, colour of the air, of the air towards the sun, light bounced from the sunny
// side and its strength, sunlit clouds, shaded clouds, morning mist
const NAMES = ['top', 'horizon', 'sun', 'sunI', 'hs', 'hg', 'hi', 'fog', 'air', 'fill', 'fillI', 'cloud', 'cshade', 'mist'];
const KEYS = [
  [0.00, '#060c22', '#1b2a50', '#a3b8ff', 0.95, '#465c9c', '#20263a', 1.15, '#17213f', '#2a3a62', '#3c4c80', 0.30, '#6f83bd', '#10172f', 0.10],
  [0.20, '#0b1532', '#2a3560', '#a3b8ff', 0.80, '#465c9c', '#20263a', 1.10, '#232c4e', '#3a4570', '#3c4c80', 0.30, '#6f83bd', '#171d38', 0.35],
  [0.25, '#3f5f9e', '#f2b48a', '#ffa865', 1.50, '#97a4d6', '#6e5748', 1.35, '#cfa28f', '#ffc084', '#ffb98a', 0.55, '#ffb184', '#77709c', 1.00],
  [0.32, '#3a78c8', '#bcd6ea', '#ffdfb2', 3.40, '#a6c6f0', '#7a6c4c', 1.18, '#b4cbde', '#ffe2b8', '#ffeccb', 0.50, '#fff0da', '#8ea6cb', 0.12],
  [0.50, '#2b6ac6', '#a8cdec', '#fff2dd', 3.60, '#a9ccf6', '#7d7350', 1.20, '#a6c6e2', '#eeeadb', '#f4efdc', 0.40, '#ffffff', '#8cadd8', 0.00],
  [0.67, '#3468b8', '#d2d8d6', '#ffd08c', 3.60, '#a4bee6', '#806844', 1.10, '#c2cbce', '#ffd89a', '#ffdca6', 0.60, '#ffe6c0', '#8c9fc4', 0.02],
  [0.72, '#355a9f', '#f0c596', '#ffb05e', 3.10, '#9da8d2', '#785a40', 1.05, '#d9b69a', '#ffbe74', '#ffc68a', 0.65, '#ffc890', '#8683aa', 0.10],
  [0.75, '#2a3e80', '#f29560', '#ff8a45', 2.20, '#8883bd', '#634840', 1.05, '#c68a76', '#ff9c5c', '#ff9c66', 0.60, '#ff9562', '#5f5380', 0.28],
  [0.775, '#17224e', '#83587c', '#c09ac0', 0.25, '#55609e', '#2c2a3c', 1.15, '#4f4870', '#8c6480', '#5a5480', 0.35, '#7c6392', '#2f2c50', 0.30],
  [0.81, '#0b1434', '#2a3462', '#a3b8ff', 0.80, '#465c9c', '#20263a', 1.12, '#212a4c', '#34406c', '#3c4c80', 0.30, '#6f83bd', '#161c38', 0.18],
  [1.00, '#060c22', '#1b2a50', '#a3b8ff', 0.95, '#465c9c', '#20263a', 1.15, '#17213f', '#2a3a62', '#3c4c80', 0.30, '#6f83bd', '#10172f', 0.10],
].map((k) => k.map((v) => (typeof v === 'string' ? new THREE.Color(v) : v)));

export class Sky {
  constructor(scene, renderer) {
    this.renderer = renderer;
    this.scene = scene;
    this.clouds = new Clouds();
    this.uniforms = {
      uTop: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uBottom: { value: new THREE.Color('#2a3a28') },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunColor: { value: new THREE.Color() }, uMoonDir: { value: new THREE.Vector3() }, uGlowK: { value: 1 }, uOrto: { value: 0 },
      uTime: { value: 0 }, uStars: { value: 0 }, uVeil: { value: 0.3 }, uCloudSun: { value: new THREE.Color() }, uCloudAmb: { value: new THREE.Color() }, ...this.clouds.shared,
      uAirSun: ATMOS.uAirSun, uCloudTex: ATMOS.uCloudTex,
    };
    ATMOS.uCloudTex.value = this.clouds.cover;
    const mat = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: skyVert, fragmentShader: skyFrag, side: THREE.BackSide, depthWrite: false, fog: false });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), mat);
    this.dome.frustumCulled = false; this.dome.renderOrder = -10;
    scene.add(this.dome);

    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    const sc = this.sun.shadow.camera; sc.left = -42; sc.right = 42; sc.top = 42; sc.bottom = -42; sc.near = 1; sc.far = 260;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.04;
    scene.add(this.sun); scene.add(this.sun.target);
    this.hemi = new THREE.HemisphereLight(0xb0d0f4, 0x6e6644, 0.8);
    scene.add(this.hemi);
    // light that bounces around: the side of things towards the sun is never as dark as the side away from it
    this.fill = new THREE.HemisphereLight(0xffffff, 0x000000, 0.4);
    scene.add(this.fill);
    this.fog = new THREE.Fog(0xb2cfe6, 70, 420);
    scene.fog = this.fog;
    this.time = 0.36; // morning
    this.speed = 1 / (60 * 10); // full day = 10 min
    this.sunDir = new THREE.Vector3();
    this.lightDir = new THREE.Vector3(0, 1, 0);
    this.tmp = {};
    this.transition = null;
    this.update(0, new THREE.Vector3());
  }
  orto(k) { this.uniforms.uOrto.value = k; }
  get isNight() { return this.time < 0.235 || this.time > 0.77; }
  get hour() { return (this.time * 24) % 24; }
  setShadowQuality(q) {
    const maxT = this.renderer?.capabilities?.maxTextureSize || 4096;
    const s = q === 'ultra' ? (maxT >= 8192 ? 8192 : 4096) : q === 'alta' ? 4096 : q === 'media' ? 2048 : 1024; this.sun.shadow.mapSize.set(s, s);
    // ultra: wider shadowed area around Arin and still sharper texels
    const h = this.shadowHalf = q === 'ultra' ? 64 : 42; const sc = this.sun.shadow.camera; sc.left = -h; sc.right = h; sc.top = h; sc.bottom = -h; sc.updateProjectionMatrix();
    if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; }
    this.clouds.setRes(q === 'ultra' ? 1024 : q === 'alta' ? 768 : q === 'media' ? 512 : 384);
  }
  // fast-forward to a target time (used by the sun song)
  goTo(target, dur = 4) { this.transition = { from: this.time, to: target < this.time ? target + 1 : target, t: 0, dur }; }
  sample(t) {
    let a = KEYS[0], b = KEYS[KEYS.length - 1];
    for (let i = 0; i < KEYS.length - 1; i++) if (t >= KEYS[i][0] && t <= KEYS[i + 1][0]) { a = KEYS[i]; b = KEYS[i + 1]; break; }
    const k = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
    const s = smoothstep(0, 1, k);
    const o = this.tmp;
    for (let i = 0; i < NAMES.length; i++) {
      const va = a[i + 1], vb = b[i + 1];
      if (typeof va === 'number') o[NAMES[i]] = va + (vb - va) * s;
      else { o[NAMES[i]] = o[NAMES[i]] || new THREE.Color(); o[NAMES[i]].copy(va).lerp(vb, s); }
    }
    return o;
  }
  update(dt, focus, frozen = false) {
    if (this.transition) {
      const tr = this.transition; tr.t += dt / tr.dur;
      const k = smoothstep(0, 1, Math.min(1, tr.t));
      this.time = (tr.from + (tr.to - tr.from) * k) % 1;
      if (tr.t >= 1) this.transition = null;
    } else if (!frozen) this.time = (this.time + dt * this.speed) % 1;
    const t = this.time;
    const o = this.sample(t);
    const ang = (t - 0.25) * Math.PI * 2;
    const sunDir = this.sunDir.set(Math.cos(ang) * 0.85, Math.sin(ang), this.sunZ ?? 0.45).normalize();
    const moonDir = (this.moonDir || (this.moonDir = new THREE.Vector3())).set(-sunDir.x, Math.max(0.12, -sunDir.y * 0.8 + 0.1), -0.62).normalize();
    const u = this.uniforms;
    u.uTop.value.copy(o.top); u.uHorizon.value.copy(o.horizon); u.uSunColor.value.copy(o.sun);
    u.uSunDir.value.copy(sunDir); u.uMoonDir.value.copy(moonDir);
    u.uGlowK.value = smoothstep(-0.16, 0.02, sunDir.y);
    u.uStars.value = Math.min(1, smoothstep(0.245, 0.205, t) + smoothstep(0.765, 0.81, t));
    u.uBottom.value.copy(o.fog).multiplyScalar(0.75);
    u.uTime.value += dt;
    // light from the sun by day, from the moon by night. The sun keeps lighting the valley until it touches the
    // mountains, and never comes from lower than some degrees, or its shadows would cover everything
    const day = t > 0.238 && t < 0.768;
    const ld = this.lightDir;
    if (day) ld.set(sunDir.x, Math.max(sunDir.y, 0.13), sunDir.z).normalize(); else ld.set(moonDir.x, Math.max(moonDir.y, 0.3), moonDir.z).normalize();
    this.sun.color.copy(o.sun);
    this.sun.intensity = o.sunI * (day ? smoothstep(0.238, 0.256, t) * smoothstep(0.768, 0.754, t) : t > 0.5 ? smoothstep(0.77, 0.81, t) : smoothstep(0.236, 0.2, t));
    this.hemi.color.copy(o.hs); this.hemi.groundColor.copy(o.hg); this.hemi.intensity = o.hi;
    this.fill.color.copy(o.fill); this.fill.intensity = o.fillI; this.fill.position.set(ld.x, 0.25, ld.z).normalize();
    this.fog.color.copy(o.fog);
    // weather: overcast sky, dimmer light, closer fog; lightning flashes
    const w = this.weather || 0, lt = this.lightning || 0;
    const A = ATMOS.uAirP.value, cs = u.uCloudSun.value.copy(o.cloud), ca = u.uCloudAmb.value.copy(o.cshade);
    ATMOS.uAirSun.value.copy(o.air); ATMOS.uAirDir.value.copy(day ? sunDir : moonDir);
    if (w > 0.001) {
      const night = this.isNight, C = this.wc || (this.wc = { a: new THREE.Color(), b: new THREE.Color() });
      C.a.set(night ? '#141926' : '#66717e'); u.uTop.value.lerp(C.a, w * 0.85);
      C.b.set(night ? '#232a3a' : '#98a3ad'); u.uHorizon.value.lerp(C.b, w * 0.8); this.fog.color.lerp(C.b, w * 0.85); ATMOS.uAirSun.value.lerp(C.b, w * 0.9);
      C.a.set(night ? '#2a3040' : '#a9b2ba'); cs.lerp(C.a, w * 0.85);
      C.b.set(night ? '#12161f' : '#59636e'); ca.lerp(C.b, w * 0.85);
      u.uSunColor.value.multiplyScalar(1 - w * 0.9);
      this.sun.intensity *= 1 - w * 0.72; this.hemi.intensity *= 1 - w * 0.12; this.fill.intensity *= 1 - w * 0.7;
    }
    cs.multiplyScalar(this.isNight ? 0.9 : 1.45);
    this.fog.near = 70 - w * 45; this.fog.far = 420 - w * 260;
    if (lt > 0.001) { this.hemi.intensity += lt * 4; u.uTop.value.lerp(new THREE.Color('#c8d4ff'), lt * 0.5); u.uHorizon.value.lerp(new THREE.Color('#e0e8ff'), lt * 0.5); cs.lerp(new THREE.Color('#e0e8ff'), lt * 0.6); this.fog.color.lerp(new THREE.Color('#9aa8c8'), lt * 0.4); }
    A.set(1, 0.011 * o.mist * (1 - w), 3.2, 3.5);
    // the shadows of the clouds slide over the valley (under a closed sky there are none)
    const P = ATMOS.uCloudP.value; P.x += dt * 2.6; P.y += dt * 1.1; P.w = (day ? 0.5 : 0.2) * (1 - w);
    u.uVeil.value = 0.34 * (1 - w);
    this.clouds.update(dt, ld, 0.42 + w * 0.5);
    // shadow camera follows focus, snapped to texel grid
    const size = 2 * (this.shadowHalf || 42) / this.sun.shadow.mapSize.x;
    const fx = Math.round(focus.x / size) * size, fz = Math.round(focus.z / size) * size;
    this.sun.target.position.set(fx, focus.y, fz);
    this.sun.position.set(fx + ld.x * 120, focus.y + ld.y * 120, fz + ld.z * 120);
    this.dome.position.copy(focus);
  }
  // just before a frame is drawn: the clouds go on taking shape
  prepare(renderer) { this.clouds.render(renderer); }
}
