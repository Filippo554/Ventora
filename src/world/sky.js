import * as THREE from 'three';
import { smoothstep } from '../engine/noise.js';

const skyVert = `
varying vec3 vDir;
void main(){
  vDir = normalize(position);
  vec4 p = modelViewMatrix * vec4(position,1.0);
  gl_Position = projectionMatrix * p;
  gl_Position.z = gl_Position.w; // at far plane
}`;
const skyFrag = `
uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uBottom; uniform vec3 uSunDir; uniform vec3 uSunColor; uniform vec3 uMoonDir;
uniform float uTime; uniform float uStars; uniform float uCloud; uniform vec3 uCloudColor; uniform vec3 uCloudShade;
varying vec3 vDir;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x), u.y); }
float fbm(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<5;i++){ s+=a*noise(p); p*=2.03; a*=0.5; } return s; }
void main(){
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(uHorizon, uTop, pow(smoothstep(0.0, 0.6, h), 0.7));
  col = mix(col, uBottom, smoothstep(0.0, -0.2, h));
  // sun glow & disc
  float sd = max(dot(d, uSunDir), 0.0);
  col += uSunColor * (pow(sd, 8.0) * 0.35 + pow(sd, 64.0) * 0.6);
  col += uSunColor * smoothstep(0.9993, 0.9996, sd) * 8.0;
  // horizon haze toward sun
  col += uSunColor * 0.25 * pow(sd, 3.0) * (1.0 - smoothstep(0.0, 0.4, h));
  // moon
  float md = dot(d, uMoonDir);
  col += vec3(0.85,0.9,1.0) * smoothstep(0.99955, 0.9997, md) * 1.6 * uStars;
  col += vec3(0.3,0.4,0.6) * pow(max(md,0.0), 40.0) * 0.3 * uStars;
  // stars
  if (uStars > 0.01 && h > 0.0) {
    vec3 sp = d * 300.0;
    vec2 g = floor(sp.xz / (0.6 + h));
    float s = hash(g + floor(sp.y));
    float tw = 0.6 + 0.4 * sin(uTime * 3.0 + s * 50.0);
    col += vec3(smoothstep(0.996, 1.0, s)) * tw * uStars * smoothstep(0.0, 0.25, h) * 1.6;
    // milky band
    float band = exp(-pow(dot(d, normalize(vec3(0.3,0.2,1.0)))*3.5, 2.0));
    col += vec3(0.25,0.28,0.4) * band * fbm(d.xz*6.0) * uStars * 0.5 * smoothstep(0.0,0.3,h);
  }
  // clouds
  if (h > 0.0) {
    vec2 cp = d.xz / (h + 0.12) * 1.4 + vec2(uTime * 0.008, uTime * 0.003);
    float c = fbm(cp);
    c = smoothstep(0.6 - uCloud * 0.25, 0.95, c);
    float shade = fbm(cp * 1.6 + 3.0);
    vec3 cc = mix(uCloudColor, uCloudShade, shade * 0.8);
    cc += uSunColor * pow(sd, 6.0) * 0.6;
    col = mix(col, cc, c * smoothstep(0.0, 0.18, h) * 0.9);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

// colour keyframes across the day: [time, top, horizon, sunColor, sunIntensity, hemiSky, hemiGround, hemiInt, fog, cloud, cloudShade]
const KEYS = [
  [0.00, '#060b1e', '#18223e', '#8aa4ff', 0.28, '#3a4a7a', '#1b1d2a', 0.55, '#141c33', '#2b3250', '#151a2c'],
  [0.20, '#0d1430', '#2b2f52', '#8aa4ff', 0.25, '#3a4a7a', '#1b1d2a', 0.55, '#232842', '#383d5c', '#1f2236'],
  [0.25, '#3d5a9e', '#f0a372', '#ffb27a', 0.9, '#8a96c8', '#5a4a3a', 0.6, '#c89a86', '#ffd2b0', '#8a6a7a'],
  [0.32, '#4f86d6', '#bcd8ee', '#ffe4bd', 2.4, '#a8c8ee', '#6a6040', 0.75, '#b6cfe2', '#ffffff', '#a8b4c8'],
  [0.50, '#3f7fd8', '#b4d6f0', '#fff4e2', 3.0, '#b0d0f4', '#6e6644', 0.8, '#b2cfe6', '#ffffff', '#aab6ca'],
  [0.68, '#4a7cc8', '#c8d8e4', '#ffe0b0', 2.4, '#a8c4e4', '#6a5e40', 0.72, '#c0d2e0', '#fff8f0', '#a8aec0'],
  [0.75, '#2f3f84', '#f08860', '#ff9a5a', 0.95, '#8a80b8', '#5a4038', 0.6, '#c08070', '#ffb890', '#7a5068'],
  [0.80, '#0e1534', '#3a2f58', '#8aa4ff', 0.25, '#3a4a7a', '#1b1d2a', 0.55, '#262846', '#3a3a5c', '#1f2036'],
  [1.00, '#060b1e', '#18223e', '#8aa4ff', 0.28, '#3a4a7a', '#1b1d2a', 0.55, '#141c33', '#2b3250', '#151a2c'],
].map((k) => k.map((v) => (typeof v === 'string' ? new THREE.Color(v) : v)));

export class Sky {
  constructor(scene, renderer) {
    this.renderer = renderer;
    this.scene = scene;
    this.uniforms = {
      uTop: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uBottom: { value: new THREE.Color('#2a3a28') },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunColor: { value: new THREE.Color() }, uMoonDir: { value: new THREE.Vector3() },
      uTime: { value: 0 }, uStars: { value: 0 }, uCloud: { value: 0.5 }, uCloudColor: { value: new THREE.Color() }, uCloudShade: { value: new THREE.Color() },
    };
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
    this.fog = new THREE.Fog(0xb2cfe6, 70, 420);
    scene.fog = this.fog;
    this.time = 0.36; // morning
    this.speed = 1 / (60 * 10); // full day = 10 min
    this.sunDir = new THREE.Vector3();
    this.tmp = {};
    this.transition = null;
    this.update(0, new THREE.Vector3());
  }
  get isNight() { return this.time < 0.235 || this.time > 0.77; }
  get hour() { return (this.time * 24) % 24; }
  setShadowQuality(q) {
    const maxT = this.renderer?.capabilities?.maxTextureSize || 4096;
    const s = q === 'ultra' ? (maxT >= 8192 ? 8192 : 4096) : q === 'alta' ? 4096 : q === 'media' ? 2048 : 1024; this.sun.shadow.mapSize.set(s, s);
    // ultra: wider shadowed area around Arin and still sharper texels
    const h = this.shadowHalf = q === 'ultra' ? 64 : 42; const sc = this.sun.shadow.camera; sc.left = -h; sc.right = h; sc.top = h; sc.bottom = -h; sc.updateProjectionMatrix();
    if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; } }
  // fast-forward to a target time (used by the sun song)
  goTo(target, dur = 4) { this.transition = { from: this.time, to: target < this.time ? target + 1 : target, t: 0, dur }; }
  sample(t) {
    let a = KEYS[0], b = KEYS[KEYS.length - 1];
    for (let i = 0; i < KEYS.length - 1; i++) if (t >= KEYS[i][0] && t <= KEYS[i + 1][0]) { a = KEYS[i]; b = KEYS[i + 1]; break; }
    const k = (t - a[0]) / Math.max(1e-6, b[0] - a[0]);
    const s = smoothstep(0, 1, k);
    const o = this.tmp;
    const names = ['top', 'horizon', 'sun', 'sunI', 'hs', 'hg', 'hi', 'fog', 'cloud', 'cshade'];
    for (let i = 0; i < names.length; i++) {
      const va = a[i + 1], vb = b[i + 1];
      if (typeof va === 'number') o[names[i]] = va + (vb - va) * s;
      else { o[names[i]] = o[names[i]] || new THREE.Color(); o[names[i]].copy(va).lerp(vb, s); }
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
    const sunDir = this.sunDir.set(Math.cos(ang) * 0.85, Math.sin(ang), 0.45).normalize();
    const moonDir = new THREE.Vector3(-sunDir.x, -sunDir.y, -sunDir.z * 0.4).normalize();
    const u = this.uniforms;
    u.uTop.value.copy(o.top); u.uHorizon.value.copy(o.horizon); u.uSunColor.value.copy(o.sun);
    u.uSunDir.value.copy(sunDir); u.uMoonDir.value.copy(moonDir);
    u.uStars.value = smoothstep(0.24, 0.2, t) + smoothstep(0.76, 0.8, t);
    u.uCloudColor.value.copy(o.cloud); u.uCloudShade.value.copy(o.cshade);
    u.uBottom.value.copy(o.fog).multiplyScalar(0.6);
    u.uTime.value += dt;
    // light from sun by day, moon by night
    const day = sunDir.y > 0.02;
    const ld = day ? sunDir : moonDir;
    this.sun.color.copy(o.sun);
    this.sun.intensity = o.sunI * (day ? smoothstep(0.02, 0.12, sunDir.y) : smoothstep(0.02, 0.15, moonDir.y));
    if (!day) this.sun.intensity = Math.max(this.sun.intensity, 0.0) ;
    this.hemi.color.copy(o.hs); this.hemi.groundColor.copy(o.hg); this.hemi.intensity = o.hi;
    this.fog.color.copy(o.fog);
    // weather: overcast sky, dimmer light, closer fog; lightning flashes
    const w = this.weather || 0, lt = this.lightning || 0;
    if (w > 0.001) {
      const night = this.isNight, C = this.wc || (this.wc = { a: new THREE.Color(), b: new THREE.Color() });
      C.a.set(night ? '#161a22' : '#5f6873'); u.uTop.value.lerp(C.a, w * 0.8);
      C.b.set(night ? '#1e222a' : '#8a939c'); u.uHorizon.value.lerp(C.b, w * 0.75); this.fog.color.lerp(C.b, w * 0.8);
      u.uCloud.value = 0.5 + w * 0.5;
      C.a.set(night ? '#2a2e36' : '#8c949c'); u.uCloudColor.value.lerp(C.a, w * 0.85);
      C.b.set(night ? '#14161c' : '#3e454e'); u.uCloudShade.value.lerp(C.b, w * 0.85);
      u.uSunColor.value.multiplyScalar(1 - w * 0.8);
      this.sun.intensity *= 1 - w * 0.72; this.hemi.intensity *= 1 - w * 0.22;
    } else u.uCloud.value = 0.5;
    this.fog.near = 70 - w * 45; this.fog.far = 420 - w * 260;
    if (lt > 0.001) { this.hemi.intensity += lt * 2.2; u.uTop.value.lerp(new THREE.Color('#c8d4ff'), lt * 0.5); u.uHorizon.value.lerp(new THREE.Color('#e0e8ff'), lt * 0.5); this.fog.color.lerp(new THREE.Color('#9aa8c8'), lt * 0.4); }
    // shadow camera follows focus, snapped to texel grid
    const size = 2 * (this.shadowHalf || 42) / this.sun.shadow.mapSize.x;
    const fx = Math.round(focus.x / size) * size, fz = Math.round(focus.z / size) * size;
    this.sun.target.position.set(fx, focus.y, fz);
    this.sun.position.set(fx + ld.x * 120, focus.y + ld.y * 120, fz + ld.z * 120);
    this.dome.position.copy(focus);
    this.lightDir = ld;
  }
}
