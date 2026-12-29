// The last echo of the Tower: Arin, as the Tower remembers Arin. The same three blows, the same roll, the same shield, the same
// blade that Brando forged; and, when it is wounded, two hollow copies that break at a touch.
import * as THREE from 'three';
import { Enemy } from './enemies.js';
import { Rig, prop, rigsReady } from './rig.js';
import { HERO_LOOK, SwordTrail } from './player.js';
import { starSword, crescent } from '../game/forge.js';
import { VLight } from '../engine/vlights.js';
import { dampAngle, clamp } from '../engine/noise.js';
import { rate } from '../engine/particles.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), COL = '#7fb4ff';
const CUTS = [['1H_Melee_Attack_Slice_Diagonal', 0.12], ['1H_Melee_Attack_Slice_Horizontal', 0.14], ['1H_Melee_Attack_Chop', 0.12]];

export class EcoWave {
  constructor(game, x, y, z, yaw) { this.game = game; this.alive = true; this.projectile = true; this.pos = V(x, y, z); this.yaw = yaw; this.t = 0; this.obj = new THREE.Mesh(crescent(), new THREE.MeshBasicMaterial({ color: new THREE.Color(COL).multiplyScalar(1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); this.obj.rotation.order = 'YXZ'; this.obj.rotation.set(0, yaw, 0.35); this.obj.position.copy(this.pos); }
  update(dt) {
    const g = this.game, p = g.player; this.t += dt; this.pos.x += Math.sin(this.yaw) * 12.5 * dt; this.pos.z += Math.cos(this.yaw) * 12.5 * dt; this.obj.position.copy(this.pos); this.obj.material.opacity = clamp((1.7 - this.t) * 3, 0, 0.95); if (rate(0.8, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 2, spread: 0.5, velSpread: 0.3, color: COL, size: 0.12, size1: 0.01, life: 0.4 });
    if (this.alive && Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z) < 1.05 && Math.abs(p.pos.y + 1 - this.pos.y) < 1.4 && !(p.iframes > 0)) { const from = V(this.pos.x - Math.sin(this.yaw) * 2, p.pos.y, this.pos.z - Math.cos(this.yaw) * 2); if (g.damagePlayer(2, from, { knock: 7, projectile: true })) this.end(); } if (this.t > 1.7) this.end();
  }
  end() { if (!this.alive) return; this.alive = false; this.remove = true; this.game.particles.magic(this.pos.x, this.pos.y, this.pos.z, COL, 14); this.obj.material.dispose(); }
}

export class EcoArin extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 34, radius: 0.5, height: 1.75, aggro: 99, drops: [], ...o }); this.hollow = !!o.hollow; this.master = o.master || null; this.bestiaryId = 'eco'; this.deathColor = COL; this.title = 'L\'Eco di Arin'; this.boss = !this.hollow; this.noFling = true; this.taken = 0; this.splits = 0; this.cd = { roll: 1, wave: 2.5, spin: 5 }; this.lastT2 = 0; this.pace = o.pace || 1;
    if (rigsReady()) {
      const R = this.R = new Rig('Rogue', { ...HERO_LOOK, tint: '#40568c', emissive: '#4f8cff', emissiveIntensity: this.hollow ? 0.26 : 0.75 }); this.obj.add(R.root); const n = game.save.forge || 0; this.sword = n ? starSword(n) : prop('sword_1handed'); this.shield = prop('shield_badge_color'); R.attach('handslot.r', this.sword); R.attach('handslot.l', this.shield);
      if (!n) { const bb = new THREE.Box3().setFromObject(this.sword); this.sword.userData.tipLocal = V(0, bb.max.y * 0.98, 0); this.sword.userData.baseLocal = V(0, bb.max.y * 0.3, 0); }
      this.shield.traverse((m) => { if (m.isMesh) { m.material.color.multiplyScalar(0.45); m.material.emissive?.set('#2a5ac0'); if (m.material.emissive) m.material.emissiveIntensity = 0.35; } }); if (this.hollow) this.obj.traverse((m) => { if (m.isMesh) { m.material.transparent = true; m.material.opacity = 0.5; m.castShadow = false; } });
      this.trail = new SwordTrail(game.level.scene); this.trail.mat.uniforms.uColor.value.set(COL).multiplyScalar(1.6);
    }
    if (!this.hollow) { this.light = new VLight(COL, 4, 8); this.light.position.set(0, 1.4, 0); this.obj.add(this.light); } this.yaw = this.angleToPlayer(); this.setState('born'); this.init(); this.obj.rotation.y = this.yaw;
  }
  shot(n, o) { this.R?.shot(n, o); }
  hurt(dmg, info) {
    if (!this.alive || ['born', 'roll', 'split', 'attesa'].includes(this.state)) return false; const g = this.game;
    if (info && info.dir && info.kind !== 'spin' && this.state === 'guard' && -(info.dir.x * Math.sin(this.yaw) + info.dir.z * Math.cos(this.yaw)) > 0.2) { this.riposte = true; this.st = Math.max(this.st, 0.62); g.audio.play('block'); return 'blocked'; }
    const r = super.hurt(dmg, info); if (!r || !this.alive) return r; if (this.hollow) return r; g.ui.bossBar(this.hp / this.maxHp, this.title); this.takenT = 1.6; if (this.hp <= this.maxHp * [0.6, 0.3][this.splits]) this.split(); else if (++this.taken >= 3) { this.taken = 0; this.roll(Math.PI); } else if (!['charge', 'spin'].includes(this.state)) { this.setState('reel'); this.shot('Hit_A', { dur: 0.4, fade: 0.04 }); } return r;
  }
  die() { super.die(); if (this.trail) this.trail.mesh.removeFromParent(); if (!this.hollow) { this.game.ui.bossBar(null); for (const e of this.game.level.entities) if (e.master === this && e.alive) e.die(); } }
  roll(off) { const a = this.angleToPlayer() + off; this.rollA = a; this.setState('roll'); this.cd.roll = 1.8; this.shot(Math.abs(off) > 2.4 ? 'Dodge_Backward' : 'Dodge_Forward', { dur: 0.46, fade: 0.04 }); this.game.audio.play('roll', { vol: 0.6, pitch: 0.85 }); }
  // wounded, it steps apart into three: only one of them bleeds
  split() { this.splits++; this.taken = 0; this.setState('split'); const g = this.game; g.audio.play('hush', { vol: 0.9, pitch: 1.3 }); g.particles.ring(this.pos.x, this.pos.y + 1, this.pos.z, COL, 8, 70); g.camRig.shake(0.25, 0.4); this.shot('Spellcasting', { dur: 0.9, fade: 0.1 }); }
  spread() {
    const g = this.game, p = this.player.pos, R = (g.level.R || 14) - 1.6, a0 = Math.random() * 6.283, at = (i) => { let x = p.x + Math.sin(a0 + i * 2.094) * 5.6, z = p.z + Math.cos(a0 + i * 2.094) * 5.6; const d = Math.hypot(x, z); if (d > R) { x *= R / d; z *= R / d; } return [x, z]; }; for (const e of g.level.entities) if (e.master === this && e.alive) e.die();
    const [x, z] = at(0); g.particles.magic(this.pos.x, this.pos.y + 1, this.pos.z, COL, 30); this.pos.x = x; this.pos.z = z; this.yaw = this.angleToPlayer(); g.particles.magic(x, this.pos.y + 1, z, COL, 30); for (const i of [1, 2]) { const [hx, hz] = at(i); g.addEntity(new EcoArin(g, hx, hz, { hollow: true, master: this, hp: 1 })); g.particles.magic(hx, this.pos.y + 1, hz, COL, 24); }
  }
  strike(reach, dmg, arc, knock) { const p = this.player, d = this.distToPlayer(); if (this.did || d > reach || Math.abs(p.pos.y - this.pos.y) > 1.3) return; const a = this.angleToPlayer() - this.yaw; if (Math.cos(a) < arc) return; const r = this.game.damagePlayer(this.hollow ? 1 : dmg, this.pos, { knock }); if (r) this.did = true; if (r === 'blocked') { this.setState('recover'); this.st = -0.25; this.shot('Hit_B', { dur: 0.5, fade: 0.05 }); this.game.audio.play('hitMetal'); } }
  cut(i) { this.setState('cut'); this.i = i; this.did = false; const [c, from] = CUTS[i]; this.shot(c, { from, dur: 0.62 / this.pace, fade: 0.05 }); }
  update(dt) {
    if (!this.baseUpdate(dt)) return; const g = this.game, p = this.player, d = this.distToPlayer(), to = this.angleToPlayer(), C = this.cd; for (const k in C) C[k] -= dt; if ((this.takenT = (this.takenT || 0) - dt) <= 0) this.taken = 0; let speed = 0, swing = false; const f = (sp, a = this.yaw) => { this.vel.x = Math.sin(a) * sp; this.vel.z = Math.cos(a) * sp; }, turn = (k) => { this.yaw = dampAngle(this.yaw, to, k, dt); };
    if (g.mode !== 'play') { this.pose(dt, 0, false); return; }
    switch (this.state) {
      case 'born': this.obj.scale.setScalar(clamp(this.st * 1.6, 0.01, 1)); turn(10); if (this.st > 0.9) { this.obj.scale.setScalar(1); this.setState('approach'); } break;
      case 'approach': {
        turn(9); const fresh = p.state === 'attack' && (this.lastS !== 'attack' || p.t2 < this.lastT2); this.lastS = p.state; this.lastT2 = p.t2;
        if (!this.hollow && fresh && d < 3.4 && C.roll <= 0 && Math.random() < 0.62) { if (Math.random() < 0.5) { this.setState('guard'); this.riposte = false; } else this.roll((Math.random() < 0.5 ? 1 : -1) * 1.7); break; }
        const side = Math.sin(this.t * 0.9 + (this.hollow ? 2 : 0)) > 0 ? 1 : -1, want = d > 5 ? 5.4 : d > 2.5 ? 3.4 : d < 1.4 ? -2 : 0; f(want); this.vel.x += Math.cos(this.yaw) * side * 1.7; this.vel.z -= Math.sin(this.yaw) * side * 1.7; speed = Math.max(Math.abs(want), 1.7);
        if (!this.hollow && d > 6 && C.wave <= 0) { this.setState('cast'); C.wave = 3.4; this.shot('1H_Melee_Attack_Slice_Horizontal', { from: 0.05, dur: 0.95, fade: 0.08 }); } else if (!this.hollow && d < 4.2 && C.spin <= 0) { this.setState('charge'); C.spin = 8 + Math.random() * 3; g.audio.play('charge', { vol: 0.8, pitch: 0.8 }); } else if (d < 2.8 && this.st > (this.hollow ? 0.9 : 0.4)) { this.setState('tell'); this.R && g.particles.spark(this.pos.x + Math.sin(this.yaw) * 0.4, this.pos.y + 1.6, this.pos.z + Math.cos(this.yaw) * 0.4); g.audio.play('hitMetal', { vol: 0.25, pitch: 2 }); } break;
      }
      case 'tell': turn(9); if (this.st > 0.34 / this.pace) this.cut(0); break;
      case 'cut': swing = this.st > 0.1 && this.st < 0.34; if (this.st < 0.16) turn(8); if (this.st > 0.14 && this.st < 0.3) { f(d > 1.3 ? 4.8 : 0.5); this.strike(2.35, this.i === 2 ? 3 : 2, 0.25, this.i === 2 ? 10 : 6); } if (this.state === 'cut' && this.st > 0.12 && !this.sang) { this.sang = true; g.audio.play('swing', { pitch: 0.8 }); } if (this.state === 'cut' && this.st > (this.i === 2 ? 0.55 : 0.42) / this.pace) { this.sang = false; if (this.i < (this.hollow ? 0 : 2) && d < 4.2) this.cut(this.i + 1); else this.setState('recover'); } break;
      case 'recover': this.sang = false; if (this.st > (this.hollow ? 1.3 : 0.95) / this.pace) this.setState('approach'); break;
      case 'guard': turn(12); this.guardK = 1; if (this.st > 0.8) { if (this.riposte && d < 3) this.cut(1); else this.setState('approach'); this.riposte = false; } break;
      case 'roll': f(9.2 * (1 - this.st * 0.9), this.rollA); if (this.st > 0.46) { this.R?.stopShot(0.1); this.setState('approach'); this.st = 0.2; } break;
      case 'cast': turn(this.st < 0.4 ? 10 : 0); swing = this.st > 0.3 && this.st < 0.6; if (this.st > 0.46 && !this.threw) { this.threw = true; g.addEntity(new EcoWave(g, this.pos.x + Math.sin(this.yaw), this.pos.y + 1, this.pos.z + Math.cos(this.yaw), this.yaw)); g.audio.play('conchiglia', { vol: 0.5, pitch: 1.4 }); g.audio.play('swing', { pitch: 1.2 }); } if (this.st > 0.85) { this.threw = false; this.setState('recover'); this.st = 0.5; } break;
      case 'charge': turn(5); if (rate(0.9, dt)) { const a = Math.random() * 6.28; g.particles.emit({ x: this.pos.x + Math.sin(a) * 1.6, y: this.pos.y + 0.3 + Math.random() * 1.4, z: this.pos.z + Math.cos(a) * 1.6, count: 1, vx: -Math.sin(a) * 3, vz: -Math.cos(a) * 3, velSpread: 0.2, color: COL, size: 0.13, size1: 0.02, life: 0.5 }); } if (this.st > 1.05 / this.pace) { this.setState('spin'); this.did = false; this.shot('2H_Melee_Attack_Spin', { from: 0.75, dur: 0.6, fade: 0.05 }); g.audio.play('swingBig'); g.particles.ring(this.pos.x, this.pos.y + 0.8, this.pos.z, COL, 13, 70); } break;
      case 'spin': swing = this.st < 0.45; if (this.st > 0.06 && this.st < 0.36) this.strike(3.7, 4, -1.1, 11); if (this.state === 'spin' && this.st > 0.7) this.setState('recover'); break;
      case 'reel': if (this.st > 0.36) { this.setState('approach'); this.st = 0.25; } break;
      case 'split': if (this.st > 0.9) { this.spread(); this.setState('approach'); C.wave = 2.5; C.spin = 5; } break;
    }
    this.move(dt); this.pose(dt, speed, swing);
  }
  pose(dt, speed, swing) {
    const R = this.R; if (R) { this.guardK = Math.max(0, (this.guardK || 0) - dt * 5); if (!['cut', 'cast', 'spin', 'roll', 'reel', 'split'].includes(this.state) && !(this.state === 'recover' && this.st < 0.3)) R.stopShot(0.18); R.overlay('Blocking@up', this.state === 'guard' ? 1 : this.guardK); R.overlay('2H_Melee_Idle@up', this.state === 'charge' ? 1 : 0); R.locomote(dt, speed); R.update(dt); this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw; this.obj.updateMatrixWorld(true); const s = this.sword, u = s.userData; this.trail.push(s.localToWorld(u.baseLocal.clone()), s.localToWorld(u.tipLocal.clone()), swing, dt); }
    if (!this.hollow && rate(0.14, dt)) this.game.particles.emit({ x: this.pos.x, y: this.pos.y + 0.9, z: this.pos.z, count: 1, spread: 0.45, velSpread: 0.15, vy: 0.5, color: '#4a7ae0', alpha: 0.6, alpha2: 0, size: 0.18, size1: 0.02, life: 1.1 });
  }
}
