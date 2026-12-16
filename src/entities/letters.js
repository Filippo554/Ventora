// Lena's letters, a chapter-two errand: the wild wind tore four letters out of the postwoman's bag and scattered
// them over the valley. Each is a small puzzle of its own:
//  'run'   lies in the fields and, when Arin comes close, the wind lifts it and carries it off (twice);
//  'high'  is caught up high (a tree, a pillar of the ruins): an arrow or a gust brings it fluttering down;
//  'float' drifts on the lake, too far from the shore: a gust of the Guanto del Vento lifts it off the water and the
//          wind carries it back to Arin.
// Picked letters live in save flags letter0..letter3; the letters only show once Lena has asked for help
// (flags.lenaQuest) and until she has them back (flags.lenaDone).
import * as THREE from 'three';
import { rate } from '../engine/particles.js';
import { WATER_Y } from '../world/terrain.js';

export const LETTER_N = 4;
export const lettersFound = (F) => [0, 1, 2, 3].filter((i) => F['letter' + i]).length;
// where each one went, as the journal tells it
export const LETTER_HINTS = [
  'Tra i campi, sulla strada del mulino di Gino.',
  'Impigliata tra i rami di un grande albero dei campi, a est del villaggio.',
  'In alto, su una colonna delle Rovine del Sole.',
  'A galla sul Lago Specchio, vicino al pontile di Marta.',
];

let geo = null;
function letterModel() {
  if (!geo) {
    const flap = new THREE.BufferGeometry();
    flap.setAttribute('position', new THREE.Float32BufferAttribute([-0.25, 0.011, -0.17, 0, 0.011, 0.06, 0.25, 0.011, -0.17], 3));
    flap.computeVertexNormals();
    geo = { body: new THREE.BoxGeometry(0.5, 0.016, 0.34), flap, seal: new THREE.CylinderGeometry(0.05, 0.055, 0.02, 12) };
  }
  const g = new THREE.Group(), env = new THREE.Group(); g.add(env);
  const paper = new THREE.MeshStandardMaterial({ color: '#f4ead2', roughness: 0.9, emissive: '#fff2d0', emissiveIntensity: 0.22 });
  const body = new THREE.Mesh(geo.body, paper); body.castShadow = true; env.add(body);
  env.add(new THREE.Mesh(geo.flap, new THREE.MeshStandardMaterial({ color: '#e2d0a8', roughness: 0.9, side: THREE.DoubleSide })));
  const seal = new THREE.Mesh(geo.seal, new THREE.MeshStandardMaterial({ color: '#b01c2c', roughness: 0.35, emissive: '#5a0010', emissiveIntensity: 0.5 }));
  seal.position.set(0, 0.016, 0.05); env.add(seal);
  return g;
}

export class WindLetter {
  // def: { kind, at: [x, z] or [x, z, up] (height above the ground, for 'high'), yaw, tilt }
  constructor(game, id, def) {
    this.game = game; this.id = id; this.kind = def.kind; this.letter = true; this.alive = true;
    this.radius = 0.5; this.arrowRadius = 0.55; this.gustRadius = 1.0; this.aimY = 0;
    this.obj = letterModel(); this.env = this.obj.children[0];
    this.obj.scale.setScalar(1.25);
    this.t = Math.random() * 6; this.hops = def.kind === 'run' ? 2 : 0; this.vel = new THREE.Vector3();
    const [x, z, up = 0] = def.at, C = game.level.collision;
    this.home = new THREE.Vector3(x, 0, z);
    if (def.kind === 'high') {
      this.pos = new THREE.Vector3(x, C.heightAt(x, z) + up, z);
      this.state = 'stuck'; this.yaw = def.yaw || 0; this.tilt = def.tilt ?? 1.1;
    } else if (def.kind === 'float') {
      this.pos = new THREE.Vector3(x, WATER_Y, z); this.state = 'float'; this.aimY = 0.9; this.gustRadius = 1.3;
    } else {
      this.pos = new THREE.Vector3(x, C.heightAt(x, z), z); this.state = 'ground';
    }
    this.yaw = this.yaw ?? Math.random() * 6.28;
    this.obj.position.copy(this.pos);
  }
  get active() { const F = this.game.save.flags; return !!F.lenaQuest && !F.lenaDone && !F['letter' + this.id]; }
  get targetable() { return (this.state === 'stuck' || this.state === 'float') && this.active; }
  // an arrow knocks a letter down from up high; anything else passes by
  hurt(dmg, info) {
    if (!this.active || this.state !== 'stuck' || !info || info.kind !== 'arrow') return false;
    this.knockDown(info.dir); return 'soft';
  }
  onGust(dir) {
    if (!this.active) return;
    if (this.state === 'stuck') { this.knockDown(dir); return; }
    if (this.state === 'float') this.lift();
  }
  // a gust lifts the floating letter off the lake and the wind carries it back to Arin's feet
  lift() {
    const g = this.game, L = g.level, C = L.collision, p = g.player;
    let dx = this.pos.x - p.pos.x, dz = this.pos.z - p.pos.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    let x = p.pos.x + dx * 1.0, z = p.pos.z + dz * 1.0;
    if (L.waterAt && L.waterAt(x, z) && !C.onPlatform(x, z, p.pos.y)) { x = p.pos.x; z = p.pos.z; }
    const y = Math.max(C.heightAt(x, z, p.pos.y + 0.6), WATER_Y);
    this.state = 'fly'; this.st = 0; this.from = this.pos.clone(); this.to = new THREE.Vector3(x, y, z); this.aimY = 0; this.gustRadius = 1.0;
    if (g.player.lockTarget === this) g.player.setLock(null);
    g.audio.play('splash', { vol: 0.5, pitch: 1.4 }); g.audio.play('breeze', { vol: 0.7 });
    g.particles.emit({ x: this.pos.x, y: WATER_Y + 0.1, z: this.pos.z, count: 16, spread: 0.3, velSpread: 1.6, vy: 2.2, color: '#e0f4ff', color2: '#ffffff', alpha: 0.7, size: 0.14, size1: 0, life: 0.6, gravity: 6 });
  }
  knockDown(dir) {
    const g = this.game;
    this.state = 'fall'; this.st = 0;
    if (g.player.lockTarget === this) g.player.setLock(null);
    if (dir) { this.vel.set(dir.x, 0, dir.z).normalize().multiplyScalar(1.2); } else this.vel.set(0, 0, 0);
    g.audio.play('grass', { pitch: 1.4 });
    g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 10, spread: 0.3, velSpread: 1.4, vy: 0.4, color: '#7aa848', color2: '#c8d468', size: 0.12, size1: 0, life: 0.8, gravity: 3 });
  }
  // the wind picks the letter up and carries it a few metres on, away from Arin, to open dry ground it can reach
  hop() {
    const g = this.game, L = g.level, C = L.collision, p = g.player;
    const away = Math.atan2(this.pos.x - p.pos.x, this.pos.z - p.pos.z);
    for (const da of [0, 0.5, -0.5, 1.0, -1.0, 1.5, -1.5]) for (const d of [8, 6.5, 5]) {
      const a = away + da, x = this.pos.x + Math.sin(a) * d, z = this.pos.z + Math.cos(a) * d;
      if (Math.hypot(x - this.home.x, z - this.home.z) > 24) continue;
      const h = L.terrain.heightAt(x, z);
      if (h < 0.5 || L.isBlocked(x, z) || C.heightAt(x, z, h + 4) > h + 0.25) continue;
      if (Math.abs(L.terrain.heightAt(x + 0.8, z) - L.terrain.heightAt(x - 0.8, z)) > 0.6 || Math.abs(L.terrain.heightAt(x, z + 0.8) - L.terrain.heightAt(x, z - 0.8)) > 0.6) continue;
      if (C.raycast(this.pos.x, this.pos.y + 1.2, this.pos.z, x, h + 1.2, z, (o) => o.wall || o.cam || o.tree || o.rock) < 1) continue;
      if (C.near(x, z, 1.2).some((o) => (o.type === 'b' ? C.inBox(o, x, z, 0.4) : Math.hypot(x - o.x, z - o.z) < o.r + 0.4) && o.yMax > h + 0.3)) continue;
      this.state = 'fly'; this.st = 0; this.from = this.pos.clone(); this.to = new THREE.Vector3(x, h, z); this.hops--; this.pos.y += 0.1;
      g.audio.play('breeze', { vol: 0.7 }); g.audio.play('gust', { vol: 0.35, pitch: 1.3 });
      if (!g.save.flags.letterHopSeen) { g.save.flags.letterHopSeen = true; g.ui.toast('Una folata si porta via la lettera!'); }
      return;
    }
    this.hops = 0; // nowhere to go: it stays put
  }
  collect() {
    const g = this.game, F = g.save.flags;
    F['letter' + this.id] = true; this.obj.visible = false;
    g.audio.play('pickup'); g.audio.play('smallItem', { vol: 0.6 });
    g.particles.magic(this.pos.x, this.pos.y + 0.6, this.pos.z, '#fff0c8', 16);
    const n = lettersFound(F);
    g.ui.toast(n >= LETTER_N ? 'Hai tutte e quattro le lettere! Riportale a Lena.' : `Lettera di Lena ${n}/${LETTER_N}`);
  }
  update(dt) {
    const g = this.game, p = g.player, L = g.level;
    const on = this.active;
    this.obj.visible = on;
    if (!on) return;
    this.t += dt;
    const dx = p.pos.x - this.pos.x, dz = p.pos.z - this.pos.z, d = Math.hypot(dx, dz);
    const play = g.mode === 'play' && p.state !== 'dead';
    const o = this.obj, e = this.env;
    switch (this.state) {
      case 'stuck': {
        // pinned up high, flapping in the wind
        o.position.copy(this.pos);
        o.rotation.set(0, this.yaw, 0); e.rotation.set(this.tilt + Math.sin(this.t * 7) * 0.12, 0, Math.sin(this.t * 4.3) * 0.18);
        break;
      }
      case 'fall': {
        // a falling leaf: slow drop, swaying from side to side and tumbling
        this.st += dt;
        this.pos.y -= (1.3 + Math.min(1, this.st) * 0.5) * dt;
        this.pos.x += (this.vel.x + Math.cos(this.t * 2.6) * 1.1) * dt; this.pos.z += (this.vel.z + Math.sin(this.t * 2.6) * 1.1) * dt;
        this.vel.multiplyScalar(Math.exp(-dt * 0.8));
        const h = L.collision.heightAt(this.pos.x, this.pos.z, this.pos.y + 0.3);
        o.position.copy(this.pos); o.rotation.set(0, this.t * 1.5, 0); e.rotation.set(Math.sin(this.t * 2.6) * 0.9, 0, Math.cos(this.t * 3.1) * 0.5);
        if (this.pos.y <= Math.max(h, WATER_Y) + 0.03) {
          if (L.waterAt && L.waterAt(this.pos.x, this.pos.z)) { this.state = 'float'; this.pos.y = WATER_Y; this.home.copy(this.pos); this.aimY = 0.9; this.gustRadius = 1.3; this.vel.set(0, 0, 0); break; }
          this.pos.y = h; this.state = 'ground'; this.yaw = this.t;
          g.particles.dust(this.pos.x, this.pos.y + 0.05, this.pos.z, 3, L.dustColor);
        }
        break;
      }
      case 'fly': {
        // carried off by the wind along an arc, tumbling over and over
        this.st += dt; const u = Math.min(1, this.st / 1.7), s = u * u * (3 - 2 * u);
        this.pos.lerpVectors(this.from, this.to, s); this.pos.y += Math.sin(Math.PI * u) * 2.6 + Math.sin(this.t * 9) * 0.08 * (1 - u);
        o.position.copy(this.pos); o.rotation.set(0, this.t * 3, 0); e.rotation.set(Math.sin(this.t * 6) * 1.2, 0, this.t * 5 * (1 - u));
        if (rate(0.5, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y, z: this.pos.z, count: 1, spread: 0.2, velSpread: 0.6, color: '#ffffff', color2: '#b0e0ff', alpha: 0.45, size: 0.12, size1: 0, life: 0.5, drag: 2 });
        if (u >= 1) { this.state = 'ground'; this.pos.copy(this.to); this.yaw = this.t; e.rotation.set(0, 0, 0); this.calm = 0.8; }
        break;
      }
      case 'float': {
        // drifts slowly in a small circle around where it fell, bobbing on the ripples
        this.pos.x = this.home.x + Math.sin(this.t * 0.11) * 1.2; this.pos.z = this.home.z + Math.cos(this.t * 0.09) * 1.2;
        this.pos.y = WATER_Y + 0.01 + Math.sin(this.t * 1.7) * 0.025;
        o.position.copy(this.pos); o.rotation.set(0, this.yaw + Math.sin(this.t * 0.4) * 0.3, 0); e.rotation.set(Math.sin(this.t * 1.7) * 0.05, 0, Math.cos(this.t * 1.3) * 0.05);
        // a word of advice the first time Arin looks at it from the shore
        if (!this.hinted && d < 11 && play) {
          this.hinted = true;
          g.ui.toast(g.save.items.gauntlet ? 'La lettera galleggia lontano dalla riva: una raffica del Guanto potrebbe sollevarla dall\'acqua.' : 'La lettera galleggia troppo lontano dalla riva. Servirebbe un bel colpo di vento...', 3200);
        }
        break;
      }
      default: { // 'ground'
        this.calm = Math.max(0, (this.calm || 0) - dt);
        // propped up on the grass at a slant, its free edge lifting in the breeze, so it shows from afar
        o.position.copy(this.pos); o.position.y += 0.12;
        o.rotation.set(0, this.yaw, 0); e.rotation.set(0.45 + Math.max(0, Math.sin(this.t * 2.3)) * 0.16, 0, Math.sin(this.t * 1.9) * 0.05);
        if (play && this.hops > 0 && !this.calm && d < 3.4 && Math.abs(p.pos.y - this.pos.y) < 2) { this.hop(); break; }
        if (play && d < 1.1 && Math.abs(p.pos.y + 0.5 - this.pos.y) < 1.6) { this.collect(); return; }
      }
    }
    // a soft glint, so the letter catches the eye from afar
    if (d < 45 && rate(0.03, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y + 0.25, z: this.pos.z, count: 1, spread: 0.15, velSpread: 0.1, vy: 0.3, color: '#fff8e0', color2: '#ffffff', size: 0.22, size1: 0, life: 0.6 });
  }
}
