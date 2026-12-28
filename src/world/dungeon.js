import * as THREE from 'three';
import { VLight } from '../engine/vlights.js';
import { CollisionWorld } from '../engine/collision.js';
import { Particles, rate } from '../engine/particles.js';
import { triplanarMaterial } from '../engine/triplanar.js';
import { stoneBricks, floorSlabs, runeTexture } from '../engine/textures.js';
import { mulberry32, damp, clamp } from '../engine/noise.js';
import { mat, mesh, sphere } from '../entities/character.js';
import { Slime, BrambleKnight, Bat, Turret, Boss } from '../entities/enemies.js';
import { Chest, Pot, CrystalSwitch, EyeSwitch, Pickup, Portal } from '../entities/props.js';
import { windMaterial } from './vegetation.js';
import { Dresser, dressDungeon } from './dressing.js';
import { dressBossRoom } from './bossroom.js';
import { buildTempleArchitecture } from './templearch.js';

// Rooms (x0,x1,z0,z1) in metres. All multiples of 3.
export const ROOMS = {
  R1: { r: [-12, 12, 60, 84], name: 'Atrio delle Radici' },
  C1: { r: [-3, 3, 48, 60], c: true },
  R2: { r: [-15, 15, 18, 48], name: 'Sala del Masso' },
  C2: { r: [15, 21, 30, 36], c: true },
  R3: { r: [21, 45, 21, 45], name: 'Arena dei Rovi' },
  C3: { r: [-21, -15, 30, 36], c: true },
  R4: { r: [-51, -21, 15, 51], name: 'Sala del Baratro', pit: [-42, -30, 15, 51] },
  C4: { r: [-48, -42, 9, 15], c: true },
  R5: { r: [-57, -33, -15, 9], name: 'Sala degli Occhi' },
  C5: { r: [-48, -42, -21, -15], c: true },
  R6: { r: [-54, -36, -39, -21], name: 'Camera del Custode' },
  C6: { r: [-3, 3, 6, 18], c: true },
  R7: { r: [-18, 18, -30, 6], name: 'Cuore del Tempio' },
  C0: { r: [-3, 3, 84, 90], c: true },
};
export const H = 6.5, T = 1.5;

export class Door {
  constructor(level, x, z, axis, kind, o = {}) {
    this.level = level; this.game = level.game; this.kind = kind; this.alive = true; this.flag = o.flag;
    this.pos = new THREE.Vector3(x, 0, z); this.axis = axis; // 'x' = door spans x (wall at z), 'z' = spans z
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos);
    if (axis === 'z') this.obj.rotation.y = Math.PI / 2;
    const w = 6;
    this.slab = new THREE.Group(); this.obj.add(this.slab);
    const M = level.M;
    if (kind === 'bars') {
      for (let i = 0; i < 9; i++) this.slab.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 5.2, 6), M.iron, -2.8 + i * 0.7, 2.6, 0));
      for (const y of [0.6, 2.6, 4.6]) this.slab.add(mesh(new THREE.BoxGeometry(6, 0.16, 0.16), M.iron, 0, y, 0));
    } else {
      const slab = mesh(new THREE.BoxGeometry(w, 5.4, 0.7), kind === 'boss' ? M.bossDoor : M.doorStone, 0, 2.7, 0); this.slab.add(slab);
      if (kind === 'locked' || kind === 'boss') {
        const lock = new THREE.Group(); lock.position.set(0, 2.4, 0.4);
        lock.add(mesh(new THREE.BoxGeometry(kind === 'boss' ? 1.4 : 0.9, kind === 'boss' ? 1.4 : 1.0, 0.3), M.gold));
        lock.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.4, 8), mat('#111'), 0, 0.1, 0.05)).children[1].rotation.x = Math.PI / 2;
        if (kind === 'boss') { const sk = sphere(0.35, mat('#e8e0d0'), 0, 0.9, 0.2); lock.add(sk); for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.6, 5), M.gold); c.position.set(Math.cos(i * 1.05) * 0.9, Math.sin(i * 1.05) * 0.9, 0); c.rotation.z = i * 1.05 - Math.PI / 2; lock.add(c); } }
        this.slab.add(lock); this.lock = lock;
        for (let i = 0; i < 4; i++) { const ch = mesh(new THREE.TorusGeometry(0.16, 0.05, 4, 8), M.iron, -2.4 + i * 0.6 + (i > 1 ? 1.8 : 0), 2.4, 0.38); ch.rotation.y = i % 2 ? Math.PI / 2 : 0; this.slab.add(ch); }
      }
      if (kind === 'seal') { const r = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), new THREE.MeshBasicMaterial({ map: level.runeTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color(1.6, 1.6, 1.6) })); r.position.set(0, 2.7, 0.37); this.slab.add(r); this.rune = r; const r2 = r.clone(); r2.position.z = -0.37; r2.rotation.y = Math.PI; this.slab.add(r2); }
      if (kind === 'boss') { for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.6, 6), M.gold); h.position.set(s * 2.4, 5.6, 0); h.rotation.z = -s * 0.4; this.slab.add(h); } }
    }
    // frame
    for (const s of [-1, 1]) this.obj.add(mesh(new THREE.BoxGeometry(0.8, 6, 1.4), M.frame, s * 3.3, 3, 0));
    this.obj.add(mesh(new THREE.BoxGeometry(7.4, 0.9, 1.4), M.frame, 0, 6.05, 0));
    const hx = axis === 'x' ? 3 : 0.4, hz = axis === 'x' ? 0.4 : 3;
    this.collider = level.collision.addBox(x, z, hx, hz, 0, -1, 6, { dynamic: true, cam: true, wall: true });
    this.open = false; this.openT = 0;
    if (kind === 'locked' || kind === 'boss') {
      this.interact = { label: kind === 'boss' ? 'Apri con la ' + (level.bigKeyName || 'Chiave del Custode') : 'Apri con la chiave', range: 2.6, can: () => !this.open && !this.opening, do: () => this.tryUnlock() };
    }
    if (o.open) this.setOpen(true, true);
  }
  tryUnlock() {
    const g = this.game, D = this.level.D;
    if (this.kind === 'locked') {
      if (D.keys <= 0) { g.audio.play('error'); g.say([{ s: '', t: 'La porta è chiusa a chiave. Ti serve una piccola chiave.' }]); return; }
      D.keys--; g.audio.play('unlock'); this.setOpen(true); if (this.flag) D.flags[this.flag] = true; g.ui.updateHud();
    } else {
      if (!D.bigKey) { g.audio.play('error'); g.say([{ s: '', t: 'Un grande lucchetto dorato sigilla la porta. Serve la ' + (this.level.bigKeyName || 'Chiave del Custode') + '.' }]); return; }
      g.audio.play('unlock'); this.setOpen(true); if (this.flag) D.flags[this.flag] = true;
    }
  }
  setOpen(open, instant = false) {
    if (this.open === open) return;
    this.open = open; this.collider.enabled = !open; this.opening = !instant;
    if (instant) { this.openT = open ? 1 : 0; this.apply(); return; }
    this.game.audio.play(open ? 'door' : 'doorSlam');
    if (!open) this.game.camRig.shake(0.2, 0.2);
  }
  apply() { const k = this.openT; this.slab.position.y = this.kind === 'bars' ? k * 5.2 : -k * 5.6; this.slab.visible = k < 0.99; if (this.lock) this.lock.visible = !this.open; }
  update(dt) {
    const target = this.open ? 1 : 0;
    if (this.openT !== target) {
      const sp = this.open ? (this.kind === 'seal' ? 0.5 : 0.8) : 4;
      this.openT = clamp(this.openT + Math.sign(target - this.openT) * dt * sp, 0, 1);
      if (rate(0.5, dt) && this.open) this.game.particles.dust(this.pos.x + (Math.random() - 0.5) * 5, 0.2, this.pos.z, 1, '#8a8070');
      this.apply();
      if (this.openT === target) this.opening = false;
    }
    if (this.rune) this.rune.rotation.z += dt * 0.3;
  }
}

export class PushBlock {
  constructor(level, cx, cz, start, bounds) {
    this.bounds = bounds; this.level = level; this.game = level.game; this.alive = true; this.start = [cx, cz];
    this.obj = new THREE.Group();
    const m = mesh(new THREE.BoxGeometry(2.9, 2.9, 2.9), level.M.block, 0, 1.45, 0); this.obj.add(m);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshStandardMaterial({ map: level.runeTex, transparent: true, color: '#80c0a0', emissive: '#40a080', emissiveIntensity: 0.6 }));
    for (let i = 0; i < 4; i++) { const f = face.clone(); f.position.set(Math.sin(i * Math.PI / 2) * 1.46, 1.45, Math.cos(i * Math.PI / 2) * 1.46); f.rotation.y = i * Math.PI / 2; this.obj.add(f); }
    this.pos = new THREE.Vector3(cx, 0, cz);
    this.collider = level.collision.addBox(cx, cz, 1.45, 1.45, 0, -1, 2.9, { dynamic: true, cam: false, top: true, wall: true });
    this.pushT = 0; this.moving = null; this.obj.position.copy(this.pos);
  }
  canMoveTo(x, z) {
    const r = this.bounds || this.level.R.R2.r;
    if (x < r[0] + 1.5 || x > r[1] - 1.5 || z < r[2] + 1.5 || z > r[3] - 1.5) return false;
    for (const e of this.level.entities) if (e !== this && e.alive && e.pos && !e.projectile && !e.pickup && Math.abs(e.pos.x - x) < 2.4 && Math.abs(e.pos.z - z) < 2.4 && (e.collider || e.enemy)) return false;
    return true;
  }
  update(dt) {
    const g = this.game, p = g.player;
    if (this.moving) {
      const m = this.moving; m.t += dt / 0.7;
      const k = Math.min(1, m.t);
      this.pos.x = m.fx + (m.tx - m.fx) * k; this.pos.z = m.fz + (m.tz - m.fz) * k;
      this.level.collision.setBox(this.collider, this.pos.x, this.pos.z);
      if (rate(0.5, dt)) g.particles.dust(this.pos.x - m.dx * 1.4, 0.1, this.pos.z - m.dz * 1.4, 1, '#8a8070');
      if (k >= 1) { this.moving = null; this.level.onBlockMoved(this); }
      this.obj.position.copy(this.pos);
      return;
    }
    if (this.sinking !== undefined) {
      this.sinking += dt; this.obj.position.y = -this.sinking * 2;
      if (this.sinking > 1.5) { this.sinking = undefined; this.pos.set(this.start[0], 0, this.start[1]); this.obj.position.copy(this.pos); this.level.collision.setBox(this.collider, this.pos.x, this.pos.z); this.collider.enabled = true; g.audio.play('secret'); g.particles.magic(this.pos.x, 1.5, this.pos.z, '#80ffc0', 30); }
      return;
    }
    if (this.locked) return;
    // player pushing?
    const dx = this.pos.x - p.pos.x, dz = this.pos.z - p.pos.z;
    const ax = Math.abs(dx), az = Math.abs(dz);
    const touching = (ax < 2.05 && az < 1.2) || (az < 2.05 && ax < 1.2);
    const sp = Math.hypot(p.vel.x, p.vel.z);
    let dir = null;
    if (touching && p.state === 'normal' && p.shieldT < 0.3) {
      if (ax > az) dir = [Math.sign(dx), 0]; else dir = [0, Math.sign(dz)];
      // movement intent toward block
      const inp = g.input; const f = g.camRig.forward(), r = g.camRig.right();
      let ix = 0, iz = 0; if (inp.down('KeyW')) iz++; if (inp.down('KeyS')) iz--; if (inp.down('KeyA')) ix--; if (inp.down('KeyD')) ix++; if (inp.axis.on && Math.hypot(inp.axis.x, inp.axis.y) > 0.5) { ix += Math.round(inp.axis.x); iz += Math.round(inp.axis.y); }
      const wx = f.x * iz + r.x * ix, wz = f.z * iz + r.z * ix; const wl = Math.hypot(wx, wz);
      if (wl < 0.1 || (wx * dir[0] + wz * dir[1]) / wl < 0.7) dir = null;
    }
    if (dir) { this.pushT += dt; p.pushing = true; } else this.pushT = 0;
    if (this.pushT > 0.45) {
      this.pushT = 0;
      const tx = this.pos.x + dir[0] * 3, tz = this.pos.z + dir[1] * 3;
      if (this.canMoveTo(tx, tz)) { this.moving = { fx: this.pos.x, fz: this.pos.z, tx, tz, t: 0, dx: dir[0], dz: dir[1] }; g.audio.play('push'); }
      else g.audio.play('stomp', { vol: 0.3 });
    }
  }
}

export class PressurePlate {
  constructor(level, x, z) {
    this.level = level; this.alive = true; this.pos = new THREE.Vector3(x, 0, z);
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos);
    this.obj.add(mesh(new THREE.BoxGeometry(2.8, 0.1, 2.8), level.M.frame, 0, 0.05, 0));
    this.top = mesh(new THREE.BoxGeometry(2.3, 0.14, 2.3), new THREE.MeshStandardMaterial({ color: '#4a6a8a', emissive: '#2050a0', emissiveIntensity: 0.6, roughness: 0.5 }), 0, 0.12, 0); this.obj.add(this.top);
    const r = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: level.runeTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: '#60a0ff' })); r.rotation.x = -Math.PI / 2; r.position.y = 0.2; this.obj.add(r);
    this.pressed = false;
  }
  update() {}
}

export class GlyphStone {
  constructor(level, x, z, onSong) {
    this.level = level; this.game = level.game; this.alive = true; this.pos = new THREE.Vector3(x, 0, z); this.onSongCb = onSong; this.t = 0;
    this.obj = new THREE.Group(); this.obj.position.copy(this.pos);
    this.obj.add(mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.5, 8), level.M.frame, 0, 0.25, 0));
    const st = mesh(new THREE.BoxGeometry(1.4, 2.6, 0.6), level.M.doorStone, 0, 1.8, 0); this.obj.add(st);
    this.rune = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: level.runeTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: '#7fe8ff' }));
    this.rune.position.set(0, 2, 0.31); this.obj.add(this.rune); const r2 = this.rune.clone(); r2.position.z = -0.31; r2.rotation.y = Math.PI; this.obj.add(r2);
    level.collision.addBox(x, z, 0.8, 0.5, 0, -1, 3.2, { cam: false, wall: true });
    this.interact = { label: 'Esamina', range: 2.6, can: () => !this.done, do: () => this.game.say([{ s: '', t: 'Sulla pietra brilla lo stesso simbolo del sigillo del tempio. Sembra in attesa di una melodia.' }]) };
  }
  onSong(id) { if (this.done || id !== 'awake') return false; if (this.pos.distanceTo(this.game.player.pos) > 12) return false; this.done = true; this.onSongCb(); return true; }
  update(dt) { this.t += dt; this.rune.material.opacity = this.done ? 0.15 : 0.6 + Math.sin(this.t * 2) * 0.3; }
}

export class Dungeon {
  get R() { return ROOMS; }
  get saveKey() { return 'dungeon'; }
  get D() { return this.game.save[this.saveKey]; }
  get indoor() { return true; }
  get visitFlag() { return 'dungeonVisited'; }
  get firstObjective() { return 'Trova un modo per raggiungere il cuore del tempio'; }
  get title() { return 'Tempio delle Radici'; }
  get subtitle() { return 'Dove la Selva affonda le sue radici'; }
  constructor(game) {
    this.game = game; this.name = 'dungeon'; game.level = this;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#040508');
    this.scene.fog = new THREE.Fog('#05060a', 14, 62);
    this.collision = new CollisionWorld(6);
    this.collision.ground = (x, z) => this.groundAt(x, z);
    this.entities = [];
    this.particles = new Particles(this.scene);
    this.dustColor = '#8a8070'; this.stepFreq = 1100;
    this.killY = -7;
    this.runeTex = runeTexture('#7fe8ff');
    const wall = stoneBricks(31, { rows: 6, cols: 3, color: [96, 92, 104], moss: true });
    const floor = floorSlabs(37, { grid: 2, color: [92, 90, 96] });
    this.M = {
      wall: new THREE.MeshStandardMaterial({ map: wall.map, normalMap: wall.normal, roughness: 0.9 }),
      floor: new THREE.MeshStandardMaterial({ map: floor.map, normalMap: floor.normal, roughness: 0.85 }),
      frame: new THREE.MeshStandardMaterial({ color: '#6a6470', roughness: 0.85 }),
      doorStone: new THREE.MeshStandardMaterial({ map: wall.map, normalMap: wall.normal, color: '#a0a0b0', roughness: 0.8 }),
      bossDoor: new THREE.MeshStandardMaterial({ color: '#3a2440', roughness: 0.5, metalness: 0.3 }),
      iron: new THREE.MeshStandardMaterial({ color: '#3a3c44', roughness: 0.5, metalness: 0.8 }),
      gold: new THREE.MeshStandardMaterial({ color: '#d8a838', roughness: 0.3, metalness: 0.9 }),
      block: new THREE.MeshStandardMaterial({ map: wall.map, normalMap: wall.normal, color: '#b0a890', roughness: 0.85 }),
      root: new THREE.MeshStandardMaterial({ color: '#4a3424', roughness: 0.95 }),
      cap: new THREE.MeshStandardMaterial({ color: '#40404a', roughness: 0.9 }),
    };
    this.M.wall.map.repeat.set(1, 1);
    { const T = (k, sc, o) => triplanarMaterial(k, sc, o); const rep = (n, m) => { if (m) this.M[n] = m; };
      rep('wall', T('dstone', 0.38, { color: '#66626e', roughness: 0.9 }));
      rep('floor', T('cobble', 0.42, { color: '#5e5c64', roughness: 0.85 }));
      rep('doorStone', T('dstone', 0.5, { color: '#8a8898', roughness: 0.8 }));
      rep('block', T('stone', 0.55, { color: '#a09884', roughness: 0.85 }));
      rep('frame', T('stone', 0.5, { color: '#6a6470', roughness: 0.85 }));
      rep('root', T('bark', 0.6, { color: '#4a3424', roughness: 0.95 })); }
    this.tweakMaterials();
    this.lights();
    this.build();
    this.populate();
    this.visited = new Set(this.D.visited || []);
    this.room = null;
  }
  tweakMaterials() {}
  // ---------------------------------------------------------------- geometry
  inRect(r, x, z, pad = 0) { return x >= r[0] - pad && x <= r[1] + pad && z >= r[2] - pad && z <= r[3] + pad; }
  roomOf(p) { for (const [id, R] of Object.entries(this.R)) if (this.inRect(R.r, p.x, p.z)) return id; return null; }
  // every rect marked as a pit: [x0, x1, z0, z1]
  get pits() { return this._pits || (this._pits = Object.values(this.R).flatMap((R) => (R.pit ? (Array.isArray(R.pit[0]) ? R.pit : [R.pit]) : []))); }
  bridged(x, z) { return this.bridgeOut && z > 31.2 && z < 34.8; }
  inPit(x, z) {
    for (const p of this.pits) if (x > p[0] && x < p[1] && z > p[2] && z < p[3]) return !this.bridged(x, z);
    return false;
  }
  surfaceAt(x, z) { for (const p of this.pits) if (x > p[0] && x < p[1] && z > p[2] && z < p[3] && this.bridged(x, z)) return 'wood'; return 'stone'; }
  groundAt(x, z) {
    for (const R of Object.values(this.R)) if (this.inRect(R.r, x, z)) return this.inPit(x, z) ? -100 : 0;
    return -100;
  }
  isUnsafe(x, z) { for (const p of this.pits) if (x > p[0] - 1.4 && x < p[1] + 1.4 && z > p[2] - 1.4 && z < p[3] + 1.4) return true; return false; }
  cameraFloor() { return 0.4; }
  lights() {
    this.hemi = new THREE.HemisphereLight('#7a8ab4', '#2a2018', 1.0); this.scene.add(this.hemi);
    this.moon = new THREE.DirectionalLight('#a0b0e0', 0.9);
    this.moon.castShadow = true; const sc = this.moon.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 80;
    this.moon.shadow.mapSize.set(2048, 2048); this.moon.shadow.bias = -0.0005; this.moon.shadow.normalBias = 0.03;
    this.scene.add(this.moon, this.moon.target);
    this.pool = []; for (let i = 0; i < 8; i++) { const l = new THREE.PointLight('#ff9a40', 0, 16, 1.5); this.scene.add(l); this.pool.push(l); }
    this.torches = [];
  }
  build() {
    this.buildShell();
    this.buildDetails();
  }
  // floor tiles and walls (with openings between touching rects), wall torches and hanging roots
  buildShell(o = {}) {
    const rects = Object.entries(this.R);
    const rnd = this.shellRnd = mulberry32(o.seed || 31);
    const floorGeo = new THREE.BoxGeometry(3, 0.6, 3); floorGeo.translate(0, -0.3, 0);
    const cells = [];
    for (const [id, R] of rects) {
      const [x0, x1, z0, z1] = R.r;
      for (let x = x0 + 1.5; x < x1; x += 3) for (let z = z0 + 1.5; z < z1; z += 3) { if (R.pit && this.inPit(x, z)) continue; cells.push([x, z]); }
    }
    const floor = new THREE.InstancedMesh(floorGeo, this.M.floor, cells.length);
    const m4 = new THREE.Matrix4(); const col = new THREE.Color();
    cells.forEach(([x, z], i) => { m4.makeTranslation(x, (rnd() - 0.5) * 0.04, z); floor.setMatrixAt(i, m4); col.setScalar(0.8 + rnd() * 0.3); floor.setColorAt(i, col); });
    floor.receiveShadow = true; this.scene.add(floor);
    // walls
    for (const [id, R] of rects) {
      const [x0, x1, z0, z1] = R.r; const hgt = R.c ? H - 0.06 : R.h || H; // a room may have a higher vault (R.h)
      const sides = [
        { axis: 'x', c: z0, a: x0, b: x1, out: -1 }, { axis: 'x', c: z1, a: x0, b: x1, out: 1 },
        { axis: 'z', c: x0, a: z0, b: z1, out: -1 }, { axis: 'z', c: x1, a: z0, b: z1, out: 1 },
      ];
      for (const s of sides) {
        // openings from adjacent rects
        let segs = [[s.a, s.b]];
        for (const [oid, O] of rects) {
          if (oid === id) continue;
          const [ox0, ox1, oz0, oz1] = O.r;
          let touch = false, oa, ob;
          if (s.axis === 'x') { if ((s.out < 0 && oz1 === s.c) || (s.out > 0 && oz0 === s.c)) { touch = true; oa = ox0; ob = ox1; } }
          else { if ((s.out < 0 && ox1 === s.c) || (s.out > 0 && ox0 === s.c)) { touch = true; oa = oz0; ob = oz1; } }
          if (!touch) continue;
          if (hgt > H) { // the wall goes on above a corridor's mouth
            const o0 = Math.max(oa, s.a), o1 = Math.min(ob, s.b), hh = hgt - H + 0.06, over = new THREE.Mesh(new THREE.BoxGeometry(s.axis === 'x' ? o1 - o0 : T, hh, s.axis === 'x' ? T : o1 - o0), this.M.wall);
            over.position.set(s.axis === 'x' ? (o0 + o1) / 2 : s.c + s.out * T / 2, hgt - hh / 2, s.axis === 'x' ? s.c + s.out * T / 2 : (o0 + o1) / 2); over.receiveShadow = true; this.scene.add(over);
          }
          const ns = [];
          for (const [a, b] of segs) { if (ob <= a || oa >= b) { ns.push([a, b]); continue; } if (oa > a) ns.push([a, oa]); if (ob < b) ns.push([ob, b]); }
          segs = ns;
        }
        // entrance stays open at C0 south end (exit)
        if (id === 'C0' && s.axis === 'x' && s.out > 0) segs = [];
        for (const [a, b] of segs) {
          (this.wallSegs || (this.wallSegs = [])).push({ id, axis: s.axis, c: s.c, a, b, out: s.out });
          const len = b - a + (s.axis === 'x' ? 2 * T : 0); if (len <= 0.01) continue;
          const mid = (a + b) / 2;
          const w = s.axis === 'x' ? len : T, d = s.axis === 'x' ? T : b - a;
          const cx = s.axis === 'x' ? mid : s.c + s.out * T / 2, cz = s.axis === 'x' ? s.c + s.out * T / 2 : mid;
          const g = new THREE.BoxGeometry(w, hgt, d);
          const uv = g.getAttribute('uv'); const nrm = g.getAttribute('normal');
          for (let i = 0; i < uv.count; i++) { const horiz = Math.abs(nrm.getX(i)) > 0.5 ? d : w; uv.setXY(i, uv.getX(i) * horiz / 4, uv.getY(i) * hgt / 4); }
          const wm = new THREE.Mesh(g, this.M.wall); wm.position.set(cx, hgt / 2, cz); wm.castShadow = true; wm.receiveShadow = true; this.scene.add(wm);
          const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.4, d + 0.3), this.M.cap); cap.position.set(cx, hgt + 0.2, cz); this.scene.add(cap);
          this.collision.addBox(cx, cz, w / 2, d / 2, 0, -5, hgt + 1, { cam: true, wall: true });
          // torches on long room walls
          if (!R.c && (b - a) >= 12) {
            const n = Math.floor((b - a) / 12);
            for (let k = 1; k <= n; k++) {
              const t = a + ((b - a) * k) / (n + 1);
              const tx = s.axis === 'x' ? t : s.c - s.out * 0.35, tz = s.axis === 'x' ? s.c - s.out * 0.35 : t;
              this.addTorch(tx, 3.2, tz, s.axis === 'x' ? (s.out > 0 ? Math.PI : 0) : (s.out > 0 ? -Math.PI / 2 : Math.PI / 2));
            }
          }
          // hanging roots / vines decoration
          if (!R.c && o.roots !== false && rnd() < 0.8) {
            const n = 2 + Math.floor(rnd() * 3);
            for (let k = 0; k < n; k++) {
              const t = a + rnd() * (b - a); const px = s.axis === 'x' ? t : s.c - s.out * 0.15, pz = s.axis === 'x' ? s.c - s.out * 0.15 : t;
              const pts = []; const len = 2 + rnd() * 3.5; for (let i = 0; i <= 5; i++) pts.push(new THREE.Vector3(px + Math.sin(i * 1.3 + k) * 0.25, H - (i / 5) * len, pz + Math.cos(i * 1.1 + k) * 0.25));
              const root = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.12 - rnd() * 0.05, 5), this.M.root); root.castShadow = true; this.scene.add(root);
            }
          }
        }
      }
    }
  }
  buildDetails() {
    const rnd = this.shellRnd;
    const rects = Object.entries(this.R);
    // pit visuals: dark void with glow at the bottom
    const p = this.R.R4.pit;
    const voidM = new THREE.Mesh(new THREE.PlaneGeometry(p[1] - p[0], p[3] - p[2]), new THREE.MeshBasicMaterial({ color: '#020205' })); voidM.rotation.x = -Math.PI / 2; voidM.position.set((p[0] + p[1]) / 2, -14, (p[2] + p[3]) / 2); this.scene.add(voidM);
    for (const sx of [p[0], p[1]]) { const cliff = new THREE.Mesh(new THREE.BoxGeometry(0.4, 14, p[3] - p[2]), this.M.wall); cliff.position.set(sx + (sx === p[0] ? 0.2 : -0.2), -7, (p[2] + p[3]) / 2); this.scene.add(cliff); }
    // bridge planks (hidden until eyes are opened)
    this.bridge = new THREE.Group();
    for (let i = 0; i < 16; i++) { const pl = mesh(new THREE.BoxGeometry(0.72, 0.2, 3.4), new THREE.MeshStandardMaterial({ color: '#8a6040', roughness: 0.85 }), p[0] + 0.375 + i * 0.75, -0.1, 33); pl.userData.i = i; this.bridge.add(pl); }
    for (const s of [-1, 1]) this.bridge.add(mesh(new THREE.BoxGeometry(12, 0.1, 0.1), this.M.iron, (p[0] + p[1]) / 2, 0.9, 33 + s * 1.7));
    this.scene.add(this.bridge);
    // pillars & decoration
    const pillars = [[-7, 66], [7, 66], [-7, 78], [7, 78], [-14, -26], [14, -26], [-14, 2], [14, 2], [-9, 22], [9, 22]];
    for (const [x, z] of pillars) {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, H, 10), this.M.wall); c.position.set(x, H / 2, z); c.castShadow = true; c.receiveShadow = true; this.scene.add(c);
      this.scene.add(mesh(new THREE.BoxGeometry(2.4, 0.6, 2.4), this.M.frame, x, 0.3, z));
      this.collision.addCircle(x, z, 1.05, -1, H, { cam: true, wall: true });
    }
    // glowing mushrooms in corners
    const mushM = new THREE.MeshStandardMaterial({ color: '#80e0ff', emissive: '#40b0ff', emissiveIntensity: 1.6 });
    const stemM = new THREE.MeshStandardMaterial({ color: '#d0d8e0' });
    for (const [id, R] of rects) {
      if (R.c) continue;
      const [x0, x1, z0, z1] = R.r;
      for (const [cx, cz] of [[x0 + 1, z0 + 1], [x1 - 1, z0 + 1], [x0 + 1, z1 - 1], [x1 - 1, z1 - 1]]) {
        if (rnd() < 0.3) continue;
        for (let k = 0; k < 4; k++) {
          const x = cx + (rnd() - 0.5) * 1.2, z = cz + (rnd() - 0.5) * 1.2, s = 0.5 + rnd() * 0.8;
          const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.07 * s, 0.4 * s, 6), stemM); st.position.set(x, 0.2 * s, z); this.scene.add(st);
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.22 * s, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mushM); cap.position.set(x, 0.4 * s, z); this.scene.add(cap);
        }
      }
    }
    // light shafts in the hub and boss room
    const shaftM = new THREE.ShaderMaterial({
      uniforms: { uCol: { value: new THREE.Color(0.55, 0.65, 0.8) }, uTime: { value: 0 } },
      vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uCol; uniform float uTime; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float edge = pow(abs(dot(vN, vV)), 2.2); float v = smoothstep(0.0, 0.35, vUv.y) * (1.0 - smoothstep(0.7, 1.0, vUv.y)); float streak = 0.75 + 0.25 * sin(vUv.x * 40.0 + uTime * 0.6) * sin(vUv.x * 13.0 - uTime * 0.3); gl_FragColor = vec4(uCol * edge * v * streak * 0.32, 1.0); }',
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    this.shaftM = shaftM;
    for (const [x, z] of [[0, 33], [0, -12], [0, 72]]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.8, 12, 20, 1, true), shaftM); s.position.set(x, 6, z); this.scene.add(s); }
    // exit light at entrance
    const exitM = new THREE.Mesh(new THREE.PlaneGeometry(6, 7), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.8, 2.4) })); exitM.position.set(0, 3.5, 90); exitM.rotation.y = Math.PI; this.scene.add(exitM);
    const el = new THREE.PointLight('#ffe8c0', 30, 20, 1.5); el.position.set(0, 3, 87); this.scene.add(el);
    // central altar in hub
    this.scene.add(mesh(new THREE.CylinderGeometry(3, 3.3, 0.3, 24), this.M.frame, 0, 0.15, 33));
    // furniture, banners and clutter
    const D = new Dresser(this.scene, this.collision, () => 0);
    if (D.ok()) {
      const avoid = [[0, 69, 2], [0, 60, 3], [15, 33, 3], [21, 33, 3], [-15, 33, 3], [-45, -15, 3], [0, 18, 3], [0, 6, 3], [0, 87, 4], [-10, 62, 1], [-10, 63.5, 1], [10, 82, 1], [10, 62, 1], [-10, 82, 1],
        [33, 33, 2], [-25.5, 46.5, 2.5], [-23, 17, 1], [-23, 19, 1], [-49, 49, 1], [-50.3, 26, 2], [-50.3, 40, 2], [-45, -4, 3], [-54, -12, 2], [-36, -12, 2], [-45, -33, 3], [-52, -37, 1], [-38, -37, 1], [-52, -23, 1], [-16, 4, 1], [16, 4, 1],
        [-45, 12, 3], [-45, -18, 3], [-18, 33, 3], [18, 33, 3]];
      dressDungeon(D, this.R, this.wallSegs, avoid, { skipFloor: ['R2'], banners: { R1: 'banner_patternA_blue', R2: 'banner_shield_blue', R3: 'banner_red', R4: 'banner_thin_blue', R5: 'banner_red', R6: 'banner_red', R7: 'banner_patternA_blue' } });
      this.dressMeshes = D.finish();
    }
    this.bossRoom = dressBossRoom(this.scene, this.M, H, this.R.R7.r);
    buildTempleArchitecture(this.scene, this.M, this.R, this.wallSegs, H, [[0, 33], [0, -12], [0, 72]]);
  }
  addTorch(x, y, z, rot) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rot;
    g.add(mesh(new THREE.BoxGeometry(0.2, 0.2, 0.5), this.M.iron, 0, 0, 0.25));
    g.add(mesh(new THREE.CylinderGeometry(0.2, 0.1, 0.35, 8), this.M.iron, 0, 0.15, 0.5));
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2, 0.6) })); flame.position.set(0, 0.42, 0.5); flame.scale.y = 1.6; g.add(flame);
    this.scene.add(g);
    const wp = new THREE.Vector3(0, 0.5, 0.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot).add(g.position);
    this.torches.push({ pos: wp, flame });
  }
  // ---------------------------------------------------------------- entities
  add(e) { this.entities.push(e); if (e.obj) this.scene.add(e.obj); return e; }
  populate() {
    const g = this.game, D = this.D, F = D.flags;
    // doors
    this.doors = {
      d1: this.add(new Door(this, 0, 60, 'x', 'bars', { open: F.d1 })),
      d2: this.add(new Door(this, 15, 33, 'z', 'bars', { open: F.plate })),
      d3: this.add(new Door(this, 21, 33, 'z', 'bars', { open: true })),
      d4: this.add(new Door(this, -15, 33, 'z', 'locked', { open: F.keyDoor, flag: 'keyDoor' })),
      d6: this.add(new Door(this, -45, -15, 'x', 'seal', { open: F.seal })),
      d7: this.add(new Door(this, 0, 18, 'x', 'boss', { open: F.bossDoor, flag: 'bossDoor' })),
      d8: this.add(new Door(this, 0, 6, 'x', 'bars', { open: true })),
    };
    // R1: crystal switch + slimes + pots
    this.add(new CrystalSwitch(g, 0, 69, (on) => { if (!this.doors.d1.open) { this.doors.d1.setOpen(true); F.d1 = true; g.audio.play('secret'); this.cutTo(new THREE.Vector3(0, 4, 66), new THREE.Vector3(0, 2, 60), 1.6); } }));
    for (const [x, z] of [[-10, 62], [-10, 63.5], [10, 82], [10, 62], [-10, 82]]) this.add(new Pot(g, x, z, { color: '#9a7a5a' }));
    // R2: block puzzle
    this.plate = this.add(new PressurePlate(this, 10.5, 25.5));
    this.block = this.add(new PushBlock(this, F.plate ? 10.5 : 4.5, F.plate ? 25.5 : 37.5));
    if (F.plate) this.block.locked = true;
    for (const [x, z] of [[-13.5, 46.5], [13.5, 46.5], [-13.5, 19.5]]) this.add(new Pot(g, x, z, { color: '#9a7a5a' }));
    // R3: arena chest (hidden until cleared)
    this.arenaChest = this.add(new Chest(g, 33, 33, Math.PI, 'smallKey', 'dChestKey', { hidden: !F.arena }));
    // R4: bow chest + eyes
    this.add(new Chest(g, -25.5, 46.5, -Math.PI / 2, 'bow', 'dChestBow', { big: true }));
    for (const [x, z] of [[-23, 17], [-23, 19], [-49, 49]]) this.add(new Pot(g, x, z, { color: '#9a7a5a', drop: 'arrows' }));
    this.eyes = [this.add(new EyeSwitch(g, -50.3, 3.4, 26, Math.PI / 2, () => this.checkEyes())), this.add(new EyeSwitch(g, -50.3, 3.4, 40, Math.PI / 2, () => this.checkEyes()))];
    if (F.bridge) { this.eyes.forEach((e) => { e.open = true; }); this.setBridge(true, true); }
    // R5: glyph + turrets
    this.add(new GlyphStone(this, -45, -4, () => { this.doors.d6.setOpen(true); F.seal = true; g.audio.play('secret'); this.cutTo(new THREE.Vector3(-45, 5, -7), new THREE.Vector3(-45, 2.5, -15), 3); }));
    // R6: big key chest
    this.add(new Chest(g, -45, -33, 0, 'bigKey', 'dChestBig', { big: true }));
    for (const [x, z] of [[-52, -37], [-38, -37], [-52, -23]]) this.add(new Pot(g, x, z, { color: '#7a6a9a' }));
    // R7 pots
    // the arena's pots: arrows when the quiver runs low (Morvath is only stunned by an arrow), a heart otherwise
    for (const [x, z] of [[-16, 4], [16, 4]]) this.add(new Pot(g, x, z, { color: '#7a6a9a', drop: () => (g.save.items.bow && g.save.arrows < 10 ? 'arrows' : 'heart') }));
    this.spawnEnemies();
    if (F.bossDead) this.spawnExit();
  }
  spawnEnemies() {
    const g = this.game, F = this.D.flags;
    const list = [];
    list.push(new Slime(g, -6, 74, { color: '#5aa0e0', core: '#20407a' }), new Slime(g, 6, 72, { color: '#5aa0e0', core: '#20407a' }));
    list.push(new Bat(g, -8, 40, { flyH: 3.6 }), new Bat(g, 8, 26, { flyH: 3.6 }));
    for (const [x, z] of [[-27, 30], [-26, 42], [-47, 24]]) list.push(new Bat(g, x, z, { flyH: 3.4 }));
    list.push(new Turret(g, -54, -12), new Turret(g, -36, -12), new BrambleKnight(g, -45, 4));
    list.push(new Slime(g, -50, -27, { color: '#a050e0', core: '#401060' }), new Slime(g, -40, -27, { color: '#a050e0', core: '#401060' }));
    for (const e of list) this.add(e);
  }
  checkEyes() {
    const g = this.game;
    if (this.eyes.every((e) => e.open) && !this.bridgeOut) { this.D.flags.bridge = true; g.audio.play('secret'); this.setBridge(true); this.cutTo(new THREE.Vector3(-26, 8, 40), new THREE.Vector3(-36, 0, 33), 3.2); }
  }
  setBridge(on, instant = false) {
    this.bridgeOut = on;
    this.bridgeT = instant ? 1 : 0;
    const p = this.R.R4.pit;
    this.collision.addBox((p[0] + p[1]) / 2, 30.9, 6, 0.1, 0, -1, 1.2, { wall: false });
    this.collision.addBox((p[0] + p[1]) / 2, 35.1, 6, 0.1, 0, -1, 1.2, { wall: false });
  }
  onBlockMoved(b) {
    const g = this.game;
    if (Math.abs(b.pos.x - this.plate.pos.x) < 0.1 && Math.abs(b.pos.z - this.plate.pos.z) < 0.1) {
      b.locked = true; this.D.flags.plate = true; g.audio.play('switch');
      this.plate.top.position.y = 0.04;
      setTimeout(() => { this.doors.d2.setOpen(true); g.audio.play('secret'); }, 300);
      this.cutTo(new THREE.Vector3(8, 6, 28), new THREE.Vector3(15, 2, 33), 2);
      return;
    }
    // stuck?
    const r = this.R.R2.r; const edgeX = b.pos.x < r[0] + 2 || b.pos.x > r[1] - 2, edgeZ = b.pos.z < r[2] + 2 || b.pos.z > r[3] - 2;
    if ((edgeX && Math.abs(b.pos.x - this.plate.pos.x) > 0.1) || (edgeZ && Math.abs(b.pos.z - this.plate.pos.z) > 0.1)) {
      setTimeout(() => { if (!b.locked) { b.sinking = 0; b.collider.enabled = false; g.audio.play('push'); g.ui.toast('Il masso affonda e ricompare al suo posto.'); } }, 900);
    }
  }
  async cutTo(pos, look, dur) {
    const g = this.game;
    await g.cutscene(async () => { g.camRig.setCut(pos, look, 3); await new Promise((r) => setTimeout(r, dur * 1000)); });
  }
  startArena() {
    const g = this.game, F = this.D.flags;
    if (F.arena || this.arenaOn) return;
    this.arenaOn = true; this.doors.d3.setOpen(false);
    g.audio.playMusic('boss'); g.ui.toast('Le porte si chiudono!');
    this.wave = 0; this.nextWave();
  }
  nextWave() {
    const g = this.game;
    this.wave++;
    const spawns = this.wave === 1 ? [['k', 33, 26], ['k', 33, 40]] : this.wave === 2 ? [['s', 26, 26], ['s', 40, 26], ['s', 33, 40], ['b', 33, 33]] : null;
    if (!spawns) { this.endArena(); return; }
    this.arenaEnemies = spawns.map(([k, x, z]) => { const e = k === 'k' ? new BrambleKnight(g, x, z, { aggro: 40 }) : k === 's' ? new Slime(g, x, z, { aggro: 40, color: '#e0a040', core: '#7a4010' }) : new Bat(g, x, z, { aggro: 40 }); e.setState(k === 'k' ? 'approach' : k === 's' ? 'chase' : 'circle'); this.add(e); g.particles.magic(x, 1, z, '#c080ff', 25); return e; });
    g.audio.play('roar');
  }
  endArena() {
    const g = this.game; this.arenaOn = false; this.D.flags.arena = true;
    this.doors.d3.setOpen(true); this.arenaChest.reveal(); g.updateMusic(true);
  }
  // ---------------------------------------------------------------- boss
  startBoss() {
    const g = this.game, F = this.D.flags;
    if (F.bossDead || this.bossOn) return;
    this.bossOn = true; this.doors.d8.setOpen(false);
    const b = new Boss(g, 0, -18, { arena: { minX: -18, maxX: 18, minZ: -30, maxZ: 6 } });
    b.yaw = 0; b.buildShock(this.scene); this.boss = b; this.add(b);
    const bl = new VLight('#ff8070', 18, 16, 1.4); bl.position.set(0, 4.5, 1.5); b.obj.add(bl);
    g.bossIntro(b);
  }
  // never stuck in the closed arena: with an empty quiver a bundle of arrows appears on the player's side of the hall
  quiverGuard(dt) {
    const g = this.game, S = g.save, p = g.player;
    if (!(this.bossOn && this.boss && this.boss.alive && S.items.bow && S.arrows <= 0)) { this.arrowT = 6; return; }
    this.arrowT = (this.arrowT ?? 6) + dt;
    if (this.arrowT < 8 || this.entities.some((e) => e.pickup && e.type === 'arrows' && !e.remove)) return;
    this.arrowT = 0;
    const x = p.pos.x < 0 ? -14 : 14;
    // it waits in place (no bounce into the roots along the wall, no fading away) until Arin takes it
    g.spawnPickup('arrows', new THREE.Vector3(x, 0.9, 3), { persistent: true });
    g.particles.magic(x, 1, 3, '#ffe08a', 18); g.audio.play('smallItem');
    if (!this.arrowHint) { this.arrowHint = true; g.ui.toast('Faretra vuota: un fascio di frecce è apparso in fondo alla sala.', 2800); }
  }
  // the boss's rewards wait in the hall until they are picked up, even after leaving the temple, reloading or a game over
  spawnExit() {
    const g = this.game, S = g.save, D = this.D;
    this.add(new Portal(g, 0, 0, -16, () => g.exitDungeon()));
    if (!D.flags.heartTaken) {
      const hc = new Pickup(g, 'heartContainer', new THREE.Vector3(-5, 1.4, -12), { persistent: true, onPick: () => { D.flags.heartTaken = true; return g.itemGetAsync('heartContainer', true); } });
      hc.collect = () => { hc.remove = true; hc.onPick(); };
      this.add(hc);
    }
    if (!S.items.seed && !S.flags.ending) {
      const seed = new Pickup(g, 'seed', new THREE.Vector3(5, 1.4, -12), { persistent: true, onPick: () => g.itemGetAsync('seed', true) });
      seed.collect = () => { seed.remove = true; seed.onPick(); };
      this.add(seed);
    }
  }
  // ---------------------------------------------------------------- minimap
  drawMap(c, scale, p) {
    for (const [id, R] of Object.entries(this.R)) {
      if (!this.visited.has(id) && !R.c && id !== this.room) continue;
      if (R.c && !this.visited.has(id)) continue;
      const [x0, x1, z0, z1] = R.r;
      c.fillStyle = id === this.room ? '#5a6a8a' : '#343c50';
      c.fillRect((x0 - p.pos.x) * scale, (z0 - p.pos.z) * scale, (x1 - x0) * scale, (z1 - z0) * scale);
      if (R.pit && !this.bridgeOut) { const q = R.pit; c.fillStyle = '#05060a'; c.fillRect((q[0] - p.pos.x) * scale, (q[2] - p.pos.z) * scale, (q[1] - q[0]) * scale, (q[3] - q[2]) * scale); }
      if (R.pit && this.bridgeOut) { const q = R.pit; c.fillStyle = '#05060a'; c.fillRect((q[0] - p.pos.x) * scale, (q[2] - p.pos.z) * scale, (q[1] - q[0]) * scale, (31.5 - q[2]) * scale); c.fillRect((q[0] - p.pos.x) * scale, (34.5 - p.pos.z) * scale, (q[1] - q[0]) * scale, (q[3] - 34.5) * scale); }
    }
  }
  mapMarkers() {
    const out = [];
    for (const e of this.entities) {
      if (e instanceof Chest && e.visible && !e.opened && this.visited.has(this.roomOf(e.pos))) out.push({ x: e.pos.x, z: e.pos.z, color: '#ffd24a', r: 6, shape: 'square' });
      if (e instanceof Door && !e.open) out.push({ x: e.pos.x, z: e.pos.z, color: e.kind === 'boss' ? '#ff4060' : e.kind === 'locked' ? '#d0d4dc' : '#7a7f8c', r: 5, shape: 'tri' });
    }
    if (!this.D.flags.bossDead) out.push({ x: 0, z: -12, color: '#ff4060', shape: 'star' });
    return out;
  }
  // ---------------------------------------------------------------- per-frame
  update(dt) {
    const g = this.game, p = g.player;
    this.quiverGuard(dt);
    // moon light follows player
    this.moon.target.position.set(p.pos.x, 0, p.pos.z); this.moon.position.set(p.pos.x + 8, 30, p.pos.z + 12);
    // torch lights
    const ts = this.torches.slice().sort((a, b) => a.pos.distanceToSquared(p.pos) - b.pos.distanceToSquared(p.pos));
    this.pool.forEach((l, i) => { const t = ts[i]; if (t) { l.position.copy(t.pos); l.intensity = 22 + Math.sin(g.time * 13 + i * 3) * 3 + Math.sin(g.time * 7.3 + i) * 2; } });
    for (const t of ts.slice(0, 14)) { if (rate(0.7, dt)) this.particles.fire(t.pos.x, t.pos.y, t.pos.z, 0.7); t.flame.scale.y = 1.6 + Math.sin(g.time * 20 + t.pos.x) * 0.2; }
    // floating dust
    if (Math.random() < dt * 8) this.particles.emit({ x: p.pos.x + (Math.random() - 0.5) * 16, y: 0.5 + Math.random() * 5, z: p.pos.z + (Math.random() - 0.5) * 16, count: 1, velSpread: 0.08, color: '#d0d8ff', alpha: 0.5, alpha2: 0, size: 0.05, size1: 0.05, life: 5, drag: 0.1 });
    // bridge animation
    if (this.bridgeOut && this.bridgeT < 1) this.bridgeT = Math.min(1, this.bridgeT + dt * 0.8);
    this.bridge.children.forEach((c) => { if (c.userData.i === undefined) { c.visible = this.bridgeT > 0.95; return; } const k = clamp(this.bridgeT * 16 - c.userData.i, 0, 1); c.visible = this.bridgeOut && k > 0; c.position.y = -0.1 - (1 - k) * 3; });
    // room tracking
    const r = this.roomOf(p.pos);
    if (r && r !== this.room) {
      this.room = r;
      if (!this.visited.has(r)) { this.visited.add(r); this.D.visited = [...this.visited]; if (this.R[r].name && g.mode === 'play') g.ui.toast(this.R[r].name, 1800); }
      if (r === 'R3' && p.pos.x > 23) this.startArena();
    }
    if (r === 'R3' && p.pos.x > 23.5 && !this.arenaOn) this.startArena();
    if (r === 'R7' && p.pos.z < -1) this.startBoss();
    this.shaftM.uniforms.uTime.value += dt;
    if (this.bossRoom && r === 'R7') this.bossRoom.update(dt, this.boss && this.boss.alive ? this.boss : null, !!this.D.flags.bossDead);
    if (this.arenaOn && this.arenaEnemies && this.arenaEnemies.every((e) => !e.alive)) { this.arenaEnemies = null; this.waveT = 0.9; }
    if (this.waveT > 0) { this.waveT -= dt; if (this.waveT <= 0 && this.arenaOn) this.nextWave(); }
    // exit
    if (g.mode === 'play' && p.pos.z > 87.5) g.exitDungeon();
  }
  playerSpawn(kind) {
    if (kind === 'boss') return { x: 0, z: 12, yaw: Math.PI };
    return { x: 0, z: 84, yaw: Math.PI };
  }
}
