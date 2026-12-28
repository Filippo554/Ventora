// Nembo: a small storm cloud in a bad mood that drifts over the islands. It swells up, turns black, and drops a bolt on the
// circle it has drawn on the grass; the wind of the glove blows the storm out of it and leaves it pale and dizzy.
import * as THREE from 'three';
import { Enemy } from './enemies.js';
import { mat, sphere } from './character.js';
import { VLight } from '../engine/vlights.js';
import { damp, clamp, dampAngle } from '../engine/noise.js';
import { rate } from '../engine/particles.js';

const PUFFS = [[0, 0, 0, 0.46], [0.42, -0.04, 0.02, 0.34], [-0.42, -0.02, 0, 0.35], [0.2, 0.26, -0.04, 0.33], [-0.2, 0.24, 0.02, 0.31], [0.66, -0.12, -0.05, 0.21], [-0.68, -0.1, -0.02, 0.2], [0, 0.02, -0.34, 0.33], [0.22, -0.1, 0.24, 0.27], [-0.22, -0.1, 0.24, 0.27]];
export class Nembo extends Enemy {
  constructor(game, x, z, o = {}) {
    super(game, x, z, { hp: 3, radius: 0.7, height: 1.2, aggro: 13, drops: [['gem', 0.55], ['heart', 0.3], ['arrows', 0.15]], ...o });
    this.bestiaryId = 'nembo'; this.flying = true; this.flyH = this.baseH = 1.5; this.aimY = 0.1; this.deathColor = '#dfe8ff'; this.pos.y = o.y + this.flyH; this.home.y = o.y; this.flyGround = o.y; this.isle = o.isle; this.flag = o.flag;
    this.fluff = mat('#e8eefa', { r: 1, e: '#5a6a90', ei: 0.18 }); this.body = new THREE.Group(); this.obj.add(this.body); this.puffs = PUFFS.map(([px, py, pz, r]) => { const s = sphere(r, this.fluff, px, py, pz); s.userData.r = r; this.body.add(s); return s; });
    const ink = mat('#1a2036', { r: 0.35 }), glow = mat('#ffe27a', { e: '#ffc830', ei: 1.4, r: 0.4 }); this.eyes = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.17, 0.02, 0.46); const e = sphere(0.085, ink, 0, 0, 0); e.scale.set(0.85, 1.25, 0.5); const p = sphere(0.032, glow, s * -0.012, 0.02, 0.036); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.13, 3, 8), ink); b.rotation.z = Math.PI / 2 + s * 0.42; b.position.set(0, 0.145, 0.02); g.add(e, p, b); this.body.add(g); return g; });
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 6, 14, Math.PI), ink); mouth.position.set(0, -0.15, 0.485); this.body.add(mouth); this.light = new VLight('#a8c0ff', 0, 7); this.body.add(this.light);
    const rm = this.rm = new THREE.MeshBasicMaterial({ color: '#9ab8ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); this.mark = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), rm); this.disc = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#6a88ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); this.at = new THREE.Vector3(); this.dark = 0; this.wait = 1 + Math.random() * 1.5; this.orbit = Math.random() * 6.28; this.setState('idle'); this.init(); game.level.scene.add(this.mark, this.disc); this.fluff = this.puffs[0].material;
  }
  dispose() { this.game.overworld.scene.remove(this.mark, this.disc); }
  die() { this.rm.opacity = this.disc.material.opacity = 0; this.dispose(); super.die(); }
  onHurt() { if (this.state !== 'dizzy') { this.setState('hurt'); this.rm.opacity = this.disc.material.opacity = 0; } this.game.audio.play('slime', { vol: 0.4, pitch: 1.8 }); }
  onGust(dir) { if (!this.alive) return; this.knock.addScaledVector(dir, 6); this.dark = 0; this.rm.opacity = this.disc.material.opacity = 0; this.setState('dizzy'); this.game.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 20, spread: 0.5, velSpread: 2.5, vx: dir.x * 4, vz: dir.z * 4, color: '#8a96b8', alpha: 0.7, alpha2: 0, size: 0.4, size1: 0.8, life: 0.8 }); }
  hurt(dmg, info) { return super.hurt(this.state === 'dizzy' ? dmg * 1.5 : dmg, info); }
  bolt() {
    const g = this.game, a = this.at; g.audio.play('zap', { vol: 1 }); g.camRig.shake(0.12, 0.2); const n = 9; for (let i = 0; i <= n; i++) { const t = i / n; for (let k = 0; k < 3; k++) g.particles.emit({ x: this.pos.x + (a.x - this.pos.x) * t + (Math.random() - 0.5) * 0.35, y: this.pos.y + (a.y - this.pos.y) * t, z: this.pos.z + (a.z - this.pos.z) * t + (Math.random() - 0.5) * 0.35, count: 1, velSpread: 0.6, color: '#ffffff', color2: '#8ab0ff', size: 0.3, size1: 0, life: 0.28 }); }
    g.particles.ring(a.x, a.y + 0.15, a.z, '#c8d8ff', 3, 30); this.light.intensity = 9; const p = this.player; if (Math.hypot(p.pos.x - a.x, p.pos.z - a.z) < 1.55 && Math.abs(p.pos.y - a.y) < 1.4) g.damagePlayer(2, new THREE.Vector3(a.x + 0.01, a.y, a.z), { knock: 8 });
  }
  update(dt) {
    if (!this.baseUpdate(dt)) return; const g = this.game, p = this.player, d = this.distToPlayer(), I = this.isle; this.orbit += dt * 0.6;
    const near = d < this.aggro && Math.abs(p.pos.y - this.home.y) < 6 && g.mode === 'play' && p.state !== 'dead';
    let want = 0; switch (this.state) {
      case 'idle': { const tx = this.home.x + Math.cos(this.orbit) * 2.2, tz = this.home.z + Math.sin(this.orbit) * 2.2; this.vel.x = damp(this.vel.x, (tx - this.pos.x) * 1.1, 3, dt); this.vel.z = damp(this.vel.z, (tz - this.pos.z) * 1.1, 3, dt); this.yaw = dampAngle(this.yaw, Math.atan2(this.vel.x, this.vel.z), 2, dt); if (near) { this.setState('drift'); this.wait = 0.8 + Math.random(); } break; }
      case 'drift': { const a = Math.atan2(this.pos.x - p.pos.x, this.pos.z - p.pos.z) + dt * 0.7, w = 4.4; this.vel.x = damp(this.vel.x, (p.pos.x + Math.sin(a) * w - this.pos.x) * 1.5, 3, dt); this.vel.z = damp(this.vel.z, (p.pos.z + Math.cos(a) * w - this.pos.z) * 1.5, 3, dt); this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 5, dt); this.wait -= dt; if (!near) this.setState('idle'); else if (this.wait < 0 && d < 7) { this.setState('swell'); this.at.copy(p.pos); g.audio.play('push', { vol: 0.5, pitch: 0.7 }); } break; }
      case 'swell': { want = 1; const k = this.st; this.vel.x = damp(this.vel.x, 0, 5, dt); this.vel.z = damp(this.vel.z, 0, 5, dt); this.yaw = dampAngle(this.yaw, this.angleToPlayer(), 6, dt); if (k < 0.65) { this.at.x = damp(this.at.x, p.pos.x, 7, dt); this.at.z = damp(this.at.z, p.pos.z, 7, dt); this.at.y = g.level.collision.heightAt(this.at.x, this.at.z, this.home.y + 3); } this.rm.opacity = Math.min(0.9, k * 2); this.disc.material.opacity = 0.32 * clamp(k / 1.15, 0, 1); if (rate(0.4, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 1, spread: 0.6, velSpread: 1, color: '#fff2a0', size: 0.14, size1: 0, life: 0.2 }); if (k > 1.15) { this.bolt(); this.rm.opacity = this.disc.material.opacity = 0; this.setState('drift'); this.wait = 1.7 + Math.random() * 1.4; } break; }
      case 'hurt': if (this.st > 0.4) { this.setState('drift'); this.wait = 0.7 + Math.random(); } break;
      case 'dizzy': this.vel.x = damp(this.vel.x, 0, 3, dt); this.vel.z = damp(this.vel.z, 0, 3, dt); this.yaw += dt * 5 * Math.max(0, 1 - this.st / 2.4); this.flyH = 0.75; if (rate(0.25, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y + 0.7, z: this.pos.z, count: 1, velSpread: 0.4, color: '#ffffa0', alpha: 0.9, size: 0.12, size1: 0, life: 0.5 }); if (this.st > 2.6) { this.setState('drift'); this.wait = 1; } break;
    }
    if (this.state !== 'dizzy') this.flyH = this.baseH + Math.sin(this.t * 1.8) * 0.15;
    // it never leaves its island
    if (I) { const dx = this.pos.x + this.vel.x * dt - I.x, dz = this.pos.z + this.vel.z * dt - I.z, q = Math.hypot(dx, dz); if (q > I.r * 0.8) { this.vel.x -= dx / q * 4; this.vel.z -= dz / q * 4; } }
    this.move(dt); if (this.pos.y < this.home.y + 0.4) this.pos.y = this.home.y + 0.4; this.dark = damp(this.dark, want, 5, dt);
    const sw = 1 + this.dark * 0.3, w = Math.sin(this.t * 2.2); this.puffs.forEach((s, i) => { s.scale.setScalar(sw * (1 + 0.05 * Math.sin(this.t * 3 + i * 1.7))); s.position.y = PUFFS[i][1] + Math.sin(this.t * 2 + i) * 0.02; }); this.eyes.forEach((e) => { e.position.z = 0.46 * sw; }); this.body.rotation.z = w * 0.05;
    if (!(this.flashT > 0)) for (const s of this.puffs) { const m = s.material; m.color.setRGB(0.8 - this.dark * 0.6, 0.85 - this.dark * 0.62, 0.95 - this.dark * 0.6); } this.light.intensity = damp(this.light.intensity, this.dark * 2.5, 6, dt);
    this.mark.position.copy(this.at).y += 0.09; this.disc.position.copy(this.at).y += 0.08; this.mark.scale.setScalar(1.55); this.disc.scale.setScalar(Math.max(0.01, 1.5 * clamp(this.st / 1.15, 0, 1)));
    this.obj.position.copy(this.pos); this.obj.rotation.y = this.yaw;
  }
}
