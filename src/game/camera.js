import * as THREE from 'three';
import { damp, dampAngle, clamp, angleDiff, Simplex2 } from '../engine/noise.js';

export class CameraRig {
  constructor(camera) {
    this.cam = camera;
    this.yaw = Math.PI; this.pitch = 0.32; this.dist = 6.2; this.targetDist = 6.2;
    this.pivot = new THREE.Vector3();
    this.mode = 'free';
    this.shakeT = 0; this.shakeA = 0;
    this.sens = 0.0024; this.invertY = false;
    this.cut = null; // {pos, look, lerp}
    this.lookAt = new THREE.Vector3();
    this.pos = new THREE.Vector3();
    this.fovBase = 60; this.fovKick = 0;
    this.autoFollow = 0;
    this.idleTime = 0;
  }
  shake(a = 0.3, t = 0.25) { if (this.shakeScale === 0) return; this.shakeA = Math.max(this.shakeA, a); this.shakeT = Math.max(this.shakeT, t); }
  snapBehind(player) { this.yaw = player.yaw + Math.PI; }
  setCut(pos, look, speed = 3, o = {}) {
    this.cut = { pos: pos.clone(), look: look.clone(), speed, vp: o.drift ? o.drift.clone() : null, vl: o.lookDrift ? o.lookDrift.clone() : null };
    if (o.snap) { this.pos.copy(pos); this.lookAt.copy(look); }
  }
  clearCut() { this.cut = null; }
  update(dt, game, mouse) {
    const p = game.player;
    const level = game.level;
    const cam = this.cam;
    // another world: one is there at once, and does not fly in from where the other one was
    const salta = this.lvP !== level; if (salta) { this.lvP = level; if (this.cut) { this.pos.copy(this.cut.pos); this.lookAt.copy(this.cut.look); } }
    // a level with its own way of looking (the cart in the mine)
    if (level.shot && !this.cut && level.shot(this, dt, mouse)) { this.applyShake(dt); return; }
    // cutscene camera
    if (this.cut) {
      // a slow drift does not go on for ever: whoever takes their time over a line does not end up inside a wall
      const du = this.cut.t = (this.cut.t || 0) + dt, dk = dt * Math.min(1, Math.max(0, 1 - (du - 10) / 5));
      if (this.cut.vp) this.cut.pos.addScaledVector(this.cut.vp, dk);
      if (this.cut.vl) this.cut.look.addScaledVector(this.cut.vl, dk);
      this.pos.lerp(this.cut.pos, 1 - Math.exp(-this.cut.speed * dt));
      this.lookAt.lerp(this.cut.look, 1 - Math.exp(-this.cut.speed * dt));
      cam.position.copy(this.pos); cam.lookAt(this.lookAt);
      this.applyShake(dt);
      return;
    }
    const spy = this.mode === 'spy', sens = this.sens * (spy ? this.spyFov / 60 : 1);
    const dy = this.invertY ? -mouse.dy : mouse.dy;
    if (mouse.dx || mouse.dy) this.idleTime = 0; else this.idleTime += dt;
    if (this.mode !== 'lock') { this.yaw -= mouse.dx * sens; this.pitch = clamp(this.pitch + dy * sens, this.mode === 'spy' ? -1.4 : level.name === 'deep' ? -1.15 : -0.55, 1.25); }
    // keyboard camera
    if (game.input.down('ArrowLeft')) this.yaw += 2.2 * dt; if (game.input.down('ArrowRight')) this.yaw -= 2.2 * dt;
    if (game.input.down('ArrowUp')) this.pitch = clamp(this.pitch - 1.4 * dt, this.mode === 'spy' ? -1.4 : level.name === 'deep' ? -1.15 : -0.55, 1.25); if (game.input.down('ArrowDown')) this.pitch = Math.min(this.pitch + 1.4 * dt, 1.25);
    if (spy) {
      // through the spyglass: from Arin's own eyes
      if (mouse.wheel) this.spyFov = clamp(this.spyFov + mouse.wheel * 2.5, 7, 32);
      const cp = Math.cos(this.pitch), f = new THREE.Vector3(-Math.sin(this.yaw) * cp, -Math.sin(this.pitch), -Math.cos(this.yaw) * cp);
      const eh = { sail: 2.5, whale: 4.6, ride: 2.45, swim: 1.1 }[p.state] || 1.55; this.pivot.set(p.pos.x, p.pos.y + eh, p.pos.z); this.pos.copy(this.pivot).addScaledVector(f, p.state === 'swim' ? 1.3 : p.state === 'sail' ? 0.9 : 0.45); this.lookAt.copy(this.pos).addScaledVector(f, 20); this.curD = undefined;
      cam.position.copy(this.pos); cam.lookAt(this.lookAt); if (Math.abs(cam.fov - this.spyFov) > 0.05) { cam.fov = damp(cam.fov, this.spyFov, 9, dt); cam.updateProjectionMatrix(); }
      return;
    }
    if (mouse.wheel) this.targetDist = clamp(this.targetDist + mouse.wheel * 0.7, 3, 11);

    const whale = p.state === 'whale', boat = p.state === 'sail', deep = level.name === 'deep', fly = p.state === 'glide' || whale, surf = p.state === 'surf', riding = p.state === 'ride' || surf || fly, head = new THREE.Vector3(p.pos.x, p.pos.y + (deep ? 1 : boat ? 2.7 : whale ? 3.4 : fly ? 1.9 : surf ? 1.9 : riding ? 2.35 : 1.55), p.pos.z);
    if (salta) { this.pivot.copy(head); this.curD = undefined; this.dist = this.targetDist; }
    this.pivot.x = damp(this.pivot.x, head.x, 14, dt); this.pivot.z = damp(this.pivot.z, head.z, 14, dt);
    this.pivot.y = damp(this.pivot.y, head.y, fly || deep ? 13 : 8, dt);
    let dist = this.targetDist + (deep ? 0.6 : boat ? 6.5 : whale ? 15 : fly ? 4.2 : surf ? 1.6 + (p.sv || 0) * 0.06 : riding ? 2.2 : 0), side = 0, look = this.pivot.clone();
    if (this.mode === 'lock' && p.lockTarget) {
      const t = p.lockTarget.pos;
      const dir = new THREE.Vector3(t.x - p.pos.x, 0, t.z - p.pos.z);
      const want = Math.atan2(-dir.x, -dir.z);
      this.yaw = dampAngle(this.yaw, want, 6, dt);
      this.pitch = damp(this.pitch, 0.38, 4, dt);
      look.lerp(new THREE.Vector3(t.x, t.y + (p.lockTarget.height || 1.2) * 0.5, t.z), 0.35);
      dist = Math.max(this.targetDist, 6.5);
    } else if (this.mode === 'aim') {
      dist = 2.0; side = 0.7;
      look = this.pivot.clone();
    } else if (this.mode === 'flute') {
      dist = 3.6;
      this.pitch = damp(this.pitch, 0.15, 3, dt);
      this.yaw = dampAngle(this.yaw, p.yaw, 3, dt);
      look.y -= 0.2;
    } else if (this.mode === 'talk' && this.talkTarget) {
      const t = this.talkTarget;
      const mid = new THREE.Vector3().addVectors(p.pos, t).multiplyScalar(0.5);
      mid.y = Math.max(p.pos.y, t.y) + 1.4;
      look.copy(mid); dist = 5;
      const dir = new THREE.Vector3(t.x - p.pos.x, 0, t.z - p.pos.z);
      const want = Math.atan2(-dir.x, -dir.z) + 0.9;
      this.yaw = dampAngle(this.yaw, want, 2.5, dt);
      this.pitch = damp(this.pitch, 0.22, 2.5, dt);
    } else {
      // auto-follow behind the player when moving and camera idle
      const sp = Math.hypot(p.vel.x, p.vel.z);
      if (sp > 1 && this.idleTime > (fly || surf ? 0.45 : riding ? 0.7 : 1.2) && (p.state === 'normal' || riding || p.state === 'swim')) {
        const behind = p.yaw + Math.PI;
        const d = angleDiff(this.yaw, behind);
        if (Math.abs(d) < 2.4) this.yaw += d * Math.min(1, dt * (fly ? 1.5 : surf ? 1.25 : 0.8) * Math.min(3.2, sp / 6));
      }
    }
    this.dist = damp(this.dist, dist, 6, dt);
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);
    const offset = new THREE.Vector3(Math.sin(this.yaw) * cp, sp, Math.cos(this.yaw) * cp);
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const origin = look.clone().addScaledVector(right, side * 0.8);
    const desired = origin.clone().addScaledVector(offset, this.dist).addScaledVector(right, side);
    // collision with walls / houses
    let t = level.collision.raycast(origin.x, origin.y, origin.z, desired.x, desired.y, desired.z);
    let d = this.dist; if (level.collision.movers) for (const m of level.collision.movers) t = Math.min(t, m.ray(origin, desired));
    if (t < 1) d = Math.max(0.8, this.dist * t - 0.35);
    this.curD = this.curD === undefined ? d : (d < this.curD ? d : damp(this.curD, d, 3, dt));
    const final = origin.clone().addScaledVector(offset, this.curD).addScaledVector(right, side * Math.min(1, this.curD / this.dist));
    // ground clearance
    const g = level.cameraFloor ? level.cameraFloor(final.x, final.z) : -1e9;
    if (final.y < g + 0.5) final.y = g + 0.5;
    // low walkable blocks (platforms, stairs, daises): never inside them, rise above their top
    const col = level.collision;
    if (col.near) for (const o of col.near(final.x, final.z, 0.4)) {
      if (!o.top || !o.enabled || o.ghost || o.yMax - final.y > 3.2 || o.yMax < final.y - 0.45 || (o.yMin !== undefined && o.yMin > final.y + 0.4)) continue;
      if (o.type === 'b' ? col.inBox(o, final.x, final.z, 0.3) : Math.hypot(final.x - o.x, final.z - o.z) < o.r + 0.3) final.y = Math.max(final.y, o.yMax + 0.45);
    }
    if (level.cameraClamp) level.cameraClamp(final);
    if (level.cameraCeil) final.y = Math.min(final.y, level.cameraCeil);
    this.pos.copy(final);
    cam.position.copy(final);
    if (this.mode === 'aim') {
      const fwd = new THREE.Vector3(-Math.sin(this.yaw) * cp, -sp, -Math.cos(this.yaw) * cp);
      this.lookAt.copy(final).addScaledVector(fwd, 20);
    } else this.lookAt.copy(look);
    cam.lookAt(this.lookAt);
    const fov = this.fovBase + this.fovKick;
    if (Math.abs(cam.fov - fov) > 0.05) { cam.fov = damp(cam.fov, fov, 5, dt); cam.updateProjectionMatrix(); }
    this.applyShake(dt);
  }
  applyShake(dt) {
    // a heavy landing dips the view for a moment
    if (this.dip > 0.001) { this.cam.position.y -= this.dip; this.dip = damp(this.dip, 0, 9, dt); }
    if (this.shakeT > 0) {
      this.shakeT -= dt;
      // continuous noise instead of a new random jolt per frame: the same shake at 30, 60 or 144 Hz
      const a = this.shakeA * Math.min(1, this.shakeT * 4) * (this.shakeScale ?? 1), n = this.shakeN || (this.shakeN = new Simplex2(11));
      const t = (this.shakeClock = (this.shakeClock || 0) + dt) * 25;
      this.cam.position.x += n.noise(t, 0.5) * a * 0.55; this.cam.position.y += n.noise(t, 7.3) * a * 0.55; this.cam.position.z += n.noise(t, 13.1) * a * 0.28;
      if (this.shakeT <= 0) this.shakeA = 0;
    }
  }
  // forward direction in XZ for movement mapping
  forward() { return new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)); }
  right() { return new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)); }
}
