// The four seasons as a game. Autumn: a red leaf in full summer flees from tree to tree across the valley, and drops one note at
// each stop; six notes are the Canto delle Foglie. Spring: five sleeping buds on the way to the lake sing, and want to hear it
// back, three notes, then four, five, six: the last round is the Canto dei Boccioli. Played again, each song sends its season home.
// save.season: 'autumn' | 'spring' | null (winter keeps its own flag). flags: leafAt (stops reached), leafMet, autumnSeen, budMet, springSeen.
import * as THREE from 'three';
import { SONGS, wait } from './flute.js';
import { noSnow } from '../engine/atmos.js';
import { damp, lerp } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { glow } from './forge.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const STOPS = [[11, 52.5], [-9, 29], [-1.5, 12], [-4, -34], [29, -43.5], [52, -46.5]];
const COLORS = ['#ff8a8a', '#ffd070', '#8aff8a', '#80d0ff', '#d090ff'];
const SEASONS = {
  autumn: { song: 'leaves', seen: 'autumnSeen', first: 'L\'autunno della valle', on: 'Le foglie cominciano a girare di colore…', off: 'Il vento porta via le ultime foglie. Torna l\'estate.' },
  spring: { song: 'bloom', seen: 'springSeen', first: 'La primavera della valle', on: 'Si aprono i primi fiori…', off: 'I petali volano via tutti insieme. Torna l\'estate.' },
};

function leafMesh() {
  const s = new THREE.Shape(); s.moveTo(0, -0.42); s.lineTo(0.03, -0.2); s.lineTo(0.2, -0.26); s.lineTo(0.17, -0.12); s.lineTo(0.4, -0.02); s.lineTo(0.33, 0.06); s.lineTo(0.38, 0.22); s.lineTo(0.2, 0.17); s.lineTo(0.17, 0.27); s.lineTo(0.08, 0.2); s.lineTo(0, 0.46);
  s.lineTo(-0.08, 0.2); s.lineTo(-0.17, 0.27); s.lineTo(-0.2, 0.17); s.lineTo(-0.38, 0.22); s.lineTo(-0.33, 0.06); s.lineTo(-0.4, -0.02); s.lineTo(-0.17, -0.12); s.lineTo(-0.2, -0.26); s.lineTo(-0.03, -0.2); s.closePath();
  const g = new THREE.ShapeGeometry(s, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.abs(p.getX(i)) * 0.28 - p.getY(i) ** 2 * 0.25); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#e0341c', emissive: '#c01c08', emissiveIntensity: 0.5, roughness: 0.6, side: THREE.DoubleSide }));
}

export class Stagioni {
  constructor(game) { this.game = game; this.t = 0; this.round = null; }
  get F() { return this.game.save?.flags || {}; } get S() { return this.game.save; } get W() { return this.game.overworld.seasons; }
  get leafOn() { const S = this.S; return !!(S && this.F.snowSeen && !S.songs.leaves); }
  get budsOn() { return !!(this.S && this.F.autumnSeen); }
  build(ow) {
    this.ow = ow; const T = ow.terrain, G = this.root = new THREE.Group(); G.name = 'stagioni'; ow.scene.add(G);
    this.leaf = leafMesh(); this.leaf.castShadow = true; this.leaf.scale.setScalar(0.95); this.halo = glow('#ff7030', 2.4, 0.1); this.leaf.add(this.halo); this.leaf.visible = false; G.add(this.leaf); noSnow(this.leaf); this.lp = V(); this.fly = null;
    this.at = STOPS.map(([x, z]) => V(x, Math.max(0, T.heightAt(x, z)) + 1.5, z));
    // the choir: a clearing by the road to the lake where nothing else stands
    let best = null; for (let r = 0; r < 26 && !best; r += 1.5) for (let a = 0; a < 6.28; a += 0.5) { const x = 58 + Math.sin(a) * r, z = 39 + Math.cos(a) * r, h = T.heightAt(x, z); if (h < 1.3 || Math.abs(T.heightAt(x + 3, z) - h) + Math.abs(T.heightAt(x, z + 3) - h) + Math.abs(T.heightAt(x - 3, z) - h) + Math.abs(T.heightAt(x, z - 3) - h) > 1.1) continue; if (ow.collision.near(x, z, 5).some((o) => !o.dynamic && (o.type !== 'c' || Math.hypot(o.x - x, o.z - z) < o.r + 4.6))) continue; best = [x, z]; break; }
    const [cx, cz] = this.C = best || [58, 39]; T.clearGrass(cx, cz, 1.6);
    const green = new THREE.MeshStandardMaterial({ color: '#4f9a3e', roughness: 0.8, side: THREE.DoubleSide }), petal = new THREE.SphereGeometry(1, 14, 10, 0, Math.PI).scale(0.16, 0.36, 0.09).translate(0, 0.32, 0.03);
    this.buds = COLORS.map((color, i) => {
      const a = -0.95 + i * 0.475 + Math.PI, x = cx + Math.sin(a) * 3.1, z = cz + Math.cos(a) * 3.1, y = T.heightAt(x, z), o = new THREE.Group(); o.position.set(x, y, z); o.rotation.y = a + Math.PI; G.add(o); T.clearGrass(x, z, 0.5);
      const c = new THREE.CatmullRomCurve3([V(0, -0.05, 0), V(0.05, 0.3, 0.03), V(-0.02, 0.6, 0.02), V(0, 0.8, 0.06)]), stem = new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.04, 7), green); stem.castShadow = true; o.add(stem);
      for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8).scale(0.13, 0.035, 0.36).translate(0, 0, 0.32), green); l.position.y = 0.08; l.rotation.set(-0.5, s * 1.2 + 0.2, 0); l.castShadow = true; o.add(l); }
      const head = new THREE.Group(); head.position.set(0, 0.78, 0.06); o.add(head); const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.1, roughness: 0.55, side: THREE.DoubleSide }), P = [];
      const cup = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10).scale(1, 0.8, 1), green); cup.position.y = 0.02; head.add(cup);
      for (const [n, k, off] of [[6, 1, 0], [5, 0.78, 0.5]]) for (let j = 0; j < n; j++) { const h = new THREE.Group(), q = new THREE.Mesh(petal, m); h.rotation.y = (j + off) / n * 6.283; q.scale.setScalar(k); q.castShadow = true; h.add(q); head.add(h); P.push([q, k]); }
      const heart = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), new THREE.MeshStandardMaterial({ color: '#fff0b0', emissive: '#ffd860', emissiveIntensity: 0.5 })); heart.position.y = 0.16; head.add(heart); const halo = glow(color, 2.1, 0); halo.position.y = 0.35; head.add(halo);
      noSnow(o); o.visible = false; const B = { i, o, head, m, P, halo, pos: V(x, y, z), open: 0, ring: 0, alive: true, update() {}, interact: { label: 'Tocca il bocciolo', range: 1.75, can: () => this.budsOn && !this.busy, do: () => this.touch(i) } }; ow.staticEntities.push(B); return B;
    });
    this.cy = T.heightAt(cx, cz);
  }
  sync() { const S = this.S; this.round = null; this.busy = false; this.fly = null; this.told = false; this.W.set(S && !S.flags.winter ? S.season || null : null, true); if (S) this.lp.copy(this.at[Math.min(STOPS.length - 1, S.flags.leafAt || 0)]); }
  markers(out) { if (this.leafOn) out.push({ x: this.lp.x, z: this.lp.z, color: '#ff6a3a', shape: 'star' }); if (this.budsOn && !this.S.songs.bloom) out.push({ x: this.C[0], z: this.C[1], color: '#ff9ac0', shape: 'star' }); }
  get music() { return this.W.name; }
  // ---------------------------------------------------------------- the songs
  away() { const S = this.S; if (S.season) { S.season = null; this.W.rate = 1 / 7; this.W.set(null); } }
  async toggle(name) {
    const g = this.game, S = this.S, F = this.F, ow = this.ow, W = this.W, K = SEASONS[name], p = g.player; if (F.winter) { if (ow.winter.ice(p.pos.x, p.pos.z)) { g.ui.toast('Meglio tornare a riva prima: sotto i piedi c\'è solo ghiaccio.', 3200); return; } await g.snow.toggle(); }
    if (S.season === name) { S.season = null; W.rate = 1 / 9; W.set(null); g.audio.play('secret'); g.ui.toast(K.off, 3200); g.saveGame(); g.updateMusic(true); return; }
    S.season = name; W.rate = F[K.seen] ? 1 / 10 : 1 / 9; W.set(name); F.seasons = { ...F.seasons, [name]: true };
    if (F[K.seen]) { g.ui.toast(K.on, 2800); g.saveGame(); g.updateMusic(true); return; }
    F[K.seen] = true; g.audio.stopMusic(1.2); ow.weather.set('clear', true);
    await g.cutscene(async () => {
      const h = (x, z) => Math.max(ow.terrain.heightAt(x, z), 0); if (ow.sky.isNight || ow.sky.time > 0.68 || ow.sky.time < 0.28) ow.sky.goTo(0.4, 3);
      g.camRig.setCut(V(p.pos.x + Math.sin(p.yaw) * 4.5 + 1.2, p.pos.y + 1.4, p.pos.z + Math.cos(p.yaw) * 4.5), V(p.pos.x, p.pos.y + 2.2, p.pos.z), 1.1); await wait(2600);
      g.audio.playMusic(name, 2); g.camRig.setCut(V(-34, h(-34, 22) + 3.4, 22), V(-70, 6, -10), 3, { snap: true, drift: V(-0.5, 0.12, -0.35) }); g.ui.toast(K.first, 4200); await wait(5200);
      g.camRig.setCut(V(52, h(52, 40) + 6, 44), V(104, 4, 14), 3, { snap: true, drift: V(0.7, 0.1, -0.3) }); await wait(4600); g.camRig.setCut(V(4, h(4, 76) + 6, 76), V(-2, h(-2, 38) + 2, 38), 3, { snap: true, drift: V(-0.4, 0.1, -0.7) }); await wait(3800);
    });
    if (name === 'autumn') { g.ui.objective('Qualcosa canta, verso il Lago Specchio'); g.ui.toast('Da est arriva un ronzio leggero, come di voci che dormono…', 5200); } else { g.ui.objective(null); if (F.snowSeen) g.ui.toast('Ora la valle ha tutte e quattro le sue stagioni.', 4600); } g.saveGame();
  }
  async learn(id, text) { const g = this.game, s = SONGS[id]; g.mode = 'cutscene'; g.player.vel.set(0, 0, 0); this.S.songs[id] = true; g.audio.melody(s.notes, 0.42); await wait(2900); g.audio.play('fanfare'); g.mode = 'dialog'; await g.say([{ s: '', t: text }, { s: '', t: `Hai imparato: ${s.name}!\n${s.desc}` }]); g.mode = 'play'; g.ui.objective(`Suona il ${s.name} all'aperto`); g.saveGame(); }
  // ---------------------------------------------------------------- the red leaf
  async caught() {
    const g = this.game, F = this.F, i = F.leafAt || 0, n = SONGS.leaves.notes[i]; g.audio.fluteNote(n, 0.9); g.particles.ring(this.lp.x, this.lp.y, this.lp.z, '#ff8a40', 1.6, 26); for (let k = 0; k < 14; k++) g.particles.emit({ x: this.lp.x, y: this.lp.y, z: this.lp.z, count: 1, velSpread: 2.2, vy: 1, color: '#ff9a40', color2: '#c02a10', size: 0.13, size1: 0.03, life: 1.1, gravity: 2 });
    if (!F.leafMet) { F.leafMet = true; g.ui.toast('Una foglia rossa, in piena estate? E canta! Seguila.', 4200); }
    if (i >= STOPS.length - 1) { F.leafAt = STOPS.length; this.leaf.visible = false; await this.learn('leaves', 'La foglia ti si posa sul palmo, stanca e contenta.\nSei note, una per ogni albero: erano una canzone.'); return; }
    F.leafAt = i + 1; g.ui.toast(`Note della foglia: ${i + 1} su 6`, 1800); const a = this.at[i], b = this.at[i + 1]; this.fly = { a: this.lp.clone(), b, s: 0, len: a.distanceTo(b), v: 0 };
  }
  leafUp(dt) {
    const g = this.game, L = this.leaf, p = g.player.pos, q = this.fly, t = this.t; if (!this.leafOn) { L.visible = false; return; } const d = Math.hypot(p.x - this.lp.x, p.z - this.lp.z); L.visible = d < 130;
    if (q) { // it keeps just ahead: quick when followed closely, and it waits for whoever falls behind
      const want = d > 26 ? 0 : d > 15 ? 4.5 : 8.6; q.v = damp(q.v, want, 3, dt); q.s = Math.min(1, q.s + q.v * dt / q.len); const s = q.s, w = Math.sin(s * Math.PI), nx = (q.b.z - q.a.z) / q.len, nz = -(q.b.x - q.a.x) / q.len, wv = Math.sin(s * q.len * 0.3) * 2.2 * w, x = lerp(q.a.x, q.b.x, s) + nx * wv, z = lerp(q.a.z, q.b.z, s) + nz * wv;
      this.lp.set(x, damp(this.lp.y, Math.max(0, this.ow.terrain.heightAt(x, z)) + 1.7 + Math.sin(t * 2.6) * 0.5 + w * 0.7, 4, dt), z); L.rotation.set(-0.9 + Math.sin(t * 5) * 0.5, L.rotation.y + dt * (1 + q.v * 0.5), Math.sin(t * 3.7) * 0.8); if (d < 60 && rate(0.35, dt)) g.particles.emit({ x, y: this.lp.y, z, count: 1, velSpread: 0.35, vy: -0.2, color: '#ffb060', color2: '#e04010', size: 0.09, size1: 0, life: 1.3 }); if (s >= 1) this.fly = null;
    } else { const i = this.F.leafAt || 0, a = this.at[i]; this.lp.x = damp(this.lp.x, a.x, 5, dt); this.lp.z = damp(this.lp.z, a.z, 5, dt); this.lp.y = damp(this.lp.y, a.y + Math.sin(t * 1.7) * 0.18, 5, dt); L.rotation.set(-0.5 + Math.sin(t * 1.3) * 0.25, t * 0.7, Math.sin(t * 1.9) * 0.3); if (g.mode === 'play' && d < 2.3 && Math.abs(p.y + 1 - this.lp.y) < 2.6 && !g.festa?.on) this.caught(); else if (!this.F.leafMet && d < 24 && !this.told && g.mode === 'play') { this.told = true; g.ui.toast('C\'è una foglia rossa che non vuole posarsi…', 3600); } }
    L.position.copy(this.lp); this.halo.material.opacity = 0.13 + Math.sin(t * 3) * 0.04;
  }
  // ---------------------------------------------------------------- the choir of the buds
  sing(i, vol = 0.8) { const g = this.game, B = this.buds[i]; g.audio.fluteNote(i, 0.7, vol); B.ring = 1; g.particles.ring(B.pos.x, B.pos.y + 1.1, B.pos.z, COLORS[i], 0.9, 16); }
  async play(n) { const g = this.game, R = this.round, id = (this.runId = (this.runId || 0) + 1); this.busy = true; await wait(700); for (const i of SONGS.bloom.notes.slice(0, n)) { if (this.runId !== id || g.level !== this.ow) break; this.sing(i); await wait(560); } if (this.runId === id) { this.busy = false; if (R) R.k = 0; } }
  async touch(i) {
    const g = this.game, S = this.S, F = this.F; if (S.songs.bloom) { this.sing(i); return; }
    if (!this.round) { this.round = { n: 3, k: 0 }; this.sing(i, 0.4); if (!F.budMet) { F.budMet = true; await g.say([{ s: '', t: 'Cinque boccioli chiusi, con gli occhi stretti stretti.\nCantano nel sonno: forse, se rispondi, si svegliano.' }]); } g.ui.toast('Ascolta, poi tocca i boccioli nello stesso ordine.', 3600); return this.play(3); }
    const R = this.round, want = SONGS.bloom.notes[R.k]; this.sing(i);
    if (i !== want) { this.busy = true; await wait(350); g.audio.play('denied'); for (const B of this.buds) B.open = Math.max(0, B.open - 0.5); g.ui.toast('I boccioli si richiudono, imbronciati. Ancora una volta…', 2600); await wait(700); return this.play(R.n); }
    if (++R.k < R.n) return; R.n++; g.audio.play('secret', { vol: 0.5 }); if (R.n <= 6) { g.ui.toast(`Si stanno svegliando: ${R.n - 1} note su 6`, 2200); this.busy = true; await wait(500); return this.play(R.n); }
    this.busy = true; this.round = null; S.songs.bloom = true; const [x, z] = this.C; for (let k = 0; k < 60; k++) g.particles.emit({ x: x + (Math.random() - 0.5) * 6, y: this.cy + 0.6, z: z + (Math.random() - 0.5) * 6, count: 1, vy: 2.4, velSpread: 1.4, color: '#ffc0d8', color2: '#ffffff', size: 0.14, size1: 0.04, life: 2.2, gravity: 0.8 }); await this.learn('bloom', 'I boccioli si aprono tutti insieme e si guardano intorno.\n«Già ora di alzarsi?» sembrano dire. Poi ti sorridono.'); this.busy = false;
  }
  budsUp(dt) {
    const g = this.game, on = this.budsOn, p = g.player.pos, d = Math.hypot(p.x - this.C[0], p.z - this.C[1]), awake = !!this.S.songs.bloom, R = this.round; for (const B of this.buds) { B.o.visible = on && d < 110; if (!B.o.visible) continue; B.ring = Math.max(0, B.ring - dt * 1.7); const base = awake ? 0.85 : R ? (R.n - 3) * 0.16 : 0; B.open = damp(B.open, Math.max(base, B.ring > 0.25 ? 0.75 : 0), 7, dt); const k = B.open; for (const [q, s] of B.P) q.rotation.x = lerp(0.02, s < 1 ? 0.62 : 1.05, k) + (s < 1 ? 0 : 0.05); B.m.emissiveIntensity = 0.12 + B.ring * 1.3; B.halo.material.opacity = B.ring * 0.7 + (awake ? 0.08 : 0); B.head.rotation.set(Math.sin(this.t * 1.1 + B.i) * 0.07 + (awake || k > 0.3 ? -0.1 : 0.42) * (1 - B.ring * 0.5), 0, Math.sin(this.t * 0.9 + B.i * 1.7) * 0.09); }
    // nobody bothers the choir: whoever wanders in is walked out again, gently
    if (on && d < 40) for (const e of g.level.entities) if (e.bestiaryId && e.alive && e.pos) { const ex = e.pos.x - this.C[0], ez = e.pos.z - this.C[1], q = Math.hypot(ex, ez); if (q < 11) { e.pos.x += ex / (q || 1) * dt * 7; e.pos.z += ez / (q || 1) * dt * 7; } }
    if (!on) return; if (R && d > 15) { this.round = null; this.runId = (this.runId || 0) + 1; this.busy = false; g.ui.toast('I boccioli si riaddormentano.', 2400); }
    // from the road one hears them humming
    if (!awake && !R && !this.busy && g.mode === 'play' && d < 42 && (this.hum = (this.hum || 2) - dt) <= 0) { this.hum = 5; const v = 0.3 * (1 - d / 42) + 0.04; SONGS.bloom.notes.slice(0, 3).forEach((n, k) => setTimeout(() => { if (g.level === this.ow && !this.round) { g.audio.fluteNote(n, 0.5, v); this.buds[n].ring = Math.max(this.buds[n].ring, 0.45); } }, k * 480)); }
  }
  update(dt) { const g = this.game; if (!this.root || !g.save || g.level !== this.ow) return; this.t += dt; this.leafUp(dt); this.budsUp(dt); }
}
