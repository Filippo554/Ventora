// Fire and frost in the Tempio della Brace: braziers that keep the flame, walls of rime that melt, jets of cold air that
// come up from the grates and blow out whatever burns.
import * as THREE from 'three';
import { mesh } from './character.js';
import { VLight } from '../engine/vlights.js';
import { makeFire } from '../game/cooking.js';
import { rate } from '../engine/particles.js';
import { clamp, mulberry32 } from '../engine/noise.js';

const lathe = (P, n = 28) => new THREE.LatheGeometry(P.map(([x, y]) => new THREE.Vector2(x, y)), n);
export class Brazier {
  // o.wall = yaw: the bowl hangs from the wall, too high to reach: only a burning arrow gets there
  constructor(level, x, z, o = {}) {
    this.level = level; this.game = level.game; this.alive = true; this.lit = !!o.lit; this.o = o; this.t = Math.random() * 9; this.k = this.lit ? 1 : 0; const y = this.y = o.y || 0, k = this.size = o.size || 1, M = level.M, hang = this.hang = o.wall !== undefined;
    this.pos = new THREE.Vector3(x, y, z); this.radius = 0.6 * k; this.height = 1.4; this.aimY = hang ? 0.3 : 1.15 * k; this.arrowRadius = 0.85 * k; const g = this.obj = new THREE.Group(); g.position.copy(this.pos);
    const bowl = mesh(lathe([[0.001, 0], [0.3, 0.02], [0.56, 0.2], [0.72, 0.46], [0.78, 0.5], [0.76, 0.56], [0.66, 0.54], [0.5, 0.36], [0.001, 0.3]], 30), M.bronze, 0, hang ? 0 : 0.62 * k, 0); bowl.scale.setScalar(k); g.add(bowl); this.top = (hang ? 0.45 : 1.07) * (hang ? k : k);
    const r = mulberry32(Math.abs(x * 31 + z * 7) | 0); this.coalM = new THREE.MeshStandardMaterial({ color: '#1c1918', roughness: 0.95, flatShading: true, emissive: '#ff4a10', emissiveIntensity: 0 }); for (let i = 0; i < 11; i++) { const a = i * 2.4, d = 0.46 * Math.sqrt(i / 11), c = mesh(new THREE.DodecahedronGeometry((0.1 + r() * 0.07) * k, 0), this.coalM, Math.sin(a) * d * k, this.top - 0.02 + (0.4 - d) * 0.22 * k, Math.cos(a) * d * k); c.rotation.set(r() * 3, r() * 3, 0); g.add(c); }
    if (hang) { const yaw = o.wall, b = new THREE.Group(); b.rotation.y = yaw; g.add(b); b.add(mesh(new THREE.BoxGeometry(0.34, 0.34, 1.5), M.frame, 0, 0.05, -0.95)); b.add(mesh(new THREE.BoxGeometry(0.9, 1.5, 0.24), M.frame, 0, 0, -1.55)); for (const s of [-1, 1]) { const c = mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), M.iron, s * 0.5, 0.95, -0.72); c.rotation.x = -0.75; b.add(c); } }
    else { g.add(mesh(lathe([[0.62, 0], [0.64, 0.12], [0.44, 0.2], [0.26, 0.36], [0.24, 0.5], [0.4, 0.64]].map(([a, b]) => [a * k, b * k]), 8), M.frame)); level.collision.addCircle(x, z, 0.72 * k, y - 1, y + 1.2 * k, { cam: false, wall: true }); }
    this.fire = makeFire(1.35 * k, 1.75 * k); this.fire.position.y = this.top - 0.12; g.add(this.fire); this.light = new VLight('#ff9a48', 0, 17 * Math.sqrt(k), 1.4); this.light.position.y = this.top + 0.9; g.add(this.light);
    if (!hang) this.interact = { label: 'Accendi', range: 2.1, can: () => !this.lit && this.game.flame.lit, do: () => this.byHand() };
    this.apply(0);
  }
  get targetable() { return this.hang && !this.lit; }
  // Favilla dips into the bowl and comes back
  byHand() { const F = this.game.flame; F.goTo = new THREE.Vector3(this.pos.x, this.pos.y + this.top + 0.25, this.pos.z); this.pendT = 0.32; }
  hurt(d, info) {
    if (this.lit || !info || info.kind !== 'arrow') return false; if (info.fire) { this.ignite(); return 'soft'; }
    if (this.hang && this.game.ui.tip) this.game.ui.tip('fireArrow', '<b>Troppo in alto per Favilla.</b> Se è accesa quando tendi l\'arco, la freccia prende fuoco.'); return false;
  }
  ignite(quiet) {
    if (this.lit) return; this.lit = true; const g = this.game; if (this.o.flag) this.level.D.flags[this.o.flag] = true; if (!quiet) { g.audio.play('ignite'); g.particles.emit({ x: this.pos.x, y: this.pos.y + this.top + 0.2, z: this.pos.z, count: 34, spread: 0.3, velSpread: 1.6, vy: 3, color: '#ffd070', color2: '#ff5a18', size: 0.2, size1: 0.02, life: 0.9 }); g.camRig.shake(0.06, 0.2); }
    this.o.on && this.o.on(this);
  }
  douse() { if (!this.lit) return; this.lit = false; this.game.audio.play('snuff', { vol: 0.7 }); this.game.particles.emit({ x: this.pos.x, y: this.pos.y + this.top + 0.3, z: this.pos.z, count: 18, spread: 0.3, velSpread: 0.5, vy: 1.2, color: '#c8d0d8', color2: '#5a6068', alpha: 0.6, alpha2: 0, size: 0.3, size1: 0.9, life: 1.3, additive: false }); }
  apply(dt) { this.k = clamp(this.k + (this.lit ? dt * 2.2 : -dt * 3), 0, 1); const t = this.t, f = 1 + Math.sin(t * 11) * 0.06 + Math.sin(t * 6.7 + 2) * 0.07; this.fire.visible = this.k > 0.02; this.fire.scale.set(0.5 + this.k * 0.5, Math.max(0.01, this.k), 1); this.fire.material.uniforms.t.value = t; this.light.intensity = this.k * 13 * f * Math.sqrt(this.size); this.coalM.emissiveIntensity = this.k * 1.8 * f; }
  update(dt) {
    this.t += dt; if (this.pendT > 0) { this.pendT -= dt; if (this.pendT <= 0) { this.game.flame.goTo = null; if (this.game.flame.lit) this.ignite(); } }
    this.apply(dt); const c = this.game.camera.position; this.fire.rotation.y = Math.atan2(c.x - this.pos.x, c.z - this.pos.z); const d = Math.hypot(c.x - this.pos.x, c.z - this.pos.z);
    if (this.lit && d < 34) { if (rate(0.22, dt)) this.game.particles.emit({ x: this.pos.x, y: this.pos.y + this.top + 0.5, z: this.pos.z, count: 1, spread: 0.3, velSpread: 0.3, vy: 1.5, color: '#ffc060', color2: '#ff4a10', size: 0.07, size1: 0.01, life: 1.5 }); if (d < 9 && Math.random() < dt * 3) this.game.audio.play('crackle', { vol: 0.6 * (1 - d / 9) }); }
  }
}

// a wall of rime across a passage; thaws in the warmth of the flame
export const iceMaterial = () => new THREE.MeshPhysicalMaterial({ color: '#bfe6f6', roughness: 0.16, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, transparent: true, opacity: 0.86, emissive: '#2a6a90', emissiveIntensity: 0.28, flatShading: true });
export class IceWall {
  constructor(level, x, z, w, d, o = {}) {
    this.level = level; this.game = level.game; this.alive = !o.gone; this.o = o; this.w = w; this.d = d; this.pos = new THREE.Vector3(x, 0, z); this.radius = Math.max(w, d) / 2; this.height = o.h || 5; this.aimY = 1.6; this.arrowRadius = Math.max(w, d) / 2 + 0.2; this.obj = new THREE.Group(); this.obj.position.copy(this.pos); this.k = 1; if (!this.alive) { this.remove = true; this.obj.visible = false; return; }
    const m = this.m = iceMaterial(), r = mulberry32(Math.abs(x * 17 + z * 5) | 0), n = Math.round(Math.max(w, d) * 3.2), long = w > d;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, h = this.height * (0.62 + r() * 0.4), g = new THREE.CylinderGeometry(0.1 + r() * 0.12, 0.42 + r() * 0.2, h, 6, 3), c = new THREE.Mesh(g, m), P = g.attributes.position; for (let j = 0; j < P.count; j++) { P.setX(j, P.getX(j) + (r() - 0.5) * 0.1); P.setZ(j, P.getZ(j) + (r() - 0.5) * 0.1); } g.computeVertexNormals(); const off = (r() - 0.5) * 0.6; c.position.set(long ? u * w / 2 : off, h / 2, long ? off : u * d / 2); c.rotation.set((r() - 0.5) * 0.14, r() * 3, (r() - 0.5) * 0.14); c.castShadow = true; this.obj.add(c); }
    this.col = level.collision.addBox(x, z, Math.max(0.5, w / 2), Math.max(0.5, d / 2), 0, -1, this.height, { dynamic: true, cam: false, wall: true });
    this.interact = { label: 'Sciogli il ghiaccio', range: Math.max(w, d) / 2 + 1.5, can: () => this.k >= 1 && !this.melting && this.game.flame.lit, do: () => { this.game.flame.goTo = this.pos.clone().setY(1.5); this.melt(); } };
  }
  get targetable() { return false; }
  arrowBox(p) { return Math.abs(p.x - this.pos.x) < this.w / 2 + 0.35 && Math.abs(p.z - this.pos.z) < this.d / 2 + 0.35 && p.y < this.height; }
  hurt(d, info) { if (this.melting) return false; if (info && info.fire) { this.melt(); return 'soft'; } if (this.game.ui.tip) this.game.ui.tip('rime', '<b>Brina antica.</b> La spada non la scalfisce: ci vuole il calore di Favilla.'); return 'blocked'; }
  melt() { if (this.melting) return; this.melting = true; this.game.audio.play('melt'); if (this.o.flag) this.level.D.flags[this.o.flag] = true; }
  update(dt) {
    if (!this.melting) return; this.k -= dt / 1.7; const k = Math.max(0, this.k), g = this.game, s = this.radius; this.obj.scale.set(1, Math.max(0.01, k), 1); this.m.opacity = 0.86 * Math.min(1, k * 2);
    for (let i = 0; i < 2; i++) if (rate(1, dt)) g.particles.emit({ x: this.pos.x + (Math.random() - 0.5) * s * 1.6, y: Math.random() * this.height * k, z: this.pos.z + (Math.random() - 0.5) * (this.radius === s ? 1.2 : s), count: 1, spread: 0.3, velSpread: 0.3, vy: 1.1, color: '#eef6fb', color2: '#a8c4d4', alpha: 0.4, alpha2: 0, size: 0.6, size1: 1.7, life: 1.4, additive: false });
    if (this.k < 0.62 && g.flame.goTo) g.flame.goTo = null; if (this.k <= 0) { this.col.enabled = false; this.alive = false; this.remove = true; this.o.on && this.o.on(); }
  }
}

// cold air from under the mountain: it comes in gusts, with a breath of warning before each
export class Jet {
  constructor(level, x, z, o = {}) {
    this.level = level; this.game = level.game; this.alive = true; this.pos = new THREE.Vector3(x, 0, z); this.period = o.period || 4.4; this.on = o.on || 1.9; this.t = o.phase || 0; this.r = o.r || 1.05; this.obj = new THREE.Group(); this.obj.position.copy(this.pos); const M = level.M;
    const ring = mesh(new THREE.TorusGeometry(this.r * 0.86, 0.11, 8, 30), M.iron, 0, 0.04, 0); ring.rotation.x = Math.PI / 2; this.obj.add(ring); const dk = new THREE.Mesh(new THREE.CircleGeometry(this.r * 0.84, 28), new THREE.MeshBasicMaterial({ color: '#02060a' })); dk.rotation.x = -Math.PI / 2; dk.position.y = 0.015; this.obj.add(dk); for (let i = -2; i <= 2; i++) { const l = Math.sqrt(1 - (i / 3) ** 2) * this.r * 1.66; this.obj.add(mesh(new THREE.BoxGeometry(0.07, 0.06, l), M.iron, i / 3 * this.r * 0.84, 0.05, 0)); }
    this.col = new THREE.Mesh(new THREE.CylinderGeometry(this.r * 1.15, this.r * 0.7, 5.2, 26, 1, true).translate(0, 2.6, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec2 u; uniform float t, k; void main(){ float s = sin(u.x * 38. + sin(u.y * 5. - t * 9.) * 1.4) * .5 + .5; float w = sin(u.x * 13. - u.y * 7. + t * 17.) * .5 + .5; float a = (pow(s, 3.) * .5 + w * .25 + .08) * (1. - smoothstep(k * .75, k, u.y)) * (1. - u.y * .6) * step(.02, k); gl_FragColor = vec4(vec3(.55, .86, 1.) * a, a); }' })); this.obj.add(this.col); this.k = 0;
  }
  get live() { return this.k > 0.55; }
  update(dt) {
    const g = this.game, p = g.player, was = this.t; this.t = (this.t + dt) % this.period; const on = this.t < this.on, warn = this.t > this.period - 0.7, d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z); this.k = clamp(this.k + (on ? dt * 5 : -dt * 3.5), 0, 1); this.col.material.uniforms.t.value += dt; this.col.material.uniforms.k.value = this.k; this.col.visible = this.k > 0.01;
    if (this.t < was && d < 20) g.audio.play('coldJet', { vol: clamp(1.1 - d / 20, 0, 1) });
    if ((on || warn) && d < 30 && rate(on ? 0.8 : 0.25, dt)) g.particles.emit({ x: this.pos.x, y: 0.15, z: this.pos.z, count: 1, spread: this.r * 0.6, velSpread: 0.4, vy: on ? 6.5 : 0.9, color: '#dff4ff', color2: '#7fb8dc', alpha: 0.42, alpha2: 0, size: 0.28, size1: 0.9, life: on ? 0.75 : 0.8, additive: false });
    if (this.live && d < this.r + 0.15 && p.pos.y < 3 && g.mode === 'play') { g.flame.snuff('cold'); const n = d || 1; p.pos.x += (p.pos.x - this.pos.x) / n * dt * 2.4; p.pos.z += (p.pos.z - this.pos.z) / n * dt * 2.4; if (!this.cut) { this.cut = true; g.camRig.shake(0.08, 0.2); } } else this.cut = false;
  }
}
