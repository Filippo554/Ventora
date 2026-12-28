// "Il canto del cielo": five islands hang above the valley. Orla remembers the people of the clouds and their whale, Zefira,
// who came at the sound of four bells. A stone pinwheel by the river raises a column of air as high as the islands; the bells
// ask for the sword, for courage, for the bow and for the wind; at the shrine they give back the Canto del Cielo, and Zefira
// comes. From then on the song calls her anywhere under the sky, and Arin can ride her over the whole valley.
// save.flags: skyQuest, skyOpen, skybell0..3, whaleMet, whaleRode, chestSkyA, chestSkyB; save.songs.whale.
import * as THREE from 'three';
import { SONGS, wait } from './flute.js';
import { ISLES, SKY_Y, isleAt, isleY, topOf, rimOf, buildIsles, isleClear } from '../world/isles.js';
import { whaleModel, backY, SEAT_Z } from '../entities/whale.js';
import { Nembo } from '../entities/nembo.js';
import { Chest } from '../entities/props.js';
import { VLight } from '../engine/vlights.js';
import { triplanarMaterial } from '../engine/triplanar.js';
import { clamp, damp, lerp, angleDiff, mulberry32 } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { noSnow } from '../engine/atmos.js';
import { HALF } from '../world/terrain.js';

export const WHEEL = [-82, 24]; // the stone pinwheel, and the great column of air
export const CEIL = 124;
const [A, B, R, K, S] = ISLES;
const at = (I, a, d) => { const q = rimOf(I, a) * d; return [I.x + Math.sin(a) * q, I.z + Math.cos(a) * q]; };
const toward = (I, J) => Math.atan2(J.x - I.x, J.z - I.z);
export const BELLS = [
  { pos: [A.x + 4.5, A.z - 3.5], kind: 'spada', isle: 0 }, { pos: [B.x, B.z], kind: 'nembi', isle: 1 },
  { pos: [R.x, R.z], kind: 'arco', isle: 2, up: 6.6 }, { pos: [K.x, K.z], kind: 'vento', isle: 3 },
];
export const bellN = (F) => [0, 1, 2, 3].filter((i) => F['skybell' + i]).length;
const FOES = [[1, 0.6, 0.45], [1, 2.7, 0.5], [1, 4.8, 0.45], [2, 1.2, 0.5], [2, 4.4, 0.55], [3, 2.4, 0.5]];
const NOTE = (i) => SONGS.whale.notes[i];

const std = (o) => new THREE.MeshStandardMaterial(o);
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
let M = null;
const mats = () => M || (M = { bronze: std({ color: '#c98f3c', metalness: 0.85, roughness: 0.32, emissive: '#5a3408', emissiveIntensity: 0.3 }), gold: std({ color: '#ffd566', metalness: 0.7, roughness: 0.28, emissive: '#c07a10', emissiveIntensity: 0.4 }), stone: triplanarMaterial('rock', 0.42, { color: '#cfc7b4', roughness: 0.9, normalStrength: 0.6 }) || std({ color: '#cfc7b4' }), wood: std({ color: '#7a5532', roughness: 0.85 }), blue: std({ color: '#4aa8d8', roughness: 0.9, side: THREE.DoubleSide }), cream: std({ color: '#f2e6c8', roughness: 0.9, side: THREE.DoubleSide }) });

function bellShape(k = 1) {
  const m = mats(), g = new THREE.Group(), V = (a, b) => new THREE.Vector2(a * k, b * k), pr = [V(0.02, 0.62), V(0.13, 0.61), V(0.2, 0.55), V(0.24, 0.42), V(0.27, 0.25), V(0.33, 0.1), V(0.42, 0.0), V(0.43, -0.03), V(0.39, -0.03), V(0.3, 0.08), V(0.22, 0.3), V(0.16, 0.5), V(0.01, 0.54)];
  g.add(mesh(new THREE.LatheGeometry(pr.reverse(), 48), m.bronze, 0, -0.66 * k, 0)); g.children[0].material.side = THREE.DoubleSide; for (const [r, y, w] of [[0.425, -0.655, 0.022], [0.285, -0.43, 0.013], [0.262, -0.37, 0.013]]) g.add(mesh(new THREE.TorusGeometry(r * k, w * k, 8, 44).rotateX(Math.PI / 2), m.gold, 0, y * k, 0));
  g.add(mesh(new THREE.TorusGeometry(0.075 * k, 0.022 * k, 8, 20), m.gold, 0, 0.02 * k, 0)); const cl = mesh(new THREE.SphereGeometry(0.075 * k, 14, 10), m.gold, 0, -0.7 * k, 0); g.add(cl, mesh(new THREE.CylinderGeometry(0.012 * k, 0.012 * k, 0.55 * k, 6), m.gold, 0, -0.4 * k, 0)); return g;
}
function ribbon(m, len, w = 0.09) { const g = new THREE.PlaneGeometry(w, len, 1, 10).translate(0, -len / 2, 0); return mesh(g, m); }

class SkyBell {
  constructor(isles, i) {
    const g = this.game = isles.game, D = BELLS[i], I = ISLES[D.isle], m = mats(); this.isles = isles; this.id = i; this.kind = D.kind; this.alive = true; this.sky = true; this.t = i; this.swing = 0; this.radius = 0.75; this.height = 1.4; this.gustRadius = 1.6; this.arrowRadius = 1.0;
    const [x, z] = D.pos, y = topOf(I, x, z), up = D.up || 0, big = D.kind === 'vento' ? 1.7 : 1.15, H = 2.0 * (big > 1.5 ? 1.45 : 1.05); this.obj = new THREE.Group(); this.obj.position.set(x, y, z); this.obj.rotation.y = i * 0.9 + 0.4; this.base = new THREE.Vector3(x, y, z); const C = g.overworld.collision;
    if (up) { const p = mesh(new THREE.CylinderGeometry(0.62, 0.86, up, 16, 6), m.stone, 0, up / 2 - 0.1, 0); this.obj.add(p, mesh(new THREE.CylinderGeometry(1.05, 0.85, 0.42, 16), m.stone, 0, up - 0.1, 0)); for (const q of [1.2, 3.1, 4.9]) this.obj.add(mesh(new THREE.CylinderGeometry(0.88 - q * 0.036, 0.9 - q * 0.036, 0.16, 16), m.gold, 0, q, 0)); C.addCircle(x, z, 0.95, y - 1, y + up, { cam: false }); }
    for (const s of [-1, 1]) { const w = up ? 0.72 : 1.15 * big * 0.85, p = mesh(new THREE.CylinderGeometry(0.11, 0.17, H + 0.3, 9, 4), m.stone, s * w, up + (H + 0.3) / 2 - 0.15, 0); p.rotation.z = s * 0.07; this.obj.add(p, mesh(new THREE.SphereGeometry(0.15, 14, 10), m.gold, s * (w - 0.07), up + H + 0.24, 0)); if (!up) { const px = x + Math.cos(this.obj.rotation.y) * s * w, pz = z - Math.sin(this.obj.rotation.y) * s * w; C.addCircle(px, pz, 0.26, y - 1, y + H, { cam: false }); } }
    const beam = mesh(new THREE.CylinderGeometry(0.075, 0.075, (up ? 1.5 : 2.3 * big * 0.85), 9).rotateZ(Math.PI / 2), m.wood, 0, up + H + 0.05, 0); this.obj.add(beam); this.bell = bellShape(big); this.bell.position.y = up + H - 0.05; this.obj.add(this.bell);
    this.tails = [-1, 1].map((s) => { const r = ribbon(s > 0 ? m.blue : m.cream, 0.9); r.position.set(s * (up ? 0.6 : 0.95 * big * 0.85), up + H, 0.05); this.obj.add(r); return r; });
    this.light = new VLight('#ffe0a0', 0, 9); this.light.position.y = up + H - 0.6; this.obj.add(this.light); noSnow(this.bell);
    this.pos = new THREE.Vector3(x, y + up + H - 0.62 * big - 0.7, z); this.aimY = 0.7; this.hy = y + up + H - 0.5 * big;
    if (D.kind === 'nembi') { this.cage = new THREE.Group(); const cm = std({ color: '#7d88a8', roughness: 1, transparent: true, opacity: 0.93, emissive: '#2c3658', emissiveIntensity: 0.4 }), r = mulberry32(3); for (let k = 0; k < 26; k++) { const a = r() * 6.28, h = r() * 2.4, q = 0.75 + r() * 0.45; const o = mesh(new THREE.SphereGeometry(0.42 + r() * 0.35, 18, 14), cm, Math.sin(a) * q, 0.3 + h, Math.cos(a) * q); o.userData.p = o.position.clone(); this.cage.add(o); } this.cageM = cm; this.obj.add(this.cage); this.cageK = 1; noSnow(this.cage); }
    if (D.kind === 'vento') { this.vane = new THREE.Group(); this.vane.position.set(0, H + 0.85, 0); for (let k = 0; k < 6; k++) { const b = new THREE.Group(); b.rotation.z = k * Math.PI / 3; const p = mesh(new THREE.BoxGeometry(0.34, 0.95, 0.03).translate(0, 0.72, 0), k % 2 ? m.blue : m.cream); p.rotation.y = 0.5; b.add(p, mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6).translate(0, 0.6, 0), m.wood)); this.vane.add(b); } this.vane.add(mesh(new THREE.SphereGeometry(0.13, 14, 10), m.gold)); this.obj.add(this.vane, mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.8, 8), m.wood, 0, H + 0.42, -0.06)); this.spin = 0.4; }
  }
  get done() { return !!this.game.save.flags['skybell' + this.id]; }
  get caged() { return this.kind === 'nembi' && !this.done && this.isles.guards > 0; }
  hurt(dmg, info) {
    const g = this.game, k = info && info.kind; if (this.swing > 0.5) return 'soft';
    if (this.kind === 'nembi' && this.caged) { g.audio.play('slime', { vol: 0.4, pitch: 0.6 }); if (!(this.sayT > g.time)) { this.sayT = g.time + 4; g.ui.toast('Una nube di tempesta stringe la campana. Finché i Nembi le girano attorno, non si apre.', 3600); } return 'soft'; }
    if (this.kind === 'vento' && k !== 'gust') { g.audio.play('hitMetal', { vol: 0.6, pitch: 0.4 }); this.swing = 0.12; if (!(this.sayT > g.time)) { this.sayT = g.time + 4; g.ui.toast('È troppo pesante per la lama. Forse un colpo di vento…', 3200); } return 'soft'; }
    this.ring(info && info.dir); return 'soft';
  }
  onGust(dir) { if (this.kind === 'nembi' && this.caged) return 'stop'; this.spin = 9; this.ring(dir); return 'stop'; }
  ring() {
    const g = this.game, F = g.save.flags, first = !this.done, y = this.hy; this.swing = 1; g.audio.play('skybell', { pitch: [1, 1.125, 1.335, 0.75][this.id] }); g.particles.ring(this.base.x, y, this.base.z, '#ffe6a0', 3, 40); g.particles.ring(this.base.x, y, this.base.z, '#a8e4ff', 5.5, 50);
    if (!first) return; F['skybell' + this.id] = true; const n = bellN(F); g.particles.magic(this.base.x, y, this.base.z, '#ffe28a', 60); g.saveGame();
    setTimeout(() => { if (g.level !== g.overworld) return; g.audio.play('secret'); g.ui.toast(n < 4 ? `Campana del cielo ${n} di 4` : 'Le quattro campane si rispondono! Qualcosa si illumina, nel santuario più in alto.', 3800); this.isles.objective(); }, 900);
  }
  update(dt) {
    this.t += dt; this.swing = Math.max(0, this.swing - dt * 0.28); this.bell.rotation.x = Math.sin(this.t * 5.2) * 0.62 * this.swing + Math.sin(this.t * 1.1) * 0.025; this.light.intensity = (this.done ? 0.7 : 0) + this.swing * 3; for (const [i, r] of this.tails.entries()) { r.rotation.x = -0.35 + Math.sin(this.t * 2.1 + i) * 0.25; r.rotation.z = Math.sin(this.t * 1.6 + i * 2) * 0.2; }
    if (this.cage) { this.cageK = damp(this.cageK, this.caged ? 1 : 0, 1.6, dt); this.cage.visible = this.cageK > 0.02; this.cageM.opacity = 0.93 * Math.min(1, this.cageK * 1.3); this.cage.children.forEach((o, i) => { const q = 1 + (1 - this.cageK) * 1.6; o.position.set(o.userData.p.x * q, o.userData.p.y + Math.sin(this.t * 1.5 + i) * 0.06, o.userData.p.z * q); o.scale.setScalar(0.4 + 0.6 * this.cageK); }); }
    if (this.vane) { this.spin = damp(this.spin, this.done ? 1.6 : 0.4, 0.5, dt); this.vane.rotation.z -= this.spin * dt; }
    const d = this.base.distanceTo(this.game.player.pos); if (!this.done && !this.caged && d < 40 && rate(0.05, dt)) this.game.particles.emit({ x: this.base.x, y: this.hy, z: this.base.z, count: 1, spread: 0.6, velSpread: 0.3, vy: 0.4, color: '#ffe9a8', alpha: 0.9, alpha2: 0, size: 0.12, size1: 0, life: 1.3 });
  }
}

// ---------------------------------------------------------------- Zefira
const V3 = () => new THREE.Vector3();
class Zefira {
  constructor(isles) {
    this.game = isles.game; this.isles = isles; const W = this.W = whaleModel(); this.obj = W.root; this.obj.rotation.order = 'YXZ'; this.pos = new THREE.Vector3(60, 96, -40); this.yaw = 0; this.pitch = 0; this.roll = 0; this.v = 6; this.vy = 0; this.t = 0; this.a = 0; this.glow = 0.6; this.sing = 0; this.blink = 3; this.state = 'away'; this.obj.visible = false; this.mount = { pos: V3(), alive: true, update() {}, interact: { label: 'Sali in groppa', range: 5, can: () => this.state === 'wait' && this.game.player.state === 'normal', do: () => this.game.player.boardWhale(this) } };
    this.light = new VLight('#8fdcff', 0, 16); this.light.position.set(0, 3.2, 1); this.obj.add(this.light);
  }
  call(vol = 1) { this.sing = 1; this.game.audio.play('whale', { vol }); }
  steer(dt, tx, ty, tz, vmax, turn = 0.8) {
    const dx = tx - this.pos.x, dz = tz - this.pos.z, d = Math.hypot(dx, dz), off = angleDiff(this.yaw, Math.atan2(dx, dz)), w = clamp(off, -1, 1) * turn; this.yaw += w * dt; this.roll = damp(this.roll, -w * 0.42, 1.5, dt); this.v = damp(this.v, vmax * clamp(d / 16, 0.12, 1) * (Math.abs(off) > 1.1 && d < 45 ? 0.45 : 1), 1.1, dt); this.vy = damp(this.vy, clamp((ty - this.pos.y) * 0.55, -vmax * 0.55, vmax * 0.5), 1.4, dt); this.go(dt); return d;
  }
  go(dt) { this.pos.x += Math.sin(this.yaw) * this.v * dt; this.pos.z += Math.cos(this.yaw) * this.v * dt; this.pos.y += this.vy * dt; this.keepOff(dt); this.pitch = damp(this.pitch, clamp(-this.vy / Math.max(6, this.v) * 0.8, -0.6, 0.6), 1.8, dt); }
  // she never touches the islands, nor the ground and the trees below
  keepOff(dt, low = 9) {
    for (const I of ISLES) { const dx = this.pos.x - I.x, dz = this.pos.z - I.z, d = Math.hypot(dx, dz), q = I.r + 5.2, h = this.pos.y - I.y; if (d < q && h > -I.r * 1.25 && h < 5.5) { if (h > 1.5) this.pos.y += (5.5 - h) * Math.min(1, dt * 3); else { const k = Math.min(1, dt * 4) * (q - d); this.pos.x += dx / (d || 1) * k; this.pos.z += dz / (d || 1) * k; } } }
    if (this.state !== 'ride' && this.state !== 'orbit') return; const T = this.game.overworld.terrain; let m = 0; for (const k of [-8, 0, 9, 18]) m = Math.max(m, T.heightAt(clamp(this.pos.x + Math.sin(this.yaw) * k, -HALF + 4, HALF - 4), clamp(this.pos.z + Math.cos(this.yaw) * k, -HALF + 4, HALF - 4))); if (this.pos.y < m + low) this.pos.y = damp(this.pos.y, m + low, 3, dt);
  }
  // a place beside Arin where her whole length fits: over an island's rim, or low above open ground
  berth(p) {
    const I = p.y > SKY_Y ? isleAt(p.x, p.z, 3) : null; if (I) { const a = Math.atan2(p.x - I.x, p.z - I.z); let best = null; for (let k = 0; k < 12; k++) { const b = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.4, q = rimOf(I, b), x = I.x + Math.sin(b) * (q + 3.1), z = I.z + Math.cos(b) * (q + 3.1); if (Math.abs(x) > HALF - 20 || Math.abs(z) > HALF - 20) continue; const [mx, mz] = [I.x + Math.sin(b) * q * 0.94, I.z + Math.cos(b) * q * 0.94]; best = { x, z, y: topOf(I, mx, mz) - 0.9, yaw: b + Math.PI / 2, m: [mx, topOf(I, mx, mz), mz] }; break; } return best; }
    const ow = this.game.overworld, T = ow.terrain, C = ow.collision; let best = null, bs = 1e9; for (let r = 7; r <= 19; r += 4) for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (Math.hypot(x, z) > 170) continue; for (const yaw of [a + Math.PI / 2, a]) { let h = -9, s = r * 0.5; for (let q = -9; q <= 9; q += 3) { const X = x + Math.sin(yaw) * q, Z = z + Math.cos(yaw) * q; h = Math.max(h, T.heightAt(X, Z), 0); for (const o of C.near(X, Z, 2.6)) if (o.yMax - T.heightAt(X, Z) > 1.2 && !o.isle) s += 3; } s += Math.max(0, h - p.y - 1) * 4; const mx = x - Math.sin(a) * Math.min(r - 1, 4.4), mz = z - Math.cos(a) * Math.min(r - 1, 4.4), my = C.heightAt(mx, mz, p.y + 3); if (my < -0.4 || Math.abs(my - p.y) > 3.5) s += 12; if (s < bs) { bs = s; best = { x, z, y: h + 3.0, yaw, m: [mx, my, mz] }; } } } return best;
  }
  summon() { const p = this.game.player.pos, b = this.berth(p); if (!b) return false; this.to = b; if (this.state === 'away' || this.pos.distanceTo(p) > 150) { const a = Math.random() * 6.28; this.pos.set(p.x + Math.sin(a) * 95, Math.max(p.y + 45, 70), p.z + Math.cos(a) * 95); this.yaw = a + Math.PI; } this.state = 'come'; this.st = 0; this.call(0.8); return true; }
  update(dt) {
    const g = this.game, U = this.W.U, p = g.player; this.t += dt; this.st = (this.st || 0) + dt; const on = this.state !== 'away' && g.level === g.overworld; this.obj.visible = on; if (!on) return;
    switch (this.state) {
      case 'orbit': { this.a += dt * 0.075; const q = 72 + Math.sin(this.a * 2.3) * 9; this.steer(dt, Math.sin(this.a) * q + 6, 88 + Math.sin(this.a * 1.7) * 11, Math.cos(this.a) * q, 7.5, 0.5); if (g.mode === 'play' && rate(0.0006, dt)) this.call(clamp(1 - this.pos.distanceTo(p.pos) / 150, 0, 0.6)); break; }
      case 'come': { const b = this.to, d = this.steer(dt, b.x, b.y, b.z, 25, 1.2); if (d < 11 || this.st > 14) { this.state = 'dock'; this.st = 0; this.from = this.pos.clone(); this.fromYaw = this.yaw; const o = angleDiff(this.yaw, b.yaw); if (Math.abs(o) > Math.PI / 2) b.yaw += Math.PI; } break; }
      case 'dock': { const b = this.to, u = Math.min(1, this.st / 2.6), e = u * u * (3 - 2 * u); this.pos.lerpVectors(this.from, V3().set(b.x, b.y, b.z), e); this.yaw = this.fromYaw + angleDiff(this.fromYaw, b.yaw) * e; this.pitch = damp(this.pitch, 0, 2, dt); this.roll = damp(this.roll, 0, 2, dt); this.v = damp(this.v, 1, 2, dt); if (u >= 1) { this.state = 'wait'; this.st = 0; this.mount.pos.set(...b.m); this.call(0.5); if (!g.save.flags.whaleRode) g.ui.toast('Zefira ti aspetta: avvicinati e sali in groppa.', 3200); } break; }
      case 'wait': { const b = this.to; this.pos.y = b.y + Math.sin(this.t * 0.9) * 0.16; this.pitch = damp(this.pitch, 0, 2, dt); this.roll = Math.sin(this.t * 0.7) * 0.025; if (this.st > 70 || (this.st > 12 && p.pos.distanceTo(this.pos) > 42)) this.free(); break; }
      case 'ride': break;
      case 'leave': this.steer(dt, this.pos.x + Math.sin(this.yaw) * 40, 90, this.pos.z + Math.cos(this.yaw) * 40, 14, 0.4); if (this.pos.y > 78 || this.st > 12) { this.state = 'orbit'; this.a = Math.atan2(this.pos.x, this.pos.z); } break;
    }
    this.pose(dt);
  }
  free() { this.state = 'leave'; this.st = 0; }
  pose(dt) {
    const U = this.W.U, sp = clamp(this.v / 10, 0.35, 1.5), g = this.game, night = g.overworld.sky.isNight ? 1 : 0; this.phase = (this.phase || 0) + dt * (0.6 + sp * 0.75); U.uT.value = this.phase; U.uAmp.value = 0.5 + sp * 0.55; this.sing = Math.max(0, this.sing - dt * 0.3); this.glow = damp(this.glow, 0.45 + night * 1.5 + Math.min(1, this.sing * 2) * 3.2, 3, dt); U.uGlow.value = this.glow; this.light.intensity = night * 1.6 + this.sing * 3;
    for (const f of this.W.fins) { const s = f.userData.s, q = this.phase * 1.5; f.rotation.set(0.12 + Math.sin(q - 0.9) * 0.12, -s * (0.28 + this.roll * s * 0.3), s * (-0.28 + Math.sin(q) * 0.24 * sp - this.roll * s * 0.5)); }
    this.blink -= dt; if (this.blink < -0.28) this.blink = 2.5 + Math.random() * 4; for (const l of this.W.lids) l.rotation.x = damp(l.rotation.x, this.blink < 0 ? 0.95 : -0.45 + (this.state === 'wait' ? 0.18 : 0), 16, dt);
    this.obj.position.copy(this.pos); this.obj.rotation.set(this.pitch, this.yaw, this.roll); this.obj.updateMatrixWorld(true);
    if (rate(0.25 * sp, dt) && this.pos.distanceTo(g.camera.position) < 90) { const q = V3().set((Math.random() - 0.5) * 3, 0.4, -6 - Math.random() * 3).applyMatrix4(this.obj.matrixWorld); g.particles.emit({ x: q.x, y: q.y, z: q.z, count: 1, spread: 0.8, velSpread: 0.4, color: night ? '#9fe4ff' : '#ffffff', alpha: 0.7, alpha2: 0, size: 0.2, size1: 0.02, life: 2.2 }); }
  }
  seat(v) { return v.set(0, backY(SEAT_Z) + 0.02, SEAT_Z).applyMatrix4(this.obj.matrixWorld); }
}

// ---------------------------------------------------------------- the islands, their quest and their music
export class Isles {
  constructor(game) { this.game = game; this.t = 0; this.wheelV = 0; }
  get F() { return this.game.save?.flags || {}; }
  async build(ow, quality) {
    const g = this.game, C = ow.collision, T = ow.terrain; C.sky = isleY; for (const b of BELLS) isleClear.push([...b.pos, b.up ? 1.3 : 1.0]); this.land = buildIsles(ow.scene, C, quality);
    this.bells = BELLS.map((_, i) => { const b = new SkyBell(this, i); ow.staticEntities.push(b); ow.scene.add(b.obj); return b; });
    // the columns between one island and the next: each stands on a rim, facing the way to go
    const D = (x, z, y, top, when, ground) => g.sky.addDraft(ow, x, z, y, top, when, ground), open = () => !!this.F.skyOpen, rim = (I, J, up) => { const [x, z] = at(I, toward(I, J), 0.9); D(x, z, topOf(I, x, z), up, open, false); };
    D(WHEEL[0], WHEEL[1], T.heightAt(...WHEEL), 84, open, true); rim(A, B, 92); rim(B, R, 101); rim(R, K, 110); rim(K, S, 116); rim(S, R, 112);
    // the pinwheel of stone
    const m = mats(), W = this.wheel = new THREE.Group(), wx = WHEEL[0] + 5.6, wz = WHEEL[1] + 1.2, wy = T.heightAt(wx, wz); W.position.set(wx, wy, wz); W.rotation.y = 1.0; W.add(mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.4, 14), m.stone, 0, 0.12, 0), mesh(new THREE.CylinderGeometry(0.17, 0.3, 2.9, 10, 4), m.stone, 0, 1.6, 0)); const hub = this.hub = new THREE.Group(); hub.position.set(0, 2.9, 0.26); for (let k = 0; k < 8; k++) { const b = new THREE.Group(); b.rotation.z = k * Math.PI / 4; const s = new THREE.Shape(); s.moveTo(0.05, 0.15); s.lineTo(0.42, 0.5); s.lineTo(0.3, 1.28); s.lineTo(0, 1.4); s.closePath(); b.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }), k % 2 ? m.stone : m.gold)); hub.add(b); } hub.add(mesh(new THREE.SphereGeometry(0.2, 18, 12), m.gold, 0, 0, 0.08)); W.add(hub); this.wheelL = new VLight('#a8f0c8', 0, 9); this.wheelL.position.y = 2.6; W.add(this.wheelL); ow.scene.add(W); C.addCircle(wx, wz, 0.8, wy - 1, wy + 3, { cam: false });
    ow.staticEntities.push({ pos: W.position, alive: true, update() {}, onSong: (id) => { if (id !== 'breeze' || this.F.skyOpen || !g.save.items.glider || g.player.pos.distanceTo(W.position) > 13) return false; this.open(); return true; }, interact: { label: 'Esamina', range: 2.4, can: () => !this.F.skyOpen, do: () => this.look() } });
    // the altar
    const al = this.land.altar; this.gems = [0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2 + 0.785, mt = std({ color: '#8fd8ff', emissive: '#4ab4ff', emissiveIntensity: 0.1, roughness: 0.15 }), o = mesh(new THREE.OctahedronGeometry(0.2).scale(0.8, 1.35, 0.8), mt, al.x + Math.sin(a) * 1.02, al.y + 1.24, al.z + Math.cos(a) * 1.02); ow.scene.add(o); return o; }); this.altarL = new VLight('#a8e4ff', 0, 12); this.altarL.position.set(al.x, al.y + 2.4, al.z); ow.scene.add(this.altarL);
    ow.staticEntities.push({ pos: new THREE.Vector3(al.x, al.y, al.z), alive: true, update() {}, interact: { label: 'Tocca l\'altare', range: 3.2, can: () => !g.save.songs.whale, do: () => this.shrine() } });
    { const [x, z] = at(A, 3.9, 0.55), [u, w] = at(S, 0.9, 0.72), [k, q] = at(R, 5.6, 0.72); ow.staticEntities.push(new Chest(g, x, z, 0.8, 'gem20', 'chestSkyA', { y: topOf(A, x, z) }), new Chest(g, k, q, 2.4, 'arrows10', 'chestSkyC', { y: topOf(R, k, q) }), new Chest(g, u, w, 4, 'gem50', 'chestSkyB', { y: topOf(S, u, w), big: true })); }
    this.whale = new Zefira(this); ow.scene.add(this.whale.obj); ow.staticEntities.push(this.whale.mount);
  }
  // the Nembi are born again with the other creatures of the valley; those that hold the bell of the garden only until it rings
  foes() { const F = this.F, g = this.game; return FOES.map(([k, a, d]) => { const I = ISLES[k], [x, z] = at(I, a, d); return new Nembo(g, x, z, { y: topOf(I, x, z), isle: I, bellGuard: k === 1 }); }).filter((n, i) => { n.bellGuard = FOES[i][0] === 1; return true; }); }
  get guards() { return this.game.overworld.entities.filter((e) => e.bellGuard && e.alive).length; }
  sync() { const w = this.whale; if (!w) return; if (this.game.player?.whale) this.game.player.leapWhale(true); w.state = this.game.save?.songs?.whale ? 'orbit' : 'away'; w.st = 0; this.music = null; this.inside = false; this.hub.rotation.z = 0; }
  objective() { const g = this.game, F = this.F, n = bellN(F); if (!F.skyQuest || g.save.songs.whale) return; g.ui.objective(!F.skyOpen ? 'Suona la Brezza davanti alla girandola di pietra, sulla riva a ovest del mulino' : n < 4 ? `Fai suonare le campane del cielo (${n} di 4)` : 'Raggiungi il santuario, sull\'isola più alta'); }
  look() { const g = this.game; return g.say([{ s: '', t: g.save.items.glider ? 'Una girandola di pietra, ferma da chissà quanto. Alla base è inciso un soffio di vento: aspetta una melodia leggera.' : 'Una girandola di pietra, ferma da chissà quanto. Le pale puntano tutte verso il cielo.' }]); }
  async open() {
    const g = this.game, F = this.F, W = this.wheel.position, V = (x, y, z) => new THREE.Vector3(x, y, z); F.skyOpen = true; F.skyQuest = true; this.wheelV = 0.5; for (const e of this.foes()) g.addEntity(e);
    await g.cutscene(async () => {
      g.camRig.setCut(V(W.x + 5, W.y + 2.6, W.z + 6), V(W.x, W.y + 2.6, W.z), 2.5); await wait(900); this.wheelV = 9; g.audio.play('gust', { vol: 1 }); g.audio.play('secret'); g.camRig.shake(0.12, 1.2); await wait(2100);
      g.camRig.setCut(V(WHEEL[0] + 13, W.y + 3, WHEEL[1] + 17), V(WHEEL[0], W.y + 26, WHEEL[1]), 2, { snap: true, lookDrift: V(3, 9, -1) }); await wait(3600);
      g.camRig.setCut(V(-92, 70, 58), V(A.x, A.y - 1, A.z), 2, { snap: true, drift: V(1.4, 3, -1.2), lookDrift: V(7, 3.4, 0) }); g.ui.toast('Le isole di Zefira', 3600); await wait(5600);
    }); this.objective(); g.saveGame();
  }
  async shrine() {
    const g = this.game, F = this.F, n = bellN(F), S0 = g.save; if (n < 4) return g.say([{ s: '', t: n ? `Sull'altare ${n === 1 ? 'una pietra splende' : `${['', '', 'due', 'tre'][n]} pietre splendono`}. Le altre aspettano ancora la loro campana.` : 'Quattro pietre spente circondano una balena scolpita nell\'oro. Ognuna porta il segno di una campana.' }]);
    if (g.say.busy) return; g.mode = 'cutscene'; for (let i = 0; i < 4; i++) { this.gemFlash = i; g.audio.play('skybell', { pitch: [1, 1.125, 1.335, 0.75][i], vol: 0.7 }); g.particles.magic(this.gems[i].position.x, this.gems[i].position.y, this.gems[i].position.z, '#a8e4ff', 26); await wait(620); }
    g.mode = 'dialog'; await g.say([{ s: '', t: 'Le campane rispondono una dopo l\'altra, da un\'isola all\'altra. Insieme fanno una melodia.' }]); await g.teachSong('whale', 'Il vento'); await this.arrival();
  }
  async arrival() {
    const g = this.game, w = this.whale, al = this.land.altar, V = (x, y, z) => new THREE.Vector3(x, y, z), p = g.player; this.F.whaleMet = true; g.audio.stopMusic(1.2);
    const b = w.berth(V(S.x + 14, S.y, S.z + 10)); w.to = b; await g.cutscene(async () => {
      p.yaw = Math.atan2(b.x - p.pos.x, b.z - p.pos.z); g.camRig.setCut(V(al.x - 5.5, al.y + 2.4, al.z - 5), V(b.x, al.y + 1, b.z), 1.4); w.call(0.7); await wait(2600);
      const f = b.yaw, dx = Math.sin(f), dz = Math.cos(f), ox = Math.sin(f - Math.PI / 2) * 1, oz = Math.cos(f - Math.PI / 2) * 1, out = Math.sign(ox * (b.x - S.x) + oz * (b.z - S.z)) || 1; w.pos.set(b.x - dx * 46 + ox * out * 14, b.y - 34, b.z - dz * 46 + oz * out * 14); w.yaw = f; w.v = 13; w.vy = 6; w.state = 'come'; w.st = 0; g.audio.playMusic('whale', 1.5); this.music = 'whale';
      g.camRig.setCut(V(b.x + dx * 8 + ox * out * 13, b.y + 3, b.z + dz * 8 + oz * out * 13), V(b.x - dx * 18, b.y - 9, b.z - dz * 18), 1.1, { snap: true, lookDrift: V(dx * 3.6, 2.2, dz * 3.6) }); await wait(3600); w.call(1); g.ui.areaTitle('Zefira', 'La balena del cielo'); await wait(2600);
      g.camRig.setCut(V(b.x + dx * 15 + ox * out * 6, b.y + 1.6, b.z + dz * 15 + oz * out * 6), V(b.x + dx * 4, b.y + 0.6, b.z + dz * 4), 1.6, { snap: true, drift: V(-dx * 0.5, 0.1, -dz * 0.5) }); for (let i = 0; i < 60 && w.state !== 'wait'; i++) await wait(200); await wait(1600);
    }); g.ui.objective('Sali in groppa a Zefira'); g.saveGame();
  }
  song() { const g = this.game, w = this.whale, p = g.player; if (w.state === 'wait' || w.state === 'dock' || w.state === 'come') { w.call(0.8); g.ui.toast('Zefira è già qui vicino.', 2200); return; } if (!w.summon()) { g.ui.toast('Zefira risponde da lontano, ma qui non trova spazio per scendere.', 3000); return; } g.ui.toast('Zefira ti ha sentito: guarda il cielo!', 3000); }
  update(dt) {
    const g = this.game, ow = g.overworld, p = g.player; if (!this.land || !p) return; const here = g.level === ow, F = this.F, title = g.mode === 'title'; this.land.root.visible = here; if (!here) return; this.t += dt; const focus = title ? g.camera.position : p.pos;
    const sky = ow.sky, u = this.land.clouds.material.uniforms; u.uT.value = this.t; const h = sky.hemi, s = sky.sun; u.uLit.value.copy(s.color).multiplyScalar(s.intensity * 0.27).add(TMP.copy(h.color).multiplyScalar(h.intensity * 0.3)); u.uShade.value.copy(h.color).multiplyScalar(h.intensity * 0.36).add(TMP.copy(s.color).multiplyScalar(s.intensity * 0.06)); for (const f of this.land.falls) { f.material.uniforms.uT.value = this.t; f.material.uniforms.uLit.value.copy(u.uLit.value); }
    for (const { I, g: q } of this.land.near) q.visible = focus.y > I.y - 12 && Math.hypot(focus.x - I.x, focus.z - I.z) < I.r + 75;
    if (!title) { this.wheelV = damp(this.wheelV, F.skyOpen ? 1.4 : 0, 0.5, dt); this.hub.rotation.z -= this.wheelV * dt; this.wheelL.intensity = F.skyOpen ? 0.9 : F.skyQuest ? 0.9 + Math.sin(this.t * 2.4) * 0.6 : 0; const n = bellN(F); this.gems.forEach((o, i) => { const on = F['skybell' + i]; o.material.emissiveIntensity = damp(o.material.emissiveIntensity, on ? 1.9 + Math.sin(this.t * 2 + i) * 0.4 : 0.06, 3, dt); o.position.y = this.land.altar.y + 1.24 + (on ? Math.sin(this.t * 1.5 + i) * 0.06 : 0); o.rotation.y += dt * (on ? 1 : 0.1); }); this.altarL.intensity = n * 0.55; }
    this.whale.update(dt);
    // music: airy on the islands, wide on the whale's back
    const up = p.pos.y > SKY_Y && !!isleAt(p.pos.x, p.pos.z, 5), m = title ? null : p.state === 'whale' ? 'whale' : up || (this.music === 'isles' && p.pos.y > SKY_Y + 4) ? 'isles' : null; if (m !== this.music && g.mode !== 'cutscene') { this.music = m; g.updateMusic(true); }
  }
}
const TMP = new THREE.Color();

// ---------------------------------------------------------------- Arin on Zefira's back (mixed into Player)
export const whaleback = {
  boardWhale(w) {
    const g = this.game, F = g.save.flags; if (this.horse) this.dismount(true); this.setLock(null); this.whale = w; w.state = 'ride'; w.st = 0; w.v = 1.5; w.vy = 0; this.state = 'whale'; this.t2 = 0; this.vel.set(0, 0, 0); this.hopFrom = this.pos.clone(); this.onGround = true; g.audio.play('jump'); g.audio.play('breeze', { vol: 1.2 }); g.camRig.snapBehind({ yaw: w.yaw }); g.camRig.pitch = 0.3;
    if (!F.whaleRode) { F.whaleRode = true; g.ui.objective('Il cielo è tuo. Suona il Canto del Cielo quando vuoi rivedere Zefira'); g.saveGame(); } g.ui.toast(g.keyText('{KeyW} più veloce · {KeyA} {KeyD} per virare · {Space} su · {ShiftLeft} giù · clic: canta con lei · {KeyE} per scendere'), 6500);
  },
  leapWhale(quiet) {
    const g = this.game, w = this.whale; if (!w) return; this.whale = null; const h = g.level.collision.heightAt(this.pos.x, this.pos.z, this.pos.y), low = this.pos.y - h; this.state = 'normal'; this.vel.set(0, 0, 0); this.flyT = g.time; if (quiet) { w.free(); return; }
    if (low < 11) { // near the ground: down her flank, on the side with firm land
      let best = null; for (const s of [1, -1]) { const x = w.pos.x + Math.cos(w.yaw) * s * 4.3 + Math.sin(w.yaw) * 3, z = w.pos.z - Math.sin(w.yaw) * s * 4.3 + Math.cos(w.yaw) * 3, y = g.level.collision.heightAt(x, z, this.pos.y); const k = (y > 0.1 ? 0 : 9) + Math.abs(this.pos.y - y); if (!best || k < best.k) best = { k, x, z, y }; } this.pos.x = best.x; this.pos.z = best.z; this.pos.y = Math.max(best.y, Math.min(this.pos.y, best.y + 3.5)); this.onGround = false; w.state = 'wait'; w.st = 30; w.to = { x: w.pos.x, y: w.pos.y, z: w.pos.z, yaw: w.yaw }; w.mount.pos.set(best.x, best.y, best.z); return;
    }
    this.pos.y += 1.2; this.vel.set(Math.sin(this.yaw) * 7, 6, Math.cos(this.yaw) * 7); this.onGround = false; if (g.save.items.glider) { this.startGlide(false); this.vel.y = 7; } w.free();
  },
  rideWhale(dt, wish, ctl) {
    const g = this.game, inp = g.input, w = this.whale; if (!w) { this.state = 'normal'; return; } this.t2 += dt; const f = g.camRig.forward(), fw = wish.x * f.x + wish.z * f.z, W = Math.hypot(wish.x, wish.z), back = ctl && fw < -0.35, up = ctl && inp.down('Space') ? 1 : 0, dn = ctl && inp.down('ShiftLeft') ? 1 : 0; let off = 0; if (ctl && W > 0.1 && !back) off = clamp(angleDiff(w.yaw, Math.atan2(wish.x, wish.z)), -1, 1);
    w.turn = damp(w.turn || 0, off * 0.85, 2.2, dt); w.yaw += w.turn * dt; w.roll = damp(w.roll, -w.turn * 0.45, 2, dt); w.v = damp(w.v, back ? 3.5 : ctl && W > 0.1 && fw > 0.3 ? 17 : 9, 0.8, dt); let vy = (up - dn) * 8.5; if (w.pos.y > CEIL) vy = Math.min(vy, -2); w.vy = damp(w.vy, vy, 1.6, dt); w.go(dt);
    const r = Math.hypot(w.pos.x, w.pos.z); if (r > 165) { const k = Math.min(1, (r - 165) / 12); w.pos.x -= w.pos.x / r * w.v * k * dt * 1.05; w.pos.z -= w.pos.z / r * w.v * k * dt * 1.05; if (!(this.windT > g.time)) { this.windT = g.time + 8; g.ui.toast('Zefira non si allontana dalla valle.', 2400); } }
    if (ctl && this.t2 > 1 && (inp.mHit(0) || inp.hit('KeyJ')) && w.sing < 0.35) { w.call(1); g.particles.ring(w.pos.x, w.pos.y + 2, w.pos.z, '#a8e8ff', 9, 70); } w.pose(0); w.obj.updateMatrixWorld(true); w.seat(this.pos); this.yaw = w.yaw; this.vel.set(Math.sin(w.yaw) * w.v, 0, Math.cos(w.yaw) * w.v); const u = Math.min(1, this.t2 / 0.9); if (u < 1) { const e = u * u * (3 - 2 * u), q = this.pos.clone(); this.pos.lerpVectors(this.hopFrom, q, e); this.pos.y += Math.sin(e * Math.PI) * 2.4; }
    this.flyT = g.time; g.camRig.fovKick = damp(g.camRig.fovKick, clamp((w.v - 9) * 0.9, 0, 8), 2, dt); if (ctl && this.t2 > 1.1 && inp.hit('KeyE')) this.leapWhale();
  },
};
