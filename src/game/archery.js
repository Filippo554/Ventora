// Tomas's shooting range: a timed bow challenge on the meadow north of the village, across the river.
// Straw targets rise from the grass, stand a few seconds and sink again; the gold centre is worth 3, the red ring 2,
// the rest 1, and now and then a small golden target slides by (5). The challenge has its own twenty arrows (the
// quiver is left alone) and ends when time or arrows run out, or when Arin leaves the shooting line. Enemies close by
// are set aside meanwhile and put back afterwards. Best score in save.flags.rangeBest.
import * as THREE from 'three';
import { makeArrow } from '../entities/character.js';

export const RANGE = {
  stand: [6, 3], // the shooting line: Arin stands here, facing north (towards -z)
  line: 3.2, // how far from the stand Arin may move
  // where targets rise: [x, z], across the river
  slots: [[-6, -19], [2, -18], [10, -19], [17, -21], [-11, -24], [-2, -25], [7, -26], [15, -28], [-6, -31], [4, -33], [12, -34]],
  rail: [[-8, -23], [16, -23]], // the golden target slides along here
};
export const RANGE_TIME = 45, RANGE_ARROWS = 20;

let tex = null;
function faceTexture() {
  if (tex) return tex;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#d8c088'; x.fillRect(0, 0, 256, 256);
  // straw strands
  for (let i = 0; i < 900; i++) { x.strokeStyle = `rgba(${120 + Math.random() * 60},${90 + Math.random() * 50},40,0.35)`; x.lineWidth = 1; const a = Math.random() * 6.28, r = Math.random() * 128; x.beginPath(); x.moveTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); x.lineTo(128 + Math.cos(a + 0.2) * (r + 8), 128 + Math.sin(a + 0.2) * (r + 8)); x.stroke(); }
  // painted rings: white, red, gold
  for (const [r, col] of [[118, '#f4efe4'], [86, '#c8343c'], [54, '#f4efe4'], [36, '#e8b830']]) { x.fillStyle = col; x.beginPath(); x.arc(128, 128, r, 0, 6.29); x.fill(); }
  x.strokeStyle = 'rgba(60,30,10,.5)'; x.lineWidth = 2; for (const r of [118, 86, 54, 36]) { x.beginPath(); x.arc(128, 128, r, 0, 6.29); x.stroke(); }
  tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

// a straw target on a little wooden easel; radius r (the painted face fills it)
class Target {
  constructor(game, x, z, o = {}) {
    this.game = game; this.alive = true; this.rangeTarget = true; this.gold = !!o.gold;
    this.r = this.gold ? 0.42 : 0.7; this.arrowRadius = this.r - 0.06; this.radius = this.r; this.aimY = 0;
    const C = game.level.collision, gy = C.heightAt(x, z);
    this.base = new THREE.Vector3(x, gy, z); this.pos = new THREE.Vector3(x, gy + 1.5, z);
    this.obj = new THREE.Group(); this.obj.position.copy(this.base);
    const face = new THREE.Group(); face.position.y = 1.5; this.obj.add(face); this.face = face;
    const wood = new THREE.MeshStandardMaterial({ color: '#6a4a2a', roughness: 0.9 });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(this.r, this.r, 0.22, 28), [new THREE.MeshStandardMaterial({ color: '#b89a5a', roughness: 1 }),
      new THREE.MeshStandardMaterial({ map: faceTexture(), roughness: 0.95, color: this.gold ? '#ffe070' : '#ffffff', emissive: this.gold ? '#a07010' : '#000000', emissiveIntensity: this.gold ? 0.5 : 0 }),
      new THREE.MeshStandardMaterial({ color: '#b89a5a', roughness: 1 })]);
    disc.rotation.x = Math.PI / 2; disc.castShadow = true; face.add(disc);
    if (!this.gold) for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.9, 0.08), wood); leg.position.set(s * 0.42, 0.85, -0.18); leg.rotation.z = s * 0.18; leg.rotation.x = -0.12; leg.castShadow = true; this.obj.add(leg); }
    else { const pole = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.6, 0.06), wood); pole.position.y = 0.7; this.obj.add(pole); }
    this.t = 0; this.life = o.life ?? 5.5; this.state = 'rise'; this.rail = o.rail; this.speed = o.speed || 0;
    this.obj.rotation.y = Math.atan2(RANGE.stand[0] - x, RANGE.stand[1] - z); // facing the shooting line
    this.obj.scale.setScalar(0.01);
  }
  get targetable() { return false; } // free aim only: a lock-on would always find the centre
  hurt(dmg, info) {
    if (this.state !== 'up' && this.state !== 'rise') return false;
    if (!info || info.kind !== 'arrow') return false;
    // how far from the centre: the arrow's line against the face's centre, sideways and in height
    const c = this.pos, pt = info.point, d = info.dir;
    const vx = c.x - pt.x, vz = c.z - pt.z, along = vx * d.x + vz * d.z;
    // (the arrow may already be a step past the face: go back along its flight to where it crossed it)
    const climb = info.vel ? info.vel.y / Math.max(1, Math.hypot(info.vel.x, info.vel.z)) : 0;
    const side = Math.hypot(vx - d.x * along, vz - d.z * along), dy = pt.y + climb * along - c.y, off = Math.hypot(side, dy) / this.r;
    const pts = this.gold ? 5 : off < 0.32 ? 3 : off < 0.74 ? 2 : 1;
    // the arrow stays in the straw
    const a = makeArrow(); a.scale.setScalar(0.9); this.face.add(a);
    const yaw = this.obj.rotation.y, qx = pt.x + d.x * along - c.x, qz = pt.z + d.z * along - c.z, lx = (qx * Math.cos(yaw) - qz * Math.sin(yaw)) / this.r, ly = dy / this.r, k = Math.min(1, 0.86 / Math.max(0.01, Math.hypot(lx, ly)));
    // the shaft sticks out of the painted face (+z, towards the line), the head buried in the straw
    a.position.set(lx * k * this.r, ly * k * this.r, 0.34); a.rotation.y = Math.PI + (Math.random() - 0.5) * 0.24; a.rotation.x = (Math.random() - 0.5) * 0.2;
    this.state = 'hit'; this.st = 0;
    this.game.archery.score(pts, c);
    return 'soft';
  }
  update(dt) {
    this.t += dt; const o = this.obj;
    if (this.rail && this.state !== 'hit' && this.state !== 'sink') {
      const [[ax, az], [bx, bz]] = this.rail, u = 0.5 - 0.5 * Math.cos(this.t * this.speed);
      this.base.set(ax + (bx - ax) * u, this.game.level.collision.heightAt(ax + (bx - ax) * u, az + (bz - az) * u), az + (bz - az) * u);
      o.position.copy(this.base);
    }
    switch (this.state) {
      case 'rise': { const k = Math.min(1, this.t / 0.35); o.scale.setScalar(Math.max(0.01, k * (1 + Math.sin(k * Math.PI) * 0.15))); if (k >= 1) this.state = 'up'; break; }
      case 'up': this.life -= dt; if (this.life <= 0) { this.state = 'sink'; this.st = 0; } break;
      case 'hit': { this.st += dt; this.face.rotation.x = -Math.min(1, this.st / 0.25) * 1.45; if (this.st > 0.9) { this.state = 'sink'; this.st = 0; } break; }
      case 'sink': { this.st += dt; o.scale.setScalar(Math.max(0.01, 1 - this.st / 0.3)); if (this.st > 0.3) { this.remove = true; this.alive = false; } break; }
    }
    this.pos.set(this.base.x, this.base.y + 1.5 * o.scale.y, this.base.z);
  }
}

export class Archery {
  constructor(game) { this.game = game; this.active = false; this.alive = true; }
  start() {
    const g = this.game, lv = g.level, p = g.player, [sx, sz] = RANGE.stand;
    this.active = true; this.t = 0; this.points = 0; this.arrows = RANGE_ARROWS; this.hits = 0; this.spawnT = 0; this.golds = [16, 31]; this.targets = []; this.result = null; this.outT = 0; this.lastHud = -1;
    // enemies nearby are set aside until the end
    this.stash = lv.entities.filter((e) => e.enemy && e.alive && Math.hypot(e.pos.x - sx, e.pos.z + 18 - sz) < 42);
    for (const e of this.stash) { if (e.obj) lv.scene.remove(e.obj); }
    lv.entities = lv.entities.filter((e) => !this.stash.includes(e));
    p.setPos(sx, lv.collision.heightAt(sx, sz, 50), sz, Math.PI); g.camRig.snapBehind(p); p.setLock(null);
    if (!lv.entities.includes(this)) { this.remove = false; lv.entities.push(this); }
    this.hud(true);
    for (let i = 0; i < 2; i++) this.spawn();
  }
  // a new target in a free slot, farther ones more often as time goes on
  spawn(o = {}) {
    const g = this.game, used = new Set(this.targets.filter((t) => !t.remove).map((t) => t.slot));
    const far = Math.min(1, this.t / RANGE_TIME + 0.2), free = RANGE.slots.map((s, i) => i).filter((i) => !used.has(i));
    if (!free.length) return;
    free.sort((a, b) => (RANGE.slots[a][1] - RANGE.slots[b][1]) * (Math.random() < far ? 1 : -1) + (Math.random() - 0.5) * 12);
    const i = free[0], [x, z] = RANGE.slots[i];
    const t = new Target(g, x, z, { life: 6 - far * 2 }); t.slot = i; this.targets.push(t); g.addEntity(t);
    g.audio.play('grass', { vol: 0.5, pitch: 0.8 });
  }
  spawnGold() {
    const g = this.game, t = new Target(g, RANGE.rail[0][0], RANGE.rail[0][1], { gold: true, rail: RANGE.rail, speed: 0.52, life: 5.7 });
    t.slot = -1; this.targets.push(t); g.addEntity(t); g.audio.play('secret', { vol: 0.5, pitch: 1.4 });
  }
  score(pts, at) {
    const g = this.game; this.points += pts; this.hits++;
    g.audio.play(pts >= 3 ? 'chargeReady' : 'arrowHit', { pitch: 1 + pts * 0.06 });
    g.particles.emit({ x: at.x, y: at.y, z: at.z, count: 10 + pts * 4, spread: 0.3, velSpread: 2, vy: 1.2, color: pts >= 3 ? '#ffe070' : '#f4efe4', color2: '#d8c088', size: 0.12, size1: 0, life: 0.7, gravity: 4 });
    this.pop('+' + pts + (pts === 5 ? ' oro!' : pts === 3 ? ' centro!' : ''));
    this.hud();
  }
  // a shot: the challenge's own arrows, not the quiver's
  useArrow() { if (this.arrows <= 0) return false; this.arrows--; this.hud(); return true; }
  update(dt) {
    if (!this.active) return;
    const g = this.game, p = g.player, [sx, sz] = RANGE.stand;
    if (g.level !== g.overworld) { this.stop(); return; }
    if (g.mode !== 'play') return;
    this.t += dt; this.spawnT -= dt;
    this.targets = this.targets.filter((t) => !t.remove);
    const up = this.targets.filter((t) => !t.gold && (t.state === 'up' || t.state === 'rise')).length;
    if (this.spawnT <= 0 && up < (this.t > 15 ? 3 : 2)) { this.spawn(); this.spawnT = 0.7; }
    if (this.golds.length && this.t >= this.golds[0]) { this.golds.shift(); this.spawnGold(); }
    if (Math.floor(this.t * 4) !== this.lastHud) { this.lastHud = Math.floor(this.t * 4); this.hud(); }
    if (Math.hypot(p.pos.x - sx, p.pos.z - sz) > RANGE.line) return this.finish('line');
    if (this.t >= RANGE_TIME) return this.finish('time');
    // out of arrows: the last ones still fly before the end
    if (this.arrows <= 0) { this.outT = (this.outT || 0) + dt; if (this.outT > 1.2) return this.finish('arrows'); }
  }
  finish(why) {
    if (!this.active) return;
    this.result = { why, points: this.points, hits: this.hits };
    this.stop();
    this.game.story.rangeResult(this.result);
  }
  // ends the challenge and tidies up: targets go, enemies come back
  stop() {
    const g = this.game, lv = g.overworld;
    this.active = false; this.remove = true;
    for (const t of this.targets) { t.remove = true; t.alive = false; }
    this.targets = [];
    if (lv) { for (const e of this.stash || []) { if (!lv.entities.includes(e)) { lv.entities.push(e); if (e.obj) lv.scene.add(e.obj); } } }
    this.stash = [];
    if (g.player && g.player.state === 'aim') g.player.endAim();
    this.hud(false);
  }
  hud(show) {
    let el = document.getElementById('rangehud');
    if (!el) { el = document.createElement('div'); el.id = 'rangehud'; document.body.appendChild(el); }
    if (show === false) { el.classList.remove('on'); return; }
    if (show === true) el.classList.add('on');
    const left = Math.max(0, Math.ceil(RANGE_TIME - (this.t || 0)));
    el.innerHTML = `<b>${this.points}</b><span>punti</span><i></i><b>${this.arrows}</b><span>frecce</span><i></i><b class="t${left <= 10 ? ' low' : ''}">0:${String(left).padStart(2, '0')}</b>`;
  }
  pop(text) {
    let el = document.getElementById('rangepop');
    if (!el) { el = document.createElement('div'); el.id = 'rangepop'; document.body.appendChild(el); }
    el.textContent = text; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
  }
}
