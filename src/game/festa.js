// La Festa delle Lanterne: after the third chapter the village lights up for a night. Paper lanterns between the poles,
// a bonfire, a drum that starts the Dance of the Valley (four lanes, on the beat of the music), then the lanterns
// go up to the sky. save.flags.festa: 1 the night of the party, 2 afterwards (the lanterns stay, lit every night).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { VLight } from '../engine/vlights.js';
import { mulberry32, clamp, lerp } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { seq, TRACKS } from '../engine/audio.js';
import { wait } from './flute.js';

const C = [0, 40], POLES = 10, R = 12.6, DRUM = [-4.6, 36.2], FIRE = [-0.6, 43.2], HUES = ['#ff7a3a', '#ffb52e', '#ff5a5a', '#ffd870', '#f08ad0', '#7ad0e8'];
// where everybody stands on the night of the party: name → [x, z]
const SPOTS = { 'Maestra Orla': [-4.4, 44.6], Pia: [1.9, 45.6], Bruno: [3.4, 43.2], Tomas: [2.6, 40.6], Lena: [-3.8, 41.2], Gino: [-2.2, 46.4], Marta: [0.6, 39.3], Corrado: [-1.8, 39.2] };
export const LANES = [['KeyA', 'ArrowLeft'], ['KeyS', 'ArrowDown'], ['KeyW', 'ArrowUp'], ['KeyD', 'ArrowRight']];
export const DANCE_MEDALS = [0, 0.55, 0.75, 0.92]; // share of the points
const LEAD_IN = 4, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();

// a paper lantern: ribbed oval with two dark caps; vertex colour 1 = paper, dark = wood
export function lanternGeo(k = 1, seg = 14) {
  const pts = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; pts.push(new THREE.Vector2((0.05 + Math.sin(a) * 0.17 + (i % 2 ? 0.008 : 0)) * k, -Math.cos(a) * 0.2 * k)); }
  const shade = (g, k) => { const P = g.attributes.position, A = g.attributes.color; for (let i = 0; i < P.count; i++) { const y = P.getY(i) / (0.2 * k), v = 0.62 + 0.55 * (1 - y * y) - (Math.round((y + 1) * 5) % 2 ? 0.1 : 0); A.setXYZ(i, v, v, v); } return g; };
  const paint = (g, c) => { const n = g.attributes.position.count, A = new Float32Array(n * 3).fill(c); g.setAttribute('color', new THREE.BufferAttribute(A, 3)); return g.index ? g.toNonIndexed() : g; };
  return mergeGeometries([shade(paint(new THREE.LatheGeometry(pts, seg), 1), k), paint(new THREE.CylinderGeometry(0.07 * k, 0.07 * k, 0.035 * k, 10).translate(0, 0.205 * k, 0), 0.1), paint(new THREE.CylinderGeometry(0.06 * k, 0.06 * k, 0.03 * k, 10).translate(0, -0.205 * k, 0), 0.1)]);
}
const paper = () => new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: true });

export class Festa {
  constructor(game) { this.game = game; this.k = 0; this.dance = null; this.sky = null; this.rockets = []; this.show = 0; this.saved = null; this.interact = { label: 'Balla', range: 2.3, can: () => this.lit && !this.dance, do: () => game.story.danceOffer() }; }
  get F() { return this.game.save?.flags || {}; }
  get on() { return this.F.festa === 1; }
  get lit() { return !!this.F.festa && this.k > 0.5; }
  build() {
    const g = this.game, ow = g.overworld, T = ow.terrain, rnd = mulberry32(77), root = this.root = new THREE.Group(); root.name = 'festa'; ow.scene.add(root);
    const wood = new THREE.MeshStandardMaterial({ color: '#6a4a2e', roughness: 0.9 }), rope = new THREE.MeshStandardMaterial({ color: '#3a2c20', roughness: 1 }), tops = [], wg = [], rg = []; this.cols = [];
    for (let i = 0; i < POLES; i++) {
      const a = (i + 0.5) / POLES * Math.PI * 2, x = C[0] + Math.sin(a) * R, z = C[1] + Math.cos(a) * R, y = T.heightAt(x, z);
      wg.push(new THREE.CylinderGeometry(0.06, 0.09, 5, 8).translate(x, y + 2.4, z), new THREE.SphereGeometry(0.12, 10, 8).translate(x, y + 4.95, z)); tops.push(new THREE.Vector3(x, y + 4.75, z)); this.cols.push(ow.collision.addCircle(x, z, 0.14, y - 1, y + 5));
    }
    const lamps = [], line = (a, b, sag, n) => { const c = a.clone().lerp(b, 0.5); c.y -= sag * 2; const q = new THREE.QuadraticBezierCurve3(a, c, b); rg.push(new THREE.TubeGeometry(q, 14, 0.012, 4)); for (let i = 1; i <= n; i++) { const p = q.getPoint(i / (n + 1)); lamps.push({ p, k: 0.8 + rnd() * 0.45, c: HUES[Math.floor(rnd() * HUES.length)], ph: rnd() * 6 }); } };
    for (let i = 0; i < POLES; i++) line(tops[i], tops[(i + 1) % POLES], 0.5, 4); for (let i = 0; i < POLES / 2; i++) if (i !== 2) line(tops[i], tops[i + POLES / 2], 0.75, 9);
    const W = new THREE.Mesh(mergeGeometries(wg), wood); W.castShadow = true; root.add(W, new THREE.Mesh(mergeGeometries(rg), rope));
    this.lamps = lamps; this.im = new THREE.InstancedMesh(lanternGeo(), paper(), lamps.length); this.im.frustumCulled = false; root.add(this.im); this.tint = lamps.map((l) => new THREE.Color(l.c)); this.place(0);
    // the drum: a wide barrel on a stand, a skin on top, two sticks
    const dx = DRUM[0], dz = DRUM[1], dy = T.heightAt(dx, dz), D = this.drum = new THREE.Group(); D.position.set(dx, dy, dz);
    const red = new THREE.MeshStandardMaterial({ color: '#a8322a', roughness: 0.6 }), skin = new THREE.MeshStandardMaterial({ color: '#f0e0c0', roughness: 0.8 }), gold = new THREE.MeshStandardMaterial({ color: '#d8a83a', roughness: 0.35, metalness: 0.7 });
    const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; D.add(o); return o; };
    add(new THREE.LatheGeometry([[0.44, 0], [0.54, 0.16], [0.57, 0.35], [0.54, 0.54], [0.44, 0.7]].map((q) => new THREE.Vector2(...q)), 28), red, 0, 0.32, 0); this.skin = add(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 28), skin, 0, 1.03, 0);
    for (const y of [0.38, 0.98]) { const t = add(new THREE.TorusGeometry(0.47, 0.03, 8, 30), gold, 0, y, 0); t.rotation.x = Math.PI / 2; } for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; add(new THREE.CylinderGeometry(0.045, 0.055, 0.5, 8), wood, Math.sin(a) * 0.42, 0.22, Math.cos(a) * 0.42); }
    this.sticks = [-1, 1].map((s) => { const o = add(new THREE.CylinderGeometry(0.018, 0.026, 0.55, 8).translate(0, 0.1, 0), wood, s * 0.13, 1.14, 0.1); o.rotation.set(1.2, 0, s * 0.35); return o; }); root.add(D); this.cols.push(ow.collision.addCircle(dx, dz, 0.55, dy - 1, dy + 1.3));
    this.ent = { pos: new THREE.Vector3(dx, dy, dz), alive: true, interact: this.interact, update() {}, marker: () => this.on && !this.F.danced }; ow.staticEntities.push(this.ent); if (!ow.entities.includes(this.ent)) ow.entities.push(this.ent);
    // the bonfire, only for the party
    const fy = this.fy = T.heightAt(FIRE[0], FIRE[1]), B = this.bonfire = new THREE.Group(); B.position.set(FIRE[0], fy, FIRE[1]); const sg = [], lg = [];
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; sg.push(new THREE.DodecahedronGeometry(0.17 + rnd() * 0.05, 0).scale(1, 0.7, 1).translate(Math.sin(a) * 0.78, 0.07, Math.cos(a) * 0.78)); } for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; lg.push(new THREE.CylinderGeometry(0.06, 0.08, 1.25, 7).translate(0, 0.55, 0).rotateX(0.55).translate(0, 0, -0.42).rotateY(a)); }
    const logs = new THREE.Mesh(mergeGeometries(lg), new THREE.MeshStandardMaterial({ color: '#4a3020', roughness: 1, emissive: '#ff5a10', emissiveIntensity: 0.25 })); logs.castShadow = true; B.add(new THREE.Mesh(mergeGeometries(sg), new THREE.MeshStandardMaterial({ color: '#7c7870', roughness: 1 })), logs); root.add(B); this.fireCol = ow.collision.addCircle(FIRE[0], FIRE[1], 0.95, fy - 1, fy + 1.5);
    this.lights = [new VLight('#ff9a48', 0, 17, 1.5), new VLight('#ffb870', 0, 15, 1.6)]; this.lights[0].position.set(FIRE[0], fy + 1.5, FIRE[1]); this.lights[1].position.set(2, fy + 4, 35); root.add(...this.lights);
  }
  place(t) { for (const [i, l] of this.lamps.entries()) { E.set(Math.sin(t * 1.1 + l.ph) * 0.09, l.ph, Math.sin(t * 0.8 + l.ph * 2) * 0.09); M4.compose(V.copy(l.p).setY(l.p.y - 0.25 * l.k), Q.setFromEuler(E), S.setScalar(l.k)); this.im.setMatrixAt(i, M4); this.im.setColorAt(i, (this.tc ||= new THREE.Color()).copy(this.tint[i]).multiplyScalar(0.32 + this.k * (0.78 + Math.sin(t * 3 + l.ph) * 0.12))); } this.im.instanceMatrix.needsUpdate = true; if (this.im.instanceColor) this.im.instanceColor.needsUpdate = true; }
  npcs() { return this.game.overworld.entities.filter((e) => e.npc && SPOTS[e.name]); }
  // everybody to the square, and back home when the night is over
  gather() {
    if (this.saved) return; const T = this.game.overworld.terrain; this.saved = [];
    for (const n of this.npcs()) { this.saved.push([n, n.pos.clone(), n.baseYaw, n.path, n.pathI]); const [x, z] = SPOTS[n.name]; n.pos.set(x, T.heightAt(x, z), z); n.path = null; n.baseYaw = n.yaw = Math.atan2(FIRE[0] - x, FIRE[1] - z); n.obj.position.copy(n.pos); n.collider.x = x; n.collider.z = z; }
  }
  scatter() { if (!this.saved) return; for (const [n, p, y, path, i] of this.saved) { n.pos.copy(p); n.baseYaw = n.yaw = y; n.path = path; n.pathI = i; n.obj.position.copy(p); n.collider.x = p.x; n.collider.z = p.z; } this.saved = null; }
  update(dt) {
    const g = this.game, ow = g.overworld, want = !!this.F.festa && g.mode !== 'title' && !g.silence.on; if (g.level !== ow) { if (this.dance) this.stop(); return; }
    if (want && !this.root) this.build(); if (!this.root) return;
    if (this.root.visible !== want) { this.root.visible = want; for (const c of this.cols) c.enabled = want; }
    const party = want && this.on; if (party) { this.gather(); if (!ow.sky.transition && !(ow.sky.time > 0.8 && ow.sky.time < 0.93)) ow.sky.time = 0.85; ow.sky.time = Math.min(ow.sky.time, 0.9); } else this.scatter();
    this.bonfire.visible = party; this.fireCol.enabled = party; if (!want) { this.k = 0; for (const l of this.lights) l.intensity = 0; return; }
    const night = ow.sky.isNight || ow.sky.time > 0.74 ? 1 : 0; this.k += clamp(night - this.k, -dt * 0.7, dt * 0.7); const p = g.player.pos, near = Math.hypot(p.x - C[0], p.z - C[1]) < 75; if (near) this.place(g.time);
    this.lights[0].intensity = party ? 15 * this.k * (0.9 + Math.sin(g.time * 13) * 0.05 + Math.sin(g.time * 7.3) * 0.06) : 0; this.lights[1].intensity = 9 * this.k;
    if (party && near) { const P = g.particles; for (let i = 0; i < 2; i++) if (rate(0.85, dt)) P.fire(FIRE[0] + (Math.random() - 0.5) * 0.55, this.fy + 0.3 + Math.random() * 0.4, FIRE[1] + (Math.random() - 0.5) * 0.55, 2.1); if (rate(0.12, dt)) P.emit({ x: FIRE[0], y: this.fy + 1.2, z: FIRE[1], count: 1, spread: 0.4, velSpread: 0.5, vy: 2.2, color: '#ffc060', color2: '#ff5010', size: 0.07, size1: 0, life: 2.2, gravity: -0.4 }); }
    // the village dances: a hop and a sway on the beat
    if (this.saved && (this.dance || this.show > 0 || g.mode === 'play')) { const b = this.beat(), amp = this.dance || this.show > 0 ? 1 : 0.45; this.saved.forEach(([n], i) => { if (n.talking) return; const f = b + i * 0.13; n.obj.position.y = n.pos.y + Math.abs(Math.sin(f * Math.PI)) * 0.13 * amp; n.obj.rotation.y = n.yaw + Math.sin(f * Math.PI * 0.5) * 0.5 * amp; }); }
    if (this.dance) this.runDance(dt); this.runSky(dt); this.pet(dt);
  }
  beat() { const a = this.game.audio, tr = a.track; if (this.dance) return this.dance.b; return tr && tr.name === 'festa' && a.ctx ? (a.ctx.currentTime - tr.start) / tr.spb : this.game.time * 2; }

  // ---------------------------------------------------------------- the dance
  chart() {
    const N = seq(TRACKS.festa.lead).ev, out = []; let last = 1, prev = N[0].n[0];
    for (const e of N) { if (e.d < 0.5 || !e.n.length) continue; if (out.length && e.t - out[out.length - 1].b < 0.99) { prev = e.n[0]; continue; } const n = e.n[0], s = Math.sign(n - prev), j = Math.abs(n - prev) > 4 ? 2 : 1; last = s ? (last + s * j + 4) % 4 : last; prev = n; out.push({ b: e.t, lane: last, hit: 0 }); }
    return out;
  }
  start() {
    const g = this.game, p = g.player, a = g.audio, T = g.overworld.terrain; p.setLock(null); p.setPos(-0.4, T.heightAt(-0.4, 40.9), 40.9, 0); p.vel.set(0, 0, 0); this.spin = 0;
    const notes = this.chart(), end = TRACKS.festa.bpm ? seq(TRACKS.festa.lead).len : 64; this.dance = { b: -LEAD_IN, notes, end, pts: 0, combo: 0, best: 0, ok: 0, top: 0, miss: 0, flash: [0, 0, 0, 0], hop: 0, word: '', wordT: 0 };
    g.mode = 'dance'; p.state = 'cutscene'; a.restartTrack('festa', LEAD_IN * 60 / TRACKS.festa.bpm); document.body.classList.add('dancing'); this.ui(true); g.ui.prompt(null); g.input.clearAll();
  }
  runDance(dt) {
    const g = this.game, d = this.dance, inp = g.input, a = g.audio, spb = 60 / TRACKS.festa.bpm, p = g.player; if (g.mode !== 'dance') return;
    d.b += dt / spb; const tr = a.track; if (!this.free && a.ctx && a.ctx.state === 'running' && tr && tr.name === 'festa') { const real = (a.ctx.currentTime - tr.start) / tr.spb; d.b = Math.abs(real - d.b) > 0.5 ? real : lerp(d.b, real, Math.min(1, dt * 6)); }
    if (inp.hit('Escape')) return this.finish(true);
    for (const [i, keys] of LANES.entries()) { d.flash[i] = Math.max(0, d.flash[i] - dt * 4); if (keys.some((k) => inp.hit(k)) || this.tapped === i) { this.tapped = -1; this.press(i); } }
    for (const n of d.notes) if (!n.hit && d.b - n.b > 0.4) { n.hit = -1; d.miss++; d.combo = 0; this.say('Mancata', '#ff9a8a'); }
    d.hop = Math.max(0, d.hop - dt * 3.6); d.wordT -= dt; p.obj.position.y = p.pos.y + Math.sin(d.hop * Math.PI) * 0.32; this.spin += (this.spinTo || 0) * Math.min(1, dt * 9); this.spinTo = (this.spinTo || 0) * (1 - Math.min(1, dt * 9)); p.obj.rotation.y = this.spin + Math.sin(d.b * Math.PI * 0.5) * 0.35;
    const h = d.b * 0.045 + 2.6, q = p.pos; g.camRig.setCut(V.set(q.x + Math.sin(h) * 6.4, q.y + 2.7, q.z + Math.cos(h) * 6.4).clone(), new THREE.Vector3(q.x, q.y + 1.5, q.z), 0, { snap: true });
    for (const [i, s] of this.sticks.entries()) s.rotation.x = 1.2 - Math.max(0, Math.sin((d.b + i * 0.5) * Math.PI * 2)) * 0.8; this.draw(); if (d.b > d.end + 1.5) this.finish();
  }
  press(lane) {
    const d = this.dance, g = this.game; d.flash[lane] = 1; let n = null; for (const x of d.notes) if (!x.hit && x.lane === lane && Math.abs(x.b - d.b) < 0.4 && (!n || Math.abs(x.b - d.b) < Math.abs(n.b - d.b))) n = x;
    if (!n) { d.combo = 0; return; } const e = Math.abs(n.b - d.b), top = e < 0.19; n.hit = top ? 2 : 1; d.pts += n.hit; d[top ? 'top' : 'ok']++; d.combo++; d.best = Math.max(d.best, d.combo); this.say(top ? 'Perfetto!' : 'Bene', top ? '#ffe27a' : '#a8e8ff');
    d.hop = 1; this.spinTo = [1.57, 0, 0, -1.57][lane]; if (d.combo % 8 === 0) { this.spinTo = Math.PI * 2; g.audio.play('gem', { pitch: 1.2, vol: 0.5 }); const q = g.player.pos; g.particles.ring(q.x, q.y + 0.2, q.z, HUES[(d.combo / 8) % HUES.length], 1.6, 24); }
  }
  say(t, c) { const d = this.dance; d.word = t; d.wc = c; d.wordT = 0.6; }
  stop() { this.dance = null; document.body.classList.remove('dancing'); this.ui(false); const p = this.game.player; if (p.state === 'cutscene') p.state = 'normal'; this.game.camRig.clearCut(); }
  async finish(quit = false) {
    const g = this.game, d = this.dance, max = d.notes.length * 2, k = d.pts / max; this.stop(); g.mode = 'play'; g.camRig.snapBehind(g.player); g.input.clearAll(); if (quit) return;
    await g.story.danceResult({ share: k, medal: k >= DANCE_MEDALS[3] ? 3 : k >= DANCE_MEDALS[2] ? 2 : k >= DANCE_MEDALS[1] ? 1 : 0, best: d.best, top: d.top, ok: d.ok, miss: d.miss, n: d.notes.length });
  }
  ui(on) {
    let c = document.getElementById('danceui'); if (!c) { c = document.createElement('canvas'); c.id = 'danceui'; c.width = 760; c.height = 640; document.body.appendChild(c); c.addEventListener('pointerdown', (e) => { const r = c.getBoundingClientRect(); this.tapped = clamp(Math.floor(((e.clientX - r.left) / r.width * 760 - 60) / 160), 0, 3); }); }
    c.classList.toggle('on', on); this.cx = c.getContext('2d'); if (on) this.draw();
  }
  draw() {
    const c = this.cx, d = this.dance, cols = ['#ff7a6a', '#6ad0ff', '#ffd45a', '#8fe07a'], glyph = [Math.PI, Math.PI / 2, -Math.PI / 2, 0], hy = 520, sp = 118; c.clearRect(0, 0, 760, 640);
    const gr = c.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, 'rgba(14,10,24,0)'); gr.addColorStop(0.3, 'rgba(14,10,24,.62)'); gr.addColorStop(1, 'rgba(14,10,24,.8)'); c.fillStyle = gr; c.fillRect(60, 0, 640, 640);
    const arrow = (x, y, a, s, f, st) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(s, 0); c.lineTo(-s * 0.1, -s * 0.9); c.lineTo(-s * 0.1, -s * 0.38); c.lineTo(-s * 0.9, -s * 0.38); c.lineTo(-s * 0.9, s * 0.38); c.lineTo(-s * 0.1, s * 0.38); c.lineTo(-s * 0.1, s * 0.9); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = 5; c.lineJoin = 'round'; c.stroke(); } c.restore(); };
    c.strokeStyle = 'rgba(255,225,160,.16)'; c.lineWidth = 2; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(60 + i * 160, 40); c.lineTo(60 + i * 160, 640); c.stroke(); }
    for (let b = Math.ceil(d.b); b < d.b + 5; b++) { const y = hy - (b - d.b) * sp; c.globalAlpha = 0.25; c.beginPath(); c.moveTo(60, y); c.lineTo(700, y); c.stroke(); c.globalAlpha = 1; }
    for (let i = 0; i < 4; i++) { const x = 140 + i * 160; if (d.flash[i] > 0) { c.globalAlpha = d.flash[i] * 0.3; c.fillStyle = cols[i]; c.fillRect(60 + i * 160, 40, 160, 600); c.globalAlpha = 1; } arrow(x, hy, glyph[i], 44, 'rgba(0,0,0,.35)', d.flash[i] > 0 ? '#fff' : 'rgba(255,240,210,.65)'); }
    for (const n of d.notes) { const u = n.b - d.b; if (u > 4.6 || u < -0.5 || n.hit > 0) continue; c.globalAlpha = n.hit < 0 ? 0.25 : clamp((4.6 - u) * 1.5, 0, 1); arrow(140 + n.lane * 160, hy - u * sp, glyph[n.lane], 42, cols[n.lane], 'rgba(255,255,255,.85)'); c.globalAlpha = 1; }
    c.textAlign = 'center'; if (d.b < 0) { c.fillStyle = '#ffe2a0'; c.font = '700 110px "Marcellus SC",Cinzel,serif'; c.fillText(String(Math.min(LEAD_IN, Math.ceil(-d.b))), 380, 300); } else if (d.wordT > 0) { c.globalAlpha = Math.min(1, d.wordT * 3); c.fillStyle = d.wc; c.font = '700 54px Nunito,sans-serif'; c.fillText(d.word, 380, 420); c.globalAlpha = 1; }
    if (d.combo > 3) { c.fillStyle = '#fff'; c.font = '800 34px Nunito,sans-serif'; c.fillText(d.combo + ' di fila', 380, 612); }
  }

  // ---------------------------------------------------------------- lanterns to the sky, and fireworks
  release() {
    const g = this.game, n = 170, rnd = mulberry32(5); if (!this.sky) { this.sky = new THREE.InstancedMesh(lanternGeo(1.9), paper(), n); this.sky.frustumCulled = false; g.overworld.scene.add(this.sky); }
    this.sky.visible = true; this.fly = Array.from({ length: n }, (_, i) => { const a = rnd() * 6.283, r = i < 9 ? 1.5 + rnd() * 3 : 4 + Math.sqrt(rnd()) * 60; return { x: C[0] + Math.sin(a) * r, z: C[1] + Math.cos(a) * r, y: this.fy + 1.4, d: i < 9 ? rnd() : rnd() * 9, v: 1.5 + rnd() * 1.3, ph: rnd() * 6, c: new THREE.Color(HUES[Math.floor(rnd() * 4)]) }; }); this.flyT = 0; this.show = 60;
  }
  runSky(dt) {
    const g = this.game; if (this.fly) {
      this.flyT += dt; const t = this.flyT; for (const [i, l] of this.fly.entries()) { const u = Math.max(0, t - l.d), y = l.y + l.v * u + u * u * 0.02, k = clamp(u * 1.5, 0, 1) * clamp((95 - y) / 25, 0, 1); E.set(Math.sin(t + l.ph) * 0.08, l.ph, Math.cos(t * 0.8 + l.ph) * 0.08); M4.compose(V.set(l.x + Math.sin(t * 0.3 + l.ph) * 1.3 + u * 0.28, y, l.z + Math.cos(t * 0.24 + l.ph) * 1.3), Q.setFromEuler(E), S.setScalar(Math.max(k, 0.0001))); this.sky.setMatrixAt(i, M4); this.sky.setColorAt(i, (this.tc ||= new THREE.Color()).copy(l.c).multiplyScalar(1.15 + Math.sin(t * 4 + l.ph) * 0.2)); }
      this.sky.instanceMatrix.needsUpdate = true; this.sky.instanceColor.needsUpdate = true; if (t > 70) { this.fly = null; this.sky.visible = false; }
    }
    if (this.show > 0) { this.show -= dt; if (this.show > 4 && this.flyT > 9 && rate(0.022, dt)) this.rocket(); }
    for (const r of this.rockets) { r.t += dt; const P = g.particles; if (r.t < r.up) { r.y += r.v * dt; P.emit({ x: r.x, y: r.y, z: r.z, count: 2, spread: 0.1, velSpread: 0.3, vy: -2, color: '#ffe0a0', color2: '#ff8030', size: 0.35, size1: 0, life: 0.5 }); } else { r.done = true; this.burst(r); } } if (this.rockets.length) this.rockets = this.rockets.filter((r) => !r.done);
  }
  rocket() { const a = Math.random() * 6.283, r = 26 + Math.random() * 26; this.rockets.push({ x: C[0] + Math.sin(a) * r, z: C[1] + Math.cos(a) * r, y: this.fy + 2, v: 24 + Math.random() * 6, up: 1.25, t: 0, c: HUES[Math.floor(Math.random() * HUES.length)] }); this.game.audio.play('rocket', { vol: 0.5 }); }
  burst(r) {
    const P = this.game.particles, soft = this.game.settings.flashes === 'soft', n = soft ? 50 : 110, c2 = HUES[Math.floor(Math.random() * HUES.length)];
    for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, s = Math.sqrt(1 - u * u), v = (i % 3 ? 11 : 7) * (0.92 + Math.random() * 0.12); P.emit({ x: r.x, y: r.y, z: r.z, vx: Math.cos(a) * s * v, vy: u * v, vz: Math.sin(a) * s * v, count: 1, spread: 0, velSpread: 0, color: i % 3 ? r.c : '#ffffff', color2: i % 3 ? c2 : r.c, size: 1.35, size1: 0.15, life: 1.6 + Math.random() * 0.7, drag: 1.5, gravity: 2.6 }); } this.game.audio.play('firework', { vol: 0.55 });
  }

  // ---------------------------------------------------------------- the little lantern that follows Arin at night
  pet(dt) {
    const g = this.game, ow = g.overworld, p = g.player, has = !!g.save.items.lantern; if (!has) { if (this.pal) this.pal.visible = false; return; }
    if (!this.pal) { const o = this.pal = new THREE.Group(), m = new THREE.Mesh(lanternGeo(0.62), paper()); m.material.color.set('#ffb050').multiplyScalar(1.7); this.palL = new VLight('#ffb468', 0, 8.5, 1.6); o.add(m, this.palL); ow.scene.add(o); this.palK = 0; o.position.copy(p.pos).y += 2; }
    this.palK += clamp((ow.sky.isNight ? 1 : 0) - this.palK, -dt, dt); const o = this.pal; o.visible = this.palK > 0.02 && g.mode !== 'title'; this.palL.intensity = o.visible ? 5.5 * this.palK : 0; if (!o.visible) { o.position.copy(p.pos).y += 2; return; }
    const y = p.obj.rotation.y, k = 1 - Math.exp(-dt * 3.4); V.set(p.pos.x + Math.cos(y) * 0.75 - Math.sin(y) * 0.35, p.pos.y + 1.95 + Math.sin(g.time * 1.7) * 0.1, p.pos.z - Math.sin(y) * 0.75 - Math.cos(y) * 0.35); if (o.position.distanceTo(V) > 9) o.position.copy(V); else o.position.lerp(V, k); o.scale.setScalar(this.palK); o.rotation.z = Math.sin(g.time * 1.3) * 0.12;
  }

  // ---------------------------------------------------------------- scenes
  async open() {
    const g = this.game, ow = g.overworld; g.audio.stopMusic(1); await g.ui.fade(true, 700); this.F.festa = 1; ow.weather.set('clear', true); ow.sky.transition = null; ow.sky.time = 0.79; this.build && !this.root && this.build(); this.k = 0; this.gather();
    const p = g.player; p.setPos(1.2, ow.terrain.heightAt(1.2, 30), 30, 0); g.audio.playMusic('festa', 1);
    await g.cutscene(async () => { g.camRig.setCut(new THREE.Vector3(13, this.fy + 7.5, 25), new THREE.Vector3(0, this.fy + 1.5, 42), 0, { snap: true }); await wait(250); await g.ui.fade(false, 900); g.ui.areaTitle('Festa delle Lanterne', 'Borgo di Ventora'); g.camRig.setCut(new THREE.Vector3(7, this.fy + 3.4, 32), new THREE.Vector3(-1, this.fy + 1.8, 43), 0.35); await wait(4200); });
    g.camRig.clearCut(); g.camRig.snapBehind(p); g.ui.objective('Goditi la festa: parla con tutti, poi batti il tamburo in piazza e balla'); g.saveGame();
  }
  async finale() {
    const g = this.game, p = g.player, y = this.fy; this.show = 60; g.endingMusic = true;
    await g.say([{ s: 'Maestra Orla', t: 'Adesso le lanterne. Ognuno affida la sua al vento, con dentro un pensiero per chi ama.' }, { s: 'Pia', t: 'Io ci metto un segreto! Non posso dirlo, se no non vola.' }]);
    await g.cutscene(async () => {
      g.audio.playMusic('ending', 1.2); this.release(); const q = p.pos; g.camRig.setCut(new THREE.Vector3(q.x + 5.5, y + 1.5, q.z - 7.5), new THREE.Vector3(-1, y + 3.4, 44), 1.4); await wait(4200);
      g.camRig.setCut(new THREE.Vector3(13, y + 4, 24), new THREE.Vector3(-3, y + 13, 47), 0.5); await wait(5200); g.camRig.setCut(new THREE.Vector3(34, y + 22, 2), new THREE.Vector3(-4, y + 20, 48), 0.45); await wait(8500);
      g.camRig.setCut(new THREE.Vector3(3.5, y + 1.3, 33.5), new THREE.Vector3(-1, y + 7.5, 46), 0.9); await wait(5000);
    });
    this.F.festa = 1; g.camRig.clearCut(); await g.itemGetAsync('lantern', true); g.endingMusic = false;
    await g.say([{ s: 'Maestra Orla', t: 'Una lanterna non è voluta partire. Ti gira intorno, la vedi? Il vento sceglie anche lui a chi restare vicino.' }, { s: 'Maestra Orla', t: 'Grazie, Arin. Stanotte la valle dorme serena.' }]);
    await g.ui.fade(true, 900); this.F.festa = 2; this.scatter(); await g.ui.fade(false, 900); g.ui.objective('La valle dorme serena. Esplora in libertà'); g.saveGame(); g.updateMusic(true);
  }
}
