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
  }
  get raining() { return this.w > 0.35; }
  // force a state (debug / scripted moments)
  set(state, instant = false) {
    this.state = state; this.target = state === 'clear' ? 0 : 1; this.storm = state === 'storm' ? 1 : 0;
    this.timer = state === 'clear' ? 200 + Math.random() * 200 : 90 + Math.random() * 120;
    if (instant) this.w = this.target;
  }
  update(dt, cam, active = true) {
    const g = this.g;
    if (g.mode === 'title') { this.w = 0; this.target = 0; this.storm = 0; this.state = 'clear'; }
    if (!this.enabled) { this.target = 0; this.storm = 0; }
    else if (active) {
      this.timer -= dt;
      if (this.timer <= 0) {
        if (this.state === 'clear') this.set(Math.random() < 0.3 ? 'storm' : 'rain');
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
    this.flash = Math.max(0, this.flash - dt * 5);
    if (this.storm && w > 0.7 && active) {
      this.nextBolt -= dt;
      if (this.nextBolt <= 0) {
        this.nextBolt = 7 + Math.random() * 16;
        this.flash = 1; this.flash2 = Math.random() < 0.6 ? 0.18 : 0;
        const near = Math.random();
        setTimeout(() => { if (g.level === g.overworld && g.mode !== 'title') g.audio.play('thunder', { near, pan: (Math.random() - 0.5) * 1.4 }); }, 300 + (1 - near) * 2600);
      }
    }
    if (this.flash2 > 0) { this.flash2 -= dt; if (this.flash2 <= 0) this.flash = Math.max(this.flash, 0.8); }
    this.sky.lightning = this.flash;
    g.audio.setRain(w, !active);
    // a few splashes around the player
    if (active && w > 0.4 && g.player && Math.random() < w * dt * 30) {
      const p = g.player.pos, x = p.x + (Math.random() - 0.5) * 14, z = p.z + (Math.random() - 0.5) * 14;
      const y = g.level.collision.heightAt(x, z, p.y + 6);
      if (y < -0.02 && g.level.ripples && Math.random() < 0.6) g.level.ripples.spawn(x, 0, z, 0.3 + Math.random() * 0.25, 0.7, 0.32);
      g.particles.emit({ x, y: Math.max(y, 0) + 0.03, z, count: 2, spread: 0.05, radial: 0.8, vy: 1.2, vyr: 0.8, color: '#e0ecf8', alpha: 0.5, alpha2: 0, size: 0.06, size1: 0.02, life: 0.25, gravity: 9 });
    }
  }
}
