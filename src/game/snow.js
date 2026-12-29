// "La prima neve": Pia's errand after the Mother Tree has bloomed. Three snowdrops made of ice each remember two notes of
// an old song; the six together are the Canto della Neve, which calls winter over the valley and sends it away again.
// In winter: a snowman to build with snowballs that grow as they roll, and a waltz on the ice of Lago Specchio.
// save.flags: snowQuest, frost0..2, snowSeen, winter (it is winter now), manQuest, snowman, iceMedal; save.iceBest.
import * as THREE from 'three';
import { SONGS, wait } from './flute.js';
import { L } from '../world/terrain.js';
import { VLight } from '../engine/vlights.js';
import { noSnow } from '../engine/atmos.js';
import { mulberry32, clamp, damp } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { ICE_Y } from '../world/winter.js';

export const FROST = [[20, -110], [111, -70], [142, 17]]; // by the temple of the woods, on the cliffs, on the far shore of the lake
export const FROST_HINTS = ['Vicino al Tempio delle Radici, nella selva.', 'Tra le Rupi del Vento, a est.', 'Sulla riva lontana del Lago Specchio.'];
export const frostN = (F) => [0, 1, 2].filter((i) => F['frost' + i]).length;
export const MAN = [12.5, 47.5], SIZES = [0.62, 0.45, 0.32];
export const ICE_MEDALS = [0, 60, 42, 31];
const pairOf = (i) => SONGS.snow.notes.slice(i * 2, i * 2 + 2);
// the waltz: a wide eight on the ice, gone through once
const WALTZ = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return [L.lake[0] - 2 + Math.sin(a) * 19, L.lake[1] + Math.sin(a * 2) * 11]; });

const std = (o) => new THREE.MeshStandardMaterial(o);
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };

// a snowdrop of ice: a curved stem, a bell of three long petals hanging from it, two leaves
class FrostBell {
  constructor(game, i) {
    this.game = game; this.id = i; this.alive = true; this.frost = true; const [x, z] = FROST[i], y = game.overworld.terrain.heightAt(x, z);
    this.pos = new THREE.Vector3(x, y, z); this.obj = new THREE.Group(); this.obj.position.copy(this.pos); this.obj.rotation.y = i * 2.1;
    const ice = this.ice = std({ color: '#cfeaff', emissive: '#5aa8e8', emissiveIntensity: 0.35, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.88, side: THREE.DoubleSide });
    const c = new THREE.CatmullRomCurve3([[0, 0, 0], [0.04, 0.5, 0], [0.02, 0.95, 0], [0.2, 1.22, 0], [0.42, 1.12, 0]].map((p) => new THREE.Vector3(...p))); this.obj.add(mesh(new THREE.TubeGeometry(c, 24, 0.028, 7), ice));
    const bell = this.bell = new THREE.Group(); bell.position.set(0.42, 1.12, 0); this.obj.add(bell);
    const petal = new THREE.SphereGeometry(1, 12, 10).scale(0.11, 0.24, 0.045).translate(0, -0.22, 0.075); for (let k = 0; k < 3; k++) { const p = mesh(petal, ice); p.rotation.y = k * 2.094; p.rotation.x = 0; const h = new THREE.Group(); h.rotation.y = k * 2.094; p.rotation.y = 0; p.rotation.x = -0.24; h.add(p); bell.add(h); }
    bell.add(mesh(new THREE.SphereGeometry(0.075, 10, 8), ice, 0, -0.02, 0)); this.heart = mesh(new THREE.SphereGeometry(0.05, 10, 8), std({ color: '#fff6c8', emissive: '#ffe890', emissiveIntensity: 1.6 }), 0, -0.3, 0); bell.add(this.heart);
    for (const s of [-1, 1]) { const g = new THREE.SphereGeometry(1, 10, 8).scale(0.055, 0.42, 0.02).translate(0, 0.4, 0), l = mesh(g, ice, s * 0.03, 0, 0); l.rotation.z = -s * 0.42; l.rotation.y = s * 0.5; this.obj.add(l); }
    const r = mulberry32(i + 5); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28, s = 0.1 + r() * 0.12, o = mesh(new THREE.OctahedronGeometry(s).scale(0.55, 1.7, 0.55), ice, Math.sin(a) * (0.3 + r() * 0.2), s * 0.6, Math.cos(a) * (0.3 + r() * 0.2)); o.rotation.set((r() - 0.5) * 0.7, r() * 3, (r() - 0.5) * 0.7); this.obj.add(o); }
    this.light = new VLight('#9ad4ff', 0, 7); this.light.position.set(0.3, 1, 0.3); this.obj.add(this.light); noSnow(this.obj); this.obj.scale.setScalar(1.15);
    this.t = i * 2; this.ring = 0; this.chime = 1; this.interact = { label: 'Ascolta', range: 2.2, can: () => this.shown, do: () => this.listen() };
  }
  get shown() { const F = this.game.save.flags; return !!F.snowQuest; }
  async listen() {
    const g = this.game, S = g.save, F = S.flags, had = F['frost' + this.id], pair = pairOf(this.id); g.mode = 'cutscene'; g.player.vel.set(0, 0, 0);
    pair.forEach((n, k) => setTimeout(() => { g.audio.fluteNote(n, 0.7); this.ring = 1; g.particles.ring(this.pos.x, this.pos.y + 1, this.pos.z, '#bfe6ff', 1.2 + k, 24); }, k * 620));
    await wait(1500); F['frost' + this.id] = true; const n = frostN(F), names = pair.map((v) => v + 1).join(' e ');
    g.mode = 'dialog'; await g.say([{ s: '', t: `Il bucaneve di ghiaccio oscilla e lascia cadere due note: ${names}.` }]);
    if (!had && n < 3) { g.audio.play('secret'); g.ui.toast(`Note della neve: ${n * 2} su 6`, 2600); }
    if (n === 3 && !S.songs.snow) {
      g.mode = 'cutscene'; S.songs.snow = true; g.audio.melody(SONGS.snow.notes, 0.42); await wait(3000); g.audio.play('fanfare'); g.mode = 'dialog';
      await g.say([{ s: '', t: `Sei note, una dopo l'altra: è il Canto della Neve!\n${SONGS.snow.desc}` }]); g.ui.objective('Suona il Canto della Neve all\'aperto');
    }
    g.mode = 'play'; g.saveGame();
  }
  update(dt) {
    const g = this.game, on = this.shown; this.obj.visible = on; if (!on) { this.light.intensity = 0; return; }
    this.t += dt; this.ring = Math.max(0, this.ring - dt * 0.6); const d = this.pos.distanceTo(g.player.pos), done = g.save.flags['frost' + this.id];
    this.bell.rotation.z = Math.sin(this.t * 1.3) * 0.06 + Math.sin(this.t * 11) * 0.35 * this.ring; this.ice.emissiveIntensity = 0.3 + this.ring * 1.2 + (done ? 0 : 0.15 * Math.sin(this.t * 2)); this.light.intensity = (done ? 0.5 : 1.1) + this.ring * 2;
    if (d < 30 && rate(0.05, dt)) g.particles.emit({ x: this.pos.x + (Math.random() - 0.5) * 1.4, y: this.pos.y + 1.6, z: this.pos.z + (Math.random() - 0.5) * 1.4, count: 1, vy: -0.35, velSpread: 0.15, color: '#e4f4ff', alpha: 0.9, alpha2: 0, size: 0.07, size1: 0.03, life: 2.4 });
    // from a distance it can be heard before it is seen
    if (!done && g.mode === 'play' && d < 45 && (this.chime -= dt) <= 0) { this.chime = 3.6; const vol = 0.5 * (1 - d / 45) + 0.05; pairOf(this.id).forEach((n, k) => setTimeout(() => g.audio.fluteNote(n, 0.5, vol), k * 420)); }
  }
}

function snowGeo(seed) {
  const g = new THREE.SphereGeometry(1, 40, 28), p = g.attributes.position, v = new THREE.Vector3(), r = mulberry32(seed), a = r() * 9;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.022 * Math.sin(v.x * 7 + a) * Math.sin(v.y * 6 + a * 2) + 0.018 * Math.sin(v.z * 9 + v.x * 4 + a)); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j <= 28; j++) { const a = j * 41, b = a + 40, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
const snowMat = () => std({ color: '#eaf1fb', roughness: 0.75, defines: { STANDARD: '', NOSNOW: '' } });

export class Snow {
  constructor(game) { this.game = game; this.balls = 0; this.ball = null; this.man = null; this.manK = 0; this.waltz = null; this.fly = null; }
  get F() { return this.game.save?.flags || {}; }
  get winter() { return this.game.overworld.winter; }
  build(ow) {
    const g = this.game; for (let i = 0; i < 3; i++) ow.staticEntities.push(new FrostBell(g, i));
    const y = ow.terrain.heightAt(MAN[0], MAN[1]), at = new THREE.Vector3(MAN[0], y, MAN[1]);
    // the circle Pia drew in the snow, and the place where the snowman grows
    this.circle = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.42, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#7fa6d8', transparent: true, opacity: 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); this.circle.position.copy(at).setY(y + 0.05); this.circle.visible = false; ow.scene.add(this.circle);
    this.man = new THREE.Group(); this.man.position.copy(at); this.man.rotation.y = -2.4; this.man.visible = false; this.parts = []; const mat = this.mat = snowMat(); let h = -0.17; { const base = mesh(new THREE.SphereGeometry(1, 28, 14).scale(0.9, 0.24, 0.9), mat, 0, -0.15, 0); base.receiveShadow = true; this.man.add(base); }
    SIZES.forEach((s, i) => { const r = s * 0.92; const o = mesh(snowGeo(i + 1), mat, 0, h + r * 0.92, 0); o.scale.setScalar(r); o.receiveShadow = true; h += r * 1.62; this.man.add(o); this.parts.push(o); });
    const hy = this.parts[2].position.y, r2 = SIZES[2] * 0.92, D = this.deco = new THREE.Group(), coal = std({ color: '#1c1a20', roughness: 0.6 }), wood = std({ color: '#5a3c26', roughness: 1 }), red = std({ color: '#c8322e', roughness: 0.85 }), felt = std({ color: '#3a3446', roughness: 0.9 });
    for (const s of [-1, 1]) D.add(mesh(new THREE.SphereGeometry(0.036, 10, 8), coal, s * 0.105, hy + 0.07, r2 * 0.93)); for (let i = -2; i <= 2; i++) D.add(mesh(new THREE.SphereGeometry(0.02, 8, 6), coal, i * 0.05, hy - 0.1 + i * i * 0.012, r2 * 0.93 - Math.abs(i) * 0.008));
    const nose = mesh(new THREE.ConeGeometry(0.045, 0.3, 12).rotateX(Math.PI / 2), std({ color: '#f0802a', roughness: 0.7 }), 0, hy, r2 + 0.13); D.add(nose);
    for (let i = 0; i < 3; i++) { const b = this.parts[1], a = -0.35 + i * 0.35, R = SIZES[1] * 0.92; D.add(mesh(new THREE.SphereGeometry(0.036, 10, 8), coal, 0, b.position.y - Math.sin(a) * R, Math.cos(a) * R)); }
    for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[0, 0, 0], [s * 0.3, 0.1, 0.05], [s * 0.55, 0.32, 0.1]].map((p) => new THREE.Vector3(...p))), arm = mesh(new THREE.TubeGeometry(c, 10, 0.022, 6), wood, s * SIZES[1] * 0.82, this.parts[1].position.y + 0.08, 0); D.add(arm); for (const k of [-0.5, 0.4]) { const t = mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.2, 5).translate(0, 0.1, 0), wood, s * (SIZES[1] * 0.82 + 0.5), this.parts[1].position.y + 0.35, 0.09); t.rotation.z = -s * (0.9 + k); D.add(t); } }
    const scarf = mesh(new THREE.TorusGeometry(r2 * 0.8, 0.065, 10, 30).rotateX(Math.PI / 2), red, 0, hy - r2 * 0.78, 0); D.add(scarf); const tail = mesh(new THREE.BoxGeometry(0.13, 0.42, 0.035), red, 0.14, hy - r2 * 0.78 - 0.2, r2 * 0.92); tail.rotation.set(-0.12, 0, 0.12); D.add(tail);
    const hat = this.hat = new THREE.Group(); hat.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.03, 26), felt), mesh(new THREE.CylinderGeometry(0.2, 0.225, 0.3, 26), felt, 0, 0.16, 0), mesh(new THREE.CylinderGeometry(0.229, 0.229, 0.06, 26), red, 0, 0.05, 0)); hat.position.set(0.02, hy + r2 * 0.86, 0); hat.rotation.z = -0.12; D.add(hat); this.man.add(D); D.visible = false;
    noSnow(this.man); ow.scene.add(this.man); this.col = ow.collision.addCircle(MAN[0], MAN[1], 0.6, y - 1, y + 1.7); this.col.enabled = false;
    // where the ice waltz begins
    const S0 = this.star = new THREE.Group(), gold = std({ color: '#fff2c0', emissive: '#ffd860', emissiveIntensity: 1.1, roughness: 0.3 }); for (let i = 0; i < 6; i++) { const a = new THREE.Group(); a.rotation.z = i * Math.PI / 3; a.add(mesh(new THREE.BoxGeometry(0.05, 0.42, 0.05), gold, 0, 0.21, 0)); for (const s of [-1, 1]) { const b = mesh(new THREE.BoxGeometry(0.035, 0.15, 0.035), gold, s * 0.05, 0.3, 0); b.rotation.z = -s * 0.8; a.add(b); } S0.add(a); } noSnow(S0); S0.position.set(WALTZ[0][0], 1.15, WALTZ[0][1]); S0.visible = false; ow.scene.add(S0);
    this.starL = new VLight('#ffe090', 0, 8); S0.add(this.starL);
    const start = this.start = { pos: new THREE.Vector3(WALTZ[0][0], ICE_Y, WALTZ[0][1]), alive: true, update() {}, interact: { label: 'Pattina', range: 2.6, can: () => this.winter.frozen && !this.waltz && !!g.save.songs.snow, do: () => g.story.waltzOffer() } }; ow.staticEntities.push(start);
    const make = { pos: at, alive: true, update() {}, interact: { label: 'Fai una palla di neve', range: 2.4, can: () => this.building && !this.ball && !this.fly, do: () => this.newBall() } }; ow.staticEntities.push(make);
  }
  get building() { const F = this.F; return !!F.manQuest && !F.snowman && this.winter.k > 0.6; }
  // a save is loaded, or the title comes back: the season of that game, at once
  sync() { const F = this.F, on = !!F.winter; this.drop(); if (this.waltz) this.endWaltz('stop'); if (this.winter.on !== on || Math.abs(this.winter.k - (on ? 1 : 0)) > 0.01) this.winter.set(on, true); }
  drop() { if (this.ball) { this.game.overworld.scene.remove(this.ball.o); this.ball = null; } if (this.fly) { this.game.overworld.scene.remove(this.fly.o); this.fly = null; } this.balls = 0; }

  // the song: winter comes, or goes back to sleep
  async toggle() {
    const g = this.game, F = this.F, W = this.winter, p = g.player, ow = g.overworld;
    if (F.winter) {
      if (W.ice(p.pos.x, p.pos.z)) { g.ui.toast('Meglio tornare a riva prima: sotto i piedi c\'è solo ghiaccio.', 3200); return; }
      F.winter = false; W.rate = 1 / 12; W.set(false); g.audio.play('secret'); this.drop(); if (this.waltz) this.endWaltz('stop'); g.ui.toast('La neve si scioglie e la valle torna verde…', 3000); g.saveGame(); g.updateMusic(true); return;
    }
    g.stagioni.away(); F.winter = true; ow.weather.set('clear', true); W.rate = 1 / 13; W.set(true);
    if (F.snowSeen) { g.ui.toast('Comincia a nevicare…', 2600); g.saveGame(); setTimeout(() => { if (g.mode === 'play' && g.level === ow) g.updateMusic(true); }, 3000); return; }
    F.snowSeen = true; g.audio.stopMusic(1.5);
    await g.cutscene(async () => {
      const V = (x, y, z) => new THREE.Vector3(x, y, z), h = (x, z) => Math.max(ow.terrain.heightAt(x, z), 0); if (ow.sky.isNight || ow.sky.time > 0.7) ow.sky.goTo(0.36, 3);
      g.camRig.setCut(V(p.pos.x + Math.sin(p.yaw) * 4.5 + 1.2, p.pos.y + 1.5, p.pos.z + Math.cos(p.yaw) * 4.5), V(p.pos.x, p.pos.y + 2.3, p.pos.z), 1.1); await wait(3400);
      g.audio.playMusic('snow', 2); g.camRig.setCut(V(4, h(4, 74) + 5, 74), V(-2, h(-2, 38) + 3, 38), 3, { snap: true, drift: V(-0.7, 0.35, -0.9) }); g.ui.toast('La prima neve', 3600); await wait(5200);
      g.camRig.setCut(V(60, 9, 44), V(104, 1, 24), 3, { snap: true, drift: V(0.8, -0.25, -0.5) }); await wait(4200);
      const n = ow.entities.find((e) => e.name === 'Pia' && e.npc); if (n) { const y = n.pos.y; g.camRig.setCut(V(n.pos.x + Math.sin(n.yaw) * 3 + 0.5, y + 1.2, n.pos.z + Math.cos(n.yaw) * 3), V(n.pos.x, y + 0.95, n.pos.z), 3, { snap: true }); if (n.H?.shot) n.H.shot('Cheer', { fade: 0.2 }); await wait(2600); }
    });
    g.ui.objective('Corri da Pia, al villaggio: nevica!'); g.saveGame(); g.updateMusic(true);
  }

  // ---------------------------------------------------------------- the snowman
  newBall() {
    const g = this.game, p = g.player, ow = g.overworld, o = mesh(snowGeo(11 + this.balls), this.mat); o.receiveShadow = true; const a = p.yaw, x = p.pos.x + Math.sin(a) * 0.95, z = p.pos.z + Math.cos(a) * 0.95;
    this.ball = { o, r: 0.2, x, z, vx: 0, vz: 0, y: 0, told: false, trail: 0 }; o.scale.setScalar(0.2); ow.scene.add(o); g.audio.play('step', { s: 'snow', vol: 2 });
    g.ui.toast(['Spingila in giro: più rotola, più cresce! Ne serve una grande.', 'Ora una palla media, per la pancia.', 'Per ultima la testa: basta piccola.'][this.balls], 3600);
  }
  rollBall(dt) {
    const g = this.game, B = this.ball, p = g.player, ow = g.overworld, C = ow.collision, T = ow.terrain, need = SIZES[this.balls];
    const dx = B.x - p.pos.x, dz = B.z - p.pos.z, d = Math.hypot(dx, dz) || 1e-3, reach = B.r * 0.9 + p.radius;
    if (d < reach && Math.abs(p.pos.y - T.heightAt(B.x, B.z)) < 1) { const push = Math.max(0, (p.vel.x * dx + p.vel.z * dz) / d), sp = Math.min(4.6, push * 0.95) + (reach - d) * 5; B.vx = dx / d * sp; B.vz = dz / d * sp; }
    const fr = Math.exp(-2.4 * dt); B.vx *= fr; B.vz *= fr; let nx = B.x + B.vx * dt, nz = B.z + B.vz * dt; const q = C.resolve(nx, nz, B.r * 0.9, T.heightAt(nx, nz), 1, this); nx = q.x; nz = q.z; const h = T.heightAt(nx, nz), h0 = T.heightAt(B.x, B.z), m = Math.hypot(nx - B.x, nz - B.z);
    if (h < 0.25 || Math.abs(h - h0) > 0.9 * Math.max(m, 0.02) || ow.isBlocked(nx, nz)) { B.vx *= -0.3; B.vz *= -0.3; } else if (m > 1e-5) {
      this.ax = this.ax || new THREE.Vector3(); this.qq = this.qq || new THREE.Quaternion(); B.o.quaternion.premultiply(this.qq.setFromAxisAngle(this.ax.set((nz - B.z) / m, 0, -(nx - B.x) / m), m / B.r));
      B.x = nx; B.z = nz; B.r = Math.min(need, B.r + m * 0.034 * (0.75 / Math.max(0.35, B.r))); B.trail += m; if (B.trail > 0.22) { B.trail = 0; this.winter.print(nx, h, nz, Math.atan2(B.vx, B.vz), B.r * 0.55, 0.3); if (Math.random() < 0.6) g.audio.play('step', { s: 'snow', vol: 0.8 }); }
    }
    B.o.scale.setScalar(B.r); B.o.position.set(B.x, T.heightAt(B.x, B.z) + B.r * 0.93, B.z);
    if (B.r >= need && !B.told) { B.told = true; g.audio.play('pickup'); g.particles.magic(B.x, B.o.position.y, B.z, '#e0f0ff', 20); g.ui.toast('È grande abbastanza: portala nel cerchio di Pia!', 2800); }
    if (B.told && Math.hypot(B.x - MAN[0], B.z - MAN[1]) < 1.35 + B.r * 0.4) { this.fly = { o: B.o, from: B.o.position.clone(), s0: B.r, t: 0, i: this.balls }; this.ball = null; g.audio.play('jump'); }
    else if (Math.hypot(B.x - MAN[0], B.z - MAN[1]) > 45) { g.ui.toast('La palla di neve si è sfatta. Fanne un\'altra nel cerchio.', 2800); ow.scene.remove(B.o); this.ball = null; }
  }
  async finishMan() { const g = this.game, F = this.F; if (F.snowman) return; F.snowman = 1; await wait(500); await g.story.snowmanDone(); }

  // ---------------------------------------------------------------- the waltz on the ice
  startWaltz() {
    const g = this.game, ow = g.overworld; this.waltz = { i: 1, t: 0, best: g.save.iceBest || 0 }; g.audio.play('secret'); this.hud();
    if (!this.trail) { this.trail = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.05, 8, 44).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.85, depthWrite: false })); this.next = this.star.clone(); this.next.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.45; } }); this.next.scale.setScalar(0.7); ow.scene.add(this.trail, this.next); }
    g.ui.toast('Pattina da un fiocco d\'oro all\'altro!', 2600);
  }
  endWaltz(why) {
    const g = this.game, w = this.waltz; if (!w) return; this.waltz = null; document.getElementById('rangehud')?.classList.remove('on'); if (this.trail) this.trail.visible = this.next.visible = false;
    if (why === 'done') g.story.waltzResult(w.t); else if (why === 'late') { g.audio.play('error'); g.ui.toast('Il valzer è finito. Il fiocco d\'oro ti aspetta per un altro giro.', 3200); }
  }
  hud() {
    let el = document.getElementById('rangehud'); if (!el) { el = document.createElement('div'); el.id = 'rangehud'; document.body.appendChild(el); } const w = this.waltz; el.classList.add('on');
    const s = `<b>${w.i - 1}</b><span>di ${WALTZ.length} fiocchi</span><i></i><b class="t${w.t > ICE_MEDALS[1] - 8 ? ' low' : ''}">${w.t.toFixed(1).replace('.', ',')}</b><span>s</span>`; if (this.last !== s) el.innerHTML = this.last = s;
  }

  update(dt) {
    const g = this.game, ow = g.overworld, F = this.F, W = this.winter; if (!this.man || g.level !== ow) return; const title = g.mode === 'title', snowy = !title && W.k > 0.6; this.t = (this.t || 0) + dt;
    // snowman: as many balls as are already in place, and all of him once he is finished; he melts with the thaw
    const n = F.snowman ? 3 : this.building ? this.balls : 0, want = !title && n && W.k > 0.05 ? 1 : 0; this.manK = title ? 0 : F.snowman ? clamp((W.k - 0.15) / 0.5, 0, 1) : want;
    this.man.visible = this.manK > 0.02; this.parts.forEach((o, i) => { o.visible = i < n; }); this.deco.visible = F.snowman === 2; const k = this.manK; this.man.scale.set(0.6 + 0.4 * k, Math.max(k, 0.02), 0.6 + 0.4 * k); this.col.enabled = this.man.visible && k > 0.4 && n > 0;
    this.circle.visible = this.building; if (this.building) this.circle.material.opacity = 0.55 + 0.2 * Math.sin(this.t * 3);
    if (this.ball && !this.building) this.drop(); if (this.ball && g.mode === 'play') this.rollBall(dt);
    if (this.fly) {
      const Y = this.fly, to = this.parts[Y.i]; Y.t += dt / 0.6; const q = Math.min(1, Y.t); this.v = this.v || new THREE.Vector3(); this.man.updateMatrixWorld(); this.man.scale.set(1, 1, 1); this.v.copy(to.position).applyQuaternion(this.man.quaternion).add(this.man.position); Y.o.position.lerpVectors(Y.from, this.v, q); Y.o.position.y += Math.sin(q * Math.PI) * 1.1; Y.o.scale.setScalar(Y.s0 + (SIZES[Y.i] * 0.92 - Y.s0) * q);
      if (q >= 1) { ow.scene.remove(Y.o); this.fly = null; this.balls++; g.audio.play('land', { s: 'snow', vol: 1.6 }); g.particles.emit({ x: this.v.x, y: this.v.y, z: this.v.z, count: 24, spread: 0.3, radial: 1.8, vy: 1.4, vyr: 1, color: '#f2f7ff', alpha: 0.9, alpha2: 0, size: 0.12, size1: 0.03, life: 0.7, gravity: 6 }); if (this.balls >= 3) this.finishMan(); }
    }
    // the golden flake on the lake
    const near = W.frozen && !title && !!g.save.songs.snow, w = this.waltz; this.star.visible = near; this.starL.intensity = near ? 1.6 : 0; if (this.trail) this.trail.visible = this.next.visible = !!w;
    if (near) { const a = w ? WALTZ[w.i % WALTZ.length] : WALTZ[0]; this.star.position.set(a[0], 1.15 + Math.sin(this.t * 2) * 0.12, a[1]); this.star.rotation.y = this.t * 1.6; }
    if (w && g.mode === 'play') {
      w.t += dt; const a = WALTZ[w.i % WALTZ.length], b = WALTZ[(w.i + 1) % WALTZ.length], p = g.player.pos; this.trail.position.set(a[0], ICE_Y + 0.06, a[1]); this.next.visible = w.i < WALTZ.length; this.next.position.set(b[0], 1.15, b[1]); this.next.rotation.y = -this.t;
      if (Math.hypot(p.x - a[0], p.z - a[1]) < 1.7) { g.particles.magic(a[0], 1.1, a[1], '#ffe9a0', 22); g.audio.fluteNote([0, 2, 4, 2, 1, 3, 4, 3][w.i % 8], 0.35); w.i++; if (w.i > WALTZ.length) return this.endWaltz('done'); }
      if (w.t > ICE_MEDALS[1] + 12) return this.endWaltz('late'); if (!W.ice(p.x, p.z) && ow.terrain.heightAt(p.x, p.z) > 0.6) return this.endWaltz('late'); this.hud();
    }
    // gliding: a spray of ice behind the feet when turning hard
    const P = g.player; if (snowy && W.ice(P.pos.x, P.pos.z) && P.onGround) { const v = Math.hypot(P.vel.x, P.vel.z); this.turn = damp(this.turn || 0, Math.abs(((P.yaw - (this.py ?? P.yaw) + 9.42) % 6.283) - 3.1416) / Math.max(dt, 1e-3), 8, dt); if (v > 3 && rate(0.25 + Math.min(this.turn, 4) * 0.2, dt)) g.particles.emit({ x: P.pos.x, y: ICE_Y + 0.05, z: P.pos.z, count: 2, spread: 0.12, radial: 0.7, vy: 0.7, vyr: 0.6, vx: P.vel.x * 0.25, vz: P.vel.z * 0.25, color: '#eef6ff', alpha: 0.75, alpha2: 0, size: 0.08, size1: 0.02, life: 0.5, gravity: 5 }); }
    this.py = P.yaw;
  }
}
