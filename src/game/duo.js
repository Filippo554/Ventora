// Two at the same screen. Whoever sits beside takes the second controller (or the mouse, while Arin has the pad) and becomes
// Scintilla, a firefly: she flies around Arin, gathers what lies about, dazzles enemies, breaks pots, sets arrows alight,
// points at things, and with a full lamp gives back a heart, or puts Arin on their feet again.
// settings.duo: 'auto' (a second controller joins with A) | 'pad' (the only controller is hers) | 'mouse' | 'no'; settings.duoTinta 0..5
// save.duo { raccolte, lampi, frecce, cuori, salvi }, flag inDue
import * as THREE from 'three';
import { clamp, damp } from '../engine/noise.js';
import { VLight } from '../engine/vlights.js';
import { rate } from '../engine/particles.js';
import { noSnow } from '../engine/atmos.js';
import { Pickup, Pot, Bush } from '../entities/props.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), DZ = 0.2, dz = (v) => (Math.abs(v || 0) < DZ ? 0 : (v - Math.sign(v) * DZ) / (1 - DZ));
export const TINTE = ['#ffd45a', '#ff86bc', '#6ad4ff', '#8cf58a', '#b794ff', '#ff7a48'];
const LASCIO = 9.5, NOTE = { 12: 81, 15: 79, 13: 76, 14: 74 }, MODI = ['play', 'dialog', 'cutscene', 'flute', 'dying', 'fishing', 'dance', 'forge'];

const alone = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), q = x.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.18, 'rgba(255,255,255,.55)'); q.addColorStop(0.5, 'rgba(255,255,255,.13)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 128, 128); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();

// the firefly herself: a lamp with wings, a big head and two antennae
function lucciola() {
  const G = new THREE.Group(), B = new THREE.Group(); G.add(B);
  const dark = new THREE.MeshStandardMaterial({ color: '#3a2a3c', roughness: 0.45 }), lamp = new THREE.MeshBasicMaterial({ color: '#ffffff' }), white = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 }), pupil = new THREE.MeshBasicMaterial({ color: '#1a1020' }), scarf = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, side: THREE.DoubleSide });
  const add = (g, m, x, y, z, p = B) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); p.add(o); return o; };
  const belly = add(new THREE.SphereGeometry(0.12, 24, 18), lamp, 0, -0.07, -0.13); belly.scale.set(0.95, 0.95, 1.3); belly.rotation.x = -0.55;
  for (const [y, z, r] of [[-0.025, -0.075, 0.104], [-0.075, -0.14, 0.113]]) { const t = add(new THREE.TorusGeometry(r, 0.009, 8, 26), dark, 0, y, z); t.rotation.x = -0.55; }
  add(new THREE.SphereGeometry(0.085, 20, 14), dark, 0, 0.02, 0.0);
  const head = new THREE.Group(); head.position.set(0, 0.1, 0.09); B.add(head); add(new THREE.SphereGeometry(0.105, 24, 18), dark, 0, 0, 0, head);
  for (const s of [-1, 1]) {
    const e = add(new THREE.SphereGeometry(0.05, 18, 14), white, s * 0.05, 0.012, 0.072, head); e.scale.set(0.85, 1.1, 0.55); add(new THREE.SphereGeometry(0.026, 14, 10), pupil, s * 0.047, 0.012, 0.097, head).scale.set(0.85, 1.15, 0.5); add(new THREE.SphereGeometry(0.009, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), s * 0.047 + 0.009, 0.026, 0.112, head);
    const c = new THREE.QuadraticBezierCurve3(V(s * 0.03, 0.085, 0.03), V(s * 0.06, 0.2, 0.05), V(s * 0.12, 0.2, 0.13)); add(new THREE.TubeGeometry(c, 12, 0.006, 6), dark, 0, 0, 0, head); add(new THREE.SphereGeometry(0.017, 10, 8), lamp, s * 0.12, 0.2, 0.13, head);
  }
  const col = add(new THREE.TorusGeometry(0.062, 0.02, 8, 22), scarf, 0, 0.05, 0.045); col.rotation.x = 1.1;
  const coda = new THREE.Group(); coda.position.set(0.04, 0.055, -0.02); B.add(coda); { const g = new THREE.PlaneGeometry(0.05, 0.17, 1, 5).translate(0, -0.085, 0); add(g, scarf, 0, 0, 0, coda); coda.rotation.x = 1.1; }
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(0.08, 0.1, 0.26, 0.14, 0.31, 0.05); sh.bezierCurveTo(0.33, -0.04, 0.14, -0.07, 0, 0); const wg = new THREE.ShapeGeometry(sh, 14), wm = new THREE.MeshBasicMaterial({ color: '#dff4ff', transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false }), wings = [];
  for (const s of [-1, 1]) for (const k of [0, 1]) { const w = new THREE.Group(); w.position.set(s * 0.03, 0.09, -0.02 - k * 0.04); w.scale.set(s * (k ? 0.72 : 1), 1, 1); const m = new THREE.Mesh(wg, wm); m.rotation.set(-1.25, 0, 0.12 - k * 0.5); w.add(m); w.userData.s = s; w.userData.k = k; B.add(w); wings.push(w); }
  const sp = (o) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: alone(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, ...o })); G.add(s); return s; };
  const glow = sp({ opacity: 0.6 }), far = sp({ opacity: 0.22, depthTest: false }); glow.position.set(0, -0.05, -0.1); far.renderOrder = 5;
  const light = new VLight('#ffffff', 5, 9, 1.7); light.position.y = 0.1; G.add(light); noSnow(G);
  return { G, B, head, wings, lamp, scarf, coda, glow, far, light };
}

export class Duo {
  constructor(game) {
    this.game = game; this.on = false; this.idx = -1; this.mouse = false; this.prev = []; this.cur = []; this.off = V(1.2, 1.7, 0); this.pos = V(); this.vel = V(); this.yaw = 0; this.t = 0; this.luce = 0.5; this.cdLampo = 0; this.ax = [0, 0, 0, 0]; this.dazed = new WeakMap(); this.nota = 0; this.fuori = false; this.lampoT = 9; this.punto = { x: 0, y: 0 };
    addEventListener('mousemove', (e) => { this.punto.x = e.clientX / innerWidth * 2 - 1; this.punto.y = 1 - e.clientY / innerHeight * 2; });
  }
  get modo() { return this.game.settings.duo || 'auto'; }
  get S() { const s = this.game.save; return s.duo || (s.duo = { raccolte: 0, lampi: 0, frecce: 0, cuori: 0, salvi: 0 }); }
  get tinta() { return TINTE[(this.game.settings.duoTinta || 0) % TINTE.length]; }
  btn(i) { return !!this.cur[i]; }
  hit(i) { return !!this.cur[i] && !this.prev[i]; }

  // ---------------------------------------------------------------- who holds what (every frame, before the first player's pad is read)
  leggi() {
    const g = this.game, m = this.modo, all = (navigator.getGamepads ? [...navigator.getGamepads()] : []), good = (i) => { const p = all[i]; return !!p && p.connected && p.buttons.length >= 12; }, list = all.map((_, i) => i).filter(good);
    this.prev = this.cur; this.cur = []; this.ax = [0, 0, 0, 0];
    // at the karts for two the last pad is not the firefly's: it drives (game/duello.js)
    if ((g.zucche?.on && g.zucche.due) || (g.cena?.on && g.cena.due) || (g.cortile?.on && g.cortile.due) || (g.scacchi?.on && g.scacchi.due) || (g.drago?.on && g.drago.due) || (g.polvere?.on && g.polvere.due) || (g.onda?.on && g.onda.due) || (g.scarpe?.on && g.scarpe.due)) { if (this.on) this.esci(); this.mouse = false; g.input.due = null; this.presta = list.length > 0; if (!this.presta) { this.idx = -1; return; } const i = list[list.length - 1]; if (this.idx !== i) { this.idx = i; g.gamepad.releaseAll(); if (list.length < 2) g.gamepad.setActive(false); } if (!document.hasFocus()) return; const p = this.pad = all[i]; for (let q = 0; q < 17; q++) { const b = p.buttons[q]; this.cur[q] = !!b && (b.pressed || b.value > 0.45); } this.ax = [0, 1, 2, 3].map((q) => dz(p.axes[q])); if (this.hit(9)) { if (g.mode === 'play') g.pause(); else if (g.mode === 'pause') g.resume(); } if (g.mode === 'dialog' && this.hit(0)) g.gamepad.tap('KeyE'); return; }
    if (this.presta) { this.presta = false; this.idx = -1; } const inGioco = MODI.includes(g.mode) || g.mode === 'pause';
    if (m === 'no' || m === 'auto' && list.length < 2 || m === 'pad' && !list.length || m === 'mouse' && !list.length || g.touch) { if (this.on) this.esci(); this.idx = -1; this.mouse = false; g.input.due = null; return; }
    if (m === 'mouse') { this.idx = -1; if (!this.mouse) { this.mouse = true; g.input.due = (b) => this.clic(b); g.input.exitLock(); g.gamepad.setActive(true); } if (!this.on && inGioco && g.mode === 'play') this.entra(); return; }
    this.mouse = false; g.input.due = null;
    // hers is the last one plugged in; the first stays with Arin
    if (!good(this.idx) || m === 'auto' && this.idx === list[0]) { this.idx = list[list.length - 1]; if (m === 'pad') { g.gamepad.releaseAll(); g.gamepad.setActive(false); } }
    if (!document.hasFocus()) return; const p = all[this.idx]; for (let i = 0; i < 17; i++) { const b = p.buttons[i]; this.cur[i] = !!b && (b.pressed || b.value > 0.45); } this.ax = [0, 1, 2, 3].map((i) => dz(p.axes[i])); this.pad = p;
    if (!this.on) { if (g.mode === 'play' && (this.hit(0) || m === 'pad' && !this.fuori)) this.entra(); return; }
    if (this.hit(8)) { this.fuori = true; this.esci(); return; }
    if (this.hit(9)) { if (g.mode === 'play') g.pause(); else if (g.mode === 'pause') g.resume(); }
  }
  clic(b) { if (!this.on || this.game.mode !== 'play') return; if (b === 0) this.lampo(); else if (b === 2) this.qui(); else if (b === 1) this.dono(); }
  rumble(s, w, ms) { const a = this.pad?.vibrationActuator; if (this.mouse || !a?.playEffect || this.game.settings.rumble === false) return; try { a.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: s, weakMagnitude: w })?.catch?.(() => {}); } catch (e) { /* pad without motors */ } }

  entra() {
    const g = this.game, F = g.save.flags; this.on = true; this.fuori = false; if (!this.M) this.M = lucciola(); this.colora(); this.off.set(1.2, 1.7, 0); this.pos.copy(g.player.pos).add(V(0, 4, 0)); this.vel.set(0, 0, 0);
    g.audio.play('firefly'); g.particles.magic(this.pos.x, this.pos.y - 1.5, this.pos.z, this.tinta, 26); this.carta(); this.hud(); if (!F.inDue) { F.inDue = true; g.ui.areaTitle('Scintilla', 'Una lucciola vola con Arin'); }
  }
  esci() { this.on = false; const g = this.game; if (this.M) { if (this.M.G.parent) { g.particles?.magic(this.pos.x, this.pos.y, this.pos.z, this.tinta, 18); this.M.G.parent.remove(this.M.G); } } this.hud(); this.card?.classList.remove('on'); }
  colora() { const c = this.tinta, M = this.M; if (!M) return; M.lamp.color.set(c).multiplyScalar(2.1); M.scarf.color.set(c); M.glow.material.color.set(c); M.far.material.color.set(c); M.light.color.set(c); }
  cambia() { const s = this.game.settings; s.duoTinta = ((s.duoTinta || 0) + 1) % TINTE.length; this.game.applySettings(); this.colora(); this.game.audio.play('gem', { pitch: 1.4, vol: 0.5 }); this.game.particles.ring(this.pos.x, this.pos.y, this.pos.z, this.tinta, 1, 16); this.hud(); }

  // ---------------------------------------------------------------- the card with her commands, and her lamp on screen
  righe() {
    if (this.modo === 'mouse') return [['Vola', 'Muovi il mouse'], ['Lampo', 'Clic sinistro'], ['Qui!', 'Clic destro'], ['Cuore', 'Clic centrale, a lanterna piena'], ['Quota', 'Rotellina']];
    const ps = /054c|playstation|dualshock|dualsense/i.test(this.pad?.id || ''), k = (x, p) => `<kbd>${ps ? p : x}</kbd>`;
    return [['Vola', 'Levetta sinistra'], ['Quota', `Levetta destra, o ${k('LT', 'L2')}${k('RT', 'R2')}`], ['Lampo', `${k('A', '✕')} acceca i nemici, rompe i vasi`], ['Qui!', `${k('B', '○')} indica un punto`], ['Cuore', `${k('Y', '△')} a lanterna piena`], ['Colore', k('X', '□')], ['Note', 'Croce direzionale'], ['Esci', k('View', 'Share')]];
  }
  dom() {
    if (this.el) return; const st = document.createElement('style'); st.textContent = '#duo{position:absolute;left:26px;bottom:26px;display:none;align-items:center;gap:10px;padding:7px 14px 7px 8px;border-radius:22px;background:rgba(14,18,34,.55);border:1px solid rgba(255,255,255,.16);color:#fff;font-size:15px;font-weight:600;line-height:1;pointer-events:none}#duo.on{display:flex}#duo i{position:relative;width:28px;height:28px;border-radius:50%;background:conic-gradient(var(--c) calc(var(--k)*1turn),rgba(255,255,255,.13) 0);flex:none}#duo i:after{content:"";position:absolute;inset:5px;border-radius:50%;background:#171c30}#duo.full i:after{background:var(--c)}#duo.full i{box-shadow:0 0 14px var(--c)}'
      + '#duocard{position:absolute;left:26px;top:112px;width:300px;padding:14px 16px;border-radius:14px;background:rgba(14,18,34,.82);border:1px solid rgba(255,255,255,.18);color:#fff;font-size:15px;line-height:1.35;opacity:0;transform:translateY(-10px);transition:.35s;pointer-events:none}#duocard.on{opacity:1;transform:none}#duocard b{display:block;color:var(--c);font-size:17px;margin-bottom:6px}#duocard div{display:flex;gap:10px;padding:2px 0}#duocard span:first-child{width:62px;flex:none;opacity:.75}#duocard kbd{font-size:12px;padding:1px 6px;margin-right:4px}'; document.head.append(st);
    const h = document.getElementById('hud'); this.el = document.createElement('div'); this.el.id = 'duo'; this.el.innerHTML = '<i></i><span>Scintilla</span>'; this.card = document.createElement('div'); this.card.id = 'duocard'; h.append(this.el, this.card);
  }
  hud() { this.dom(); const e = this.el, k = Math.round(this.luce * 50) / 50, key = `${this.on}${k}${this.tinta}`; if (key === this.hk) return; this.hk = key; e.classList.toggle('on', this.on); e.classList.toggle('full', this.luce >= 1); e.style.setProperty('--c', this.tinta); this.card.style.setProperty('--c', this.tinta); e.firstChild.style.setProperty('--k', k); }
  carta() { this.dom(); this.card.innerHTML = '<b>Chi guida Scintilla</b>' + this.righe().map(([a, b]) => `<div><span>${a}</span><span>${b}</span></div>`).join(''); this.card.classList.add('on'); this.cardT = 11; }

  // ---------------------------------------------------------------- what she can do
  carica(k) { const was = this.luce; this.luce = Math.min(1, this.luce + k); if (was < 1 && this.luce >= 1) { this.game.audio.play('chargeReady', { vol: 0.6, pitch: 1.3 }); this.rumble(0.2, 0.4, 160); } }
  lampo() {
    if (this.cdLampo > 0) return; const g = this.game, P = this.pos; this.cdLampo = 1.1; this.lampoT = 0; g.audio.play('zap', { vol: 0.35, pitch: 1.5 }); g.audio.play('gem', { vol: 0.35, pitch: 1.8 }); g.particles.ring(P.x, P.y, P.z, this.tinta, 2.4, 26); this.rumble(0.35, 0.6, 110); let n = 0;
    for (const e of [...g.level.entities]) {
      if (!e.alive || !e.pos) continue; const h = e.height || 1, d = Math.hypot(e.pos.x - P.x, e.pos.z - P.z) - (e.radius || 0.5), y = P.y - clamp(P.y, e.pos.y, e.pos.y + h);
      if (e.enemy && d < 2.3 && Math.abs(y) < 2.2 && e.dying === undefined) {
        if (g.time - (this.dazed.get(e) ?? -99) < 5) continue; this.dazed.set(e, g.time); n++; const boss = e.boss || (e.maxHp || e.hp || 0) >= 12;
        if (!boss) { e.dazeT = Math.max(e.dazeT || 0, 1.9); e.lumeT = g.time + 2.4; } g.particles.emit({ x: e.pos.x, y: e.pos.y + h + 0.2, z: e.pos.z, count: boss ? 4 : 10, spread: 0.4, velSpread: 1.6, color: this.tinta, color2: '#ffffff', size: 0.2, size1: 0, life: 0.6 });
      } else if ((e instanceof Pot || e instanceof Bush) && d < 1.2 && Math.abs(y) < 1.6) e.hurt(1, { from: P, kind: 'luce' });
    }
    if (n) { this.S.lampi += n; this.carica(0.07 * n); }
  }
  // Arin strikes harder at whoever has light in their eyes
  piu(e) { return this.on && e.lumeT > this.game.time ? 1 : 0; }
  qui() {
    const g = this.game, P = this.pos; if (this.quiT > g.time) return; this.quiT = g.time + 0.8; const y = g.level.collision.heightAt(P.x, P.z, P.y + 0.3), gy = y > P.y - 14 ? y : P.y - 1.5;
    if (!this.faro) { const m = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, map: (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), q = x.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#000'); q.addColorStop(1, '#fff'); x.fillStyle = q; x.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); })() }); this.faro = new THREE.Group(); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 7, 20, 1, true).translate(0, 3.5, 0), m), b = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.9, 40).rotateX(-Math.PI / 2).translate(0, 0.08, 0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); this.faro.add(a, b); this.faro.userData = { a, b }; noSnow(this.faro); }
    const { a, b } = this.faro.userData; a.material.color.set(this.tinta); b.material.color.set(this.tinta); this.faro.position.set(P.x, gy, P.z); g.level.scene.add(this.faro); this.faroT = 4; g.audio.play('campanella', { vol: 0.5 }); g.audio.nota('bell', 88, 0.3, 0.5); g.audio.nota('bell', 93, 0.5, 0.5); this.rumble(0.1, 0.3, 80);
  }
  dono() {
    const g = this.game, S = g.save; if (this.luce < 1) { g.audio.play('error', { vol: 0.3 }); return; } if (S.hp >= S.maxHp) { g.ui.toast('Arin ha già tutti i cuori', 1800); return; }
    this.luce = 0; this.S.cuori++; const a = this.pos.clone(), p = g.player; let t = 0; g.audio.play('firefly');
    const f = (dt) => { t += dt * 1.8; const e = V(p.pos.x, p.pos.y + 1.1, p.pos.z), q = a.clone().lerp(e, Math.min(1, t)); q.y += Math.sin(Math.min(1, t) * Math.PI) * 0.8; g.particles.emit({ x: q.x, y: q.y, z: q.z, count: 3, spread: 0.06, velSpread: 0.3, color: '#ff7a96', color2: '#ffe0e8', size: 0.24, size1: 0, life: 0.5 }); if (t >= 1) { g.removeTicker(f); if (g.save !== S) return; S.hp = Math.min(S.maxHp, S.hp + 4); g.audio.play('heart'); g.particles.magic(p.pos.x, p.pos.y + 1, p.pos.z, '#ff8aa4', 22); g.ui.updateHud(); } };
    g.addTicker(f);
  }
  // Arin falls, but her lamp is full: it all goes to them
  salva() {
    const g = this.game, S = g.save, p = g.player; if (!this.on || this.luce < 1 || g.dream.on) return false; this.luce = 0; this.S.salvi++; S.hp = Math.min(S.maxHp, 8); p.state = 'normal'; p.t2 = 0; p.iframes = 3; p.obj.rotation.x = 0; this.pos.set(p.pos.x, p.pos.y + 1.5, p.pos.z); this.off.set(0, 1.5, 0); this.lampoT = 0;
    g.ui.flash('#fff2cc', 0.7); g.hitStop(0.12); g.audio.play('sboccia'); g.audio.play('heartContainer', { vol: 0.6 }); g.particles.magic(p.pos.x, p.pos.y + 1, p.pos.z, this.tinta, 50); g.particles.ring(p.pos.x, p.pos.y + 0.6, p.pos.z, this.tinta, 4, 40); g.ui.toast('Scintilla riaccende Arin!', 2600); g.ui.updateHud();
    for (const e of g.level.entities) if (e.enemy && e.alive && !e.boss && (e.maxHp || 0) < 12 && Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z) < 6) e.dazeT = 2.2; return true;
  }
  // something golden hangs in the air: she can take it as well as Arin
  tocca(x, y, z, r = 0.8) { return this.on && this.game.mode === 'play' && Math.hypot(this.pos.x - x, this.pos.y - y, this.pos.z - z) < r; }

  // ---------------------------------------------------------------- flight
  update(dt) {
    if (this.faroT > 0) { this.faroT -= dt; const { a, b } = this.faro.userData, k = clamp(this.faroT / 1.2, 0, 1), u = (4 - this.faroT) * 1.6 % 1; a.material.opacity = 0.3 * k; b.material.opacity = 0.9 * k * (1 - u); b.scale.setScalar(0.5 + u * 1.1); if (this.faroT <= 0) this.faro.parent?.remove(this.faro); }
    if (!this.on) return; const g = this.game, p = g.player, M = this.M, play = g.mode === 'play', lv = g.level; this.t += dt; this.cdLampo -= dt; this.lampoT += dt; if (this.cardT > 0 && (this.cardT -= dt) <= 0) this.card.classList.remove('on'); this.luce = Math.min(1, this.luce + dt / 150); this.hud();
    if (M.G.parent !== lv.scene) { lv.scene.add(M.G); this.pos.set(p.pos.x + this.off.x, p.pos.y + this.off.y, p.pos.z + this.off.z); }
    const O = this.off, F = g.camRig.forward(), R = g.camRig.right(), flat = !!lv.flat; let vx = 0, vy = 0, vz = 0;
    if (play && !this.mouse) {
      const [lx, ly, , ry] = this.ax, up = -ry + (this.btn(7) ? 1 : 0) - (this.btn(6) ? 1 : 0), sp = 8.5; if (flat) { vx = R.x * lx * sp; vz = R.z * lx * sp; vy = -ly * sp; } else { vx = (R.x * lx - F.x * ly) * sp; vz = (R.z * lx - F.z * ly) * sp; } vy += clamp(up, -1, 1) * 5;
      if (this.hit(0)) this.lampo(); if (this.hit(1)) this.qui(); if (this.hit(3)) this.dono(); if (this.hit(2)) this.cambia(); for (const k in NOTE) if (this.hit(+k)) this.suona(NOTE[k]);
    } else if (play) { // the pointer: she goes where it lies, on the level of Arin's chest
      const ray = this.ray || (this.ray = new THREE.Raycaster()); ray.setFromCamera(this.punto, g.camera); const o = ray.ray.origin, d = ray.ray.direction; this.quota = clamp((this.quota ?? 1.3) - (g.input.dueWheel || 0) * 0.35, 0.3, 5); g.input.dueWheel = 0; const h = p.pos.y + this.quota; let k = Math.abs(d.y) > 0.02 ? (h - o.y) / d.y : -1; const far = o.distanceTo(p.pos) + LASCIO * 0.8; if (!(k > 0) || k > far) k = far; const q = o.clone().addScaledVector(d, k).sub(p.pos); vx = (q.x - O.x) * 7; vy = (q.y - O.y) * 7; vz = (q.z - O.z) * 7; const n = Math.hypot(vx, vy, vz); if (n > 14) { vx *= 14 / n; vy *= 14 / n; vz *= 14 / n; }
    } else { const a = this.t * 1.3, q = V(Math.sin(a) * 1.1, 1.9 + Math.sin(a * 1.7) * 0.15, Math.cos(a) * 1.1); vx = (q.x - O.x) * 3; vy = (q.y - O.y) * 3; vz = (q.z - O.z) * 3; }
    this.vel.x = damp(this.vel.x, vx, 9, dt); this.vel.y = damp(this.vel.y, vy, 9, dt); this.vel.z = damp(this.vel.z, vz, 9, dt); O.addScaledVector(this.vel, dt);
    const r = Math.hypot(O.x, O.z); if (r > LASCIO) { O.x *= LASCIO / r; O.z *= LASCIO / r; } O.y = clamp(O.y, -2.5, 6.5); if (r < 0.6 && O.y < 2.05 && play) O.y = Math.min(2.05, O.y + dt * 9); // over Arin's head, not through it
    const T = V(p.pos.x + O.x, p.pos.y + O.y, p.pos.z + O.z), C = lv.collision, gy = C.heightAt(T.x, T.z, T.y + 0.8); if (gy > -40 && T.y < gy + 0.35) { T.y = gy + 0.35; O.y = T.y - p.pos.y; }
    // no walls, no rooms ahead of Arin
    const k = C.raycast ? C.raycast(p.pos.x, p.pos.y + 1.3, p.pos.z, T.x, T.y, T.z, (o) => o.cam || o.wall) : 1; if (k < 1) { const u = Math.max(0, k - 0.06); T.set(p.pos.x + (T.x - p.pos.x) * u, p.pos.y + 1.3 + (T.y - p.pos.y - 1.3) * u, p.pos.z + (T.z - p.pos.z) * u); O.copy(T).sub(p.pos); }
    // always on screen
    if (play && !this.mouse) { const c = V(p.pos.x + F.x * 1.6, p.pos.y + 1.5, p.pos.z + F.z * 1.6), n = V(); let i = 0; for (; i < 14; i++) { n.copy(T).project(g.camera); if (n.z < 1 && Math.abs(n.x) < 0.9 && Math.abs(n.y) < 0.86) break; T.lerp(c, 0.09); } if (i) O.copy(T).sub(p.pos); }
    if (this.pos.distanceTo(T) > 14) this.pos.copy(T); else this.pos.lerp(T, 1 - Math.exp(-dt * 16)); this.posa(dt); if (play) this.raccogli(dt);
  }
  suona(m) { const g = this.game; g.audio.nota('bell', m, 0.5, 0.7); g.audio.nota('harp', m - 12, 0.7, 0.5); this.nota = 1; g.particles.emit({ x: this.pos.x, y: this.pos.y + 0.3, z: this.pos.z, count: 5, spread: 0.1, velSpread: 0.9, vy: 1.1, color: TINTE[m % 6], size: 0.17, size1: 0.02, life: 0.8 }); }
  posa(dt) {
    const M = this.M, v = this.vel, sp = Math.hypot(v.x, v.z), P = this.pos, cam = this.game.camRig; if (sp > 0.8) this.want = Math.atan2(v.x, v.z); else if (this.want === undefined || this.t % 4 < dt) this.want = cam.yaw + (Math.sin(this.t) * 0.7); let d = this.want - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); this.yaw += d * Math.min(1, dt * 8);
    M.G.position.set(P.x, P.y + Math.sin(this.t * 3.1) * 0.05, P.z); M.B.rotation.set(clamp(sp * 0.05, 0, 0.45) - clamp(v.y * 0.05, -0.3, 0.3), this.yaw, Math.sin(this.t * 2.3) * 0.08, 'YXZ'); M.head.rotation.y = Math.sin(this.t * 0.9) * 0.25; M.coda.rotation.x = 1.1 + clamp(sp * 0.06, 0, 0.5) + Math.sin(this.t * 7) * 0.12;
    for (const w of M.wings) w.rotation.z = w.userData.s * (0.35 + Math.sin(this.t * 58 + w.userData.k) * 0.75);
    this.nota = Math.max(0, this.nota - dt * 2.5); const f = Math.exp(-this.lampoT * 5), pul = 1 + Math.sin(this.t * 4) * 0.08 + this.nota * 0.4, L = 0.55 + this.luce * 0.45; M.glow.scale.setScalar((1.05 * L + f * 3.6) * pul); M.glow.material.opacity = Math.min(1, 0.55 + f * 0.6); M.far.scale.setScalar(0.62 * pul); M.light.intensity = (4.2 * L + f * 18) * pul; M.light.distance = 9 + f * 6; M.B.scale.setScalar(1.25 + f * 0.25 + this.nota * 0.12);
    if (rate(0.5, dt)) this.game.particles.emit({ x: P.x, y: P.y - 0.05, z: P.z, count: 1, spread: 0.06, velSpread: 0.25, vy: -0.15, color: this.tinta, color2: '#ffffff', size: 0.13, size1: 0, life: 0.8 });
  }
  raccogli(dt) {
    const g = this.game, P = this.pos, S = this.S;
    for (const e of g.level.entities) {
      if (e instanceof Pickup) { if (e.remove || e.t < 0.3 || e.persistent && !/^(gem|heart$|arrows)/.test(e.type)) continue; const d = P.distanceTo(e.pos); if (d < 1.5 && !e.persistent) e.pos.lerp(P, 1 - Math.exp(-dt * 9)); if (d < 0.65) { e.collect(); S.raccolte++; this.carica(0.09); this.rumble(0.05, 0.25, 40); } } else if (e.projectile && e.owner === 'player' && e.vel && e.grav !== undefined && !e.stuck) {
        // an arrow that goes through her comes out made of light, and looks for its mark by itself
        if (!e.lume && !this.game.level.home) { const v = e.vel.clone().normalize(), w = P.clone().sub(e.pos), k = clamp(w.dot(v), -e.vel.length() * dt * 2 - 0.3, 0.3); if (w.addScaledVector(v, -k).length() < 0.75) { e.lume = true; S.frecce++; e.grav *= 0.25; e.obj.add(new VLight(this.tinta, 8, 9, 1.4)); g.audio.play('chargeReady', { vol: 0.7, pitch: 1.6 }); g.particles.ring(P.x, P.y, P.z, this.tinta, 1.4, 20); this.lampoT = 0.15; this.rumble(0.3, 0.6, 120); } }
        if (e.lume) this.guida(e, dt);
      }
    }
  }
  guida(a, dt) {
    const g = this.game, sp = a.vel.length(), v = a.vel.clone().divideScalar(sp); let best = null, bs = 0.86; for (const e of g.level.entities) { if (!e.enemy || !e.alive) continue; const w = V(e.pos.x, e.pos.y + (e.aimY ?? (e.height || 1) * 0.5), e.pos.z).sub(a.pos), d = w.length(); if (d > 26) continue; w.divideScalar(d); const k = w.dot(v); if (k > bs) { bs = k; best = w; } }
    if (best) a.vel.copy(v.lerp(best, 1 - Math.exp(-dt * 9)).normalize().multiplyScalar(sp)); a.obj.lookAt(a.pos.clone().add(a.vel)); g.particles.emit({ x: a.pos.x, y: a.pos.y, z: a.pos.z, count: 3, spread: 0.05, velSpread: 0.3, color: this.tinta, color2: '#ffffff', size: 0.24, size1: 0, life: 0.45 });
  }
}
