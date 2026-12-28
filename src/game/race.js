// The race of the meadows: two laps on Nuvola through pennant gates west of the mill. Low fences to jump, floating
// carrots that give a burst of speed, and the ghost of the best run to chase. The best time, its splits and its trail
// live in save.raceBest; medals in save.flags.raceMedal (1 bronze, 2 silver, 3 gold).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Horse } from '../entities/horse.js';
import { L } from '../world/terrain.js';
import { clamp, lerp, angleDiff } from '../engine/noise.js';

// the gates [x, z] in order; the first is start and finish
export const GATES = L.race;
export const LAPS = 2, MEDALS = [0, 58, 47, 40]; // seconds for bronze, silver, gold
const HALF_W = 3.6, HURDLES = [[1, 0.5], [6, 0.45], [10, 0.5], [14, 0.5]], CARROTS = [[2, 0.5], [4, 0.5], [7, 0.55], [11, 0.5], [13, 0.5]];
const dirAt = (i) => { const n = GATES.length, a = GATES[(i + n - 1) % n], b = GATES[(i + 1) % n]; return Math.atan2(b[0] - a[0], b[1] - a[1]); };
const between = ([i, t]) => { const a = GATES[i], b = GATES[(i + 1) % GATES.length]; return { x: lerp(a[0], b[0], t), z: lerp(a[1], b[1], t), yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) }; };
export const fmt = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

const paint = (g, col) => { const c = new THREE.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.index ? g.toNonIndexed() : g; };
const flag = (w, h) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, w, 0, 0, w / 2, -h, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2)); g.computeVertexNormals(); return g; };
// two striped poles with a golden ball and a sagging string of pennants
function gateGeometry(big) {
  const P = [], H = big ? 5 : 3.9, col = ['#c23b3b', '#f4ead2', '#2f6fae', '#e8b830'];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) P.push(paint(new THREE.CylinderGeometry(0.09, 0.09, H / 6, 10).translate(s * HALF_W, H / 6 * (i + 0.5), 0), i % 2 ? '#f4ead2' : big ? '#2f6fae' : '#c23b3b'));
    P.push(paint(new THREE.SphereGeometry(0.17, 12, 10).translate(s * HALF_W, H + 0.1, 0), '#e8b830'));
  }
  const n = 11, sag = (u) => H - 0.12 - Math.sin(u * Math.PI) * 0.55;
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n, x0 = lerp(-HALF_W, HALF_W, u0), x1 = lerp(-HALF_W, HALF_W, u1), a = Math.atan2(sag(u1) - sag(u0), x1 - x0);
    P.push(paint(new THREE.CylinderGeometry(0.014, 0.014, Math.hypot(x1 - x0, sag(u1) - sag(u0)), 5).rotateZ(Math.PI / 2 + a).translate((x0 + x1) / 2, (sag(u0) + sag(u1)) / 2, 0), '#6a4a2a'));
    P.push(paint(flag(0.5, big ? 0.72 : 0.56).rotateZ(a).translate(x0 + 0.07, sag(u0), 0), col[i % 4]));
  }
  return mergeGeometries(P.map((g) => { g.deleteAttribute('uv'); return g; }));
}
function hurdleGeometry() {
  const P = [];
  for (const s of [-1, 1]) P.push(paint(new THREE.CylinderGeometry(0.1, 0.12, 1.15, 9).translate(s * 2.7, 0.55, 0), '#6a4a2a'), paint(new THREE.SphereGeometry(0.12, 9, 7).translate(s * 2.7, 1.16, 0), '#f4ead2'));
  return mergeGeometries(P.map((g) => { g.deleteAttribute('uv'); return g; }));
}
const barGeometry = () => { const P = []; for (let i = 0; i < 6; i++) P.push(paint(new THREE.CylinderGeometry(0.075, 0.075, 0.9, 9).rotateZ(Math.PI / 2).translate(-2.25 + i * 0.9, 0, 0), i % 2 ? '#f4ead2' : '#c23b3b')); return mergeGeometries(P.map((g) => { g.deleteAttribute('uv'); return g; })); };
export function carrotModel(k = 1) {
  const g = new THREE.Group(), body = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.62, 12), new THREE.MeshStandardMaterial({ color: '#f07c22', roughness: 0.6, emissive: '#7a2c00', emissiveIntensity: 0.5 })); body.rotation.x = Math.PI; g.add(body);
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.32, 6), new THREE.MeshStandardMaterial({ color: '#4c9a34', roughness: 0.8 })); l.position.set(Math.sin(i * 1.57) * 0.05, 0.44, Math.cos(i * 1.57) * 0.05); l.rotation.set(Math.cos(i * 1.57) * 0.35, 0, -Math.sin(i * 1.57) * 0.35); g.add(l); }
  g.scale.setScalar(k); return g;
}

// the sign beside the start: always there once Nuvola is Arin's friend
export class RacePost {
  constructor(game) {
    this.game = game; this.alive = true; this.pos = new THREE.Vector3(-55, 0, 47.5); this.obj = new THREE.Group(); this.obj.visible = false;
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), arch = new THREE.Mesh(gateGeometry(true), m); arch.castShadow = true;
    const [x, z] = GATES[0], yaw = dirAt(0); this.arch = arch; arch.rotation.y = yaw; arch.position.set(x + 55, 0, z - 47.5); this.obj.add(arch);
    const wood = new THREE.MeshStandardMaterial({ color: '#7a5532', roughness: 0.9 }), pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.7, 9), wood), board = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.72, 0.08), wood); pole.position.set(0, 0.85, -0.1); board.position.y = 1.55; pole.castShadow = board.castShadow = true; this.board = new THREE.Group(); this.board.add(pole, board);
    const c = document.createElement('canvas'); c.width = 256; c.height = 148; const q = c.getContext('2d'); q.fillStyle = '#e8d8ae'; q.fillRect(0, 0, 256, 148); q.strokeStyle = '#6a4a2a'; q.lineWidth = 8; q.strokeRect(6, 6, 244, 136);
    q.strokeStyle = '#4c4650'; q.lineWidth = 15; q.beginPath(); q.arc(66, 66, 32, Math.PI * 0.78, Math.PI * 2.22); q.stroke(); q.fillStyle = '#5a2c18'; q.font = '700 32px Georgia,serif'; q.textAlign = 'center'; q.fillText('CORSA', 172, 66); q.font = '700 25px Georgia,serif'; q.fillText('DEI PRATI', 172, 98);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const face = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.63), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); face.position.set(0, 1.55, 0.045); this.board.add(face); this.board.rotation.y = 1.2; this.obj.add(this.board);
    this.interact = { range: 2.4, label: 'Corsa dei prati', can: () => this.open && !game.race.active, do: () => game.story.raceOffer() };
  }
  get open() { return !!this.game.save.flags.horse; }
  update() { this.obj.visible = this.open; if (!this.placed) { this.placed = true; const T = this.game.overworld.terrain; this.pos.y = T.heightAt(this.pos.x, this.pos.z); this.obj.position.copy(this.pos); this.arch.position.y = T.heightAt(...GATES[0]) - this.pos.y; } }
}

export class Race {
  constructor(game) { this.game = game; this.active = false; this.alive = true; this.hold = 0; this.boost = 0; }
  // ---------------------------------------------------------------- the course
  build() {
    const g = this.game, T = g.overworld.terrain, root = this.root = new THREE.Group(), y = (x, z) => T.heightAt(x, z);
    const mk = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide, ...o });
    this.mIdle = mk(); this.mNext = mk({ emissive: '#ffb830', emissiveIntensity: 0.35 }); const geo = gateGeometry(false), hg = hurdleGeometry(), bg = barGeometry();
    this.gates = GATES.map(([x, z], i) => { const yaw = dirAt(i), G = { x, z, y: y(x, z), yaw, obj: null }; if (i) { G.obj = new THREE.Mesh(geo, this.mIdle); G.obj.position.set(x, G.y, z); G.obj.rotation.y = yaw; G.obj.castShadow = true; root.add(G.obj); } return G; });
    this.hurdles = HURDLES.map((h) => { const p = between(h), o = new THREE.Group(), posts = new THREE.Mesh(hg, this.mIdle), bar = new THREE.Mesh(bg, this.mIdle), low = new THREE.Mesh(bg, this.mIdle); bar.position.y = 0.82; low.position.y = 0.42; o.add(posts, bar, low); o.position.set(p.x, y(p.x, p.z), p.z); o.rotation.y = p.yaw; o.traverse((q) => { q.castShadow = true; }); root.add(o); return { ...p, obj: o, bar, fall: 0, down: false }; });
    this.carrots = CARROTS.map((c) => { const p = between(c), o = carrotModel(1.35); o.position.set(p.x, y(p.x, p.z) + 1.7, p.z); root.add(o); return { ...p, y: o.position.y, obj: o, back: 0 }; });
    // a shaft of light and a chevron over the gate to take
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.15, 15, 32, 1, true).translate(0, 7.5, 0), new THREE.ShaderMaterial({ uniforms: { uK: { value: 0.4 } }, transparent: true, depthWrite: false, side: THREE.FrontSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying float vY; varying vec3 vN, vV; void main(){ vY = uv.y; vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }',
      fragmentShader: 'uniform float uK; varying float vY; varying vec3 vN, vV; void main(){ float e = pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 2.4); gl_FragColor = vec4(vec3(1.0, 0.74, 0.28) * e * pow(1.0 - vY, 1.6) * smoothstep(0.0, 0.04, vY) * uK, 1.0); }' }));
    this.mark = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.85, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: '#ffd24a', fog: false })); root.add(this.beam, this.mark);
    g.overworld.scene.add(root);
  }
  start() {
    const g = this.game, lv = g.overworld, p = g.player, m = lv.mare;
    this.build(); this.active = true; this.remove = false; this.t = 0; this.n = 0; this.hold = 3.6; this.count = 4; this.boost = 0; this.foot = 0; this.trail = []; this.trailT = 0; this.splits = []; this.clean = 0; this.lastHud = '';
    this.stash = lv.entities.filter((e) => e.enemy && e.alive && GATES.some(([x, z]) => Math.hypot(e.pos.x - x, e.pos.z - z) < 16)); for (const e of this.stash) if (e.obj) lv.scene.remove(e.obj);
    lv.entities = lv.entities.filter((e) => !this.stash.includes(e)); if (!lv.entities.includes(this)) lv.entities.push(this);
    // both on the line, a little behind the arch
    const G = this.gates[0], x = G.x - Math.sin(G.yaw) * 3, z = G.z - Math.cos(G.yaw) * 3, y = lv.terrain.heightAt(x, z); if (p.horse) p.dismount(true);
    p.setPos(x, y, z, G.yaw); m.pos.copy(p.pos); m.yaw = G.yaw; m.speed = 0; p.setLock(null); p.mountUp(m); p.yaw = G.yaw; g.camRig.snapBehind(p);
    const best = g.save.raceBest; if (best && best.ghost) { const h = this.ghost = new Horse(g), mat = new THREE.MeshStandardMaterial({ color: '#8fc8ff', emissive: '#4a90e0', emissiveIntensity: 0.6, transparent: true, opacity: 0.34, roughness: 0.4 }); h.hoof = () => {}; h.M.tack.visible = h.M.bridle.visible = false; h.obj.traverse((o) => { if (o.isMesh) { o.material = mat; o.castShadow = o.receiveShadow = false; } }); lv.scene.add(h.obj); this.runGhost(0); }
    this.lit(); this.hud(true); g.updateMusic(true);
  }
  get next() { return (this.n + 1) % GATES.length; }
  get total() { return GATES.length * LAPS; }
  lit() { for (const [i, G] of this.gates.entries()) if (G.obj) G.obj.material = i === this.next ? this.mNext : this.mIdle; const G = this.gates[this.next]; this.beam.position.set(G.x, G.y - 0.5, G.z); this.mark.position.set(G.x, G.y + 6, G.z); }
  // ---------------------------------------------------------------- every frame
  update(dt) {
    if (!this.active) return; const g = this.game, p = g.player;
    if (g.level !== g.overworld || p.state === 'dead') { this.stop(); return; }
    if (g.mode !== 'play') return;
    this.mark.position.y = this.gates[this.next].y + 5.6 + Math.sin(g.time * 4) * 0.3; this.mark.rotation.y = g.time * 2; this.beam.material.uniforms.uK.value = 0.5 + Math.sin(g.time * 5) * 0.1;
    if (this.hold > 0) {
      this.hold -= dt; const c = Math.ceil(this.hold / 0.9); if (c < this.count) { this.count = c; if (c > 0) { this.pop(String(c)); g.audio.fluteNote(1, 0.3); } else { this.hold = 0; this.pop('Via!'); g.audio.play('neigh', { vol: 0.8 }); } }
      this.last = [p.pos.x, p.pos.z]; this.hud(); return;
    }
    this.t += dt; this.boost = Math.max(0, this.boost - dt);
    const [ax, az] = this.last, bx = p.pos.x, bz = p.pos.z, cross = (o, half) => { const s = Math.sin(o.yaw), c = Math.cos(o.yaw), d0 = (ax - o.x) * s + (az - o.z) * c, d1 = (bx - o.x) * s + (bz - o.z) * c; if (d0 > 0 === d1 > 0) return 0; const k = d0 / (d0 - d1), lx = lerp(ax, bx, k) - o.x, lz = lerp(az, bz, k) - o.z; return Math.abs(lx * c - lz * s) < half ? (d1 > 0 ? 1 : -1) : 0; };
    const riding = p.state === 'ride';
    if (cross(this.gates[this.next], HALF_W + 0.8) > 0) this.passed();
    if (!this.active) return;
    for (const h of this.hurdles) {
      if (h.down) { h.fall += dt; const k = Math.min(1, h.fall / 0.4); h.bar.position.y = lerp(0.82, 0.08, k * k); h.bar.position.z = k * 1.2 * h.side; h.bar.rotation.x = k * 5; if (h.fall > 9) { h.down = false; h.bar.position.set(0, 0.82, 0); h.bar.rotation.x = 0; } continue; }
      const s = riding ? cross(h, 2.7) : 0; if (!s) continue; const up = p.pos.y - h.obj.position.y;
      if (up > 0.6) { this.clean++; this.boost = Math.max(this.boost, 1.3); this.pop('Bel salto!'); g.audio.play('chargeReady', { pitch: 1.2, vol: 0.7 }); }
      else { h.down = true; h.fall = 0; h.side = s; p.rideV *= 0.25; g.audio.play('hitMetal', { pitch: 0.6 }); g.audio.play('snort'); g.camRig.shake(0.25, 0.25); g.particles.dust(h.x, h.obj.position.y + 0.5, h.z, 9, '#d8c088'); }
    }
    for (const c of this.carrots) {
      c.back -= dt; c.obj.visible = c.back <= 0; if (c.back > 0) continue; c.obj.rotation.y += dt * 2.4; c.obj.position.y = c.y + Math.sin(g.time * 3 + c.x) * 0.14;
      if (Math.hypot(c.x - bx, c.z - bz) < 2.2 && Math.abs(c.y - p.pos.y - 1.4) < 2.4) { c.back = 14; this.boost = 2; this.pop('Scatto!'); g.audio.play('gem', { pitch: 1.3 }); g.particles.emit({ x: c.x, y: c.y, z: c.z, count: 14, spread: 0.3, velSpread: 2.4, vy: 1.4, color: '#ffa040', color2: '#8fd060', size: 0.16, size1: 0, life: 0.7, gravity: 4 }); }
    }
    this.last = [bx, bz];
    if ((this.trailT -= dt) <= 0) { this.trailT += 0.2; this.trail.push(Math.round(bx * 10), Math.round(p.pos.y * 10), Math.round(bz * 10), Math.round(p.yaw * 100)); }
    this.runGhost(this.t);
    // on foot: a few seconds to get back in the saddle
    if (!riding) { this.foot += dt; if (Math.floor(this.foot * 2) !== this.footN) { this.footN = Math.floor(this.foot * 2); if (this.foot < 1) g.ui.toast('Torna in sella per continuare la corsa!', 2600); } if (this.foot > 10) return this.finish('foot'); } else this.foot = 0;
    if (this.t > 180 || Math.hypot(this.gates[this.next].x - bx, this.gates[this.next].z - bz) > 75) return this.finish('lost');
    this.hud();
  }
  passed() {
    const g = this.game; this.n++; g.audio.fluteNote(this.n % 5, 0.3); const G = this.gates[this.n % GATES.length];
    g.particles.emit({ x: G.x, y: G.y + 3, z: G.z, count: 18, spread: 2.4, velSpread: 1.6, vy: 0.6, color: '#ffe070', color2: '#f4efe4', size: 0.15, size1: 0, life: 0.9, gravity: 3 });
    // against the best run, every five gates
    if (this.n % 5 === 0) { const i = this.n / 5 - 1, b = this.game.save.raceBest; this.splits.push(+this.t.toFixed(2)); if (b && b.splits && b.splits[i] && this.n < this.total) { const d = this.t - b.splits[i]; this.pop(`${d < 0 ? '−' : '+'}${Math.abs(d).toFixed(1)}`, d < 0 ? 'ok' : 'ko'); } }
    if (this.n === this.total) return this.finish('done'); if (this.n === GATES.length) { this.pop('Ultimo giro!'); g.audio.play('neigh', { vol: 0.6 }); }
    this.lit();
  }
  runGhost(t) {
    const h = this.ghost; if (!h) return; const a = this.game.save.raceBest.ghost, n = a.length / 4 - 1, u = clamp(t / 0.2, 0, n), i = Math.min(n - 1, Math.floor(u)), k = u - i, at = (c) => a[i * 4 + c]; if (n < 1) return;
    const x = lerp(at(0), at(4), k) / 10, z = lerp(at(2), at(6), k) / 10; h.speed = u >= n ? 0 : Math.hypot(at(4) - at(0), at(6) - at(2)) / 2; h.pos.set(x, lerp(at(1), at(5), k) / 10, z); h.yaw = at(3) / 100 + angleDiff(at(3) / 100, at(7) / 100) * k; h.t += 1 / 60; h.animate(1 / 60);
    const d = Math.hypot(x - this.game.player.pos.x, z - this.game.player.pos.z); h.obj.visible = d > 2.2 && u < n;
  }
  // ---------------------------------------------------------------- the end
  finish(why) {
    if (!this.active) return; const done = why === 'done', r = { why, t: +this.t.toFixed(2), clean: this.clean, trail: this.trail, splits: this.splits, medal: done ? (this.t <= MEDALS[3] ? 3 : this.t <= MEDALS[2] ? 2 : this.t <= MEDALS[1] ? 1 : 0) : 0 };
    this.result = { why, t: r.t, medal: r.medal, clean: r.clean }; this.stop(); this.game.story.raceResult(r);
  }
  stop() {
    const g = this.game, lv = g.overworld; this.active = false; this.remove = true; this.hold = 0; this.boost = 0;
    if (lv) { if (this.root) { lv.scene.remove(this.root); this.root.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); } if (this.ghost) { lv.scene.remove(this.ghost.obj); this.ghost.obj.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); }
      for (const e of this.stash || []) if (!lv.entities.includes(e)) { lv.entities.push(e); if (e.obj) lv.scene.add(e.obj); } }
    this.root = this.ghost = null; this.stash = []; this.hud(false); g.updateMusic(true);
  }
  hud(show) {
    const el = this.el('rangehud'); if (show === false) { el.classList.remove('on'); return; } if (show === true) el.classList.add('on');
    const lap = Math.min(LAPS, Math.floor(this.n / GATES.length) + 1), h = `<b>${lap}/${LAPS}</b><span>giro</span><i></i><b>${this.n % GATES.length}/${GATES.length}</b><span>porte</span><i></i><b class="t" style="min-width:3.2em">${fmt(this.t)}</b>`; if (h !== this.lastHud) el.innerHTML = this.lastHud = h;
  }
  el(id) { let e = document.getElementById(id); if (!e) { e = document.createElement('div'); e.id = id; document.body.appendChild(e); } return e; }
  pop(text, cls = '') { const el = this.el('rangepop'); el.textContent = text; el.className = cls; void el.offsetWidth; el.classList.add('go'); }
}
