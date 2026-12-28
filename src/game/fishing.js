// Fishing at Lago Specchio: cast with a power meter, watch the float, strike on the bite,
// then fight the fish keeping the line tension out of the red. Records are kept in the save.
import * as THREE from 'three';
import { L, WATER_Y } from '../world/terrain.js';

export const SPECIES = [
  { id: 'persico', name: 'Persico', min: 16, max: 34, w: 5, pull: 0.75, col: '#8a9a4a', belly: '#e8dca0', fin: '#e07030' },
  { id: 'carpa', name: 'Carpa', min: 26, max: 54, w: 3, pull: 1.05, col: '#a8843a', belly: '#f0d890', fin: '#a06030' },
  { id: 'trota', name: 'Trota iridea', min: 22, max: 46, w: 3, pull: 1.3, col: '#8a9aa8', belly: '#f4e8f0', fin: '#d880a0', stripe: '#e080a0' },
  { id: 'luccio', name: 'Luccio', min: 40, max: 72, w: 1.2, pull: 1.6, col: '#5a7048', belly: '#e0e4c0', fin: '#8a6a3a' },
];
export const LEGEND = { id: 'baffo', name: 'Baffo d\'Argento', min: 84, max: 92, pull: 2.1, col: '#b8c8d4', belly: '#ffffff', fin: '#90a8c0', legend: true };
export const FISH_REWARD_FLAG = 'hp7';
// the golden lure tips the odds toward the bigger fish of each kind
const sizeOf = (sp, lure) => Math.round(sp.min + Math.pow(Math.random(), lure ? 1.1 : 1.6) * (sp.max - sp.min));

export function makeFishModel(sp, cm) {
  const g = new THREE.Group(), k = cm / 40;
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: o.m ?? 0.25, emissive: o.e || '#000000', emissiveIntensity: o.ei ?? 0 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12), mat(sp.col, { e: sp.legend ? '#406080' : '#000', ei: sp.legend ? 0.4 : 0 }));
  body.scale.set(0.55, 0.75, 1.6); g.add(body);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 10), mat(sp.belly, { m: 0.1 })); belly.scale.set(0.5, 0.55, 1.5); belly.position.y = -0.05; g.add(belly);
  if (sp.stripe) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.201, 16, 6, 0, Math.PI * 2, Math.PI * 0.47, Math.PI * 0.1), mat(sp.stripe, { m: 0.1 })); s.scale.copy(body.scale); g.add(s); }
  const finM = mat(sp.fin, { m: 0.1 }); finM.side = THREE.DoubleSide;
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.22, 4), finM); tail.rotation.x = -Math.PI / 2; tail.scale.set(0.15, 1, 1); tail.position.z = -0.38; g.add(tail);
  const dors = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 3), finM); dors.scale.set(0.15, 1, 1.6); dors.position.set(0, 0.15, -0.02); g.add(dors);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), mat('#101010', { m: 0.6 })); eye.position.set(s * 0.085, 0.04, 0.22); g.add(eye);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 3), finM); fin.rotation.set(Math.PI / 2, 0, s * 0.9); fin.scale.set(0.2, 1, 1); fin.position.set(s * 0.1, -0.05, 0.1); g.add(fin);
  }
  if (sp.legend) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.003, 0.3, 4), mat('#e8eef4')); w.rotation.set(0.4, 0, s * 1.1); w.position.set(s * 0.12, -0.02, 0.3); g.add(w); }
  g.scale.setScalar(k * 1.25);
  return g;
}

function makeRod() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: '#7a5232', roughness: 0.7 });
  const cork = new THREE.MeshStandardMaterial({ color: '#c8a070', roughness: 0.9 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.028, 0.34, 8), cork); handle.position.y = 0.05; g.add(handle);
  // rod in 3 segments so it can bend
  const segs = []; let parent = g, y = 0.22;
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Group(); s.position.y = i === 0 ? y : 0.8; parent.add(s);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.017 - i * 0.005, 0.022 - i * 0.005, 0.8, 6), wood); m.position.y = 0.4; s.add(m);
    segs.push(s); parent = s;
  }
  const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12), new THREE.MeshStandardMaterial({ color: '#c8ccd4', metalness: 0.8, roughness: 0.3 })); reel.rotation.z = Math.PI / 2; reel.position.set(0.05, 0.2, 0); g.add(reel);
  const tip = new THREE.Object3D(); tip.position.y = 0.8; segs[2].add(tip);
  g.userData = { segs, tip, reel };
  return g;
}

export class Fishing {
  constructor(game) {
    this.g = game; this.active = false;
    this.ui = document.getElementById('fishui');
  }
  get S() { return this.g.save; }

  // ------------------------------------------------------------ lifecycle
  start(npc) {
    const g = this.g, p = g.player, lv = g.level;
    this.active = true; this.phase = 'ready'; this.t = 0; this.power = 0; this.charging = false; this.aim = 0;
    this.npc = npc;
    // stand on the shore beside Marta, facing the lake
    const sx = npc.pos.x + 0.6, sz = npc.pos.z - 1.7;
    p.setPos(sx, lv.collision.heightAt(sx, sz, 40), sz, Math.PI / 2);
    p.vel.set(0, 0, 0); p.state = 'fish'; g.mode = 'fishing';
    for (const e of lv.entities) if (e.nightSkeleton) e.crumble();
    if (p.lockTarget) p.setLock(null);
    this.origin = p.pos.clone(); this.baseYaw = Math.PI / 2;
    // props
    this.rod = makeRod();
    const hand = p.model.bones && p.model.bones['handslot.r'];
    if (hand) { hand.add(this.rod); this.rod.rotation.set(Math.PI / 2 - 0.15, 0, 0); this.rod.position.set(0, 0, -0.08); }
    else { p.obj.add(this.rod); this.rod.position.set(0.3, 1.0, 0.3); this.rod.rotation.set(0.9, 0, 0); }
    this.scene = lv.scene;
    this.bob = new THREE.Group();
    const bm = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), new THREE.MeshStandardMaterial({ color: '#f03838', emissive: '#a01010', emissiveIntensity: 0.4, roughness: 0.4 }));
    const bw = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#f4f4f0', roughness: 0.4 }));
    bm.scale.y = 1.2; bw.scale.y = 1.2; bw.position.y = -0.001; this.bob.add(bm); this.bob.add(bw);
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 4), new THREE.MeshStandardMaterial({ color: '#202020' })); stick.position.y = 0.12; this.bob.add(stick);
    this.bob.visible = false; this.scene.add(this.bob);
    this.lineGeo = new THREE.BufferGeometry(); this.linePts = new Float32Array(16 * 3); this.lineGeo.setAttribute('position', new THREE.BufferAttribute(this.linePts, 3));
    this.line = new THREE.Line(this.lineGeo, new THREE.LineBasicMaterial({ color: '#e8eef0', transparent: true, opacity: 0.7 })); this.line.frustumCulled = false; this.line.visible = false; this.scene.add(this.line);
    this.reticle = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.6, 32), new THREE.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0.7, depthWrite: false }));
    this.reticle.rotation.x = -Math.PI / 2; this.scene.add(this.reticle);
    this.spawnFish();
    // camera over the shoulder
    this.camCut();
    g.ui.prompt(null); document.body.classList.add('fishing');
    this.ui.classList.remove('hide'); this.render();
    g.audio.duck(0.45, 9999);
  }
  stop() {
    const g = this.g, p = g.player;
    if (!this.active) return;
    this.active = false;
    this.rod.parent && this.rod.parent.remove(this.rod);
    for (const o of [this.bob, this.line, this.reticle]) this.scene.remove(o);
    for (const f of this.fish) this.scene.remove(f.shadow);
    this.fish = [];
    if (this.hooked && this.hooked.model) this.scene.remove(this.hooked.model);
    p.state = 'normal'; g.mode = 'play'; g.camRig.clearCut();
    this.ui.classList.add('hide'); document.body.classList.remove('fishing');
    g.audio.duck(1, 0.3); g.input.clearAll();
  }
  camCut() {
    const o = this.origin, yaw = this.baseYaw + this.aim;
    const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const pos = new THREE.Vector3(o.x - fx * 4.4 + rx * 1.5, o.y + 2.9, o.z - fz * 4.4 + rz * 1.5);
    const look = new THREE.Vector3(o.x + fx * 12, WATER_Y + 0.5, o.z + fz * 12);
    this.g.camRig.setCut(pos, look, 3);
  }

  // ------------------------------------------------------------ fish
  spawnFish() {
    const lv = this.g.level; this.fish = [];
    const legendFree = !this.S.flags[FISH_REWARD_FLAG];
    const n = 9;
    for (let i = 0; i < n; i++) {
      const legend = i === 0 && legendFree;
      const sp = legend ? LEGEND : this.pickSpecies();
      const cm = sizeOf(sp, !legend && !!this.S.items.lure);
      const f = { sp, cm, legend, state: 'roam', t: Math.random() * 10, interest: 0, speed: 0.6 + Math.random() * 0.5, cool: 0 };
      for (let k = 0; k < 40; k++) {
        const x = this.origin.x + 9 + Math.random() * 26, z = this.origin.z - 14 + Math.random() * 28;
        if (lv.terrain.heightAt(x, z) < (legend ? -3.2 : -1.4)) { f.pos = new THREE.Vector3(x, 0, z); break; }
      }
      if (!f.pos) continue;
      f.heading = Math.random() * Math.PI * 2; f.target = f.pos.clone();
      const len = cm / 100 * 1.25;
      f.shadow = new THREE.Mesh(new THREE.CircleGeometry(0.5, 16), new THREE.MeshBasicMaterial({ color: '#06121a', transparent: true, opacity: legend ? 0.5 : 0.32, depthWrite: false }));
      f.shadow.rotation.x = -Math.PI / 2; f.shadow.scale.set(len * 0.34, len, 1); f.shadow.renderOrder = 2;
      f.shadow.position.set(f.pos.x, WATER_Y - 0.12, f.pos.z); this.scene.add(f.shadow);
      this.fish.push(f);
    }
  }
  pickSpecies() {
    const night = this.g.level.sky && this.g.level.sky.isNight;
    const lure = !!this.S.items.lure, wt = (s) => s.w * (s.id === 'luccio' ? (night ? 2.5 : 1) * (lure ? 1.8 : 1) : 1);
    const tot = SPECIES.reduce((a, s) => a + wt(s), 0); let r = Math.random() * tot;
    for (const s of SPECIES) { r -= wt(s); if (r <= 0) return s; }
    return SPECIES[0];
  }
  updateFish(dt) {
    const lv = this.g.level, bobOn = this.phase === 'wait';
    for (const f of this.fish) {
      f.t += dt; f.cool = Math.max(0, f.cool - dt);
      if (f === this.hooked) continue;
      const toB = bobOn ? Math.hypot(this.bobPos.x - f.pos.x, this.bobPos.z - f.pos.z) : 99;
      if (f.state === 'flee') {
        f.speed = 3.2; if (f.cool <= 0) { f.state = 'roam'; f.speed = 0.6 + Math.random() * 0.5; }
      } else if (f.state === 'roam') {
        if (f.pos.distanceTo(f.target) < 0.8 || Math.random() < dt * 0.08) {
          for (let k = 0; k < 10; k++) { const x = f.pos.x + (Math.random() - 0.5) * 12, z = f.pos.z + (Math.random() - 0.5) * 12; if (lv.terrain.heightAt(x, z) < -1.3 && x > this.origin.x + 5) { f.target.set(x, 0, z); break; } }
        }
        // interest in the float: a moving lure is noticed from further away
        const range = this.reeling ? 9 : 6;
        if (bobOn && toB < range && f.cool <= 0) {
          const rain = 1 + (this.g.overworld && this.g.overworld.weather ? this.g.overworld.weather.w * 0.7 : 0);
          f.interest += dt * (this.reeling ? 0.9 : 0.45) * (f.legend ? 0.35 : 1) * rain * (this.S.items.lure ? 1.6 : 1) * (1 - toB / range + 0.3);
          if (f.interest > 1 && !this.fish.some((o) => o !== f && (o.state === 'approach' || o.state === 'nibble'))) { f.state = 'approach'; f.interest = 0; }
        } else f.interest = Math.max(0, f.interest - dt * 0.2);
      } else if (f.state === 'approach') {
        if (!bobOn) { f.state = 'roam'; continue; }
        f.target.set(this.bobPos.x - Math.sin(f.heading) * 0.35, 0, this.bobPos.z - Math.cos(f.heading) * 0.35); f.speed = 0.9;
        if (toB < 0.6) { f.state = 'nibble'; f.nibbles = 1 + Math.floor(Math.random() * 3); f.nt = 0.6 + Math.random() * 0.8; }
      } else if (f.state === 'nibble') {
        if (!bobOn) { f.state = 'roam'; continue; }
        f.speed = 0; f.nt -= dt;
        if (f.nt <= 0) {
          if (f.nibbles > 0) { f.nibbles--; f.nt = 0.5 + Math.random() * 0.9; this.dip = 0.35; this.g.audio.play('plop', { vol: 0.35, pitch: 1.4 }); }
          else { f.state = 'bite'; f.nt = f.legend ? 0.5 : 0.75; this.dip = 1; this.biteFish = f; this.g.audio.play('bite'); const b = this.bobPos; this.g.particles.splash(b.x, WATER_Y, b.z); this.g.level.ripples?.spawn(b.x, WATER_Y, b.z, 1.4, 1.1, 0.55); }
        }
      } else if (f.state === 'bite') {
        f.nt -= dt; this.dip = Math.max(this.dip, 0.8);
        if (f.nt <= 0) { f.state = 'flee'; f.cool = 3; this.biteFish = null; this.msg('Se n\'è andato... sii più rapido!'); }
      }
      if (f.speed > 0) {
        const want = Math.atan2(f.target.x - f.pos.x, f.target.z - f.pos.z);
        let d = want - f.heading; d = Math.atan2(Math.sin(d), Math.cos(d)); f.heading += d * Math.min(1, dt * 2.5);
        const nx = f.pos.x + Math.sin(f.heading) * f.speed * dt, nz = f.pos.z + Math.cos(f.heading) * f.speed * dt;
        if (lv.terrain.heightAt(nx, nz) < -1.0) { f.pos.x = nx; f.pos.z = nz; } else { f.target.copy(f.pos); f.heading += Math.PI * 0.5; }
      }
      f.shadow.position.set(f.pos.x, WATER_Y - 0.12, f.pos.z); f.shadow.rotation.z = f.heading + Math.sin(f.t * 6) * 0.06 * (f.speed > 0 ? 1 : 0.3);
    }
  }
  spook(x, z, r) { for (const f of this.fish) if (f !== this.hooked && Math.hypot(f.pos.x - x, f.pos.z - z) < r) { f.state = 'flee'; f.cool = 2 + Math.random() * 2; f.heading = Math.atan2(f.pos.x - x, f.pos.z - z); f.target.set(f.pos.x + Math.sin(f.heading) * 8, 0, f.pos.z + Math.cos(f.heading) * 8); } }

  // ------------------------------------------------------------ per frame
  update(dt) {
    if (!this.active) return;
    const g = this.g, inp = g.input, p = g.player;
    this.t += dt;
    const atkDown = inp.mDown(0) || inp.down('KeyJ'), atkHit = inp.mHit(0) || inp.hit('KeyJ');
    if ((inp.hit('Escape') || inp.hit('Space') || inp.hit('KeyE') && this.phase === 'ready') && this.phase !== 'fight' && this.phase !== 'landed') { this.stop(); return; }
    let turn = 0; if (inp.down('KeyA') || inp.down('ArrowLeft')) turn += 1; if (inp.down('KeyD') || inp.down('ArrowRight')) turn -= 1; if (inp.axis.on) turn -= inp.axis.x;
    const yaw = this.baseYaw + this.aim, fx = Math.sin(yaw), fz = Math.cos(yaw);
    p.yaw = yaw;
    this.reeling = false;
    const rodTip = new THREE.Vector3(); this.rod.userData.tip.getWorldPosition(rodTip);
    const ud = this.rod.userData;
    let bend = 0;

    if (this.phase === 'ready') {
      if (turn) { this.aim = Math.max(-0.75, Math.min(0.75, this.aim + turn * dt * 0.9)); this.camCut(); }
      if (atkHit) { this.charging = true; this.power = 0; this.pdir = 1; }
      if (this.charging) {
        this.power += this.pdir * dt * 1.1; if (this.power >= 1) { this.power = 1; this.pdir = -1; } if (this.power <= 0) { this.power = 0; this.pdir = 1; }
        bend = -0.5 * this.power;
        if (!atkDown) { this.charging = false; this.cast(); }
      }
      const dist = 6 + (this.charging ? this.power : 0.5) * 22;
      this.reticle.visible = true; this.reticle.position.set(this.origin.x + fx * dist, WATER_Y + 0.03, this.origin.z + fz * dist);
      this.reticle.scale.setScalar(this.charging ? 1 : 0.6 + Math.sin(this.t * 4) * 0.05);
    } else this.reticle.visible = false;

    if (this.phase === 'cast') {
      this.ct += dt; const u = Math.min(1, this.ct / this.cdur);
      this.bobPos.lerpVectors(this.castFrom, this.castTo, u); this.bobPos.y += Math.sin(u * Math.PI) * (2 + this.castD * 0.18) - (1 - u) * 0 ;
      bend = 0.35 * (1 - u);
      if (u >= 1) {
        this.phase = 'wait'; this.bobPos.y = WATER_Y; g.audio.play('plop'); g.particles.splash(this.bobPos.x, WATER_Y, this.bobPos.z); g.level.ripples?.spawn(this.bobPos.x, WATER_Y, this.bobPos.z, 1.2, 1.2, 0.5);
        this.spook(this.bobPos.x, this.bobPos.z, 1.6);
        if (g.level.terrain.heightAt(this.bobPos.x, this.bobPos.z) > -0.6) { this.msg('Troppo vicino alla riva: qui non c\'è nulla.'); }
      }
    }
    if (this.phase === 'wait') {
      // strike
      if (atkHit && this.biteFish) { this.hook(this.biteFish); }
      else if (atkHit && this.fish.some((f) => f.state === 'nibble')) { const f = this.fish.find((o) => o.state === 'nibble'); f.state = 'flee'; f.cool = 3; this.spook(this.bobPos.x, this.bobPos.z, 3); this.msg('Troppo presto! Aspetta che il galleggiante vada giù.'); g.audio.play('plop', { pitch: 0.7 }); }
      else if (atkDown) {
        // slow retrieve: a moving lure draws attention
        this.reeling = true; const dx = this.origin.x - this.bobPos.x, dz = this.origin.z - this.bobPos.z, d = Math.hypot(dx, dz);
        if (d < 3.5) { this.reset('Hai riavvolto la lenza.'); }
        else { this.bobPos.x += dx / d * 1.5 * dt; this.bobPos.z += dz / d * 1.5 * dt; if ((this.t * 14 | 0) !== (this.lastClick | 0)) { this.lastClick = this.t * 14; g.audio.play('reel', { vol: 0.7 }); } }
        for (const f of this.fish) if (f.state === 'nibble') f.state = 'approach';
      }
      if (this.phase === 'wait') {
        this.dip = Math.max(0, (this.dip || 0) - dt * 3);
        this.bobPos.y = WATER_Y + Math.sin(this.t * 2.4) * 0.025 - this.dip * 0.14;
      }
    }
    if (this.phase === 'fight') bend = this.updateFight(dt, atkDown, turn);
    // bob + line
    this.bob.visible = this.phase !== 'ready' && this.phase !== 'landed';
    this.bob.position.copy(this.bobPos || this.origin);
    ud.segs.forEach((s, i) => { s.rotation.x = bend * (0.2 + i * 0.25); });
    ud.reel.rotation.x += (this.reeling ? 14 : 0) * dt;
    this.line.visible = this.bob.visible;
    if (this.line.visible) {
      const a = rodTip, b = this.bobPos, sag = this.phase === 'fight' ? Math.max(0, 0.8 - this.tension) * 0.8 : 0.9;
      for (let i = 0; i < 16; i++) {
        const u = i / 15; const x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u; let y = a.y + (b.y - a.y) * u;
        y -= Math.sin(u * Math.PI) * sag * (this.phase === 'cast' ? 0.1 : 1);
        this.linePts[i * 3] = x; this.linePts[i * 3 + 1] = y; this.linePts[i * 3 + 2] = z;
      }
      this.lineGeo.attributes.position.needsUpdate = true;
    }
    this.updateFish(dt);
    if (this.msgT > 0) this.msgT -= dt;
    this.render();
  }
  cast() {
    const g = this.g, yaw = this.baseYaw + this.aim;
    this.castD = 6 + this.power * 22;
    const tip = new THREE.Vector3(); this.rod.userData.tip.getWorldPosition(tip);
    this.castFrom = tip; this.castTo = new THREE.Vector3(this.origin.x + Math.sin(yaw) * this.castD, WATER_Y, this.origin.z + Math.cos(yaw) * this.castD);
    this.bobPos = tip.clone(); this.ct = 0; this.cdur = 0.45 + this.castD * 0.02;
    this.phase = 'cast'; this.biteFish = null; this.dip = 0;
    g.audio.play('cast'); this.msg('');
  }
  reset(m) {
    this.phase = 'ready'; this.biteFish = null; this.hooked = null; this.tension = 0;
    for (const f of this.fish) if (f.state !== 'flee') f.state = 'roam';
    this.camCut();
    this.msg(m || '');
  }
  hook(f) {
    const g = this.g;
    this.hooked = f; this.biteFish = null; f.state = 'hooked';
    this.phase = 'fight'; this.tension = 0.2; this.stamina = 1; this.burst = 0; this.nextBurst = 1.4; this.slack = 0;
    this.fightD = Math.hypot(this.bobPos.x - this.origin.x, this.bobPos.z - this.origin.z);
    this.side = 0; g.audio.play('lockOn'); g.camRig.shake && g.camRig.shake(0.25);
    this.msg(f.legend ? 'È enorme! Non lasciarlo scappare!' : 'Preso! Tieni premuto per riavvolgere, molla quando il filo è teso.');
    this.spook(this.bobPos.x, this.bobPos.z, 5);
  }
  updateFight(dt, reel, turn) {
    const g = this.g, f = this.hooked, pull = f.sp.pull * (0.75 + f.cm / 160);
    this.nextBurst -= dt;
    if (this.burst > 0) this.burst -= dt;
    else if (this.nextBurst <= 0) { this.burst = (0.5 + Math.random() * 0.8) * (0.5 + this.stamina * 0.7); this.nextBurst = this.burst + 0.8 + Math.random() * 1.8; this.side = (Math.random() - 0.5) * 2; g.particles.splash(this.bobPos.x, WATER_Y, this.bobPos.z); g.audio.play('splash', { vol: 0.6 }); }
    const bursting = this.burst > 0;
    // steering against the fish's run (turning the rod the opposite way eases the tension)
    const counter = turn && Math.sign(turn) === -Math.sign(this.side) ? 0.55 : 1;
    if (reel) {
      this.reeling = true;
      this.tension += (bursting ? 0.5 * pull * counter : 0.1 + 0.05 * pull) * dt;
      this.fightD -= (bursting ? 0.5 : 3.3 - pull * 0.3) * dt;
      if ((this.t * 16 | 0) !== (this.lastClick | 0)) { this.lastClick = this.t * 16; g.audio.play('reel', { vol: 0.8, pitch: bursting ? 0.8 : 1 }); }
    } else {
      this.tension -= (bursting ? 0.12 : 0.55) * dt;
      this.fightD += (bursting ? 0.85 * pull : 0.2) * dt;
    }
    if (bursting) { this.stamina = Math.max(0.05, this.stamina - dt * 0.11); this.tension += 0.08 * pull * dt; }
    this.tension = Math.max(0, this.tension);
    if (this.tension <= 0.02) this.slack += dt; else this.slack = 0;
    // fish position follows distance + lateral run
    const yaw = this.baseYaw + this.aim + this.side * (bursting ? 0.25 : 0.12) * Math.min(1, this.fightD / 10);
    const tx = this.origin.x + Math.sin(yaw) * this.fightD, tz = this.origin.z + Math.cos(yaw) * this.fightD;
    this.bobPos.x += (tx - this.bobPos.x) * Math.min(1, dt * 3); this.bobPos.z += (tz - this.bobPos.z) * Math.min(1, dt * 3);
    this.bobPos.y = WATER_Y - 0.05 + Math.sin(this.t * 20) * (bursting ? 0.05 : 0.015);
    f.pos.set(this.bobPos.x, 0, this.bobPos.z); f.heading = yaw; f.shadow.position.set(f.pos.x, WATER_Y - 0.12, f.pos.z); f.shadow.rotation.z = yaw + Math.sin(this.t * 14) * 0.25;
    if (bursting && Math.random() < dt * 8) g.particles.emit({ x: this.bobPos.x, y: WATER_Y + 0.05, z: this.bobPos.z, count: 3, spread: 0.3, velSpread: 0.6, vy: 1.4, color: '#e0f4ff', color2: '#ffffff', alpha2: 0, size: 0.12, size1: 0.02, life: 0.5, gravity: 4 });
    if (this.tension >= 1) { g.audio.play('snap'); this.lose('Il filo si è spezzato! Molla la presa quando il filo è troppo teso.'); return 0; }
    if (this.fightD > 38 || this.slack > 2.6) { this.lose(this.fightD > 38 ? 'Il pesce ha portato via tutta la lenza...' : 'Il filo era troppo lento: il pesce si è sganciato.'); return 0; }
    if (this.fightD < 2.4) { this.land(); return 0; }
    return 0.25 + this.tension * 0.9;
  }
  lose(m) {
    const f = this.hooked; if (f) { f.state = 'flee'; f.cool = 5; }
    this.hooked = null; this.reset(m);
  }
  async land() {
    const g = this.g, S = this.S, f = this.hooked, p = g.player;
    this.phase = 'landed'; this.hooked = null;
    this.scene.remove(f.shadow); this.fish = this.fish.filter((o) => o !== f);
    g.particles.splash(this.origin.x + Math.sin(p.yaw) * 1.5, WATER_Y, this.origin.z + Math.cos(p.yaw) * 1.5);
    const model = makeFishModel(f.sp, f.cm); model.rotation.y = Math.PI / 2;
    S.fish = S.fish || { caught: 0, records: {} };
    const rec = S.fish.records[f.sp.id] || 0, isRec = f.cm > rec;
    S.fish.caught++; if (isRec) S.fish.records[f.sp.id] = f.cm;
    p.showItem(model); g.audio.play(f.legend ? 'fanfare' : 'smallItem');
    // camera beside Arin on the planks (away from Marta), looking at the raised catch
    const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw);
    g.camRig.setCut(new THREE.Vector3(p.pos.x + rx * 3.2 + fx * 1.2, p.pos.y + 1.9, p.pos.z + rz * 3.2 + fz * 1.2), new THREE.Vector3(p.pos.x, p.pos.y + 1.75, p.pos.z), 7);
    this.ui.classList.add('hide');
    const gems = Math.max(1, Math.round(f.cm / 6)); g.cooking.give('pesce', f.sp.legend ? 3 : 1);
    S.gems = Math.min(999, S.gems + gems); g.ui.updateHud();
    const lines = [{ s: '', t: `Hai pescato ${f.sp.legend ? 'il leggendario' : 'un esemplare di'} ${f.sp.name}: ${f.cm} cm!${isRec && rec ? ' È il tuo nuovo record!' : ''}\nMarta te lo scambia con ${gems} gemme, e un filetto resta a te per la cucina.` }];
    await this.wait(900);
    if (!this.active) return;
    g.mode = 'dialog'; await g.say(lines);
    if (f.legend) {
      await g.say([{ s: 'Marta', t: 'Il Baffo d\'Argento! Mio nonno ci ha provato per tutta la vita... Tieni, questo l\'ho trovato nella sua cassetta degli ami. Te lo sei guadagnato.' }]);
      S.flags[FISH_REWARD_FLAG] = true; p.hideItem();
      await g.itemGetAsync('heartPiece');
    }
    p.hideItem();
    if (!this.active) return;
    p.state = 'fish'; g.mode = 'fishing';
    this.ui.classList.remove('hide');
    this.reset(this.fish.length < 4 ? 'I pesci si stanno allontanando. Riprova più tardi o cambia direzione.' : '');
    if (this.fish.length < 5) this.spawnMore();
  }
  spawnMore() { const keep = this.fish; for (const f of keep) this.scene.remove(f.shadow); this.spawnFish(); }
  wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

  // ------------------------------------------------------------ UI
  msg(m) { this.message = m; this.msgT = m ? 4 : 0; }
  render() {
    const g = this.g, K = g.glyphs(), S = this.S;
    const phase = this.phase;
    const hint = {
      ready: this.charging ? `Rilascia ${K.atk} per lanciare` : `Tieni premuto ${K.atk} per caricare il lancio · ${g.gamepad?.active ? '<kbd>L</kbd>' : K.left + K.right} per mirare`,
      cast: '', wait: this.biteFish ? `<b class="fish-now">Ora! ${K.atk}</b>` : `Aspetta che il galleggiante affondi, poi ${K.atk} · Tieni premuto per recuperare piano`,
      fight: `Tieni premuto ${K.atk} per riavvolgere · Molla quando il filo è teso · ${g.gamepad?.active ? '<kbd>L</kbd>' : K.left + K.right} asseconda il pesce`, landed: '',
    }[phase] || '';
    const pow = phase === 'ready' && this.charging ? this.power : null;
    const ten = phase === 'fight' ? this.tension : null;
    const best = S.fish ? Object.entries(S.fish.records).map(([id, cm]) => `${(SPECIES.find((s) => s.id === id) || LEGEND).name} ${cm} cm`).join(' · ') : '';
    const html = `<div class="fh">Pesca al Lago Specchio <small>${S.items.lure ? 'Esca dorata · ' : ''}${K.roll} o <kbd>Esc</kbd> per smettere</small></div>
      ${pow !== null ? `<div class="fbar pow"><i style="width:${(pow * 100).toFixed(1)}%"></i><span>Potenza</span></div>` : ''}
      ${ten !== null ? `<div class="fbar ten ${ten > 0.75 ? 'hot' : ''}"><i style="width:${(Math.min(1, ten) * 100).toFixed(1)}%"></i><span>Tensione del filo</span></div><div class="fdist">${this.fightD.toFixed(1)} m</div>` : ''}
      <div class="fhint">${hint}</div>${this.msgT > 0 && this.message ? `<div class="fmsg">${this.message}</div>` : ''}
      ${best ? `<div class="frec">Record: ${best}</div>` : ''}`;
    if (html !== this.lastHtml) { this.ui.innerHTML = html; this.lastHtml = html; }
  }
}
