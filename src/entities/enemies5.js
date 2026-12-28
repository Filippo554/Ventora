// The Silence and its shades. The Silence is as old as the valley: it lives between one note and the next, and nobody has
// ever made room for it. So one night it takes all the music away.
import * as THREE from 'three';
import { Enemy } from './enemies.js';
import { mat, sphere } from './character.js';
import { VLight } from '../engine/vlights.js';
import { damp, dampAngle, clamp, lerp, smoothstep } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { Fireball } from './projectiles.js';
import { Shock } from './enemies4.js';

const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const TAU = Math.PI * 2;
const lathe = (P, n = 48, m = 0) => new THREE.LatheGeometry(m ? new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x, y, 0))).getPoints(m).map((q) => new THREE.Vector2(Math.max(0.001, q.x), q.y)) : P.map(([x, y]) => new THREE.Vector2(x, y)), n);

// cloth that hangs in still air: folds, a slow wave that grows towards the hem, a torn edge that melts into nothing
function shroud(U, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: o.color || '#17151f', roughness: 0.92, side: THREE.DoubleSide, emissive: '#000000' });
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = U.uT; s.uniforms.uRim = U.uRim; s.uniforms.uFade = U.uFade; s.uniforms.uHit = U.uHit; if (o.stave) s.uniforms.uV = U.uV;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float uT; varying float vH; varying float vA;
      // the folds: how far the cloth stands out at angle a and height h, and how fast that changes around the body
      float fold(float a, float h, float k){ float ph = sin(h * 5.0 + uT * 0.7) * 0.8, w = a * FF + ph; return (sin(w) + 0.35 * sin(w * 2.0 + 1.3)) * (0.022 + 0.075 * k) + sin(a * 3.0 + uT * 1.1 - h * 4.0) * 0.09 * k * k; }`.replace(/FF/g, (o.folds || 11).toFixed(1))).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      { float a = atan(position.x, position.z), h = clamp(position.y / ${(o.h || 5).toFixed(2)}, 0.0, 1.0), k = 1.0 - h, d = (fold(a + 0.01, h, k) - fold(a - 0.01, h, k)) / 0.02; objectNormal = normalize(objectNormal - vec3(cos(a), 0.0, -sin(a)) * d); }`).replace('#include <begin_vertex>', `#include <begin_vertex>
      { float a = atan(position.x, position.z), h = clamp(position.y / ${(o.h || 5).toFixed(2)}, 0.0, 1.0), k = 1.0 - h; vH = h; vA = a;
        float f = fold(a, h, k);
        transformed.xz *= 1.0 + f; transformed.x += sin(uT * 0.9 + h * 3.0) * 0.16 * k * k * ${(o.sway || 1).toFixed(2)}; transformed.z += cos(uT * 0.7 + h * 2.6) * 0.16 * k * k * ${(o.sway || 1).toFixed(2)}; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uT; uniform float uFade; uniform float uHit; uniform vec3 uRim; varying float vH; varying float vA; ${o.stave ? 'uniform vec3 uV[4];' : ''}
      float hs(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float edge = 0.0;
        { float n = ns(vec2(sin(vA) * 4.0 + 5.0, vH * 7.0 - uT * 0.35)) * 0.6 + ns(vec2(cos(vA) * 9.0 + 11.0, vH * 16.0 - uT * 0.6)) * 0.4;
          if (vH < n * 0.24 - 0.02) discard; edge = smoothstep(0.09, 0.0, n * 0.98 + 0.01 - uFade) * step(0.01, uFade); if (n * 0.98 + 0.01 < uFade) discard; }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float rim = pow(1.0 - abs(dot(normalize(vViewPosition), normalize(normal))), 2.6); totalEmissiveRadiance += uRim * rim * (0.35 + 0.65 * vH) + vec3(uHit) + uRim * edge * 1.6; ${o.stave ? `
          // a stave embroidered along the hem of the cape: silver thread, until a verse sets one of its lines alight
          for (int i = 0; i < 4; i++) { float y = 0.392 + float(i) * 0.026 + sin(vA * 3.0) * 0.004, l = smoothstep(0.0042, 0.0016, abs(vH - y)); totalEmissiveRadiance += (vec3(0.16, 0.165, 0.2) + uV[i]) * l; } float nt = fract(vA * 2.8648), nl = floor(vA * 2.8648), ny = 0.392 + mod(nl * 3.0, 4.0) * 0.026; vec2 q = vec2((nt - 0.5) * 0.9, (vH - ny) * 13.0); float dot0 = smoothstep(0.17, 0.12, length(q * vec2(1.0, 1.35))) + smoothstep(0.03, 0.015, abs(q.x - 0.135)) * step(0.0, q.y) * step(q.y, 0.95); totalEmissiveRadiance += vec3(0.2, 0.205, 0.25) * min(dot0, 1.0);` : ''} }`);
  };
  m.customProgramCacheKey = () => 'shroud' + !!o.stave + (o.h || 5) + (o.folds || 11) + (o.sway || 1); return m;
}
const uniforms = (rim) => ({ uT: { value: Math.random() * 20 }, uRim: { value: new THREE.Color(rim) }, uFade: { value: 0 }, uHit: { value: 0 }, uV: { value: [0, 1, 2, 3].map(() => new THREE.Color(0, 0, 0)) } });
const porcelain = () => new THREE.MeshPhysicalMaterial({ color: '#f2efe9', roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.2, emissive: '#c8d4ff', emissiveIntensity: 0.12 });
// a blank face: a long oval, a ridge for the nose, two closed eyes, no mouth
function mask(m, s = 1) {
  const g = new THREE.Group(), geo = new THREE.SphereGeometry(0.5, 48, 36, 0, TAU, 0, Math.PI * 0.62).rotateX(Math.PI / 2), P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const low = y < 0 ? 1 - Math.min(1, -y / 0.5) * 0.34 : 1; x *= 0.8 * low; y *= 1.28; z *= 0.62;
    const n = Math.exp(-(x * x) / 0.004) * smoothstep(0.24, -0.1, y) * smoothstep(-0.24, -0.1, y) * 0.075, e = Math.exp(-(Math.pow(Math.abs(x) - 0.17, 2) / 0.01 + Math.pow(y - 0.1, 2) / 0.006)) * -0.06; P.setXYZ(i, x, y, z + (z > 0 ? n + e : 0));
  }
  geo.computeVertexNormals(); const f = new THREE.Mesh(geo, m); f.castShadow = true; g.add(f); const ink = new THREE.MeshBasicMaterial({ color: '#15131c' }); g.userData.lids = [];
  for (const sx of [-1, 1]) { const t = new THREE.TorusGeometry(0.095, 0.0105, 8, 22, Math.PI * 0.8), l = new THREE.Mesh(t, ink); l.position.set(sx * 0.165, 0.135, 0.262); l.rotation.set(0.05, sx * 0.42, Math.PI + 0.32); g.add(l); g.userData.lids.push(l); }
  g.scale.setScalar(s); return g;
}

// ---------------------------------------------------------------- OMBRA MUTA
export class Ombra extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 3, radius: 0.6, height: 1.9, aggro: 30, drops: [['heart', 0.45], ['arrows', 0.35], ['gem', 0.4]], ...o });
    this.bestiaryId = 'ombra'; this.flying = true; this.deathColor = '#d8d4f0'; this.aimY = 1.25; this.arrowRadius = 0.8; this.ph = Math.random() * 6.28; this.wait = 1.2 + Math.random() * 1.6; this.side = Math.random() < 0.5 ? -1 : 1; this.fade = 1; this.y0 = this.pos.y; this.leash = o.leash;
    const U = this.U = uniforms('#8f88c8'), M = shroud(U, { h: 1.75, folds: 7, sway: 0.55 }); const B = this.body = new THREE.Group(); this.obj.add(B);
    const c = new THREE.Mesh(lathe([[0.62, 0], [0.5, 0.3], [0.36, 0.8], [0.3, 1.1], [0.25, 1.3], [0.27, 1.46], [0.235, 1.64], [0.12, 1.75], [0.001, 1.78]], 56, 26), M); c.castShadow = true; B.add(c);
    this.fm = porcelain(); this.face = mask(this.fm, 0.44); this.face.position.set(0, 1.47, 0.235); B.add(this.face);
    this.hands = [-1, 1].map((s) => { const h = new THREE.Group(); const p = sphere(0.085, this.fm); p.scale.set(0.8, 1.1, 0.5); h.add(p); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.017, 0.2, 7), this.fm); f.position.set((i - 1.5) * 0.034, -0.15, 0.01); f.rotation.x = Math.PI; h.add(f); } h.position.set(s * 0.46, 1.02, 0.2); B.add(h); return h; });
    this.setState('born'); this.obj.position.copy(this.pos);
  }
  hurt(d, info) { if (this.fade > 0.55 && this.state !== 'born') return false; const r = super.hurt(d, info); if (r && this.alive) { this.setState('reel'); this.game.audio.play('hush', { vol: 0.35, pitch: 1.7 }); } return r; }
  onGust(dir) { if (!this.alive) return; this.vel.addScaledVector(dir, 10); this.setState('reel'); }
  update(dt) {
    const g = this.game, p = this.player, U = this.U; U.uT.value += dt; this.t += dt; this.st += dt; this.invuln -= dt; this.flashT = Math.max(0, this.flashT - dt);
    if (!this.alive) { this.dying -= dt; U.uFade.value = clamp(1 - this.dying / 0.6, 0, 1); this.face.scale.setScalar(0.44 * clamp(this.dying / 0.5, 0.01, 1)); if (this.dying <= 0) { this.popDeath(); this.remove = true; } return; }
    const d = this.distToPlayer(), on = d < this.aggro && g.mode === 'play', a = this.angleToPlayer(), t = this.t + this.ph; let vx = 0, vz = 0, fade = 0, lean = 0, reach = 0;
    switch (this.state) {
      case 'born': fade = Math.max(0, 1 - this.st * 1.3); if (this.st > 0.9) this.setState('drift'); break;
      // half gone, it circles; steel goes through it
      case 'drift': { fade = 0.62; if (!on) { fade = 0.3; break; } const w = a + this.side * 1.35, r = clamp((d - 4.6) * 0.8, -1, 1); vx = Math.sin(w) * 2.8 + Math.sin(a) * r * 3.2; vz = Math.cos(w) * 2.8 + Math.cos(a) * r * 3.2; if (this.st > this.wait && d < 8) { this.setState('ready'); g.audio.play('hush', { vol: 0.5 }); } break; }
      case 'ready': fade = 0; lean = -0.35; reach = -0.5; if (this.st > 0.62) { this.setState('dash'); this.dir = a; this.hit = false; g.audio.play('dash', { pitch: 1.3, vol: 0.5 }); } break;
      case 'dash': fade = 0; lean = 0.5; reach = 1; vx = Math.sin(this.dir) * 11; vz = Math.cos(this.dir) * 11; if (!this.hit && d < 1.15 && Math.abs(p.pos.y - this.pos.y) < 1.8) { const r = g.damagePlayer(2, this.pos, { knock: 7 }); if (r) { this.hit = true; if (r === 'blocked') this.setState('reel'); } } if (this.st > 0.5) this.setState('rest'); break;
      case 'rest': fade = 0; lean = 0.15; if (this.st > 1.15) this.rest(); break;
      case 'reel': fade = 0; lean = -0.5; if (this.st > 0.75) this.rest(); break;
    }
    const kv = this.state === 'dash' ? 12 : 4; this.vel.x = damp(this.vel.x, vx, kv, dt) + this.knock.x * 0.6; this.vel.z = damp(this.vel.z, vz, kv, dt) + this.knock.z * 0.6; this.knock.set(0, 0, 0);
    const C = g.level.collision; let nx = this.pos.x + this.vel.x * dt, nz = this.pos.z + this.vel.z * dt; const L = this.leash; if (L) { const q = Math.hypot(nx - L[0], nz - L[1]); if (q > L[2]) { nx = L[0] + (nx - L[0]) / q * L[2]; nz = L[1] + (nz - L[1]) / q * L[2]; } }
    const r = C.resolve(nx, nz, 0.45, this.pos.y, 1.6, this); this.pos.x = r.x; this.pos.z = r.z; const h = C.heightAt(this.pos.x, this.pos.z, this.pos.y + 1.4); if (h > -40) this.y0 = damp(this.y0, h, 6, dt); this.pos.y = this.y0 + 0.12 + Math.sin(t * 1.9) * 0.07;
    if (this.state !== 'dash') this.yaw = dampAngle(this.yaw, a, 6, dt); this.fade = damp(this.fade, fade, 7, dt); U.uFade.value = this.fade; U.uHit.value = this.flashT > 0 ? 0.7 : 0; this.fm.transparent = this.fade > 0.02; this.fm.opacity = 1 - this.fade * 0.86; this.fm.emissiveIntensity = this.flashT > 0 ? 2 : this.state === 'ready' ? 0.5 + this.st * 1.6 : 0.12;
    this.lean = damp(this.lean || 0, lean, 9, dt); this.rch = damp(this.rch || 0, reach, 11, dt); this.body.rotation.x = this.lean; this.face.rotation.z = Math.sin(t * 1.3) * 0.12 + (this.state === 'ready' ? 0.3 * this.side : 0); this.hands.forEach((q, i) => { const s = i ? 1 : -1; q.position.set(s * (0.46 - Math.max(0, this.rch) * 0.2), 1.02 + Math.sin(t * 2 + i) * 0.05 + this.rch * 0.15, 0.2 + this.rch * 0.45); q.rotation.x = -this.rch * 1.4; });
    if (this.fade > 0.3 && rate(0.12, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y + 0.5 + Math.random(), z: this.pos.z, count: 1, spread: 0.3, velSpread: 0.2, vy: 0.4, color: '#8a86a8', color2: '#1a1824', alpha: 0.35, alpha2: 0, size: 0.25, size1: 0.6, life: 1.2, additive: false });
    this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw;
  }
  rest() { this.setState('drift'); this.wait = 1.3 + Math.random() * 1.8; this.side *= -1; }
}

// ---------------------------------------------------------------- things of the last hall
// a hush that falls from above: a ring on the floor, a breath, then a column of nothing
export class Hush {
  constructor(game, x, z, delay = 0.95) {
    this.game = game; this.alive = true; this.projectile = true; this.pos = v3(x, 0, z); this.T = delay; this.t = 0; this.obj = new THREE.Group(); this.obj.position.set(x, 0.05, z);
    const M = (o) => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, ...o }); this.ring = new THREE.Mesh(new THREE.RingGeometry(1.36, 1.5, 48).rotateX(-Math.PI / 2), M({ color: '#ffffff', opacity: 0.8 })); this.disc = new THREE.Mesh(new THREE.CircleGeometry(1.42, 48).rotateX(-Math.PI / 2), M({ color: '#0a0910', opacity: 0.5 })); this.disc.position.y = 0.01;
    this.col = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 16, 40, 1, true).translate(0, 8, 0), M({ color: '#08070d', opacity: 0 })); this.rim = new THREE.Mesh(new THREE.CylinderGeometry(1.44, 1.44, 16, 40, 1, true).translate(0, 8, 0), M({ color: '#cfc8ff', opacity: 0, blending: THREE.AdditiveBlending })); this.obj.add(this.disc, this.ring, this.col, this.rim);
  }
  update(dt) {
    this.t += dt; const g = this.game, k = this.t / this.T, p = g.player; if (k < 1) { this.disc.scale.setScalar(Math.max(0.01, k)); this.ring.material.opacity = 0.35 + 0.5 * Math.abs(Math.sin(this.t * 14 * k)); return; }
    const q = this.t - this.T; if (!this.fell) { this.fell = true; g.audio.play('hush', { pitch: 0.6, vol: 0.8 }); g.camRig.shake(0.1, 0.2); g.particles.dust(this.pos.x, 0.1, this.pos.z, 12, '#c8c4d8'); if (Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 1.6 && p.pos.y < 3) g.damagePlayer(2, this.pos, { knock: 6, blockable: false }); }
    const o = Math.max(0, 1 - q / 0.55); this.col.material.opacity = 0.9 * o; this.rim.material.opacity = 0.35 * o; this.col.scale.set(o * 0.6 + 0.4, 1, o * 0.6 + 0.4); this.ring.material.opacity = o; this.disc.material.opacity = 0.5 * o; if (q > 0.55) { this.remove = true; this.alive = false; }
  }
}
// a bell without a voice, hung in the void: an arrow gives it back
export class MuteBell {
  constructor(game, i, n, center, o = {}) {
    this.game = game; this.alive = true; this.i = i; this.a0 = i / n * TAU + 0.4; this.c = center; this.R = o.R || 10.5; this.pos = v3(); this.radius = 0.8; this.height = 1.4; this.aimY = 0; this.arrowRadius = 1.15; this.t = i * 1.7; this.rung = false; this.k = 0; const g = this.obj = new THREE.Group();
    this.m = new THREE.MeshStandardMaterial({ color: '#8a8894', metalness: 0.75, roughness: 0.38, emissive: '#ffd070', emissiveIntensity: 0 }); const b = new THREE.Mesh(lathe([[0.001, 0.62], [0.12, 0.62], [0.26, 0.54], [0.36, 0.3], [0.42, -0.05], [0.56, -0.42], [0.62, -0.5], [0.58, -0.54], [0.5, -0.44], [0.36, -0.05], [0.001, 0.45]], 36), this.m); b.castShadow = true; const s = this.sw = new THREE.Group(); s.add(b); const cl = sphere(0.12, this.m, 0, -0.5, 0); s.add(cl); const lp = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 8, 20), this.m); lp.position.y = 0.74; s.add(lp); g.add(s); this.light = new VLight('#ffd890', 0, 12, 1.5); g.add(this.light); this.place();
  }
  get targetable() { return !this.rung && this.k > 0.6; }
  place() { const a = this.a0 + this.t * 0.16; this.pos.set(this.c.x + Math.sin(a) * this.R, 4.6 + Math.sin(this.t * 0.9 + this.i) * 0.7 + (1 - this.k) * 9, this.c.z + Math.cos(a) * this.R); this.obj.position.copy(this.pos); }
  hurt(d, info) { if (this.rung || !info || (info.kind !== 'arrow' && info.kind !== 'gust')) return false; this.rung = true; this.swing = 1; const g = this.game; g.audio.play('bell', { pitch: [1, 1.19, 1.5][this.i % 3] }); g.particles.ring(this.pos.x, this.pos.y, this.pos.z, '#ffe2a0', 4, 40); g.particles.magic(this.pos.x, this.pos.y, this.pos.z, '#ffd880', 30); this.onRing && this.onRing(this); return 'soft'; }
  onGust() { this.hurt(1, { kind: 'gust' }); return 'stop'; }
  update(dt) { this.t += dt; this.k = clamp(this.k + (this.going ? -dt * 1.2 : dt * 0.8), 0, 1); if (this.going && this.k <= 0) { this.remove = true; this.alive = false; } this.swing = Math.max(0, (this.swing || 0) - dt * 0.35); this.sw.rotation.z = Math.sin(this.t * 7) * 0.55 * this.swing + Math.sin(this.t * 0.8) * 0.05; this.m.emissiveIntensity = damp(this.m.emissiveIntensity, this.rung ? 0.9 : 0, 5, dt); this.light.intensity = this.rung ? 7 : 0; this.place(); }
}

// ---------------------------------------------------------------- IL SILENZIO
export const PHASES = [
  { id: 'radici', color: '#8fe06a', hint: 'Rimanda indietro le note mute con lo scudo' }, { id: 'vento', color: '#b8c8ff', hint: 'Fai suonare le tre campane con l\'arco' },
  { id: 'maree', color: '#6fe8e4', hint: 'Quando si china ad ascoltare, aggancialo col rampino' }, { id: 'brace', color: '#ffa050', hint: 'Riaccendi i quattro bracieri con Favilla' },
];
const CHUNK = 8;
export class Silenzio extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: CHUNK * 4, radius: 1.5, height: 5.5, aggro: 99, drops: [], ...o }); this.bestiaryId = 'silenzio'; this.boss = true; this.noFling = true; this.title = 'Il Silenzio'; this.deathColor = '#ffffff'; this.aimY = 3.4; this.arrowRadius = 1.8; this.R = o.R || 16; this.hall = o.hall; this.c = v3(x, 0, z); this.pos.y = 0; this.yaw = 0; this.targetable = false; this.phase = 0; this.lift = 0; this.bow = 0; this.fade = 0; this.bells = []; this.shades = []; this.turn = 0;
    const boss = this; this.hand = { alive: true, pos: v3(), radius: 1, height: 1.2, aimY: 0, arrowRadius: 1.2, get targetable() { return !!boss.vic; }, hurt() { return boss.vic ? (boss.swat(), 'soft') : false; }, update() { boss.hands[0].getWorldPosition(this.pos); } };
    const U = this.U = uniforms('#6a64a8'), M = shroud(U, { h: 6, folds: 13 }), M2 = shroud(U, { h: 6, folds: 9, color: '#23202e', stave: true }), B = this.body = new THREE.Group(); this.obj.add(B); U.uRim.value.set('#7a74b8');
    const robe = new THREE.Mesh(lathe([[2.5, 0], [2.0, 0.7], [1.45, 1.8], [1.08, 2.9], [0.92, 3.7], [0.98, 4.3], [0.86, 4.75], [0.5, 5.02]], 120, 44), M), cape = new THREE.Mesh(lathe([[1.75, 2.1], [1.55, 2.8], [1.42, 3.6], [1.36, 4.2], [1.05, 4.72], [0.42, 5.1]], 120, 30), M2); robe.castShadow = cape.castShadow = true; B.add(robe, cape);
    // the hood, open at the front, and the tuning fork that crowns it: it has never been struck
    const H = this.head = new THREE.Group(); H.position.set(0, 5.15, 0.12); B.add(H); const hood = new THREE.Mesh(new THREE.SphereGeometry(0.86, 48, 32, Math.PI * 0.5 + 0.86, TAU - 1.72, 0, Math.PI * 0.8), new THREE.MeshStandardMaterial({ color: '#1c1a26', roughness: 0.9, side: THREE.DoubleSide })); hood.scale.set(0.86, 1.2, 1); hood.position.set(0, 0.32, -0.06); hood.castShadow = true; H.add(hood); this.hoodM = hood.material;
    this.fm = porcelain(); const F = this.face = mask(this.fm, 1.34); F.position.set(0, 0.24, 0.3); H.add(F); const silver = this.silver = new THREE.MeshStandardMaterial({ color: '#c8ccd8', metalness: 0.92, roughness: 0.2, emissive: '#a8b4ff', emissiveIntensity: 0.05 }), K = this.fork = new THREE.Group(); K.position.set(0, 1.28, -0.12); H.add(K);
    { const u = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.06, 12, 32, Math.PI), silver); u.rotation.z = Math.PI; u.position.y = 0.44; K.add(u); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.34, 14), silver); st.position.y = 0; K.add(st); this.tines = [-1, 1].map((s) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.35, 14).translate(0, 0.67, 0), silver); q.position.set(s * 0.36, 0.42, 0); q.castShadow = true; K.add(q); return q; }); }
    // cracks in the mask, one for every verse that goes back to the valley
    const crack = new THREE.MeshBasicMaterial({ color: '#fff2c8' }); this.cracks = [[[-0.2, 0.52], [-0.14, 0.36], [-0.19, 0.26], [-0.08, 0.12]], [[0.3, 0.2], [0.21, 0.12], [0.25, 0.0], [0.13, -0.12]], [[-0.28, -0.1], [-0.18, -0.14], [-0.15, -0.28], [-0.04, -0.34]], [[0.04, 0.6], [0.02, 0.42], [0.09, 0.3], [0.03, 0.18], [0.06, 0.02]]].map((L) => { const g = new THREE.Group(); for (let i = 0; i + 1 < L.length; i++) { const z = (q) => 0.31 * Math.sqrt(Math.max(0, 1 - (q[0] * q[0]) / 0.16 - (q[1] * q[1]) / 0.42)) + 0.006, a = v3(L[i][0], L[i][1], z(L[i])), b = v3(L[i + 1][0], L[i + 1][1], z(L[i + 1])), d = b.clone().sub(a), q = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, d.length() * 1.05, 6), crack); q.position.copy(a).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); g.add(q); } g.visible = false; F.add(g); return g; });
    // white gloves that float by themselves; the right one holds a broken baton
    this.hands = [-1, 1].map((s) => { const h = new THREE.Group(), gl = this.fm, p = sphere(0.34, gl); p.scale.set(0.95, 1.05, 0.45); p.castShadow = true; h.add(p); const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 10, 26).rotateX(Math.PI / 2), gl); cuff.position.y = -0.36; cuff.scale.z = 0.7; h.add(cuff); h.userData.f = []; for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set((i - 1.5) * 0.155, 0.28 - Math.abs(i - 1.5) * 0.045, 0); const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.24, 6, 12), gl); a.position.y = 0.13; f.add(a); const q = new THREE.Group(); q.position.y = 0.28; const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.2, 6, 12), gl); b.position.y = 0.1; q.add(b); f.add(q); a.castShadow = b.castShadow = true; h.add(f); h.userData.f.push([f, q]); } const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.24, 6, 12), gl); th.position.set(-s * 0.34, 0.02, 0.06); th.rotation.z = s * 0.9; h.add(th); this.obj.add(h); h.position.set(s * 2.2, 3, 0.8); h.userData.s = s; return h; });
    { const b = this.baton = new THREE.Group(), w = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.045, 1.5, 12).translate(0, 0.75, 0), new THREE.MeshStandardMaterial({ color: '#f4efe4', roughness: 0.4 })); b.add(w); this.tip = sphere(0.06, new THREE.MeshBasicMaterial({ color: '#cfc8ff' }), 0, 1.52, 0); b.add(this.tip); b.position.set(0, 0.25, 0.16); b.rotation.x = 0.5; this.hands[1].add(b); }
    this.light = new VLight('#b8b4ff', 5, 18, 1.4); this.light.position.set(0, 4.6, 1.6); B.add(this.light); this.setState('sleep');
  }
  get down() { return this.state === 'down'; }
  hookPoint(o) { return this.face.getWorldPosition(o); }
  hookOK() { return this.state === 'listen' && this.st > 0.35; }
  onHook() { this.topple('Il rampino lo tira giù!'); return 'reel'; }
  mouth() { return this.face.getWorldPosition(v3()); }
  hurt(d, info) {
    if (!this.alive || this.invuln > 0 || !this.targetable) return false; const g = this.game;
    if (!this.down) { if (info && info.kind === 'reflect' && this.phase === 0) { this.topple('La nota gli torna addosso!'); return true; } if (g.ui.tip) g.ui.tip('silenzio', '<b>Le lame passano attraverso il Silenzio.</b> Ogni strofa ha il suo modo di farsi sentire: leggi l\'obiettivo in basso.'); return 'blocked'; }
    if (info && info.kind === 'arrow') d = Math.min(d, 1); const fl = this.maxHp - CHUNK * (this.phase + 1); this.hp = Math.max(fl, this.hp - d); this.flashT = 0.14; this.invuln = 0.16; g.ui.bossBar(Math.max(0, this.hp / this.maxHp), this.title); g.audio.play('bell', { vol: 0.4, pitch: 1.8 + Math.random() * 0.3 }); const m = this.mouth(); g.particles.emit({ x: m.x, y: m.y, z: m.z, count: 14, velSpread: 3.4, vy: 1.5, color: '#ffffff', color2: PHASES[this.phase].color, size: 0.16, size1: 0.02, life: 0.6 }); if (this.hp <= fl) this.verse(); return true;
  }
  onGust() { return 'stop'; }
  topple(msg) { const g = this.game; if (this.down || !this.alive) return; this.clear(); this.setState('down'); g.audio.play('bell', { pitch: 0.5 }); g.audio.play('stomp', { pitch: 0.6 }); g.camRig.shake(0.35, 0.5); g.ui.toast(msg + ' Colpisci la maschera!', 1900); g.particles.ring(this.pos.x, 0.4, this.pos.z, PHASES[this.phase].color, 6, 60); if (this.hall) this.hall.dark = 0; }
  // a verse is free: a ring of the floor lights up, the valley takes back a colour
  verse() {
    const g = this.game, i = this.phase; if (g.silence) g.silence.reached = i + 1; this.clear(); this.targetable = false; this.cracks[i].visible = true; this.U.uV.value[i].set(PHASES[i].color).multiplyScalar(1.6); this.setState('verse'); g.audio.play('secret'); g.camRig.shake(0.3, 0.8); if (g.player.lockTarget === this) g.player.setLock(null); if (this.hall) this.hall.lightRing(i); const m = this.mouth(); g.particles.magic(m.x, m.y, m.z, PHASES[i].color, 90); g.audio.melody && g.audio.melody([[0, 2], [4, 3], [1, 2], [3, 4]][i], 0.5); for (let k = 0; k < 2; k++) g.spawnPickup('heart', v3(this.pos.x + (k ? 2.4 : -2.4), 0.6, this.pos.z + 2)); g.spawnPickup('arrows', v3(this.pos.x, 0.6, this.pos.z + 3));
  }
  clear() { for (const b of this.bells) b.going = true; this.bells = []; for (const s of this.shades) if (s.alive) s.die(); this.shades = []; }
  start(i) { const g = this.game; this.phase = i; this.targetable = true; this.turn = 0; this.lit = 0; g.ui.objective(PHASES[i].hint); this.setState(['float', 'veil', 'float', 'dark'][i]);
    if (i === 1) { for (let k = 0; k < 3; k++) { const b = new MuteBell(g, k, 3, this.c, { R: 11 }); b.onRing = () => { if (this.bells.length && this.bells.every((q) => q.rung)) this.topple('Le campane squarciano il velo!'); }; this.bells.push(b); g.addEntity(b); } if (g.save.arrows < 8) for (let k = 0; k < 2; k++) g.spawnPickup('arrows', v3(this.c.x + (k ? 5 : -5), 0.6, this.c.z + 5)); }
    if (i === 3 && this.hall) { this.hall.dark = 1; g.audio.play('hush', { pitch: 0.5 }); for (const b of this.hall.braziers) b.douse(); for (let k = 0; k < 2; k++) this.shade(k * Math.PI + 0.8); }
  }
  shade(a) { const g = this.game, e = new Ombra(g, this.c.x + Math.sin(a) * 8, this.c.z + Math.cos(a) * 8, { hp: 2, leash: [this.c.x, this.c.z, this.R - 1.5] }); e.minion = true; this.shades.push(e); g.addEntity(e); g.particles.death(e.pos.x, 1, e.pos.z, '#b8b0e8'); }
  shot(da = 0) { const g = this.game, p = g.player, a = this.tip.getWorldPosition(v3()), d = v3(p.pos.x, p.pos.y + 1, p.pos.z).sub(a).normalize().applyAxisAngle(v3(0, 1, 0), da); const f = new Fireball(g, a, d, this, { speed: 11.5, dmg: 2, color: new THREE.Color(0.05, 0.04, 0.1), trail: '#d8d0ff', trail2: '#2a2440' }); const h = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.035, 8, 28), new THREE.MeshBasicMaterial({ color: '#e8e2ff' })); f.obj.add(h); g.addEntity(f); }
  update(dt) {
    const g = this.game, p = this.player, U = this.U, t = (this.t += dt); this.st += dt; this.invuln -= dt; this.flashT = Math.max(0, this.flashT - dt); U.uT.value = t; const st = this.st, a = this.angleToPlayer(), d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z), i = this.phase, once = (k, at) => st >= at && st - dt < at && this[k] !== st;
    let lift = 0.35 + Math.sin(t * 1.1) * 0.22, bow = 0, fade = 0, turn = 2.4, glow = 0.12, tilt = 0, goX = this.c.x, goZ = this.c.z, sp = 1.4, L = [-2.1, 3.2 + Math.sin(t * 1.4) * 0.3, 0.7], Rr = [2.1, 3.3 + Math.sin(t * 1.4 + 1) * 0.3, 0.7], rotL = 0.15, rotR = -0.15, curl = 0.35, vib = 0;
    const orbit = (r, w) => { goX = this.c.x + Math.sin(t * w) * r; goZ = this.c.z + Math.cos(t * w) * r; };
    switch (this.state) {
      case 'sleep': bow = 0.35; lift = 0.2; turn = 0; curl = 0.9; break;
      case 'intro': { const k = clamp(st / 2.2, 0, 1); bow = 0.35 * (1 - k); lift = 0.4 + k * 0.6; if (st > 2.3 && st < 5) { Rr = [0.34, 4.55, 1.5]; rotR = 0; curl = 1.1; tilt = 0.08; } break; } // a finger to the lips it does not have
      // phase 1 (and between waves in phase 3): it conducts, and the notes it stole fly mute from the baton
      case 'float': { orbit(4.5, 0.32); if (st > (this.turn ? 1.5 : 1)) { this.turn++; this.setState(i === 2 ? (this.turn % 3 === 0 ? 'listen' : 'sweep') : this.turn % 3 === 0 ? 'slam' : 'cast'); this.n = 0; } break; }
      case 'cast': { orbit(4.5, 0.32); turn = 4; const T = 0.75, k = (st % T) / T, j = Math.floor(st / T); Rr = [1.9 + Math.sin(k * TAU) * 1.1, 4.4 + Math.cos(k * TAU) * 1.1, 1.8]; L = [-2.3, 4.1, 1.1]; glow = 0.4; if (j > this.n && j <= 3) { this.n = j; this.shot(j === 3 ? 0 : (j - 1.5) * 0.12); } if (st > T * 4) this.setState('float'); break; }
      case 'slam': { const k = st; L = Rr = null; const y = k < 0.8 ? lerp(3.2, 7, smoothstep(0, 0.7, k)) : lerp(7, 0.5, clamp((k - 0.8) / 0.14, 0, 1)); L = [-1.5, y, 2.4]; Rr = [1.5, y, 2.4]; rotL = rotR = 0; curl = 1.5; turn = k < 0.7 ? 4 : 0; bow = k > 0.8 ? 0.25 : 0; if (once('', 0.95)) { const f = v3(Math.sin(this.yaw) * 2.4, 0, Math.cos(this.yaw) * 2.4); g.audio.play('stomp', { pitch: 0.6, vol: 1.2 }); g.camRig.shake(0.35, 0.4); g.addEntity(new Shock(g, this.pos.x + f.x, this.pos.z + f.z, 9, 22, '#e0dcff')); if (d < 3.6) g.damagePlayer(2, this.pos, { knock: 10 }); } if (st > 1.8) this.setState('float'); break; }
      // phase 2: high above, wrapped in its own veil, while hushes rain down
      case 'veil': { lift = 6.2 + Math.sin(t * 0.8) * 0.4; orbit(2, 0.5); turn = 1; L = [-1.6, 5.4 + Math.sin(t * 2) * 0.5, 1]; Rr = [1.6, 5.4 - Math.sin(t * 2) * 0.5, 1]; glow = 0.3; this.dry = g.save.arrows < 1 ? (this.dry || 0) + dt : 0; if (this.dry > 5) { this.dry = 0; const w = Math.random() * TAU; g.spawnPickup('arrows', v3(this.c.x + Math.sin(w) * 6, 0.6, this.c.z + Math.cos(w) * 6)); }
        if (st > 1.6 && Math.random() < dt / 0.85) { const lead = Math.random() < 0.6 ? 0.55 : 0, e = v3(p.pos.x + p.vel.x * lead + (Math.random() - 0.5) * 3 * (lead ? 0.4 : 1.6), 0, p.pos.z + p.vel.z * lead + (Math.random() - 0.5) * 3 * (lead ? 0.4 : 1.6)), q = Math.hypot(e.x - this.c.x, e.z - this.c.z); if (q < this.R - 0.5) g.addEntity(new Hush(g, e.x, e.z)); } if (rate(0.7, dt)) { const w = Math.random() * TAU, r = 2.3; g.particles.emit({ x: this.pos.x + Math.sin(w) * r, y: this.pos.y + 1 + Math.random() * 4, z: this.pos.z + Math.cos(w) * r, vx: Math.cos(w) * 7, vz: -Math.sin(w) * 7, count: 1, velSpread: 0.3, color: '#dcd8ff', color2: '#3a3558', alpha: 0.4, alpha2: 0, size: 0.35, size1: 0.1, life: 0.5 }); } break; }
      // phase 3: waves of stillness, then it leans down to hear whether anything is left
      case 'sweep': { orbit(3, 0.4); const T = 0.95, j = Math.floor(st / T); const k = (st % T) / T; L = [-1.2 - Math.sin(k * 3.14) * 2, 3.4 - k * 1.4, 1.8]; Rr = [1.2 + Math.sin(k * 3.14) * 2, 3.4 - k * 1.4, 1.8]; glow = 0.35; if (j > this.n && j <= 3) { this.n = j; g.audio.play('tide', { vol: 0.5, pitch: 0.8 }); g.addEntity(new Shock(g, this.pos.x, this.pos.z, 8 + j * 1.2, 24, '#8fe8f0')); } if (st > T * 4) this.setState('float'); break; }
      case 'listen': { goX = this.pos.x; goZ = this.pos.z; bow = 0.5; lift = 0.5; tilt = 0.55; L = [-1.05, 4.7, 1.9]; rotL = -0.4; curl = 0.2; glow = 1.4 + Math.sin(t * 8) * 0.6; this.light.color.set('#7ff0ea'); if (once('', 0.05)) { g.audio.play('warp', { vol: 0.6 }); g.ui.toast('Il Silenzio si china ad ascoltare…', 1500); } if (st > 3.6) { this.setState('sweep'); this.n = 0; } break; }
      // phase 4: no light at all; two shades hunt, and one hand comes down to pinch out the flames
      case 'dark': { fade = 0.75; lift = 1.4; orbit(11, 0.35); turn = 3; const B = this.hall ? this.hall.braziers : []; this.lit = B.filter((b) => b.lit).length; if (B.length && this.lit === B.length) { this.topple('La luce lo smaschera!'); break; } this.pinch = (this.pinch || 0) + dt; if (this.pinch > 8.5 && this.lit > 0 && !this.vic) { const c = B.filter((b) => b.lit); this.vic = c[(Math.random() * c.length) | 0]; this.vt = 0; g.audio.play('hush', { vol: 0.6 }); g.ui.toast('Una mano scende verso un braciere: colpiscila!', 1600); } if (this.vic) { this.vt += dt; if (!this.vic.lit) this.vic = null; else if (this.vt > 2.3) { this.vic.douse(); this.vic = null; this.pinch = 0; } } this.shades = this.shades.filter((s) => s.alive); this.sh = (this.sh || 0) + dt; if (this.shades.length < 1 && this.sh > 7) { this.sh = 0; this.shade(Math.random() * TAU); } if (st > 3 && Math.random() < dt / 2.8) g.addEntity(new Hush(g, p.pos.x + p.vel.x * 0.4, p.pos.z + p.vel.z * 0.4, 1.15)); break; }
      case 'down': { goX = this.pos.x; goZ = this.pos.z; turn = 0.8; lift = -0.35; bow = 1.12; L = [-1.9, 0.5, 2.1]; Rr = [2.0, 0.45, 1.9]; rotL = 1.2; rotR = -1.2; curl = 0.5; glow = 0.5 + Math.sin(t * 10) * 0.25; vib = 1; if (st > 6.8) { this.setState('rise'); g.audio.play('hush', { pitch: 0.8 }); if (d < 4.5) g.damagePlayer(1, this.pos, { knock: 12, blockable: false }); g.particles.ring(this.pos.x, 0.3, this.pos.z, '#d8d4ff', 6, 40); } break; }
      case 'rise': goX = this.pos.x; goZ = this.pos.z; if (st > 1) this.start(i); break;
      case 'verse': { goX = this.c.x; goZ = this.c.z; lift = 1.2 + st * 0.3; bow = -0.3; tilt = Math.sin(t * 9) * 0.1; vib = 2; glow = 1; L = [-1.3, 5.2, 1.3]; Rr = [1.3, 5.2, 1.3]; curl = 0.1; if (rate(0.9, dt)) { const m = this.mouth(); g.particles.emit({ x: m.x, y: m.y, z: m.z, count: 1, velSpread: 2.6, vy: 1.4, color: PHASES[i].color, color2: '#ffffff', size: 0.22, size1: 0.02, life: 1.6 }); } if (st > 2.8) { if (i < 3) this.start(i + 1); else this.kneel(); } break; }
      // all four are gone: it kneels, and for the first time it waits
      case 'kneel': goX = this.c.x; goZ = this.c.z; bow = 0.55; lift = -0.2; L = [-0.5, 3.1, 1.6]; Rr = [0.5, 3.1, 1.6]; rotL = -0.6; rotR = 0.6; curl = 0.6; glow = 0.35 + Math.sin(t * 2) * 0.15; break;
      case 'free': { bow = lerp(0.55, -0.25, clamp(st / 2, 0, 1)); lift = st * 0.35; fade = clamp((st - 1.6) / 3.4, 0, 1); glow = 1 + st; L = [-1.6 - st * 0.2, 4 + st * 0.4, 1]; Rr = [1.6 + st * 0.2, 4 + st * 0.4, 1]; curl = 0; break; }
    }
    if (this.state !== 'listen') this.light.color.set(this.state === 'verse' || this.down ? PHASES[i].color : '#b8b4ff');
    this.pos.x = damp(this.pos.x, goX, sp, dt); this.pos.z = damp(this.pos.z, goZ, sp, dt); if (turn) this.yaw = dampAngle(this.yaw, a, turn, dt); this.lift = damp(this.lift, lift, this.down ? 7 : 2.6, dt); this.bow = damp(this.bow, bow, this.down ? 8 : 3.4, dt); this.fade = damp(this.fade, fade, 4, dt); this.tilt = damp(this.tilt || 0, tilt, 5, dt); this.glow = damp(this.glow || 0, glow, 8, dt); this.pos.y = this.state === 'veil' || this.lift > 3 ? this.lift : 0; const y = this.lift - this.pos.y;
    this.aimY = this.down ? 1.5 : 3.4; this.arrowRadius = this.down ? 1.3 : 1.8; U.uFade.value = this.fade; U.uHit.value = this.flashT > 0 ? 0.5 : 0;
    this.body.position.set(0, y, 0); this.body.rotation.x = this.bow * 0.62; this.body.position.z = -this.bow * 1.1; this.head.rotation.set(this.bow * 0.5, 0, this.tilt + Math.sin(t * 0.8) * 0.04); this.tines.forEach((q, k) => { q.rotation.z = Math.sin(t * 60 + k * 3.1) * 0.012 * vib; });
    const vis = this.fade < 0.98; this.fm.transparent = this.hoodM.transparent = this.silver.transparent = this.fade > 0.02; const op = 1 - this.fade * 0.94; this.fm.opacity = op; this.hoodM.opacity = this.silver.opacity = op; this.body.visible = vis; this.fm.emissiveIntensity = this.flashT > 0 ? 2.4 : this.glow; this.light.intensity = 5 + this.glow * 6 - this.fade * 4; for (const c of this.cracks) for (const q of c.children) q.scale.x = q.scale.z = 1 + this.glow * 0.8;
    const beat = 1 - Math.exp(-dt * (this.state === 'slam' ? 26 : 9)); this.hands.forEach((h, k) => { const q = k ? Rr : L; let tx = q[0], ty = q[1] + (this.state === 'slam' || this.down ? 0 : y), tz = q[2]; if (!k && this.vic && this.state === 'dark') { const c = this.vic.pos, dx = c.x - this.pos.x, dz = c.z - this.pos.z, cs = Math.cos(-this.yaw), sn = Math.sin(-this.yaw); tx = dx * cs + dz * sn; tz = -dx * sn + dz * cs; ty = lerp(6, 1.9, clamp(this.vt / 2.1, 0, 1)); } h.position.x += (tx - h.position.x) * beat; h.position.y += (ty - h.position.y) * beat; h.position.z += (tz - h.position.z) * beat; h.rotation.z = damp(h.rotation.z, k ? rotR : rotL, 7, dt); h.rotation.x = damp(h.rotation.x, this.state === 'slam' ? 1.5 : this.down ? 1.3 : 0.25, 9, dt); for (const [f, f2] of h.userData.f) { const first = k && this.state === 'intro' && f === h.userData.f[1][0], c = first ? 0 : curl; f.rotation.x = damp(f.rotation.x, c * 0.8, 8, dt); f2.rotation.x = damp(f2.rotation.x, c, 8, dt); } });
    this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw;
  }
  // the hand that reaches for a brazier can be driven off
  swat() { this.vic = null; this.pinch = 2; const g = this.game, h = this.hand.pos; g.audio.play('bell', { vol: 0.5, pitch: 1.6 }); g.particles.spark(h.x, h.y, h.z); g.ui.toast('La mano si ritira!', 1200); }
  kneel() { const g = this.game; this.setState('kneel'); this.targetable = false; this.waiting = true; g.ui.bossBar(null); this.onKneel && this.onKneel(); }
  onSong(id) { if (!this.waiting) return false; if (id !== 'valley') { this.game.ui.toast('Il Silenzio ascolta, a testa china. Ma non è questo il canto che aspetta.', 3200); return true; } this.waiting = false; this.onFree && this.onFree(); return true; }
}
