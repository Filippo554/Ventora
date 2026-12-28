// Dynamic weather for the overworld: clear spells, showers and the occasional thunderstorm.
// Rain is a GPU-animated field of streaks that follows the camera; the sky, fog and lights
// are dimmed through Sky.weather, and the rain/thunder sounds come from the audio engine.
import * as THREE from 'three';

const N = 5200, BOX = 46, H = 26;
const rainVert = `
uniform float uTime; uniform vec3 uCam; uniform float uLen; uniform vec2 uWind;
attribute float aEnd; attribute vec3 aSeed;
varying float vA;
void main(){
  float speed = 17.0 + aSeed.z * 6.0;
  vec3 p;
  p.y = ${H.toFixed(1)} - mod(uTime * speed + aSeed.y * ${H.toFixed(1)}, ${H.toFixed(1)});
  p.x = mod(aSeed.x * ${BOX.toFixed(1)} - uCam.x + uWind.x * p.y * 0.04, ${BOX.toFixed(1)}) - ${(BOX / 2).toFixed(1)};
  p.z = mod(fract(aSeed.x * 7.13 + aSeed.z * 3.7) * ${BOX.toFixed(1)} - uCam.z + uWind.y * p.y * 0.04, ${BOX.toFixed(1)}) - ${(BOX / 2).toFixed(1)};
  vec3 w = vec3(uCam.x + p.x, uCam.y - 8.0 + p.y, uCam.z + p.z);
  // the tail end of each streak trails up-wind
  w += aEnd * vec3(-uWind.x * 0.03, uLen, -uWind.y * 0.03);
  vA = (1.0 - aEnd * 0.85) * smoothstep(0.0, 4.0, p.y) * smoothstep(${H.toFixed(1)}, ${(H - 5).toFixed(1)}, p.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
}`;
const rainFrag = `
uniform float uOpacity; uniform vec3 uColor; varying float vA;
void main(){ gl_FragColor = vec4(uColor, vA * uOpacity); }`;

// Rainbow after a shower: a primary bow at 42° around the anti-solar point (red outside, violet inside),
// a fainter secondary bow at 51° with the colours reversed, and the brighter sky inside the primary.
// Drawn on a huge camera-facing quad far away, so hills and mountains hide its feet.
const bowVert = `
varying vec3 vW;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const bowFrag = `
uniform vec3 uCam; uniform vec3 uAnti; uniform float uA;
varying vec3 vW;
vec3 spectrum(float t){ // 0 = violet (inner edge) .. 1 = red (outer edge)
  return clamp(vec3(1.6 * t - 0.45, 1.25 - abs(t - 0.52) * 2.6, 1.2 - t * 2.0) + vec3(0.18 * (1.0 - t), 0.0, 0.0), 0.0, 1.0);
}
void main(){
  vec3 d = normalize(vW - uCam);
  float ang = degrees(acos(clamp(dot(d, uAnti), -1.0, 1.0)));
  float t1 = (ang - 40.4) / 2.3, t2 = (53.4 - ang) / 2.8;
  vec3 c = vec3(0.0); float a = 0.0;
  if (t1 > 0.0 && t1 < 1.0) { float e = smoothstep(0.0, 0.16, t1) * smoothstep(1.0, 0.8, t1); c += spectrum(t1) * e; a += e; }
  if (t2 > 0.0 && t2 < 1.0) { float e = 0.32 * smoothstep(0.0, 0.2, t2) * smoothstep(1.0, 0.8, t2); c += spectrum(t2) * e; a += e; }
  float inside = 0.07 * smoothstep(40.6, 30.0, ang) * smoothstep(8.0, 30.0, ang);
  c += vec3(inside); a += inside;
  float up = smoothstep(-0.02, 0.06, d.y); // nothing below the horizon line
  gl_FragColor = vec4(c * uA * up, 1.0);
}`;

export class Weather {
  constructor(game, scene, sky) {
    this.g = game; this.sky = sky; this.scene = scene;
    this.state = 'clear'; this.w = 0; this.target = 0; this.storm = 0; this.timer = 150 + Math.random() * 120;
    this.flash = 0; this.nextBolt = 8; this.enabled = true;
    const pos = new Float32Array(N * 2 * 3), end = new Float32Array(N * 2), seed = new Float32Array(N * 2 * 3);
    for (let i = 0; i < N; i++) {
      const a = Math.random(), b = Math.random(), c = Math.random();
      for (let k = 0; k < 2; k++) { end[i * 2 + k] = k; seed.set([a, b, c], (i * 2 + k) * 3); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aEnd', new THREE.BufferAttribute(end, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 3));
    this.uniforms = { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uLen: { value: 0.55 }, uWind: { value: new THREE.Vector2(3, 1) }, uOpacity: { value: 0 }, uColor: { value: new THREE.Color('#c8d4e0') } };
    this.mesh = new THREE.LineSegments(geo, new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: rainVert, fragmentShader: rainFrag, transparent: true, depthWrite: false, fog: false }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; this.mesh.visible = false;
    scene.add(this.mesh);
    // rainbow
    this.bowU = { uCam: { value: new THREE.Vector3() }, uAnti: { value: new THREE.Vector3(0, -1, 0) }, uA: { value: 0 } };
    this.bow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: this.bowU, vertexShader: bowVert, fragmentShader: bowFrag, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.bow.frustumCulled = false; this.bow.renderOrder = 4; this.bow.visible = false; this.bow.scale.setScalar(1500);
    scene.add(this.bow);
    this.bowT = -1; this.bowArmed = false; this.bowA = 0;
  }
  // 0..1 strength of the rainbow right now (also used by the achievement)
  get rainbow() { return this.bowA; }
  get raining() { return this.w > 0.35; }
  // force a state (debug / scripted moments)
  set(state, instant = false) {
    if (state === 'clear' && this.state !== 'clear' && !instant && this.w > 0.5) this.bowArmed = true;
    if (state !== 'clear') { this.bowArmed = false; if (this.bowT >= 0) this.bowT = Math.max(this.bowT, 70); }
    this.state = state; this.target = state === 'clear' ? 0 : 1; this.storm = state === 'storm' ? 1 : 0;
    this.timer = state === 'clear' ? 200 + Math.random() * 200 : 90 + Math.random() * 120;
    if (instant) this.w = this.target;
  }
  updateBow(dt, cam, active) {
    const sun = this.sky.sunDir, low = sun.y > 0.03 && sun.y < 0.62;
    if (this.bowArmed && this.w < 0.45 && low) { this.bowArmed = false; this.bowT = 0; }
    if (this.bowT >= 0) { this.bowT += dt; if (this.bowT > 95 || !this.enabled) this.bowT = -1; }
    const env = this.bowT < 0 ? 0 : Math.min(1, this.bowT / 12) * Math.min(1, (95 - this.bowT) / 25);
    const sunK = Math.min(1, (sun.y - 0.03) / 0.06) * Math.min(1, (0.62 - sun.y) / 0.08);
    const target = env * Math.max(0, sunK) * (1 - Math.min(1, this.w * 2.2)) * (this.g.mode === 'title' ? 0 : 1);
    this.bowA += (target - this.bowA) * Math.min(1, dt * 1.5);
    const vis = this.bowA > 0.005 && active;
    this.bow.visible = vis; if (!vis) return;
    const U = this.bowU; U.uCam.value.copy(cam.position); U.uAnti.value.copy(sun).multiplyScalar(-1); U.uA.value = this.bowA * 0.5;
    this.bow.position.copy(cam.position).addScaledVector(U.uAnti.value, 600); this.bow.lookAt(cam.position);
    if (this.bowA > 0.25 && this.g.save && this.g.mode === 'play' && !this.g.save.flags.rainbow) this.g.save.flags.rainbow = true;
  }
  update(dt, cam, active = true) {
    const g = this.g;
    if (g.mode === 'title') { this.w = 0; this.target = 0; this.storm = 0; this.state = 'clear'; }
    const winter = g.overworld && g.overworld.winter && g.overworld.winter.on;
    if (!this.enabled || winter) { this.target = 0; this.storm = 0; this.state = 'clear'; this.timer = Math.max(this.timer, 60); }
    else if (active) {
      this.timer -= dt;
      if (this.timer <= 0) {
        // the first hour stays fair: no rain or storm until the first temple is open
        if (this.state === 'clear' && g.save && !g.save.flags.templeOpen) this.timer = 60;
        else if (this.state === 'clear') this.set(Math.random() < 0.3 ? 'storm' : 'rain');
        else this.set('clear');
      }
    }
    this.w += Math.sign(this.target - this.w) * Math.min(Math.abs(this.target - this.w), dt / 14);
    const w = this.w;
    this.sky.weather = w; this.sky.storm = this.storm * w;
    this.mesh.visible = w > 0.02;
    const u = this.uniforms;
    u.uTime.value += dt; u.uCam.value.copy(cam.position);
    u.uOpacity.value = Math.min(1, w * 1.2) * (this.sky.isNight ? 0.35 : 0.55);
    u.uColor.value.set(this.sky.isNight ? '#8090a8' : '#d4dee8');
    u.uWind.value.set(3 + this.storm * 4, 1 + this.storm * 2);
    // lightning
    this.flash = Math.max(0, this.flash - dt * (g.settings.flashes === 'soft' ? 1.6 : 5));
    if (this.storm && w > 0.7 && active) {
      this.nextBolt -= dt;
      if (this.nextBolt <= 0) {
        this.nextBolt = 7 + Math.random() * 16;
        // soft flashes: one dim glow, never the double strobe
        const soft = g.settings.flashes === 'soft';
        this.flash = soft ? 0.35 : 1; this.flash2 = !soft && Math.random() < 0.6 ? 0.18 : 0;
        const near = Math.random();
        setTimeout(() => { if (g.level === g.overworld && g.mode !== 'title') g.audio.play('thunder', { near, pan: (Math.random() - 0.5) * 1.4 }); }, 300 + (1 - near) * 2600);
      }
    }
    if (this.flash2 > 0) { this.flash2 -= dt; if (this.flash2 <= 0) this.flash = Math.max(this.flash, 0.8); }
    this.sky.lightning = this.flash;
    g.audio.setRain(w, !active);
    this.updateBow(dt, cam, active);
    // a few splashes around the player
    if (active && w > 0.4 && g.player && Math.random() < w * dt * 30) {
      const p = g.player.pos, x = p.x + (Math.random() - 0.5) * 14, z = p.z + (Math.random() - 0.5) * 14;
      const y = g.level.collision.heightAt(x, z, p.y + 6);
      if (y < -0.02 && g.level.ripples && Math.random() < 0.6) g.level.ripples.spawn(x, 0, z, 0.3 + Math.random() * 0.25, 0.7, 0.32);
      g.particles.emit({ x, y: Math.max(y, 0) + 0.03, z, count: 2, spread: 0.05, radial: 0.8, vy: 1.2, vyr: 0.8, color: '#e0ecf8', alpha: 0.5, alpha2: 0, size: 0.06, size1: 0.02, life: 0.25, gravity: 9 });
    }
  }
}
