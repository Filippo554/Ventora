import { rate } from '../engine/particles.js';
import * as THREE from 'three';
import { VLight } from '../engine/vlights.js';
import { makeArrow, mat } from './character.js';

function segPointDist(a, b, p) {
  const ab = b.clone().sub(a); const t = Math.max(0, Math.min(1, p.clone().sub(a).dot(ab) / Math.max(ab.lengthSq(), 1e-6)));
  return a.clone().addScaledVector(ab, t).distanceTo(p);
}

// how an arrow of Arin's flies: speed (m/s) and drop (m/s²)
export const arrowFlight = (S) => (S && S.items && S.items.bowString ? { speed: 56, grav: 2.5 } : { speed: 44, grav: 4 });
export class Arrow {
  constructor(game, origin, dir, owner) {
    this.game = game; this.owner = owner;
    this.obj = makeArrow();
    // Arin's arrows fly faster and drop less with Tomas's bowstring
    const f = owner === 'player' ? arrowFlight(game.save) : { speed: 44, grav: 4 }; this.grav = f.grav;
    this.pos = origin.clone(); this.vel = dir.clone().multiplyScalar(f.speed);
    this.life = 3; this.stuck = false; this.alive = true; this.projectile = true; this.fire = owner === 'player' && !!(game.flame && game.flame.here && game.flame.lit);
    if (this.fire) { game.audio.play('ignite', { vol: 0.35, pitch: 1.5 }); this.obj.add(new VLight('#ff9a48', 7, 9, 1.4)); }
    this.obj.position.copy(this.pos);
    this.obj.lookAt(this.pos.clone().add(this.vel));
  }
  update(dt) {
    const g = this.game;
    this.life -= dt;
    if (this.life <= 0) { this.remove = true; return; }
    if (this.stuck) { if (this.stuckTo && this.stuckTo.obj) { /* follow nothing */ } return; }
    const prev = this.pos.clone();
    if (this.fire) g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 3, spread: 0.08, velSpread: 0.4, vy: 0.5, color: '#ffe080', color2: '#ff4a10', size: 0.26, size1: 0.03, life: 0.42 });
    this.vel.y -= this.grav * dt;
    this.pos.addScaledVector(this.vel, dt);
    // entity hits
    for (const e of g.level.entities) {
      if (!e.alive || !e.hurt || e === this || e.projectile) continue;
      const c = new THREE.Vector3(e.pos.x, e.pos.y + (e.aimY ?? (e.height || 1) * 0.5), e.pos.z);
      const rad = (e.arrowRadius ?? e.radius ?? 0.5) + 0.12;
      if (e.arrowBox ? e.arrowBox(this.pos) : segPointDist(prev, this.pos, c) < rad) {
        const res = e.hurt((this.fire ? 3 : 2) + (this.lume ? 2 : 0) + this.game.tower.arrow, { kind: 'arrow', fire: this.fire, dir: this.vel.clone().setY(0).normalize(), point: this.pos.clone(), vel: this.vel });
        if (res === false) continue;
        if (res === 'blocked') { g.audio.play('hitMetal', { vol: 0.6 }); g.particles.spark(this.pos.x, this.pos.y, this.pos.z); this.vel.multiplyScalar(-0.2); this.vel.y = 4; this.stuck = false; this.life = Math.min(this.life, 0.6); this.deflected = true; return; }
        g.audio.play('arrowHit'); g.particles.hit(this.pos.x, this.pos.y, this.pos.z, '#ffe0a0');
        if (res !== 'soft' && !e.alive && !e.boss) { g.audio.play('kill', { vol: 0.8 }); g.hitStop(0.05); }
        this.remove = true; return;
      }
    }
    // walls / terrain
    const C = g.level.collision;
    const t = C.raycast(prev.x, prev.y, prev.z, this.pos.x, this.pos.y, this.pos.z, (o) => o.cam || o.wall || o.top || o.tree || o.rock);
    const ground = C.heightAt(this.pos.x, this.pos.z, this.pos.y + 0.5);
    if (t < 1 || this.pos.y < ground) {
      if (t < 1) this.pos.copy(prev.lerp(this.pos, t));
      else this.pos.y = ground + 0.05;
      this.stuck = true; this.life = 2.5; g.audio.play('arrowHit', { vol: 0.5 });
      g.particles.dust(this.pos.x, this.pos.y, this.pos.z, 3, g.level.dustColor);
    }
    this.obj.position.copy(this.pos);
    this.obj.lookAt(this.pos.clone().add(this.vel));
    if (rate(0.5, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 1, spread: 0.02, velSpread: 0.05, color: '#ffffff', color2: '#80c0ff', alpha: 0.5, size: 0.08, size1: 0, life: 0.25 });
  }
}

export class Fireball {
  // o: { speed, dmg, color (THREE.Color), trail, trail2 (hex) } - the Scheletro Stregone throws a slower, violet orb
  constructor(game, origin, dir, owner, o = {}) {
    this.game = game; this.owner = owner; this.projectile = true; this.alive = true;
    this.pos = origin.clone(); this.vel = dir.clone().multiplyScalar(o.speed || 10);
    this.dmg = o.dmg || 4; this.trail = o.trail ? [o.trail, o.trail2 || o.trail] : null;
    this.obj = new THREE.Group();
    this.core = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), new THREE.MeshBasicMaterial({ color: o.color ? o.color.clone() : new THREE.Color(3, 1.2, 0.3) }));
    this.obj.add(this.core);
    this.light = null;
    this.life = 5; this.reflected = false;
    game.audio.play('fireball', { vol: 0.6 });
  }
  update(dt) {
    const g = this.game, p = g.player;
    this.life -= dt; if (this.life <= 0) { this.explode(); return; }
    const prev = this.pos.clone();
    this.pos.addScaledVector(this.vel, dt);
    if (rate(1, dt)) {
      if (this.trail && !this.reflected) g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 1, velSpread: 0.4, color: this.trail[0], color2: this.trail[1], size: 0.42, size1: 0, life: 0.35 });
      else g.particles.fire(this.pos.x, this.pos.y, this.pos.z, 0.8);
    }
    if (this.reflected && rate(1, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 1, color: '#80e0ff', color2: '#2040ff', size: 0.4, size1: 0, life: 0.3 });
    if (!this.reflected) {
      const c = new THREE.Vector3(p.pos.x, p.pos.y + 1.0, p.pos.z);
      if (segPointDist(prev, this.pos, c) < 0.75) {
        const r = g.damagePlayer(this.dmg, this.pos, { knock: 6, projectile: true });
        if (r === 'blocked') {
          // reflect back to owner
          this.reflected = true; g.audio.play('block');
          const tgt = this.owner && this.owner.alive ? new THREE.Vector3(this.owner.pos.x, this.owner.pos.y + (this.owner.aimY ?? 1), this.owner.pos.z) : this.pos.clone().sub(this.vel);
          this.vel = tgt.sub(this.pos).normalize().multiplyScalar(15);
          this.core.material.color.setRGB(0.6, 1.6, 3);
          return;
        }
        if (r) { this.explode(); return; }
      }
    } else {
      for (const e of g.level.entities) {
        if (!e.alive || !e.hurt || e.projectile) continue;
        const c = new THREE.Vector3(e.pos.x, e.pos.y + (e.aimY ?? (e.height || 1) * 0.5), e.pos.z);
        if (segPointDist(prev, this.pos, c) < (e.radius || 0.5) + 0.3) { e.hurt(2, { kind: 'reflect', dir: this.vel.clone().setY(0).normalize() }); this.explode(); return; }
      }
    }
    const C = g.level.collision;
    const t = C.raycast(prev.x, prev.y, prev.z, this.pos.x, this.pos.y, this.pos.z, (o) => (o.cam || o.wall) && o.owner !== this.owner);
    if (t < 1 || this.pos.y < C.heightAt(this.pos.x, this.pos.z, this.pos.y + 1)) { this.explode(); return; }
    this.obj.position.copy(this.pos);
    this.core.scale.setScalar(1 + Math.sin(g.time * 30) * 0.15);
  }
  explode() {
    const g = this.game; this.remove = true;
    g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 24, velSpread: 4, color: this.reflected ? '#a0e0ff' : this.trail ? this.trail[0] : '#ffc060', color2: this.trail && !this.reflected ? this.trail[1] : '#ff2000', size: 0.5, size1: 0, life: 0.5, drag: 3 });
    g.audio.play('explode', { vol: 0.35 });
  }
}

// ---------------------------------------------------------------- wind gust (Guanto del Vento)
const gustRingGeo = new THREE.TorusGeometry(0.5, 0.06, 6, 24);
export class Gust {
  constructor(game, origin, dir, o = {}) {
    this.game = game; this.projectile = true; this.alive = true;
    // level by default; aimed at a locked target it may climb (or dip) towards it
    this.pos = origin.clone(); this.dir = (o.free ? dir.clone() : dir.clone().setY(0)).normalize(); this.speed = 17; this.life = 0.8; this.age = 0;
    this.hitSet = new Set();
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos);
    this.obj.lookAt(this.pos.clone().add(this.dir));
    this.rings = [];
    for (let i = 0; i < 3; i++) {
      const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.5, 1.7), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
      const r = new THREE.Mesh(gustRingGeo, m); r.position.z = -i * 0.55; this.obj.add(r); this.rings.push(r);
    }
  }
  get radius() { return 0.55 + this.age * 0.9; }
  update(dt) {
    const g = this.game, L = g.level;
    this.age += dt; this.life -= dt;
    if (this.life <= 0) { this.puff(); this.remove = true; return; }
    const prev = this.pos.clone();
    this.pos.addScaledVector(this.dir, this.speed * dt);
    for (const e of L.entities) {
      if (e === this || e.projectile || !e.alive || this.hitSet.has(e) || !e.pos) continue;
      if (!e.onGust && !(e.enemy && e.hurt)) continue;
      const c = new THREE.Vector3(e.pos.x, e.pos.y + (e.aimY ?? (e.height || 1) * 0.5), e.pos.z);
      if (segPointDist(prev, this.pos, c) > (e.gustRadius ?? e.radius ?? 0.6) + this.radius) continue;
      this.hitSet.add(e);
      let res;
      if (e.onGust) res = e.onGust(this.dir.clone(), this);
      else { res = e.hurt(e.flying ? 2 : 1, { kind: 'gust', dir: this.dir.clone() }); if (e.knock) e.knock.addScaledVector(this.dir, 6); }
      g.particles.emit({ x: c.x, y: c.y, z: c.z, count: 10, spread: 0.3, velSpread: 3, color: '#ffffff', color2: '#a8d8ff', alpha: 0.7, size: 0.18, size1: 0, life: 0.45, drag: 3 });
      if (res === 'stop') { this.remove = true; return; }
    }
    const C = L.collision;
    const t = C.raycast(prev.x, prev.y, prev.z, this.pos.x, this.pos.y, this.pos.z, (o) => o.cam || o.wall || o.top || o.tree || o.rock);
    if (t < 1) { this.pos.copy(prev.lerp(this.pos, t)); this.puff(); this.remove = true; return; }
    this.obj.position.copy(this.pos);
    const k = this.life / 0.8;
    this.rings.forEach((r, i) => { const s = 0.8 + this.age * 2.2 + i * 0.25; r.scale.setScalar(s); r.rotation.z += dt * (6 + i * 3); r.material.opacity = 0.45 * k * (1 - i * 0.25); });
    if (rate(0.9, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 2, spread: this.radius * 0.6, velSpread: 0.6, vx: -this.dir.x * 2, vy: 0.2, vz: -this.dir.z * 2, color: '#ffffff', color2: '#b0e0ff', alpha: 0.45, size: 0.14, size1: 0.02, life: 0.5, drag: 2 });
  }
  puff() { const g = this.game; g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 14, spread: 0.4, velSpread: 2.5, color: '#ffffff', color2: '#a8d8ff', alpha: 0.6, size: 0.2, size1: 0, life: 0.5, drag: 3 }); }
}
