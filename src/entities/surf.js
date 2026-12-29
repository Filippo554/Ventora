// Down the dunes standing on the shield (mixed into Player). The slope gives speed and takes it back, a crest throws Arin into the
// air, a full turn before landing is paid in speed. Sand and snow run well, grass is slow, stone hardly moves.
import * as THREE from 'three';
import { clamp, damp, lerp } from '../engine/noise.js';

const TAU = Math.PI * 2, UP = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _a = new THREE.Quaternion(), _n = new THREE.Vector3(), _b = new THREE.Box3();
const DRAG = { sand: 0.3, snow: 0.2, grass: 1.6, dirt: 1.9 };

export const surfer = {
  canSurf() { const g = this.game, L = g.level; return !!(g.save.items.shield && g.save.flags.surf) && !g.dream?.on && !this.horse && !this.aboard && (L === g.overworld || L.surf) && !(L.waterAt && L.waterAt(this.pos.x, this.pos.z)) && !(g.fox.busy || g.orto.busy); },
  startSurf() {
    const g = this.game, sp = Math.hypot(this.vel.x, this.vel.z); this.setLock(null); if (sp > 1) this.yaw = Math.atan2(this.vel.x, this.vel.z); this.state = 'surf'; this.t2 = 0; this.sv = Math.max(5, sp * 1.12); this.shieldT = 0; this.sBank = 0; this.sSpin = 0; this.sAir = 0; this.slow = 0; this.sN = (this.sN || new THREE.Vector3()).set(0, 1, 0); this.jumpCd = 0;
    if (this.onGround) { this.vel.y = 4.6; this.pos.y += 0.05; this.onGround = false; }
    const B = this.plank || (this.plank = new THREE.Group()); B.clear(); const s = this.shield.clone(true); s.position.set(0, 0, 0); s.rotation.set(0, 0, 0); s.scale.setScalar(1); s.visible = true; s.updateMatrixWorld(true); _b.setFromObject(s); const c = _b.getCenter(new THREE.Vector3()); s.position.sub(c); const h = new THREE.Group(); h.rotation.x = Math.PI / 2; h.scale.setScalar(1.25); h.add(s); B.add(h); this.boardH = Math.max(0.05, (_b.max.z - _b.min.z) * 0.5); B.scale.setScalar(0.01); if (B.parent !== g.level.scene) g.level.scene.add(B);
    g.audio.play('swing', { pitch: 0.7 }); g.audio.play('block', { vol: 0.35, pitch: 1.5 }); this.did('surf'); if (g.ui.tip) g.ui.tip('surf', 'Sullo scudo! Curva con <b>' + g.input.label('KeyA') + '</b> e <b>' + g.input.label('KeyD') + '</b>, piegati con <b>' + g.input.label('KeyW') + '</b>, frena con <b>' + g.input.label('KeyS') + '</b>, salta con <b>' + g.input.label('Space') + '</b>. In aria, tieni la curva per girare su te stesso: ogni giro intero vale velocità.', 9);
  },
  endSurf() { if (this.state === 'surf') this.state = 'normal'; const k = Math.min(1, 8.5 / Math.max(1, this.sv)); this.vel.x *= k; this.vel.z *= k; this.game.camRig.fovKick = 0; this.game.audio.play('swing', { pitch: 1.2, vol: 0.6 }); },
  surfGround() { const g = this.game, L = g.level, W = L.winter; if (W && W.k > 0.5) return 'snow'; const s = L.surfaceAt ? L.surfaceAt(this.pos.x, this.pos.z, this.pos.y) : 'stone'; return s; },
  surf(dt, wish, ctl) {
    const g = this.game, inp = g.input, L = g.level, C = L.collision; this.t2 += dt; this.jumpCd -= dt; const R = g.desert && g.desert.race; if (R && R.hold > 0) { ctl = false; this.rollBuf = 0; }
    if (ctl && this.t2 > 0.3 && (inp.mHit(2) || inp.hit('KeyK') || inp.hit('KeyE'))) { this.endSurf(); return; }
    let turn = 0, fwd = 0; if (ctl) { turn = (inp.down('KeyA') ? 1 : 0) - (inp.down('KeyD') ? 1 : 0); fwd = (inp.down('KeyW') ? 1 : 0) - (inp.down('KeyS') ? 1 : 0); if (inp.axis.on) { turn = clamp(turn - inp.axis.x, -1, 1); fwd = clamp(fwd + inp.axis.y, -1, 1); } }
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), h = (x, z) => C.heightAt(x, z, this.pos.y + 0.6), ground = h(this.pos.x, this.pos.z), touch = this.onGround && this.pos.y - ground < 0.06 && this.vel.y < 0.5 || this.onGround && this.pos.y - ground < 0.02, e = 0.7, sF = clamp((h(this.pos.x + fx * e, this.pos.z + fz * e) - h(this.pos.x - fx * e, this.pos.z - fz * e)) / (2 * e), -1.4, 1.4), sS = clamp((h(this.pos.x + fz * e, this.pos.z - fx * e) - h(this.pos.x - fz * e, this.pos.z + fx * e)) / (2 * e), -1.4, 1.4);
    if (!touch) {
      this.sAir += dt; if (this.sAir > 0.14) { this.sSpin += turn * dt * 8.2; if (!turn) { const near = Math.round(this.sSpin / TAU) * TAU; if (Math.abs(this.sSpin - near) < 1.3) this.sSpin = damp(this.sSpin, near, 5, dt); } } this.sBank = damp(this.sBank, turn * 0.25, 5, dt); this.sN.lerp(UP, Math.min(1, dt * 1.5)); this.sFall = this.vel.y;
    } else {
      if (this.sAir > 0.16) this.surfLand(sF); this.sAir = 0;
      const kind = this.surfGround(), mu = (DRAG[kind] ?? 5) * (g.save.flags.cera ? 0.55 : 1); this.sKind = kind;
      this.sv += -19 * sF / (1 + sF * sF) * dt; this.sv -= mu * dt; this.sv -= this.sv * this.sv * (fwd > 0 ? 0.0085 : 0.0115) * dt;
      if (fwd < 0) this.sv -= 12 * dt * (this.sv > 0 ? 1 : 0); else if (fwd > 0 && this.sv < 6 && sF < 0.35) this.sv += 7 * dt; // a push of the foot
      if (this.boostT > 0) { this.boostT -= dt; this.sv += 9 * dt; }
      // leaning into the curve; across a slope the shield wants to point downhill
      const grip = lerp(2.6, 1.35, clamp(this.sv / 24, 0, 1)); this.sBank = damp(this.sBank, turn, 6, dt); this.yaw += (this.sBank * grip - sS * 0.75 * clamp(this.sv / 8, 0, 1) * (fwd < 0 ? 0.2 : 1)) * dt; this.sv -= Math.abs(this.sBank) * this.sv * 0.07 * dt; this.sSpin = 0;
      _n.set(-(sF * fx + sS * fz), 1, -(sF * fz - sS * fx)).normalize(); this.sN.lerp(_n, Math.min(1, dt * 14)).normalize();
      this.sv = clamp(this.sv, 0, 31); this.vel.y = sF * this.sv; if (sF < 0) this.vel.y -= 1.5;
      if (this.rollBuf > 0 && this.jumpCd <= 0) { this.rollBuf = 0; this.jumpCd = 0.3; this.vel.y = Math.max(0, sF * this.sv) + 8.4; this.pos.y += 0.05; this.onGround = false; g.audio.play('swing', { pitch: 0.8, vol: 0.7 }); this.puff(8, 1.6); }
      // the wake: a fan of sand on the outer side of the curve
      const n = this.sv * (0.25 + Math.abs(this.sBank)) * dt * 4.5; for (let i = 0; i < n + Math.random() - 0.5; i++) { const s = -Math.sign(this.sBank || (Math.random() - 0.5)), k = Math.abs(this.sBank); g.particles.emit({ x: this.pos.x - fx * 0.45 + fz * s * 0.3, y: this.pos.y + 0.08, z: this.pos.z - fz * 0.45 - fx * s * 0.3, count: 1, spread: 0.12, vx: fx * this.sv * 0.35 + fz * s * (1 + k * 4), vz: fz * this.sv * 0.35 - fx * s * (1 + k * 4), vy: 1.1 + k * 2.2, vyr: 1, velSpread: 0.7, color: this.dustOf(kind), color2: this.dustOf(kind), alpha: 0.75, alpha2: 0, size: 0.16 + k * 0.1, size1: 0.6 + k * 0.4, life: 0.7, gravity: 6, drag: 1.2, additive: false }); }
      this.lastSafe.copy(this.pos);
    }
    this.vel.x = Math.sin(this.yaw) * this.sv; this.vel.z = Math.cos(this.yaw) * this.sv; this.slow = this.sv < 1.3 && touch ? this.slow + dt : 0; if (this.slow > 0.45 || (L === g.overworld && this.pos.y < -0.25)) { this.endSurf(); return; }
    g.camRig.fovKick = damp(g.camRig.fovKick, clamp((this.sv - 9) * 1.05, 0, 17), 3, dt); g.audio.slide(touch ? 1 : 0, this.sv, Math.abs(this.sBank));
    // whoever stands in the way is bowled over
    if (this.sv > 8) for (const m of L.entities) { if (!m.alive || !m.enemy || !m.hurt || m.targetable === false || (m.rideT || 0) > g.time) continue; const dx = m.pos.x - this.pos.x, dz = m.pos.z - this.pos.z, d = Math.hypot(dx, dz); if (d > 1.15 + (m.radius || 0.5) || Math.abs(m.pos.y - this.pos.y) > 2.2) continue; m.rideT = g.time + 0.8; const r = m.hurt(m.boss ? 2 : 3, { from: this.pos, kind: 'surf', knock: 14, dir: new THREE.Vector3(dx, 0, dz).normalize() }); if (!r) continue; g.camRig.shake(0.22, 0.2); g.hitStop(0.05); g.audio.play(r === 'blocked' ? 'hitMetal' : 'hit'); if (r === 'blocked' || m.boss) { this.sv *= 0.45; if (m.boss) { this.vel.y = 7; this.pos.y += 0.05; this.onGround = false; this.iframes = Math.max(this.iframes, 0.5); } } else g.particles.hit(m.pos.x, m.pos.y + 0.7, m.pos.z); }
  },
  dustOf(kind) { return kind === 'snow' ? '#f2f8ff' : kind === 'sand' ? this.game.level.dustColor || '#e8d8a8' : kind === 'grass' ? '#8ab860' : '#c8b8a0'; },
  puff(n, v) { const g = this.game; g.particles.emit({ x: this.pos.x, y: this.pos.y + 0.1, z: this.pos.z, count: n, spread: 0.4, radial: v, vy: 1.2, vyr: 1, color: this.dustOf(this.sKind || 'sand'), alpha: 0.7, alpha2: 0, size: 0.2, size1: 0.8, life: 0.7, gravity: 4, drag: 1.5, additive: false }); },
  surfLand(sF) {
    const g = this.game, fall = -(this.sFall || 0), t = Math.abs(this.sSpin) / TAU, n = Math.floor(t + 0.24), off = Math.abs(this.sSpin - Math.sign(this.sSpin) * Math.round(t) * TAU); this.sKind = this.surfGround(); this.puff(6 + Math.min(14, fall), 1.5 + Math.min(3, fall * 0.15)); g.audio.play('land', { vol: Math.min(1.4, 0.5 + fall * 0.05), s: this.sKind }); g.camRig.dip = clamp((fall - 5) * 0.02, 0, 0.25);
    this.sv += clamp(-sF * fall * 0.45, 0, 5); // landing on the way down keeps the height as speed
    if (n > 0 && off < 1.6) { this.sv += 2.5 + n * 1.5; this.boostT = 0.35 + n * 0.25; g.race.pop(n === 1 ? '360!' : n === 2 ? '720!' : `${n * 360}!!`, 'ok'); g.audio.play('chargeReady', { pitch: 1 + n * 0.15 }); this.tricks = (this.tricks || 0) + n; if (n >= 2) g.save.flags.surf720 = true; g.particles.ring(this.pos.x, this.pos.y + 0.15, this.pos.z, '#ffe080', 2.4, 26); }
    else if (off > 1.25) { this.sv *= 0.55; g.audio.play('block', { vol: 0.6, pitch: 0.7 }); g.camRig.shake(0.12, 0.2); }
    this.sSpin = 0;
  },
  // after the physics: a wall or a rock in the way
  surfWall(px, pz, dt) {
    const g = this.game, real = Math.hypot(this.pos.x - px, this.pos.z - pz) / Math.max(dt, 1e-4); if (real > this.sv * 0.6 || this.sv < 2.5) return; const v = this.sv; this.sv = real * 0.8; if (v < 9) return;
    g.audio.play('stomp', { vol: 0.6 }); g.audio.play('block', { vol: 0.7, pitch: 0.8 }); g.camRig.shake(0.25, 0.3); this.puff(14, 2.4); this.state = 'bonk'; this.t2 = 0; this.vel.set(-Math.sin(this.yaw) * 4, 4.5, -Math.cos(this.yaw) * 4); this.onGround = false; g.camRig.fovKick = 0;
  },
  // the body stands sideways, leans into the curve and follows the slope; the board stays under its feet
  surfPose(dt) {
    const B = this.plank, k = Math.min(1, this.t2 / 0.22), crouch = clamp(this.sv / 26, 0, 1); _a.setFromAxisAngle(UP, this.yaw + this.sSpin); _q.setFromUnitVectors(UP, this.sN).multiply(_a); B.position.copy(this.pos).addScaledVector(this.sN, this.boardH * 0.6 + 0.03); B.quaternion.copy(_q); B.rotateZ(this.sBank * 0.3); B.scale.setScalar(k);
    this.obj.quaternion.copy(_q); this.obj.rotateX(0.1 + crouch * 0.22 - clamp(this.vel.y * 0.018, -0.2, 0.25) * (this.sAir > 0.1 ? 1 : 0)); this.obj.rotateZ(this.sBank * 0.42); this.obj.rotateY(0.95); this.obj.position.copy(this.pos).addScaledVector(this.sN, this.boardH + 0.05);
  },
  surfTick(dt) { const on = this.state === 'surf', B = this.plank; if (B && !on && B.parent) { B.parent.remove(B); this.game.audio.slide(0); } if (on && B && B.parent !== this.game.level.scene) this.game.level.scene.add(B); },
};
