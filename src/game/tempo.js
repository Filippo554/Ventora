// The Onion: a pocket watch that only runs backwards. Some things remember where they have been; looked at through the watch,
// they go back along their own past, stay there for a few seconds, and then the present takes them again.
// One key does everything: back / stop here / go on back / let go.
// A thing that remembers: { st: [numbers], step(dt) its own motion, pose(dt) puts it in the world, at(st, V) where it was, aim(V) where it is,
//   rides(p)? Arin stands on it, name?, hold? seconds, speed? of the rewinding, max? seconds of memory, first? preferred (shots), onBack? onNow? }
import * as THREE from 'three';
import { clamp, damp } from '../engine/noise.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), HZ = 1 / 30, RANGE = 42, DOTS = 34; export const HOLD = 6;

let tx = null; function ringTex() {
  if (tx) return tx; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.translate(128, 128); x.strokeStyle = '#fff'; x.fillStyle = '#fff';
  x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 112, 0, 7); x.stroke(); x.lineWidth = 1.5; x.beginPath(); x.arc(0, 0, 90, 0, 7); x.stroke();
  for (let i = 0; i < 60; i++) { x.save(); x.rotate(i * Math.PI / 30); x.fillRect(-1.2, -110, 2.4, i % 5 ? 7 : 16); x.restore(); }
  for (let i = 0; i < 12; i++) { x.save(); x.rotate(i * Math.PI / 6); x.beginPath(); x.moveTo(0, -122); x.lineTo(5, -115); x.lineTo(-5, -115); x.fill(); x.restore(); }
  tx = new THREE.CanvasTexture(c); return tx;
}
let dot = null; function dotTex() { if (dot) return dot; const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(0.35, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return dot = new THREE.CanvasTexture(c); }

export class Tempo {
  constructor(game) { this.game = game; this.list = []; this.cur = null; this.aim = null; this.scan = 0; this.k = 0; this.t = 0; this.fx = null; }
  get on() { return !!this.game.save?.items?.cipolla; }
  get holdMax() { return HOLD + (this.game.save?.flags?.cipollaD ? 3 : 0); }
  add(o) { o.mode = 'now'; o.log = []; o.clock = 0; o.acc = 0; o.last = o.st.slice(); this.list.push(o); return o; }
  drop(o) { if (this.cur === o) this.cur = null; if (this.aim === o) this.aim = null; o.gone = true; const i = this.list.indexOf(o); if (i >= 0) this.list.splice(i, 1); }
  // everything a level held: when the level goes, its memories go with it
  clear(own) { for (const o of [...this.list]) if (!own || o.own === own) this.drop(o); this.hide(); }
  hide() { if (this.fx) { this.fx.ring.visible = this.fx.arc.visible = this.fx.dots.visible = false; } }
  // a past written by hand, for what happened before anybody was looking: n states from f(0) to f(1), over T seconds
  remember(o, f, T, n = 40) { o.log = []; for (let i = 0; i <= n; i++) o.log.push({ t: i / n * T, s: f(i / n) }); o.clock = T; o.st = o.log[n].s.slice(); o.last = o.st.slice(); }

  // what the key would do now, for the prompt at the bottom of the screen
  get hint() { const c = this.cur, a = this.aim; if (!this.on || this.game.level.home) return null; if (c && c.mode === 'back') return 'Ferma qui'; if (c && (!a || a === c)) return c.log.length > 2 ? 'Ancora indietro' : 'Lascia andare'; return a ? 'Riavvolgi' : null; }
  // ---------------------------------------------------------------- the key
  press() {
    const g = this.game, c = this.cur, a = this.pick(); if (!this.on) return false;
    if (c && c.mode === 'back') { this.stop(c); return true; }
    if (c && c.mode === 'hold' && (!a || a === c || c.rides?.(g.player))) { if (c.log.length > 2) this.back(c); else this.release(c); return true; }
    if (!a) { g.audio.play('tic', { vol: 0.6, pitch: 0.7 }); g.ui.toast('Qui intorno non c\'è niente che ricordi il proprio passato.'); return false; }
    if (c) this.release(c); this.back(a); return true;
  }
  back(o) { const g = this.game; this.cur = o; o.mode = 'back'; g.audio.play('riavvolgi', { vol: 0.8 }); o.onBack?.(); this.trail(o); g.player.did?.('rewind'); }
  stop(o) { o.mode = 'hold'; o.left = o.hold ?? this.holdMax; if (o.hold && this.game.save?.flags?.cipollaD) o.left += 3; this.game.audio.play('tic', { vol: 1 }); o.onHold?.(); }
  release(o) { o.mode = 'now'; if (this.cur === o) this.cur = null; this.game.audio.play('tic', { vol: 0.7, pitch: 0.8 }); o.onNow?.(); }

  // ---------------------------------------------------------------- what is being looked at
  usable(o) { return o.log.length > 3 && !o.off && (!o.can || o.can()); }
  pick() {
    const g = this.game, cam = g.camera, p = g.player.pos, q = V(), f = V(), W = g.camRig?.pos || cam.position; cam.getWorldDirection(f); let best = null, bs = 1e9;
    for (const o of this.list) {
      if (o.own !== g.level || (!this.usable(o) && o !== this.cur)) continue; if (o.rides?.(g.player)) { if (o.log.length > 3 || o === this.cur) return o; }
      o.aim(q); const far = Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z); if (far > (o.range || RANGE)) continue; const d = q.sub(W), l = d.length() || 1, c = d.dot(f) / l; if (c < (o.first ? 0.55 : 0.8)) continue;
      const s = (1 - c) * 60 + l * 0.09 - (o.first ? 14 : 0); if (s < bs) { bs = s; best = o; }
    }
    return best;
  }

  // ---------------------------------------------------------------- the light on it
  build(scene) {
    const add = (col, map, o = 1) => new THREE.SpriteMaterial({ map, color: col, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false }), ring = new THREE.Sprite(add('#ffd060', ringTex()));
    const ag = new THREE.RingGeometry(0.40, 0.425, 72, 1), arc = new THREE.Mesh(ag, new THREE.MeshBasicMaterial({ color: '#fff0b0', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false, side: THREE.DoubleSide })), n = DOTS;
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); dg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const dots = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.42, map: dotTex(), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, sizeAttenuation: true }));
    for (const o of [ring, arc, dots]) { o.frustumCulled = false; o.renderOrder = 30; o.visible = false; scene.add(o); } this.fx = { scene, ring, arc, dots };
  }
  trail(o) { if (!this.fx) return; const L = o.log, n = L.length, P = this.fx.dots.geometry.attributes.position, q = V(); this.fx.n = Math.min(DOTS, n); this.fx.of = o; this.fx.T = o.clock; this.fx.ts = []; for (let i = 0; i < DOTS; i++) { const e = L[Math.min(n - 1, Math.floor(i / (DOTS - 1) * (n - 1)))]; o.at(e.s, q); P.setXYZ(i, q.x, q.y, q.z); this.fx.ts.push(e.t); } P.needsUpdate = true; }
  shine(dt) {
    const g = this.game, L = g.level; if (!L) return; if (!this.fx || this.fx.scene !== L.scene) { if (this.fx) for (const k of ['ring', 'arc', 'dots']) this.fx[k].removeFromParent(); this.build(L.scene); }
    const { ring, arc, dots } = this.fx, c = this.cur, a = c || (g.mode === 'play' ? this.aim : null), q = V(), cam = g.camera; ring.visible = !!a; arc.visible = !!c && c.mode === 'hold'; dots.visible = !!c;
    if (a) { a.aim(q); const s = (a.size || 2.2) * (c ? 1.15 + 0.06 * Math.sin(this.t * 9) : 0.85), d = Math.max(1, q.distanceTo(cam.position) / 16); ring.position.copy(q); ring.scale.setScalar(s * d); ring.material.rotation = c && c.mode === 'back' ? this.t * 5 : c ? 0 : this.t * 0.4; ring.material.opacity = damp(ring.material.opacity, c ? 0.95 : 0.42, 10, dt); if (arc.visible) { arc.position.copy(q); arc.quaternion.copy(cam.quaternion); arc.scale.setScalar(s * d * 1.0); arc.geometry.setDrawRange(0, 6 * Math.ceil(72 * clamp(c.left / (c.hold ?? this.holdMax), 0, 1))); } }
    if (c) { if (this.fx.of !== c) this.trail(c); const C = dots.geometry.attributes.color, T = this.fx.ts; for (let i = 0; i < DOTS; i++) { const past = T[i] <= c.clock, k = past ? 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(i * 0.9 + this.t * 10), 2) : 0.04; C.setXYZ(i, k, k * 0.78, k * 0.3); } C.needsUpdate = true; }
    // the whole picture turns to old gold while something goes back
    this.k = damp(this.k, c ? (c.mode === 'back' ? 1 : 0.55) : 0, 7, dt); if (this.k > 0.01 || this.el) { if (!this.el) { const el = this.el = document.createElement('div'); el.id = 'tempo'; el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;background:radial-gradient(ellipse at center,rgba(255,196,80,0) 42%,rgba(190,120,20,.34) 82%,rgba(90,48,4,.62) 100%)'; document.body.appendChild(el); } const o = this.k < 0.01 ? 0 : this.k; if (o !== this.eo) { this.eo = o; this.el.style.opacity = o.toFixed(3); } }
  }

  // ---------------------------------------------------------------- the seconds
  update(dt) {
    this.t += dt; const g = this.game;
    for (const o of [...this.list]) {
      if (o.gone || o.own !== g.level) continue;
      if (o.mode === 'now') { o.step(dt); this.write(o, dt); }
      else if (o.mode === 'back') {
        o.clock -= dt * (o.speed || 1.6); const L = o.log; while (L.length > 1 && L[L.length - 1].t > o.clock) o.nxt = L.pop(); const a = L[L.length - 1], b = o.nxt; if (b && b.t > a.t && o.clock > a.t) { const k = clamp((o.clock - a.t) / (b.t - a.t), 0, 1); for (let i = 0; i < o.st.length; i++) o.st[i] = a.s[i] + (b.s[i] - a.s[i]) * k; } else for (let i = 0; i < o.st.length; i++) o.st[i] = a.s[i];
        if ((o.tk = (o.tk || 0) - dt) <= 0) { o.tk = 0.16; g.audio.play('tic', { vol: 0.35, pitch: 1.3 + 0.2 * Math.random() }); } if (L.length <= 1) { o.clock = L[0].t; for (let i = 0; i < o.st.length; i++) o.st[i] = L[0].s[i]; o.last = o.st.slice(); if (o.onStart) o.onStart(); if (!o.gone) this.stop(o); }
      } else { o.left -= dt; if (o.left < 2.2 && Math.floor(o.left * 2.5) !== Math.floor((o.left + dt) * 2.5)) g.audio.play('tic', { vol: 0.8, pitch: 1.1 }); if (o.left <= 0) this.release(o); }
      if (!o.gone) o.pose(dt);
    }
    if (!this.on) { if (this.fx) this.hide(); return; } if ((this.scan -= dt) <= 0) { this.scan = 0.1; this.aim = this.list.length ? this.pick() : null; if (this.aim && !this.usable(this.aim)) this.aim = null; } if (this.cur && this.cur.own !== g.level) this.release(this.cur); if (this.aim || this.cur || this.k > 0.01) this.shine(dt); else if (this.fx && this.fx.ring.visible) this.hide();
  }
  // only what moves is remembered: a bridge that fell a hundred years ago still remembers the fall
  write(o, dt) {
    const s = o.st, l = o.last; let d = 0; for (let i = 0; i < s.length; i++) d = Math.max(d, Math.abs(s[i] - l[i])); if (d < 1e-5) { o.acc = 0; return; } o.clock += dt; o.acc += dt; const L = o.log; if (!L.length) L.push({ t: o.clock - dt, s: l.slice() }); if (o.acc >= HZ) { o.acc = 0; L.push({ t: o.clock, s: s.slice() }); const m = o.max || 10; while (L.length > 2 && o.clock - L[0].t > m) L.shift(); } for (let i = 0; i < s.length; i++) l[i] = s[i];
  }
}
