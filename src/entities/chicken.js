// Gino's runaway hens: they scatter when Arin gets close, tire after a short sprint,
// and flutter back into the pen once caught. Progress lives in save flags chick0..chick4.
import { noSnow } from '../engine/atmos.js';
import * as THREE from 'three';

export const PEN = { x: -29.5, z: 61.5, r: 2.6 };
export const CHICKEN_SPOTS = [[-56, 52], [-60, 64], [-50, 74], [-62, 56], [-41, 46]];

function chickenModel(col) {
  const g = new THREE.Group();
  const m = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const white = m(col), red = m('#d8282c', 0.6), beak = m('#f0a020', 0.5), dark = m('#141414', 0.3);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 9), white); body.scale.set(0.85, 0.85, 1.1); body.position.y = 0.3; g.add(body);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.2, 6), white); tail.position.set(0, 0.42, -0.2); tail.rotation.x = -0.9; g.add(tail);
  const head = new THREE.Group(); head.position.set(0, 0.5, 0.15); g.add(head);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), white));
  const comb = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.07, 0.12), red); comb.position.set(0, 0.1, 0); head.add(comb);
  const wat = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), red); wat.position.set(0, -0.06, 0.08); head.add(wat);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 5), beak); bk.rotation.x = Math.PI / 2; bk.position.set(0, -0.01, 0.12); head.add(bk);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), dark); e.position.set(s * 0.065, 0.03, 0.06); head.add(e); }
  const wings = [];
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), white); w.scale.set(0.3, 0.6, 1); w.position.set(s * 0.15, 0.32, -0.02); g.add(w); wings.push(w); }
  const legs = [];
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.16, 4), beak); l.position.set(s * 0.06, 0.08, 0); g.add(l); legs.push(l); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.userData = { head, wings, legs };
  return g;
}

export class Chicken {
  constructor(game, id) {
    this.game = game; this.id = id; this.alive = true; this.chicken = true;
    const [x, z] = CHICKEN_SPOTS[id];
    this.home = new THREE.Vector3(x, 0, z);
    this.obj = noSnow(chickenModel(['#f4f0e6', '#c88a4a', '#f4f0e6', '#8a5a3a', '#e8e0d0'][id]));
    this.pos = new THREE.Vector3(); this.heading = Math.random() * 6.28; this.t = Math.random() * 5;
    this.state = 'idle'; this.timer = 1; this.speed = 0; this.stamina = 1; this.flyT = 0;
    this.placed = null;
  }
  get S() { return this.game.save; }
  place() {
    const lv = this.game.level, caught = this.S.flags['chick' + this.id];
    if (caught) { const a = this.id / 5 * Math.PI * 2; this.pos.set(PEN.x + Math.cos(a) * 1.2, 0, PEN.z + Math.sin(a) * 1.2); this.state = 'pen'; }
    else { this.pos.copy(this.home); this.state = 'idle'; }
    this.pos.y = lv.collision.heightAt(this.pos.x, this.pos.z, 30);
    this.placed = caught ? 'pen' : 'free';
  }
  update(dt) {
    const g = this.game, S = this.S, lv = g.level, p = g.player;
    const active = S.flags.ginoQuest || S.flags['chick' + this.id];
    this.obj.visible = !!active;
    if (!active) return;
    const want = S.flags['chick' + this.id] ? 'pen' : 'free';
    if (this.placed !== want && this.state !== 'fly') this.place();
    this.t += dt;
    const ud = this.obj.userData;
    const dx = this.pos.x - p.pos.x, dz = this.pos.z - p.pos.z, d = Math.hypot(dx, dz);
    if (this.state === 'fly') {
      this.flyT += dt / 1.6; const u = Math.min(1, this.flyT);
      this.pos.lerpVectors(this.flyFrom, this.flyTo, u); this.pos.y += Math.sin(u * Math.PI) * 6;
      this.heading = Math.atan2(this.flyTo.x - this.flyFrom.x, this.flyTo.z - this.flyFrom.z);
      ud.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (0.4 + Math.sin(this.t * 40) * 0.9); });
      if (u >= 1) { this.state = 'pen'; this.placed = 'pen'; g.particles.emit({ x: this.pos.x, y: this.pos.y + 0.2, z: this.pos.z, count: 8, velSpread: 1.2, vy: 1, color: '#ffffff', size: 0.1, size1: 0, life: 0.6, gravity: 2 }); }
    } else if (this.state === 'pen') {
      this.wander(dt, PEN, PEN.r - 0.4, 0.5);
    } else {
      // free: flee when Arin comes close, tire out, then can be caught
      if (d < 0.95 && g.mode === 'play' && this.state !== 'flee' || d < 0.75 && g.mode === 'play') { this.catch(); return; }
      if (this.state === 'tired') { this.timer -= dt; this.speed = 0; if (this.timer <= 0) { this.state = 'idle'; this.stamina = 1; } }
      else if (d < 4.2 && this.stamina > 0) {
        if (this.state !== 'flee') { this.state = 'flee'; g.audio.play('cluck', { pan: 0 }); }
        let a = Math.atan2(dx, dz) + Math.sin(this.t * 3 + this.id) * 0.7;
        // keep within the mill hill area
        const hx = this.home.x - this.pos.x, hz = this.home.z - this.pos.z;
        if (Math.hypot(hx, hz) > 14) a = Math.atan2(hx, hz);
        this.heading = this.turn(this.heading, a, dt * 8); this.speed = 4.6;
        this.stamina -= dt / 2.2;
        if (this.stamina <= 0) { this.state = 'tired'; this.timer = 1.6; g.audio.play('cluck', { pitch: 0.8 }); }
      } else {
        this.state = 'idle'; this.stamina = Math.min(1, this.stamina + dt * 0.25);
        this.wander(dt, { x: this.home.x, z: this.home.z }, 6, 0.6);
      }
      if (this.speed > 0) this.move(dt);
    }
    if (this.state !== 'fly') this.pos.y = lv.collision.heightAt(this.pos.x, this.pos.z, this.pos.y + 1);
    // animate
    const hop = this.speed > 2 ? Math.abs(Math.sin(this.t * 14)) * 0.12 : 0;
    this.obj.position.set(this.pos.x, this.pos.y + hop, this.pos.z); this.obj.rotation.y = this.heading;
    ud.head.position.z = 0.15 + (this.speed > 0 ? Math.sin(this.t * 16) * 0.03 : Math.max(0, Math.sin(this.t * 2.3)) * 0.04);
    ud.head.rotation.x = this.state === 'idle' && Math.sin(this.t * 0.9 + this.id) > 0.7 ? 0.9 : 0;
    if (this.state !== 'fly') ud.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (this.speed > 2 ? 0.5 + Math.sin(this.t * 30) * 0.5 : this.state === 'tired' ? 0.25 : 0); });
    ud.legs.forEach((l, i) => { l.rotation.x = this.speed > 0 ? Math.sin(this.t * 18 + i * Math.PI) * 0.6 : 0; });
    if (Math.random() < dt * 0.08 && d < 18) g.audio.play('cluck', { vol: 0.5, pitch: 0.9 + Math.random() * 0.3 });
  }
  wander(dt, c, r, sp) {
    this.timer -= dt;
    if (this.timer <= 0) { this.timer = 1 + Math.random() * 3; this.speed = Math.random() < 0.55 ? sp : 0; this.heading += (Math.random() - 0.5) * 2.5; }
    const ox = this.pos.x - c.x, oz = this.pos.z - c.z;
    if (Math.hypot(ox, oz) > r) this.heading = this.turn(this.heading, Math.atan2(-ox, -oz), dt * 6);
    if (this.speed > 0) this.move(dt);
  }
  turn(h, a, k) { let d = a - h; d = Math.atan2(Math.sin(d), Math.cos(d)); return h + d * Math.min(1, k); }
  move(dt) {
    const lv = this.game.level, nx = this.pos.x + Math.sin(this.heading) * this.speed * dt, nz = this.pos.z + Math.cos(this.heading) * this.speed * dt;
    const blocked = (lv.isBlocked && lv.isBlocked(nx, nz)) || lv.collision.near(nx, nz, 0.25).some((o) => o.enabled !== false && !o.top && (o.type === 'b' ? lv.collision.inBox(o, nx, nz, 0.25) : Math.hypot(nx - o.x, nz - o.z) < o.r + 0.25) && o.yMax > this.pos.y + 0.2);
    if (blocked) { this.heading += Math.PI * (0.5 + Math.random() * 0.5); return; }
    this.pos.x = nx; this.pos.z = nz;
  }
  catch() {
    const g = this.game, S = this.S;
    S.flags['chick' + this.id] = true;
    this.state = 'fly'; this.flyT = 0; this.flyFrom = this.pos.clone();
    const a = this.id / 5 * Math.PI * 2; this.flyTo = new THREE.Vector3(PEN.x + Math.cos(a) * 1.2, 0, PEN.z + Math.sin(a) * 1.2);
    this.flyTo.y = g.level.collision.heightAt(this.flyTo.x, this.flyTo.z, 30);
    g.audio.play('cluck', { pitch: 1.25 }); g.audio.play('pickup');
    g.particles.emit({ x: this.pos.x, y: this.pos.y + 0.3, z: this.pos.z, count: 12, velSpread: 1.6, vy: 1.2, color: '#ffffff', color2: '#f0e0c0', size: 0.12, size1: 0, life: 0.8, gravity: 2 });
    const n = [0, 1, 2, 3, 4].filter((i) => S.flags['chick' + i]).length;
    g.ui.toast(n >= 5 ? 'Tutte le galline sono nel recinto! Torna da Gino.' : `Gallina presa! ${n}/5`);
  }
}
