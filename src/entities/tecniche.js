// The five techniques of the Heron Master, mixed into the player. save.tec = how many are known (0..5); during a lesson the one
// being taught already works (g.maestro.trial).
//  1 parry      raise the shield just before the blow: the attacker reels, the next blow counts double
//  2 thrust     attack during a roll: a long lunge that breaks guards
//  3 the drop   attack in the air, or while running: Arin leaps and falls blade first
//  4 still water  roll just as the blow lands: for a breath the world slows down
//  5 flight     hold the charge past the first light: Arin crosses every enemy around, one after the other
import * as THREE from 'three';
import { clamp, damp, dampAngle, lerp } from '../engine/noise.js';
import { rate } from '../engine/particles.js';

export const TECNICHE = [
  { id: 'parata', name: 'Parata del Canneto', how: 'Alza lo scudo un attimo prima del colpo. Chi attacca barcolla, e il tuo colpo dopo vale il doppio.', key: (k) => k.shield },
  { id: 'affondo', name: 'Affondo della Canna', how: 'Attacca durante una capriola. Rompe le guardie.', key: (k) => `${k.roll} + ${k.atk}` },
  { id: 'goccia', name: 'Caduta della Goccia', how: 'Attacca in corsa, oppure mentre sei in aria. Colpisce tutto intorno a dove cadi.', key: (k) => `${k.run} + ${k.atk}` },
  { id: 'acqua', name: 'Acqua Ferma', how: 'Rotola via all\'ultimo istante. Per un respiro, il mondo rallenta.', key: (k) => k.roll },
  { id: 'volo', name: 'Volo dell\'Airone', how: 'Carica la spada fino alla seconda luce, poi lascia andare. Attraversi tutti i nemici vicini.', key: (k) => `tieni ${k.atk}` },
];
export const PARRY = 0.24, DODGE = 0.24, THRUST = { stop: 0.07, shake: 0.18, knock: 10 }, DROP = { stop: 0.09, shake: 0.32, knock: 11 }, CHARGE2 = 1.25;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), feet = ['#dfeaff', '#8fb4e8'];

// a wave of light that runs over the ground, following its shape: a disc of rings, laid on the terrain once, lit where the front is
const WR = 14, WA = 56;
class Onda {
  constructor(game, x, y, z, R, T, color, flat) {
    this.game = game; this.pos = V(x, y, z); this.alive = true; this.t = 0; this.T = T; const C = game.level.collision, P = [], U = [], I = []; for (let i = 0; i <= WR; i++) for (let k = 0; k <= WA; k++) { const u = i / WR, a = k / WA * 6.28318, px = x + Math.sin(a) * R * u, pz = z + Math.cos(a) * R * u; let h = flat ? y : C.heightAt(px, pz, y + 0.9); if (!(Math.abs(h - y) < 1.4)) h = y; P.push(px - x, h - y + 0.07, pz - z); U.push(u, k / WA); if (i < WR && k < WA) { const q = i * (WA + 1) + k, n = q + WA + 1; I.push(q, n, q + 1, q + 1, n, n + 1); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I);
    this.obj = new THREE.Mesh(G, new THREE.ShaderMaterial({ uniforms: { uF: { value: 0 }, uC: { value: new THREE.Color(color) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uF; uniform vec3 uC; varying vec2 vU; void main(){ float r = 1.0 - (1.0 - uF) * (1.0 - uF), d = r - vU.x, w = 0.03 + 0.05 * uF; float edge = smoothstep(-w, 0.0, d) * exp(-max(d, 0.0) * (9.0 + 8.0 * uF)); float streak = 0.72 + 0.28 * sin(vU.y * 201.0 + sin(vU.y * 61.0) * 3.0); float a = edge * mix(1.0, streak, smoothstep(0.0, 0.12, d)) * (1.0 - uF) * smoothstep(1.0, 0.9, vU.x) * smoothstep(0.0, 0.12, vU.x); if (a < 0.004) discard; gl_FragColor = vec4(uC * a * 1.5, a); }' })); this.obj.position.copy(this.pos); this.obj.renderOrder = 3; this.obj.userData.noChunk = true;
  }
  update(dt) { this.t += this.game.still > 0 ? dt * 5 : dt; this.obj.material.uniforms.uF.value = Math.min(1, this.t / this.T); if (this.t >= this.T) { this.alive = false; this.remove = true; } }
  dispose() { this.obj.geometry.dispose(); this.obj.material.dispose(); }
}
const BONES = ['spine', 'chest', 'head', 'upperarm.l', 'upperarm.r', 'lowerarm.l', 'lowerarm.r', 'upperleg.l', 'upperleg.r', 'lowerleg.l', 'lowerleg.r'], _a = V(), _b = V(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _e = new THREE.Euler(), _e2 = V();

export const tecnico = {
  wave(R, T, color = '#a8d4ff', flat = false) { this.game.addEntity(new Onda(this.game, this.pos.x, this.pos.y, this.pos.z, R, T, color, flat)); },
  // the poses the clips do not have: limbs are aimed in the body's own frame (x to the left hand, y up, z out of the chest) over the
  // clip, and given back before the next one (swimUndo)
  techPose(dt) {
    const st = this.state, on = st === 'drop' || st === 'thrust' || st === 'flight'; this.poseK = damp(this.poseK || 0, on ? 1 : 0, on ? 30 : 14, dt); if (on) this.poseS = st; const k = this.poseK; if (k < 0.03) return;
    const B = this.model.bones, sw = this.sword; this.limbs = BONES.map((n) => B[n]).filter(Boolean).concat(sw).map((b) => [b, b.quaternion.clone()]); this.obj.updateMatrixWorld(true); const root = this.obj.quaternion;
    const dir = (o, from, x, y, z, w = 1) => { o.parent.getWorldQuaternion(_q).invert(); _a.set(x, y, z).normalize().applyQuaternion(root).applyQuaternion(_q); _r.setFromUnitVectors(_b.copy(from).normalize(), _a); o.quaternion.slerp(_r, k * w); o.updateMatrixWorld(true); };
    const aim = (n, x, y, z) => { const b = B[n], c = b && b.children[0]; if (c) dir(b, c.position, x, y, z); }, bend = (n, x, y = 0) => { const b = B[n]; if (b) { _q.setFromEuler(_e.set(x * k, y * k, 0)); b.quaternion.multiply(_q); b.updateMatrixWorld(true); } };
    const blade = (x, y, z) => { if (sw.parent === B['handslot.r']) dir(sw, _e2.copy(sw.userData.tipLocal).sub(sw.userData.baseLocal), x, y, z); };
    if (this.poseS === 'drop') {
      const up = this.dropping === false, down = this.dropping === 'giu';
      if (up) { bend('chest', -0.3); aim('upperarm.r', -0.35, 1, -0.1); aim('lowerarm.r', 0.3, 0.8, -0.7); aim('upperarm.l', 0.45, 1, 0); aim('lowerarm.l', -0.5, 0.8, -0.4); aim('upperleg.l', 0.12, -0.6, 0.8); aim('lowerleg.l', 0.05, -0.7, -0.75); aim('upperleg.r', -0.12, -1, -0.35); aim('lowerleg.r', -0.05, -0.5, -0.9); blade(0.1, 0.35, -1); }
      else { bend('chest', down ? 0.5 : 0.28); bend('head', down ? -0.1 : 0.2); aim('upperarm.r', -0.25, -0.35, 0.9); aim('lowerarm.r', 0.55, -0.35, 0.75); aim('upperarm.l', 0.25, -0.35, 0.9); aim('lowerarm.l', -0.55, -0.3, 0.75); if (down) { aim('upperleg.l', 0.2, -0.45, 0.9); aim('lowerleg.l', 0.05, -1, -0.1); aim('upperleg.r', -0.25, -0.9, -0.25); aim('lowerleg.r', -0.05, -0.35, -1); } else { aim('upperleg.l', 0.25, -0.35, 0.9); aim('lowerleg.l', 0.05, -0.8, -0.65); aim('upperleg.r', -0.25, -0.35, 0.9); aim('lowerleg.r', -0.05, -0.8, -0.65); } blade(0, -1, down ? 0.12 : 0.04); }
    } else if (this.poseS === 'thrust') { bend('chest', 0.22, 0.5); aim('upperarm.r', -0.1, 0.02, 1); aim('lowerarm.r', 0.08, 0.02, 1); aim('upperarm.l', 0.75, -0.2, -0.8); aim('lowerarm.l', 0.6, 0, -1); aim('upperleg.l', 0.12, -0.75, 0.75); aim('lowerleg.l', 0.02, -1, 0.02); aim('upperleg.r', -0.15, -0.75, -0.75); aim('lowerleg.r', -0.05, -0.55, -0.95); blade(0.02, 0.03, 1); }
    else { const w = Math.sin(this.t * 21) * 0.18; bend('chest', 0.35); bend('head', -0.3); aim('upperarm.r', -1, 0.28 + w, -0.25); aim('lowerarm.r', -1, 0.1 + w * 1.6, -0.5); aim('upperarm.l', 1, 0.28 + w, -0.25); aim('lowerarm.l', 1, 0.1 + w * 1.6, -0.5); aim('upperleg.l', 0.12, -0.75, -0.7); aim('lowerleg.l', 0.05, -0.35, -1); aim('upperleg.r', -0.15, -0.55, 0.75); aim('lowerleg.r', -0.05, -1, -0.25); blade(-1, 0.05, -0.35); }
  },
  tec(n) { const g = this.game; return (g.save.tec || 0) >= n || (g.maestro?.trial || 0) >= n; },
  feathers(n, y = 1.1, s = 2.4) { this.game.particles.emit({ x: this.pos.x, y: this.pos.y + y, z: this.pos.z, count: n, spread: 0.35, velSpread: s, vy: 0.8, gravity: 0.6, drag: 1.8, color: feet[0], color2: feet[1], size: 0.15, size1: 0.06, life: 1.1, additive: false }); },
  // the enemy in front that a leap or a lunge would want to reach
  prey(range, cos = 0.55) { let best = null, bd = 1e9; const f = this.facing; for (const e of this.game.level.entities) { if (!e.enemy || !e.alive || e.targetable === false) continue; const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z, d = Math.hypot(dx, dz); if (d > range || Math.abs(e.pos.y - this.pos.y) > 2.6 || (d > 0.8 && (dx * f.x + dz * f.z) / d < cos)) continue; if (d < bd) { bd = d; best = e; } } return best; },
  airborne() { if (this.onGround) return 0; const h = this.game.level.collision.heightAt(this.pos.x, this.pos.z, this.pos.y + 0.05); return h < -40 ? 0 : this.pos.y - h; },
  // an attack that is not the first of a combo: true if a technique took it
  techAttack(wish, sprint) {
    if (this.game.level.home || !this.tec(3)) return false; if (this.airborne() > 0.9) { this.startDrop(false); return true; }
    if (sprint && this.onGround && wish.lengthSq() > 0.25 && Math.hypot(this.vel.x, this.vel.z) > 6.6 && !this.wading()) { this.startDrop(true); return true; } return false;
  },

  // ---------------------------------------------------------------- 1: the parry
  guardTick(dt, down) { if (down && !this.guardWas) this.guardT = 0; else this.guardT = Math.min(9, (this.guardT ?? 9) + dt); this.guardWas = down; if (this.ripT > 0) { this.ripT -= dt; if (rate(0.5, dt)) { const q = this.swordTip(); this.game.particles.emit({ x: q.x, y: q.y, z: q.z, count: 1, spread: 0.05, velSpread: 0.4, color: '#fff2b0', size: 0.17, size1: 0, life: 0.3 }); } } },
  parry(from, opts) {
    const g = this.game, x = this.pos.x + this.facing.x * 0.6, z = this.pos.z + this.facing.z * 0.6, y = this.pos.y + 1.15; this.ripT = 2; this.iframes = Math.max(this.iframes, 0.45); this.guardT = 9; this.vel.x *= 0.2; this.vel.z *= 0.2; this.did('parry'); this.did('shield');
    g.audio.play('hitMetal', { pitch: 1.75, vol: 1.1 }); g.audio.play('skybell', { vol: 0.5, pitch: 1.5 }); g.particles.emit({ x, y, z, count: 26, velSpread: 7, color: '#ffffff', color2: '#ffd870', size: 0.2, size1: 0.02, life: 0.38, drag: 4 }); g.particles.ring(x, y, z, '#ffe9a0', 1.6, 26); g.hitStop(0.13); g.camRig.shake(0.16, 0.18); g.input.rumble?.(0.6, 110); g.race.pop('Parata!', 'ok');
    let who = null, bd = 4.5; for (const e of g.level.entities) if (e.enemy && e.alive) { const d = Math.hypot(e.pos.x - from.x, e.pos.z - from.z); if (d < bd) { bd = d; who = e; } } if (who && !opts.projectile) { if (who.daze) who.daze(); else if (!who.boss) { who.dazeT = 1.5; g.particles.emit({ x: who.pos.x, y: who.pos.y + (who.height || 1) + 0.3, z: who.pos.z, count: 8, spread: 0.4, velSpread: 0.6, color: '#fff2a0', size: 0.2, size1: 0, life: 0.9 }); } } return 'blocked';
  },

  // ---------------------------------------------------------------- 4: still water
  dodge(from) {
    const g = this.game; if (this.stillCD > g.time) return; this.stillCD = g.time + 3.2; g.still = 1.7; this.did('still'); g.audio.play('hush', { vol: 0.9, pitch: 0.7 }); g.audio.play('harp', { vol: 0.5 }); g.audio.play('swingBig', { pitch: 0.45, vol: 0.5 }); g.race.pop('Acqua ferma', 'ok'); this.feathers(16); this.wave(9, 1.1, '#6fb8ff'); this.iframes = Math.max(this.iframes, 0.5); g.maestro?.dodged(from);
  },

  // ---------------------------------------------------------------- 2: the thrust
  startThrust() {
    const g = this.game; this.state = 'thrust'; this.t2 = 0; this.hitSet.clear(); this.did('thrust'); const e = this.lockTarget || this.prey(5.5, 0.4); if (e) this.yaw = Math.atan2(e.pos.x - this.pos.x, e.pos.z - this.pos.z); else this.yaw = Math.atan2(this.rollDir.x, this.rollDir.z); g.audio.play('swing', { pitch: 1.35 }); g.audio.play('swingBig', { pitch: 1.5, vol: 0.6 }); this.iframes = Math.max(this.iframes, 0.12);
  },
  thrust(dt) {
    const g = this.game;
    if (this.t2 < 0.2 && rate(1.6, dt)) { const a = Math.random() * 6.28, q = 0.35 + Math.random() * 0.4; g.particles.emit({ x: this.pos.x + this.facing.x * 0.9 + Math.cos(a) * q * this.facing.z, y: this.pos.y + 1 + Math.sin(a) * q, z: this.pos.z + this.facing.z * 0.9 - Math.cos(a) * q * this.facing.x, count: 1, vx: -this.facing.x * 5, vz: -this.facing.z * 5, color: '#ffffff', color2: '#a8d4ff', size: 0.13, size1: 0.02, life: 0.3 }); }
    this.t2 += dt; const u = this.t2 / 0.44, v = u < 0.5 ? 17 * (1 - u * 1.5) : 0, e = this.lockTarget || this.prey(1.7, 0.3), stop = e && Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z) < (e.radius || 0.5) + 1; const sp = stop ? 0 : v; this.vel.x = damp(this.vel.x, this.facing.x * sp, 26, dt); this.vel.z = damp(this.vel.z, this.facing.z * sp, 26, dt); if (u > 0.06 && u < 0.62) this.swingHits(2.5, 0.72, 2, 'thrust', THRUST); if (u < 0.5 && rate(0.7, dt)) { const q = this.swordTip(); this.game.particles.emit({ x: q.x, y: q.y, z: q.z, count: 1, velSpread: 0.3, color: '#dff0ff', size: 0.2, size1: 0, life: 0.25 }); }
    if (this.state === 'thrust' && u >= 1) this.state = 'normal';
  },

  // ---------------------------------------------------------------- 3: the drop
  startDrop(leap) {
    const g = this.game; this.state = 'drop'; this.t2 = 0; this.dropping = !leap; this.dropY = this.pos.y; this.hitSet.clear(); this.did('drop'); this.landT = 0; const e = this.lockTarget || this.prey(8, 0.5);
    if (leap) { this.vel.y = 9.6; this.onGround = false; let v = 8.2; if (e) { const dx = e.pos.x - this.pos.x, dz = e.pos.z - this.pos.z, d = Math.hypot(dx, dz); this.yaw = Math.atan2(dx, dz); v = clamp((d - (e.radius || 0.5) * 0.6) / 0.56, 1, 13); } else if (Math.hypot(this.vel.x, this.vel.z) > 1) this.yaw = Math.atan2(this.vel.x, this.vel.z); this.dropV = v; this.pos.y += 0.02; g.audio.play('swing', { pitch: 0.8 }); g.particles.dust(this.pos.x, this.pos.y + 0.05, this.pos.z, 6, g.level.dustColor); } else { this.dropV = 2.5; this.vel.y = Math.min(this.vel.y, 1.5); } g.audio.play('sail', { vol: 0.5, pitch: 1.6 });
  },
  drop(dt) {
    const g = this.game; this.t2 += dt; if (this.dropping === 'giu') { this.vel.x = damp(this.vel.x, 0, 18, dt); this.vel.z = damp(this.vel.z, 0, 18, dt); if (this.t2 > 0.3) this.state = 'normal'; return; }
    if (this.onGround && this.t2 > 0.08) { const h = this.dropY - this.pos.y, big = h > 5; this.dropping = 'giu'; this.t2 = 0; this.vel.x *= 0.15; this.vel.z *= 0.15; this.swingHits(big ? 3.6 : 2.7, -1.1, big ? 4 : 3, 'plunge', DROP); if (this.state !== 'drop') this.state = 'drop'; g.audio.play('stomp', { vol: 0.8, pitch: 1.2 }); g.audio.play('hitMetal', { vol: 0.35, pitch: 0.6 }); g.camRig.shake(big ? 0.34 : 0.2, 0.22); g.input.rumble?.(0.7, 130); g.particles.ring(this.pos.x, this.pos.y + 0.12, this.pos.z, '#d6ecff', big ? 4.2 : 3, 40); this.wave(big ? 6 : 4.2, big ? 0.62 : 0.5, '#9cccff'); g.particles.shards(this.pos.x + this.facing.x * 0.5, this.pos.y + 0.1, this.pos.z + this.facing.z * 0.5, g.level.dustColor || '#8a7a5c'); g.particles.dust(this.pos.x, this.pos.y + 0.05, this.pos.z, 12, g.level.dustColor); this.iframes = Math.max(this.iframes, 0.22); if (g.level.cutGrassAt) for (let i = 0; i < 6; i++) { const a = i * 1.047; g.level.cutGrassAt(this.pos.x + Math.cos(a) * 1.7, this.pos.z + Math.sin(a) * 1.7, g); } return; }
    if (!this.dropping && this.vel.y < 0.6) { this.dropping = true; g.audio.play('swingBig', { pitch: 1.1 }); } if (this.dropping) { this.vel.y = Math.max(-26, Math.min(this.vel.y, 0) - 70 * dt); if (rate(0.8, dt)) this.game.particles.emit({ x: this.pos.x, y: this.pos.y + 1, z: this.pos.z, count: 1, spread: 0.2, velSpread: 0.2, color: '#dff0ff', size: 0.24, size1: 0, life: 0.3 }); } this.vel.x = this.facing.x * this.dropV; this.vel.z = this.facing.z * this.dropV; if (this.t2 > 5) this.state = 'normal';
  },

  // ---------------------------------------------------------------- 5: the flight
  startFlight() {
    const g = this.game, C = g.level.collision, seen = new Set(), way = []; let x = this.pos.x, z = this.pos.z; const eye = this.pos.y + 1;
    for (let n = 0; n < 6; n++) { let best = null, bd = 9.5; for (const e of g.level.entities) { if (!e.enemy || !e.alive || e.targetable === false || seen.has(e) || Math.abs(e.pos.y - this.pos.y) > 2.4 || Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z) > 11) continue; const d = Math.hypot(e.pos.x - x, e.pos.z - z); if (d < bd && !(C.raycast(x, eye, z, e.pos.x, eye, e.pos.z, (o) => o.enabled !== false && !o.dynamic && !o.owner && o.cam !== false) < 1)) { bd = d; best = e; } } if (!best) break; seen.add(best); way.push(best); x = best.pos.x; z = best.pos.z; }
    if (!way.length) return false; while (way.length < 3) way.push(way[way.length - 1]); this.state = 'flight'; this.t2 = 0; this.way = way; this.leg = null; this.chargeReady = false; this.setLock(null); this.did('flight'); g.audio.play('flap', { vol: 1.1, pitch: 1.2 }); g.audio.play('swingBig', { pitch: 1.3 }); this.feathers(24); g.still = Math.max(g.still || 0, 0.5 + way.length * 0.2); return true;
  },
  flight(dt) {
    const g = this.game, C = g.level.collision; this.iframes = Math.max(this.iframes, 0.3); this.vel.set(0, 0, 0); this.t2 += dt;
    if (!this.leg) { let e; while (this.way.length && (!(e = this.way.shift()).alive || e.remove)) e = null; if (!e) { this.state = 'normal'; this.iframes = Math.max(this.iframes, 0.45); this.feathers(10); g.audio.play('swing', { pitch: 0.7 }); return; } let a = Math.atan2(e.pos.x - this.pos.x, e.pos.z - this.pos.z); if (e === this.lastFly) a += 0.6; this.lastFly = e; const over = (e.radius || 0.5) + 1.5; let tx = e.pos.x + Math.sin(a) * over, tz = e.pos.z + Math.cos(a) * over; const h = C.heightAt(tx, tz, e.pos.y + 0.8); if (h < -0.4 || Math.abs(h - e.pos.y) > 1.1 || (g.level.isBlocked && g.level.isBlocked(tx, tz, e.pos.y, e.pos.x, e.pos.z)) || C.raycast(e.pos.x, e.pos.y + 1, e.pos.z, tx, e.pos.y + 1, tz, (o) => o.enabled !== false && !o.dynamic && !o.owner) < 1) { const b = Math.atan2(this.pos.x - e.pos.x, this.pos.z - e.pos.z), r = Math.min((e.radius || 0.5) + 0.9, Math.hypot(this.pos.x - e.pos.x, this.pos.z - e.pos.z)); tx = e.pos.x + Math.sin(b) * r; tz = e.pos.z + Math.cos(b) * r; } this.leg = { e, x0: this.pos.x, y0: this.pos.y, z0: this.pos.z, tx, tz, a, t: 0, T: 0.12 + Math.hypot(tx - this.pos.x, tz - this.pos.z) * 0.011 }; this.legN = (this.legN || 0) + 1; g.audio.play('swing', { pitch: 1.1 + (this.legN % 4) * 0.12 }); }
    const l = this.leg; l.t += dt; const u = clamp(l.t / l.T, 0, 1); this.yaw = dampAngle(this.yaw, l.a, 40, dt); this.pos.x = lerp(l.x0, l.tx, u); this.pos.z = lerp(l.z0, l.tz, u); const h = C.heightAt(this.pos.x, this.pos.z, Math.max(l.y0, l.e.pos.y) + 0.8); this.pos.y = Math.max(h < -40 ? l.y0 : h, 0) + Math.sin(u * Math.PI) * 0.35; if (rate(1.4, dt)) this.feathers(1, 1, 0.6);
    if (!l.hit && u > 0.5) { l.hit = true; const e = l.e; if (e.alive && e.hurt) { e.invuln = Math.min(e.invuln || 0, 0); const d = V(Math.sin(l.a), 0, Math.cos(l.a)), r = e.hurt(3 + g.forge.bonus + g.tower.power + (g.save.items.emberBlade ? 1 : 0), { from: this.pos, kind: 'volo', knock: 4, dir: d }), y = e.pos.y + (e.height || 1) * 0.6; if (r === 'blocked') { g.audio.play('hitMetal'); g.particles.spark(e.pos.x, y, e.pos.z); } else if (r !== false && r !== 'soft') { g.audio.play('hit', { pitch: 1 + (this.legN % 4) * 0.1 }); g.particles.hit(e.pos.x, y, e.pos.z, '#e8f4ff'); g.hitStop(0.035); g.camRig.shake(0.14, 0.12); } } }
    if (u >= 1) { const r = C.resolve(this.pos.x, this.pos.z, this.radius, this.pos.y, 1.8, this); this.pos.x = r.x; this.pos.z = r.z; const y = C.heightAt(r.x, r.z, this.pos.y + 0.8); if (y > -40) this.pos.y = y; this.onGround = true; this.leg = null; }
  },
};
