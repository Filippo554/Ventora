// The regatta of the west: one lap through twelve gates of buoys, around the islands and back. Breaths of wind on the
// water give a burst of speed; a pale boat repeats the best run. save.regBest { t, splits, ghost }, save.flags.regMedal
// (1 bronze, 2 silver, 3 gold); silver and gold bring new sails (save.boat.sail).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeBoat } from '../entities/boat.js';
import { clamp, lerp, angleDiff } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { noSnow } from '../engine/atmos.js';
import { fmt } from './race.js';

export const COURSE = [[-238, 2], [-264, 26], [-296, 34], [-332, 52], [-376, 46], [-420, 52], [-426, 8], [-438, -52], [-404, -100], [-352, -92], [-332, -34], [-276, -20]];
export const REG_MEDALS = [0, 95, 80, 69], HALF = 5.2;
export const SAILS = [['', 'Vele di Elio'], ['tramonto', 'Vele del Tramonto'], ['stelle', 'Vele di Stelle']];
const PUFFS = [[0, 0.5], [2, 0.5], [4, 0.5], [6, 0.45], [7, 0.55], [9, 0.45], [11, 0.5]], N = COURSE.length;
const dirAt = (i) => { const a = COURSE[(i + N - 1) % N], b = COURSE[(i + 1) % N]; return i === 0 ? Math.atan2(COURSE[1][0] - COURSE[0][0], COURSE[1][1] - COURSE[0][1]) : Math.atan2(b[0] - a[0], b[1] - a[1]); };
const paint = (g, col) => { const c = new THREE.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
function buoy(col, check) {
  const P = [paint(new THREE.CylinderGeometry(0.62, 0.78, 0.5, 26).translate(0, 0.06, 0), col), paint(new THREE.TorusGeometry(0.76, 0.12, 10, 30).rotateX(Math.PI / 2).translate(0, -0.06, 0), '#f2ead6'), paint(new THREE.CylinderGeometry(0.2, 0.58, 1.1, 22).translate(0, 0.85, 0), col), paint(new THREE.CylinderGeometry(0.42, 0.44, 0.2, 22).translate(0, 0.72, 0), '#f2ead6'), paint(new THREE.CylinderGeometry(0.045, 0.055, 2.2, 8).translate(0, 2.3, 0), '#6a4a2a'), paint(new THREE.SphereGeometry(0.1, 12, 9).translate(0, 3.45, 0), '#ffd24a')];
  if (check) { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) P.push(paint(new THREE.BoxGeometry(0.22, 0.22, 0.03).translate(0.16 + i * 0.22, 3.2 - j * 0.22, 0), (i + j) % 2 ? '#24262e' : '#f6f0e0')); } else { const t = new THREE.Shape(); t.moveTo(0, 0); t.lineTo(1.05, -0.36); t.lineTo(0, -0.72); P.push(paint(new THREE.ExtrudeGeometry(t, { depth: 0.03, bevelEnabled: false }).translate(0.04, 3.32, 0), col)); }
  return mergeGeometries(P);
}

export class Regatta {
  constructor(sea) { this.sea = sea; this.active = false; this.hold = 0; }
  get game() { return this.sea.game; }
  get open() { return !!this.sea.F.boatRode; }
  build(ow) {
    const mk = (o) => noSnow(new THREE.Mesh(o, this.mat)); this.mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide }); this.root = new THREE.Group(); this.root.name = 'regata'; this.root.visible = false; ow.scene.add(this.root); const L = buoy('#d8433a'), R = buoy('#3f9c6a'), S = buoy('#e8a92c', true);
    this.gates = COURSE.map(([x, z], i) => { const yaw = dirAt(i), c = Math.cos(yaw), s = Math.sin(yaw), b = [1, -1].map((d) => { const o = mk(i ? (d > 0 ? L : R) : S); o.castShadow = true; o.rotation.y = yaw; o.userData = { x: x + c * d * HALF, z: z - s * d * HALF }; return o; }); this.root.add(...b); return { x, z, yaw, b, i }; });
    // the two at the start are always there: whoever sails between them may begin
    this.start0 = new THREE.Group(); ow.scene.add(this.start0); this.start0.add(...this.gates[0].b);
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 17, 32, 1, true).translate(0, 8.5, 0), new THREE.ShaderMaterial({ uniforms: { uK: { value: 0.5 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying float vY; varying vec3 vN, vV; void main(){ vY = uv.y; vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }', fragmentShader: 'uniform float uK; varying float vY; varying vec3 vN, vV; void main(){ float e = pow(clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 2.4); gl_FragColor = vec4(vec3(1.0, 0.74, 0.28) * e * pow(1.0 - vY, 1.6) * smoothstep(0.0, 0.04, vY) * uK, 1.0); }' }));
    this.mark = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial({ color: '#ffd24a', fog: false })); this.root.add(this.beam, this.mark);
    // breaths of wind: three chevrons of light lying on the water, pointing along the course
    const ch = (z) => { const s = new THREE.Shape(); s.moveTo(0, 1.1); s.lineTo(1.5, 0); s.lineTo(1.5, -0.6); s.lineTo(0, 0.5); s.lineTo(-1.5, -0.6); s.lineTo(-1.5, 0); s.closePath(); return new THREE.ShapeGeometry(s).rotateX(Math.PI / 2).translate(0, 0, z); }, cg = mergeGeometries([ch(-1.9), ch(0), ch(1.9)]);
    this.puffs = PUFFS.map(([i, t]) => { const a = COURSE[i], b = COURSE[(i + 1) % N], o = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: '#bff4ff', transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide, fog: false })); o.renderOrder = 4; o.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]); this.root.add(o); return { x: lerp(a[0], b[0], t), z: lerp(a[1], b[1], t), o, back: 0 }; });
  }
  near() { const S = this.sea; return !this.active && this.open && !S.octo.on && Math.hypot(S.pos.x - COURSE[0][0], S.pos.z - COURSE[0][1]) < 10 && Math.abs(S.v) < 9; }
  async offer() {
    const g = this.game, S = this.sea, F = S.F, sv = g.save, b = sv.regBest; S.v = 0;
    if (!F.regTold) { F.regTold = true; await g.say([{ s: '', t: 'Regata di Ponente. Un giro intorno alle isole, tra le boe: rosse a sinistra, verdi a destra.' }, { s: '', t: 'Le frecce di luce sull\'acqua sono soffi di vento. Passaci sopra, e la barca volerà.' }]); }
    const m = F.regMedal || 0, opt = [b ? `Alla partenza! (record ${fmt(b.t)})` : 'Alla partenza!', 'Medaglie', ...(m >= 2 ? ['Cambia le vele'] : []), 'Un\'altra volta'], r = await g.choose(opt, 'Regata di Ponente');
    if (opt[r] === 'Medaglie') return g.say([{ s: '', t: `Oro: ${fmt(REG_MEDALS[3])}. Argento: ${fmt(REG_MEDALS[2])}. Bronzo: ${fmt(REG_MEDALS[1])}.\n${m ? 'La tua medaglia: ' + ['', 'bronzo', 'argento', 'oro'][m] + '.' : 'Non hai ancora una medaglia.'}` }]);
    if (opt[r] === 'Cambia le vele') { const L = SAILS.slice(0, m); const q = await g.choose(L.map((s) => s[1]), 'Quali vele?'); if (L[q]) { sv.boat.sail = L[q][0]; S.dress(); g.audio.play('sail', { vol: 1.6 }); g.particles.magic(S.pos.x, 3, S.pos.z, '#ffe6a0', 40); g.saveGame(); } return; }
    if (r === 0) { await g.ui.fade(true, 260); this.start(); await g.ui.fade(false, 260); }
  }
  start() {
    const g = this.game, S = this.sea, p = g.player, G = this.gates[0]; if (!S.sailing) p.board(); this.active = true; this.t = 0; this.n = 0; this.hold = 3.6; this.count = 4; this.trail = []; this.trailT = 0; this.splits = []; this.lastHud = ''; this.wind = S.wind = -1.7; S.boost = 0; S.gusts = []; S.v = 0; S.turn = 0; for (const q of this.puffs) q.back = 0;
    S.pos.set(G.x - Math.sin(G.yaw) * 7, 0, G.z - Math.cos(G.yaw) * 7); S.yaw = G.yaw; this.last = [S.pos.x, S.pos.z]; g.camRig.snapBehind({ yaw: S.yaw }); g.camRig.pitch = 0.3; this.root.visible = true;
    const best = g.save.regBest; if (best && best.ghost) { const h = this.ghost = makeBoat(), m = new THREE.MeshStandardMaterial({ color: '#8fc8ff', emissive: '#4a90e0', emissiveIntensity: 0.6, transparent: true, opacity: 0.3, roughness: 0.4, side: THREE.DoubleSide }), drop = []; h.traverse((o) => { if (o.isMesh) { o.material = m; o.castShadow = o.receiveShadow = false; } else if (o.isLight || o.isVLight) drop.push(o); }); if (h.userData.light) drop.push(h.userData.light); for (const o of drop) o.parent?.remove(o); g.overworld.scene.add(h); this.runGhost(0, 0); }
    this.lit(); this.hud(true); g.updateMusic(true);
  }
  get next() { return (this.n + 1) % N; }
  lit() { const G = this.gates[this.next]; this.beam.position.set(G.x, -0.4, G.z); this.mark.position.set(G.x, 6, G.z); }
  update(dt, sail) {
    if (!this.start0) return; const g = this.game, S = this.sea, px = g.player.pos.x, pz = g.player.pos.z, on = this.active; this.start0.visible = this.open && px < -120 && Math.hypot(px - COURSE[0][0], pz - COURSE[0][1]) < 260; this.root.visible = on;
    const bob = (G) => { for (const o of G.b) { const u = o.userData, y = S.h(u.x, u.z); o.position.set(u.x, y, u.z); o.rotation.x = Math.sin(S.t * 1.2 + u.x) * 0.09; o.rotation.z = Math.cos(S.t * 1.05 + u.z) * 0.09; } }; if (this.start0.visible) bob(this.gates[0]); if (!on) return;
    if (!sail || g.level !== g.overworld) { this.stop(); g.ui.toast('Regata interrotta. Le boe a scacchi ti aspettano quando vuoi.', 3200); return; } if (g.mode !== 'play') return;
    for (const G of this.gates) if (G.i && Math.hypot(G.x - px, G.z - pz) < 240) bob(G); const nx = this.gates[this.next]; this.mark.position.y = S.h(nx.x, nx.z) + 5.8 + Math.sin(S.t * 4) * 0.3; this.mark.rotation.y = S.t * 2; this.beam.material.uniforms.uK.value = 0.55 + Math.sin(S.t * 5) * 0.12; S.wind = this.wind;
    if (this.hold > 0) { this.hold -= dt; const c = Math.ceil(this.hold / 0.9); if (c < this.count) { this.count = c; if (c > 0) { this.pop(String(c)); g.audio.fluteNote(1, 0.3); } else { this.hold = 0; S.v = 7; S.open = 1; this.pop('Via!'); g.audio.play('campana', { vol: 0.5, pitch: 1.7 }); g.audio.play('sail', { vol: 1.6 }); } } this.last = [S.pos.x, S.pos.z]; this.hud(); return; }
    this.t += dt; const [ax, az] = this.last, bx = S.pos.x, bz = S.pos.z, G = this.gates[this.next], s = Math.sin(G.yaw), c = Math.cos(G.yaw), d0 = (ax - G.x) * s + (az - G.z) * c, d1 = (bx - G.x) * s + (bz - G.z) * c; if (d0 <= 0 && d1 > 0) { const k = d0 / (d0 - d1), lx = lerp(ax, bx, k) - G.x, lz = lerp(az, bz, k) - G.z; if (Math.abs(lx * c - lz * s) < HALF + 0.9) this.passed(); } if (!this.active) return;
    for (const q of this.puffs) { q.back -= dt; q.o.visible = q.back <= 0; if (!q.o.visible) continue; q.o.position.set(q.x, S.h(q.x, q.z) + 0.3, q.z); q.o.material.opacity = 0.5 + 0.25 * Math.sin(S.t * 6); if (Math.hypot(q.x - bx, q.z - bz) < 4.2) { q.back = 20; S.boost = 2.6; S.v = Math.max(S.v, 13); this.pop('Soffio!'); g.audio.play('gust', { vol: 0.9 }); g.audio.play('sail', { vol: 1.6 }); g.particles.emit({ x: bx, y: 1, z: bz, count: 22, spread: 1.4, velSpread: 3, vy: 1.4, color: '#dffaff', size: 0.2, size1: 0, life: 0.8, gravity: 2 }); } }
    this.last = [bx, bz]; if ((this.trailT -= dt) <= 0) { this.trailT += 0.25; this.trail.push(Math.round(bx * 10), Math.round(bz * 10), Math.round(S.yaw * 100)); } this.runGhost(this.t, dt);
    if (this.t > 240 || Math.hypot(this.gates[this.next].x - bx, this.gates[this.next].z - bz) > 120) return this.finish('lost'); this.hud();
  }
  passed() {
    const g = this.game, S = this.sea; this.n++; g.audio.fluteNote(this.n % 5, 0.3); for (const o of this.gates[this.n % N].b) g.particles.magic(o.position.x, 2.4, o.position.z, '#ffe070', 14);
    if (this.n % 3 === 0) { const i = this.n / 3 - 1, b = g.save.regBest; this.splits.push(+this.t.toFixed(2)); if (b?.splits?.[i] && this.n < N) { const d = this.t - b.splits[i]; this.pop(`${d < 0 ? '−' : '+'}${Math.abs(d).toFixed(1)}`, d < 0 ? 'ok' : 'ko'); } } if (this.n === N) return this.finish('done'); this.lit();
  }
  runGhost(t, dt) {
    const h = this.ghost; if (!h) return; const a = this.game.save.regBest.ghost, n = a.length / 3 - 1; if (n < 1) return; const u = clamp(t / 0.25, 0, n), i = Math.min(n - 1, Math.floor(u)), k = u - i, x = lerp(a[i * 3], a[i * 3 + 3], k) / 10, z = lerp(a[i * 3 + 1], a[i * 3 + 4], k) / 10, y0 = a[i * 3 + 2] / 100, S = this.sea, yaw = y0 + angleDiff(y0, a[i * 3 + 5] / 100) * k; h.position.set(x, S.h(x, z), z); h.rotation.set(0, yaw, Math.sin(S.t) * 0.04, 'YXZ'); h.userData.sails(S.t, angleDiff(yaw, S.wind), 0.9, 1, dt); h.visible = Math.hypot(x - S.pos.x, z - S.pos.z) > 4 && u < n;
  }
  finish(why) {
    const g = this.game, t = +this.t.toFixed(2), medal = why === 'done' ? (t <= REG_MEDALS[3] ? 3 : t <= REG_MEDALS[2] ? 2 : t <= REG_MEDALS[1] ? 1 : 0) : 0, r = { why, t, medal, trail: this.trail, splits: this.splits }; this.result = { why, t, medal }; this.stop(); this.done(r);
  }
  async done(r) {
    const g = this.game, S = this.sea, F = S.F, sv = g.save, b = sv.regBest; if (r.why !== 'done') { g.ui.toast('Fuori rotta! Le boe a scacchi ti aspettano quando vuoi.', 3400); return; } const rec = !b || r.t < b.t; if (rec) sv.regBest = { t: r.t, splits: r.splits, ghost: r.trail }; g.ui.toast(`Tempo: ${fmt(r.t)}${rec ? ' · nuovo record!' : ' · record ' + fmt(b.t)}`, 5000); g.audio.play(r.medal ? 'fanfare' : 'smallItem'); const won = F.regMedal || 0; if (r.medal > won) F.regMedal = r.medal; for (let i = 0; i < 12 && S.v > 5; i++) await new Promise((q) => setTimeout(q, 100)); const prize = (n) => { sv.gems = Math.min(999, sv.gems + n); g.audio.play('gem', { pitch: 1.25 }); g.ui.gemPlus(n); g.ui.updateHud(); };
    if (g.mode !== 'play') return; if (!r.medal) await g.say([{ s: '', t: 'Le vele sbattono, un po\' offese. Tieni il vento alle spalle e passa sopra ai soffi di luce!' }]); else { await g.say([{ s: '', t: r.medal === 3 ? 'Medaglia d\'oro! Perfino i gabbiani sono rimasti indietro.' : r.medal === 2 ? 'Medaglia d\'argento! Ancora un soffio, e l\'oro è tuo.' : 'Medaglia di bronzo! La barca comincia a conoscere la strada.' }]); if (won < 1) prize(30);
      if (r.medal >= 2 && r.medal > won) { sv.boat.sail = SAILS[r.medal - 1][0]; S.dress(); g.audio.play('secret'); g.particles.magic(S.pos.x, 3, S.pos.z, '#ffe6a0', 60); g.ui.toast(r.medal === 3 ? 'Vele di Stelle: di notte brillano come il cielo!' : 'Vele del Tramonto: la barca non è mai stata così bella!', 4200); if (won < 2) prize(60); } } g.saveGame();
  }
  stop() { const g = this.game; this.active = false; this.hold = 0; if (this.ghost) { g.overworld.scene.remove(this.ghost); this.ghost.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); this.ghost = null; } this.root.visible = false; this.hud(false); g.updateMusic(true); }
  hud(show) { const el = this.el('rangehud'); if (show === false) { el.classList.remove('on'); return; } if (show === true) el.classList.add('on'); const h = `<b>${this.n}/${N}</b><span>boe</span><i></i><b class="t" style="min-width:3.2em">${fmt(this.t)}</b>`; if (h !== this.lastHud) el.innerHTML = this.lastHud = h; }
  el(id) { let e = document.getElementById(id); if (!e) { e = document.createElement('div'); e.id = id; document.body.appendChild(e); } return e; }
  pop(text, cls = '') { const el = this.el('rangepop'); el.textContent = text; el.className = cls; void el.offsetWidth; el.classList.add('go'); }
}
