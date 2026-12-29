// Favilla, the last spark of Monte Brace: a small living flame that follows Arin. Near a fire she drinks her fill, away from it
// she burns lower and lower; cold jets and ash moths blow her out. While she burns she lights braziers, melts ice and sets
// Arin's arrows on fire. With the amber drop she no longer fades by herself; once the mountain is awake she never goes out.
import * as THREE from 'three';
import { VLight } from '../engine/vlights.js';
import { clamp, damp } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { noSnow } from '../engine/atmos.js';
import { makeFire } from './cooking.js';

export const BURN = 18, BURN_OUT = 55; // seconds from full to nothing: in the temple, under the sky
const V = new THREE.Vector3();

export class Flame {
  constructor(game) { this.game = game; this.k = 0; this.t = 0; this.squint = 0; this.obj = null; this.shake = 0; }
  get S() { return this.game.save; }
  get owned() { return !!(this.S && this.S.items && this.S.items.favilla); }
  get lit() { return this.owned && this.k > 0; }
  // she belongs to the valley and to her own temple; elsewhere (other temples, the dream of another guardian) she sleeps in the bag
  get here() { const L = this.game.level; return this.owned && !!L && (L === this.game.overworld || L.name === 'dungeon4' || L.name === 'silenzio'); }
  get tireless() { return !!(this.S.flags.emberDone || (this.S.items.amber && this.game.level && this.game.level.name === 'dungeon4')); }
  make() {
    const o = this.obj = new THREE.Group(); this.core = new THREE.MeshBasicMaterial({ color: '#ffd27a' }); this.coalM = new THREE.MeshStandardMaterial({ color: '#4a403c', roughness: 0.95, flatShading: true });
    this.body = new THREE.Group(); o.add(this.body); const b = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 16), this.core); b.scale.y = 1.12; this.body.add(b); this.drop = b;
    this.coal = new THREE.Mesh(new THREE.DodecahedronGeometry(0.125, 0), this.coalM); this.body.add(this.coal);
    this.fire = makeFire(0.62, 0.72); this.fire.position.y = -0.17; o.add(this.fire);
    const eye = new THREE.MeshBasicMaterial({ color: '#2a0f06' }), hi = new THREE.MeshBasicMaterial({ color: '#ffffff' }); this.eyes = [];
    for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.052, 0.015, 0.128); const m = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), eye); m.scale.set(0.85, 1.35, 0.5); const w = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), hi); w.position.set(0.006, 0.012, 0.012); e.add(m, w); this.body.add(e); this.eyes.push(e); }
    this.light = new VLight('#ffa850', 0, 13, 1.5); o.add(this.light); noSnow(o); o.visible = false;
  }
  feed(dt, at) {
    const g = this.game, was = this.k; if (was >= 1) return; this.k = Math.min(1, this.k + dt * 1.6); if (was <= 0) { this.k = Math.max(this.k, 0.3); g.audio.play('ignite', { vol: 0.8, pitch: 1.4 }); }
    if (rate(0.9, dt)) { V.copy(this.obj ? this.obj.position : g.player.pos).sub(at); g.particles.emit({ x: at.x, y: at.y, z: at.z, vx: V.x * 1.8, vy: V.y * 1.8, vz: V.z * 1.8, count: 1, spread: 0.12, velSpread: 0.2, color: '#ffd070', color2: '#ff6a20', size: 0.12, size1: 0.02, life: 0.5 }); }
    if (this.k >= 1) { g.audio.play('gem', { vol: 0.35, pitch: 1.7 }); this.hop = 1; }
  }
  // blown out: only a coal is left, until the next fire
  snuff(why) {
    if (!this.lit || this.S.flags.emberDone && why === 'time') return false; const g = this.game; this.k = 0; this.shake = 1; g.audio.play('snuff');
    const p = this.obj ? this.obj.position : g.player.pos; g.particles.emit({ x: p.x, y: p.y + 0.1, z: p.z, count: 14, spread: 0.1, velSpread: 0.5, vy: 0.9, color: '#cfd4da', color2: '#6a6e76', alpha: 0.6, alpha2: 0, size: 0.18, size1: 0.5, life: 1, additive: false });
    if (g.ui.tip) g.ui.tip('favillaOut', '<b>Favilla si è spenta!</b> Basta avvicinarsi a un fuoco acceso, e torna a brillare.'); return true;
  }
  // the sword keeps some of her warmth
  blade() {
    const p = this.game.player, on = !!(p && this.S.items.emberBlade); if (!p || !p.sword || this.S.forge || this.bladeOn === on) return; const b = p.sword.children[0]; if (!this.bladeM) { this.bladeM = [b.material, b.material.clone()]; this.bladeM[1].emissive.set('#ff5a10'); this.bladeM[1].emissiveIntensity = 0.7; this.bladeM[1].color.set('#ffd8b0'); } b.material = this.bladeM[on ? 1 : 0]; this.bladeOn = on;
  }
  update(dt) {
    const g = this.game; if (!this.S) return; this.blade(); const on = this.here && g.mode !== 'title'; if (!on) { if (this.obj) { this.obj.visible = false; this.light.intensity = 0; } return; }
    if (!this.obj) this.make(); const o = this.obj, L = g.level, p = g.player, t = (this.t += dt); if (o.parent !== L.scene) { L.scene.add(o); o.position.copy(p.pos).y += 1.8; if (this.tireless || !this.seen) this.k = 1; this.seen = true; }
    // fires within reach, and time that goes by
    if (g.mode === 'play' || g.mode === 'cutscene') {
      let near = null; for (const f of L.fires ? L.fires() : []) if (Math.hypot(f.x - p.pos.x, f.z - p.pos.z) < (f.r || 2.5) && Math.abs(f.y - p.pos.y) < 3.4) { near = f; break; }
      if (near) this.feed(dt, V.set(near.x, near.y, near.z).clone()); else if (this.tireless) { if (this.S.flags.emberDone) this.k = Math.min(1, this.k + dt * 0.5); } else if (this.k > 0 && g.mode === 'play') { const k0 = this.k; this.k -= dt / (L === g.overworld ? BURN_OUT : BURN); if (this.k <= 0) { this.k = 0.001; this.snuff('time'); } else if (k0 > 0.25 && this.k <= 0.25) { g.audio.play('snuff', { vol: 0.35, pitch: 1.6 }); this.shake = 0.7; } }
    }
    // at Arin's shoulder; ahead of the hand when there is something to light
    const y = p.obj.rotation.y, want = V.set(p.pos.x + Math.cos(y) * -0.72 - Math.sin(y) * 0.2, p.pos.y + 1.62 + Math.sin(t * 2.3) * 0.08, p.pos.z - Math.sin(y) * -0.72 - Math.cos(y) * 0.2); if (this.goTo) want.copy(this.goTo);
    if (o.position.distanceTo(want) > 12) o.position.copy(want); else o.position.lerp(want, 1 - Math.exp(-dt * (this.goTo ? 6 : 4.2)));
    this.hop = Math.max(0, (this.hop || 0) - dt * 1.8); this.shake = Math.max(0, this.shake - dt * 1.4); const lit = this.k > 0, k = lit ? 0.42 + 0.58 * Math.pow(this.k, 0.7) : 0, low = lit && this.k < 0.25 && !this.tireless;
    this.sz = damp(this.sz ?? k, k, 7, dt); const fl = 1 + Math.sin(t * 13) * 0.05 + Math.sin(t * 7.3) * 0.05 - (low ? Math.max(0, Math.sin(t * 17)) * 0.35 : 0);
    this.body.position.set(Math.sin(t * 40) * 0.03 * this.shake, Math.abs(Math.sin(this.hop * 6.28)) * 0.16, 0); this.body.rotation.y = Math.atan2(g.camera.position.x - o.position.x, g.camera.position.z - o.position.z); this.body.rotation.z = lit ? Math.sin(t * 3) * 0.08 : 0.25;
    this.drop.visible = this.sz > 0.05; this.drop.scale.set(this.sz, this.sz * 1.12 * fl, this.sz); this.coal.visible = !lit; this.fire.visible = this.sz > 0.05; this.fire.scale.setScalar(Math.max(0.01, this.sz * 1.15)); this.fire.position.y = -0.17 * this.sz + this.body.position.y; this.fire.rotation.y = this.body.rotation.y; this.fire.material.uniforms.t.value = t * 1.3; this.fire.material.uniforms.k.value = fl;
    const blink = (t % 3.7) < 0.12 ? 0.1 : lit ? (low ? 0.6 : 1) : 0.35; for (const e of this.eyes) { e.scale.set(1, blink, 1); e.position.z = lit ? 0.128 * Math.max(0.55, this.sz) : 0.115; }
    this.light.intensity = this.sz > 0.03 ? (L.name === 'dungeon4' || L.name === 'silenzio' ? 11 : g.overworld.sky.isNight ? 6 : 1.4) * this.sz * fl : 0; this.light.distance = 8 + 7 * this.sz; o.visible = !p.indoorHidden;
    if (lit && rate(0.12, dt)) g.particles.emit({ x: o.position.x, y: o.position.y + 0.15, z: o.position.z, count: 1, spread: 0.06, velSpread: 0.15, vy: 0.7, color: '#ffc860', color2: '#ff5a18', size: 0.055, size1: 0.01, life: 0.8 });
  }
}

// before she joins Arin: a shy flicker beside the camp fire on the lake road
export class ShySpark {
  constructor(game, x, y, z) {
    this.game = game; this.alive = true; this.pos = new THREE.Vector3(x, y, z); const F = this.f = new Flame(game); F.make(); this.obj = F.obj; this.obj.position.copy(this.pos).y += 0.34; this.t = 0; this.radius = 0.4; this.height = 0.6;
    this.interact = { label: 'Tendi la mano', range: 2.4, can: () => this.on, do: () => game.story.favilla() };
  }
  get on() { const S = this.game.save; return !!(S && S.flags.emberQuest && !S.items.favilla && this.game.mode !== 'title'); }
  update(dt) {
    const F = this.f, c = this.game.camera.position, o = this.obj, p = this.game.player.pos; o.visible = this.on; F.light.intensity = 0; if (!this.on) return; const t = (this.t += dt), d = Math.hypot(p.x - this.pos.x, p.z - this.pos.z), shy = d < 5 ? 0.5 : 0.75; this.k = damp(this.k ?? shy, shy, 3, dt); const k = this.k * (1 + Math.sin(t * 15) * 0.06);
    F.coal.visible = false; F.drop.scale.set(k, k * 1.1, k); F.fire.scale.setScalar(k * 1.1); F.fire.position.y = -0.17 * k; F.fire.material.uniforms.t.value = t * 1.4; F.body.rotation.y = F.fire.rotation.y = Math.atan2((d < 7 ? p.x : c.x) - this.pos.x, (d < 7 ? p.z : c.z) - this.pos.z); F.body.position.x = d < 5 ? Math.sin(t * 34) * 0.012 : 0; for (const e of F.eyes) { e.position.z = 0.128 * Math.max(0.55, k); e.scale.y = t % 3.1 < 0.12 ? 0.1 : 1; } F.light.intensity = 3 * k; F.light.distance = 7;
    if (rate(0.3, dt)) this.game.particles.emit({ x: o.position.x, y: o.position.y + 0.2, z: o.position.z, count: 1, spread: 0.05, velSpread: 0.15, vy: 0.6, color: '#ffc860', color2: '#ff5a18', size: 0.05, size1: 0.01, life: 0.8 });
  }
}
