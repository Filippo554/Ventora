// Chapter 5, "Il Silenzio": the valley loses its song, and with it colours and voices. The four Guardians Arin woke each kept one
// verse; every verse that comes home gives back a little colour and a few instruments. Then the whole song, under the great
// tree, and a fight between two notes.
// save.flags: silQ (Orla's dream told), silOn (the song is gone), silV { radici, vento, maree, brace }, silDone
import * as THREE from 'three';
import { L } from '../world/terrain.js';
import { damp, clamp, lerp } from '../engine/noise.js';
import { rate } from '../engine/particles.js';
import { VLight } from '../engine/vlights.js';
import { noSnow } from '../engine/atmos.js';
import { Ombra, PHASES } from '../entities/enemies5.js';
import { Boss } from '../entities/enemies.js';
import { Strix } from '../entities/enemies2.js';
import { Levania } from '../entities/enemies3.js';
import { Brontea } from '../entities/enemies4.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const VERSES = [
  { id: 'radici', at: [0, -127], who: [0, -135.5], face: 0, n: 3, notes: [0, 2], name: 'Strofa delle Radici', where: 'davanti al Tempio delle Radici, nella Selva' },
  { id: 'vento', at: [130, -63], who: [130, -66.5], up: 2.6, face: 0, n: 3, notes: [4, 3], name: 'Strofa del Vento', where: 'davanti al Tempio dei Venti, sulle Rupi' },
  { id: 'maree', at: null, who: null, face: 0, n: 4, notes: [1, 2], name: 'Strofa delle Maree', where: 'sulla spiaggia, davanti al Tempio delle Maree' },
  { id: 'brace', at: [82.5, 100], who: [90, 100], face: -Math.PI / 2, n: 4, notes: [3, 4], name: 'Strofa della Brace', where: 'davanti al Tempio della Brace, a sud-est' },
];
// what the villagers do without a voice (told by the narrator: nobody can speak)
const MUTE = {
  Pia: { s: '', t: 'Pia salta, indica il cielo, apre la bocca. Non ne esce niente. Allora ti prende la mano, e la stringe forte.' },
  Gino: { s: '', t: 'Gino batte due volte sulla pala del mulino. Il legno trema, ma non fa rumore. Scuote la testa e allarga le braccia.' },
  Bruno: { s: '', t: 'Bruno scrive su un cartellino: «Oggi si paga a gesti». Poi lo gira. Dietro c\'è scritto: «Aiuto».' },
  Marta: { s: '', t: 'Marta guarda il lago grigio. Disegna un pesce nella sabbia, poi lo cancella con il piede.' },
  Lena: { s: '', t: 'Lena ti mostra la borsa della posta. Le lettere sono tutte bianche: anche le parole se ne sono andate.' },
  Tomas: { s: '', t: 'Tomas pianta la lancia a terra. Nessun suono. Si porta due dita agli occhi, poi le punta verso l\'orizzonte: sta di guardia.' },
  Corrado: { s: '', t: 'Corrado indica il mare, poi l\'orecchio, poi di nuovo il mare. Le onde arrivano a riva senza un fruscio.' },
};
const GHOST = {
  radici: (g, x, z) => { const e = new Boss(g, x, z); e.bodyG.rotation.x = -0.3; e.bodyG.position.y = 2.1; e.headG.rotation.x = 0.05; e.lid.visible = false; return e; },
  vento: (g, x, z) => { const e = new Strix(g, x, z, { arena: { minX: x - 12, maxX: x + 12, minZ: z - 12, maxZ: z + 12 } }); e.spread(0.95, 0); e.body.rotation.x = -0.75; return e; },
  // her neck lives in coordinates of its own: here it rises from the water at the origin and looks towards +z
  maree: (g, x, z) => { const e = new Levania(g, 0, 0, { arena: { minX: -18, maxX: 18, minZ: -24, maxZ: 9 } }), H = e.M.H; H.position.set(0, 5.6, 3.6); H.lookAt(0, 5.0, 8); e.neck.update([V(-0.6, -7, -4.5), V(0.5, -0.8, -3), V(0, 3.6, -2.6), V(0, 5.6, 0.4), V(0, 5.75, 2.6)], 0); return e; },
  brace: (g, x, z) => new Brontea(g, x, z, { calm: true, arena: { minX: x - 12, maxX: x + 12, minZ: z - 12, maxZ: z + 12 } }),
};
const SIZE = { radici: 1.35, vento: 1.7, maree: 1, brace: 0.95 };

// a Guardian as the valley remembers it: only light, and only for a moment
class Spirit {
  constructor(game, v, x, y, z) {
    this.game = game; this.alive = true; this.pos = V(x, y, z); this.k = 0; this.want = 1; this.t = 0; const col = PHASES.find((q) => q.id === v.id).color; this.obj = new THREE.Group(); this.obj.position.copy(this.pos); this.obj.rotation.y = v.face; this.light = new VLight(col, 0, 26, 1.3); this.light.position.y = 4; this.U = { uK: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Color(col) } };
    const e = GHOST[v.id](game, x, z), o = e.obj; o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(SIZE[v.id]); const m = new THREE.MeshStandardMaterial({ color: '#000000', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, this.U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uK; uniform float uT; uniform vec3 uC; varying vec3 vW;').replace('#include <opaque_fragment>', 'float rim = pow(1.0 - abs(dot(normalize(vViewPosition), normalize(normal))), 1.7); float sc = 0.82 + 0.18 * sin(vW.y * 9.0 - uT * 2.4); outgoingLight = (uC * (0.13 + rim * 1.15) + vec3(rim * rim * 0.35)) * sc * uK * smoothstep(-0.2, 1.0, uK * 1.3 - fract(vW.y * 0.11 + 0.3) * 0.3); diffuseColor.a = 1.0;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'spirit';
    const kill = [], solid = []; o.traverse((q) => { if (q.isVLight || q.isLight || q.isPoints || q.isSprite) { kill.push(q); return; } if (q.isMesh) { const shader = q.material && (q.material.isShaderMaterial || (q.material.isMeshBasicMaterial && q.material.transparent)); if (shader) { kill.push(q); return; } q.material = m; q.castShadow = q.receiveShadow = false; q.renderOrder = 6; solid.push(q); } }); const deep = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true }); for (const q of solid) { if (q.isInstancedMesh || q.isSkinnedMesh) continue; const d = new THREE.Mesh(q.geometry, deep); d.renderOrder = 5; d.frustumCulled = q.frustumCulled; q.add(d); } // only the nearest skin glows, not what is inside for (const q of kill) { if (q.isVLight) q.intensity = 0; q.removeFromParent(); } for (const c of [e.collider, e.col]) if (c) game.level.collision.remove?.(c);
    noSnow(o); this.obj.add(o, this.light); this.m = m; this.e = e;
  }
  update(dt) { this.t += dt; if (this.e.spread) this.e.spread(0.86 + Math.sin(this.t * 1.1) * 0.12); this.k = clamp(this.k + (this.want ? dt * 0.55 : -dt * 0.5), 0, 1); this.U.uK.value = this.k; this.U.uT.value = this.t; this.light.intensity = this.k * 9; this.obj.position.y = this.pos.y + Math.sin(this.t * 0.9) * 0.12 + (1 - this.k) * -1.2; if (this.k > 0.1 && rate(0.6, dt)) this.game.particles.emit({ x: this.pos.x + (Math.random() - 0.5) * 6, y: this.pos.y + Math.random() * 5, z: this.pos.z + (Math.random() - 0.5) * 6, count: 1, vy: 0.7, velSpread: 0.2, color: '#' + this.U.uC.value.getHexString(), color2: '#ffffff', size: 0.12, size1: 0.02, life: 2 }); if (!this.want && this.k <= 0) { this.remove = true; this.alive = false; } }
}
// a verse, frozen in mid-air, with the shades that keep it
class VerseSite {
  constructor(game, v, i) {
    const ow = game.overworld; this.game = game; this.v = v; this.i = i; this.alive = true; const [x, z] = v.at, y = ow.collision.heightAt(x, z, 60); this.pos = V(x, y, z); this.k = 1; this.t = i * 2; this.fight = null; const g = this.obj = new THREE.Group(); g.position.copy(this.pos);
    this.m = new THREE.MeshStandardMaterial({ color: '#0c0b10', roughness: 0.18, metalness: 0.3, emissive: PHASES[i].color, emissiveIntensity: 0 }); const n = this.n = new THREE.Group(), head = new THREE.SphereGeometry(0.34, 28, 20).scale(1.3, 0.92, 0.8); for (const s of [-1, 1]) { const h = new THREE.Mesh(head, this.m); h.position.set(s * 0.62 - 0.1, -0.7 + s * 0.12, 0); h.rotation.z = 0.4; h.castShadow = true; n.add(h); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 10), this.m); st.position.set(s * 0.62 + 0.27, 0.18 + s * 0.12, 0); n.add(st); } const b = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.26, 0.12), this.m); b.position.set(0.27, 1.0, 0); b.rotation.z = 0.19; n.add(b); n.position.y = 3.1; g.add(n);
    this.veil = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.3, 9, 36, 1, true).translate(0, 4.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uK: { value: 1 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vU; uniform float uT; uniform float uK; void main(){ float a = sin(vU.x * 44.0 + sin(vU.y * 7.0 - uT * 1.4) * 1.6) * 0.5 + 0.5; float f = smoothstep(0.0, 0.08, vU.y) * pow(1.0 - vU.y, 1.5); gl_FragColor = vec4(vec3(0.02, 0.018, 0.03), (0.25 + a * 0.45) * f * uK); }' })); g.add(this.veil); this.light = new VLight(PHASES[i].color, 0, 16, 1.4); this.light.position.y = 3; g.add(this.light); noSnow(g);
  }
  update(dt) {
    const g = this.game, p = g.player, t = (this.t += dt), d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z); this.n.position.y = 3.1 + Math.sin(t * 0.8) * 0.18; this.n.rotation.y += dt * (this.free ? 2.5 : 0.25); this.veil.material.uniforms.uT.value = t; const vk = this.veil.material.uniforms.uK; vk.value = damp(vk.value, this.free || this.fight ? (this.free ? 0 : 0.5) : 1, 2, dt); this.m.emissiveIntensity = damp(this.m.emissiveIntensity, this.free ? 2.6 : 0.03, 3, dt); this.light.intensity = damp(this.light.intensity, this.free ? 9 : 0, 3, dt);
    if (this.gone) { this.k -= dt * 0.9; this.obj.scale.setScalar(Math.max(0.01, this.k)); this.obj.position.y += dt * 5; if (this.k <= 0) { this.remove = true; this.alive = false; } return; }
    if (this.free || g.mode !== 'play') return;
    if (!this.fight && d < 9.5 && Math.abs(p.pos.y - this.pos.y) < 5) { this.fight = []; g.audio.play('hush'); g.ui.toast('Le Ombre mute si stringono intorno alla strofa!', 2400); for (let k = 0; k < this.v.n; k++) { const a = k / this.v.n * 6.283 + 0.5, e = new Ombra(g, this.pos.x + Math.sin(a) * 4.5, this.pos.z + Math.cos(a) * 4.5, { leash: [this.pos.x, this.pos.z, 9] }); this.fight.push(e); g.addEntity(e); } }
    if (this.fight) { if (this.fight.every((e) => !e.alive)) { this.free = true; g.silence.verse(this); } else if (d > 32 || this.fight.some((e) => e.remove && e.alive)) { for (const e of this.fight) if (e.alive) { e.alive = false; e.remove = true; } this.fight = null; } }
  }
}
// the Silence, once somebody has listened to it: a small white thing that sits under the great tree
class Pausa {
  constructor(game) {
    const ow = game.overworld; this.game = game; this.alive = true; this.t = 0; const x = L.tree[0] + 6.5, z = L.tree[1] - 8.5; this.pos = V(x, ow.collision.heightAt(x, z, 60), z); this.obj = new THREE.Group(); this.obj.position.copy(this.pos); const w = new THREE.MeshStandardMaterial({ color: '#fbf8f2', roughness: 0.75, emissive: '#c8d4ff', emissiveIntensity: 0.18 }), ink = new THREE.MeshBasicMaterial({ color: '#2a2634' }), b = this.b = new THREE.Group(); this.obj.add(b);
    const P = [[0.001, 0], [0.2, 0], [0.24, 0.05], [0.22, 0.18], [0.17, 0.3], [0.165, 0.4], [0.14, 0.5], [0.08, 0.56], [0.001, 0.58]].map(([r, y]) => new THREE.Vector2(r, y)), s = new THREE.Mesh(new THREE.LatheGeometry(P, 32), w); s.castShadow = true; b.add(s); for (const q of [-1, 1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.0055, 8, 16, Math.PI * 0.85), ink); l.position.set(q * 0.065, 0.415, 0.148); l.rotation.set(-0.1, q * 0.4, Math.PI + 0.25); b.add(l); const h = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), w); h.scale.set(0.7, 1.2, 0.7); h.position.set(q * 0.2, 0.22, 0.07); b.add(h); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.013, 0.17, 8), w); f.position.set(q * 0.045, 0.66, 0); b.add(f); }
    this.light = new VLight('#dfe6ff', 1.6, 6, 1.5); this.light.position.y = 0.6; this.obj.add(this.light); this.interact = { label: 'Ascolta', range: 2, can: () => game.player.state === 'normal', do: () => this.listen() };
  }
  async listen() { const g = this.game, S = g.save; S.flags.listened = (S.flags.listened || 0) + 1; g.audio.duck(0.0, 6); this.hush = 6; g.player.yaw = Math.atan2(this.pos.x - g.player.pos.x, this.pos.z - g.player.pos.z); await wait(900); if (S.hp < S.maxHp) { S.hp = Math.min(S.maxHp, S.hp + 8); g.ui.updateHud(); } this.i = ((this.i ?? -1) + 1) % 3; await g.say([[{ s: '', t: 'Vi sedete vicini, senza dire niente. Dopo un po\' ti accorgi che stai sorridendo.' }], [{ s: '', t: 'Una foglia cade. Il piccolo Silenzio la guarda scendere fino a terra, poi ti guarda, come a chiedere: «Hai sentito?».' }], [{ s: '', t: 'Per un istante la valle intera trattiene il fiato. Poi un uccello riprende a cantare, e non era mai stato così bello.' }]][this.i]); }
  update(dt) { const g = this.game, t = (this.t += dt), p = g.player; this.hush = Math.max(0, (this.hush || 0) - dt); const d = Math.hypot(p.pos.x - this.pos.x, p.pos.z - this.pos.z); if (d < 9) this.b.rotation.y = damp(this.b.rotation.y, Math.atan2(p.pos.x - this.pos.x, p.pos.z - this.pos.z), 3, dt); this.b.scale.set(1 + Math.sin(t * 1.6) * 0.012, 1 - Math.sin(t * 1.6) * 0.02, 1); this.b.rotation.z = Math.sin(t * 0.7) * 0.05; if (rate(0.05, dt)) g.particles.emit({ x: this.pos.x, y: this.pos.y + 0.5, z: this.pos.z, count: 1, spread: 0.3, vy: 0.25, velSpread: 0.08, color: '#ffffff', color2: '#c8d4ff', alpha: 0.7, alpha2: 0, size: 0.06, size1: 0.02, life: 2.5 }); }
}

export class Silence {
  constructor(game) { this.game = game; this.g = 0; this.sites = []; }
  get F() { return this.game.save.flags; }
  get on() { const S = this.game.save; return !!(S && S.flags && S.flags.silOn && !S.flags.silDone); }
  get count() { const v = this.F.silV || {}; return VERSES.filter((q) => v[q.id]).length; }
  get music() { return this.on ? (this.count ? 'valley' : 'none') : null; }
  points() { const c = this.game.overworld.seaTemple.shore; VERSES[2].at = [c.x + 3, c.z]; VERSES[2].who = [c.x - 9, c.z - 9]; VERSES[2].face = Math.PI / 2; }
  // how grey the world is: 1 when the song has just gone, 0 when it is whole
  want() { const S = this.game.save; if (!this.on || this.game.mode === 'title' || this.game.dream?.on) return 0; if (this.game.level.name === 'silenzio') return 0.8 * (1 - this.game.level.lit.slice(0, 4).reduce((a, b) => a + b, 0) / 4); return S.songs.valley ? 0.1 : 1 - this.count * 0.22; }
  sync() {
    const g = this.game, ow = g.overworld; for (const s of this.sites) { ow.scene.remove(s.obj); s.remove = true; s.alive = false; } this.sites = []; ow.entities = ow.entities.filter((e) => !e.verseSite && !e.pausa); if (this.pausa) { ow.scene.remove(this.pausa.obj); this.pausa.remove = true; this.pausa = null; }
    if (!g.save || !this.F) return; if (this.on) { this.points(); VERSES.forEach((v, i) => { if ((this.F.silV || {})[v.id]) return; const s = new VerseSite(g, v, i); s.verseSite = true; this.sites.push(s); ow.entities.push(s); ow.scene.add(s.obj); }); }
    if (this.F.silDone) { const q = this.pausa = new Pausa(g); q.pausa = true; ow.entities.push(q); ow.scene.add(q.obj); }
    this.key = this.stamp();
  }
  stamp() { const F = this.F; return `${this.game.slot}|${this.game.save.savedNew || ''}|${!!F.silOn}|${!!F.silDone}|${Object.keys(F.silV || {}).length}`; }
  markers(out) { if (!this.on) { if (this.F.silQ && !this.F.silOn) out.push({ x: L.tree[0], z: L.tree[1], color: '#f4f0ff', shape: 'star', r: 8 }); return; } if (this.game.save.songs.valley) { out.push({ x: L.tree[0], z: L.tree[1], color: '#fff4d8', shape: 'star', r: 8 }); return; } this.points(); VERSES.forEach((v, i) => { if (!(this.F.silV || {})[v.id]) out.push({ x: v.at[0], z: v.at[1], color: PHASES[i].color, shape: 'star', r: 8 }); }); }
  update(dt) {
    const g = this.game, S = g.save; this.g = damp(this.g, this.want(), 0.9, dt); if (Math.abs(this.g) < 0.002) this.g = 0; const u = g.print && g.print.uniforms; if (u) { this.sat0 = this.sat0 ?? u.uSat.value; u.uSat.value = this.sat0 * (1 - this.g * 0.94); this.spots(dt, u.uSpot.value); }
    if (!S || !S.flags) return;
    if (g.audio) g.audio.valleyK = this.on ? (S.songs.valley ? 4 : this.count) : undefined;
    if (g.mode === 'title') { this.busy = false; if (this.tick) { g.removeTicker(this.tick); this.tick = null; } return; } if (g.level === g.overworld && this.key !== this.stamp()) this.sync();
    const F = this.F, p = g.player; if (F.silQ && !F.silOn && !this.busy && g.mode === 'play' && g.level === g.overworld && p.state === 'normal' && Math.hypot(p.pos.x - L.tree[0], p.pos.z - L.tree[1]) < 15) this.steal();
  }
  // the round places where colour survives
  spots(dt, q) {
    const g = this.game, on = this.g > 0.01, cam = g.camera, put = (i, p, y, r, k) => { const v = (this.sv ||= V()).set(p.x, p.y + y, p.z), d = v.distanceTo(cam.position); v.project(cam); if (v.z > 1 || k < 0.01) { q[i].w = 0; return; } q[i].set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5, r / Math.max(d, 1.5) / (2 * Math.tan(cam.fov * Math.PI / 360)), k); };
    if (!on || g.mode === 'title') { for (const s of q) s.w = 0; return; }
    put(0, g.player.pos, 1, 2.6, 0.85); if (this.spirit && !this.spirit.remove) put(1, this.spirit.pos, 3, 11, this.spirit.k); else q[1].w = 0;
    if (this.wave) { const w = this.wave; w.t += dt; put(2, w.p, 1, 4 + w.t * w.t * 26, clamp(1.6 - w.t / 3.2, 0, 1)); if (w.t > 5.2) { this.wave = null; q[2].w = 0; } } else { const s = this.sites.find((x) => x.free && !x.gone); if (s) put(2, s.pos, 3, 4.5, 1); else q[2].w = 0; }
  }
  // -------------------------------------------------------------- the people
  mute(npc) {
    const g = this.game; if (npc.name === 'Maestra Orla') return this.orla(npc);
    const l = MUTE[npc.name]; npc.talking = true; return g.say([l || { s: '', t: 'Le labbra si muovono, ma la voce non arriva.' }], { npc });
  }
  async orla(npc) {
    const g = this.game, F = this.F, S = g.save;
    if (S.songs.valley) return g.say([{ s: '', t: 'Orla ti sente fischiettare le quattro strofe, tutte in fila. Chiude gli occhi. Poi, con il bastone, scrive nella terra: «Sotto l\'Albero. Adesso.»' }], { npc });
    if (this.count) return g.say([{ s: '', t: 'Orla accosta l\'orecchio al tuo petto e annuisce: qualcosa, lì dentro, ha ricominciato a suonare. Nella terra scrive: «Continua».' }], { npc });
    return g.say([{ s: '', t: 'Orla muove le labbra, ma non esce niente. Allora prende il bastone e scrive nella terra, adagio.' }, { s: '', t: '«Il canto era fatto di quattro strofe. Una per ogni Custode. Chi le ha svegliate può chiederle di nuovo.»' }, { s: '', t: 'Disegna un albero, una spirale di vento, un\'onda e una fiamma. Poi ti mette una mano sulla spalla.' }], { npc });
  }
  async quest(npc) {
    const g = this.game, F = this.F; if (!F.emberDone || !F.orlaEmberEnd || F.silQ) return false;
    await g.say([
      { s: 'Maestra Orla', t: 'Arin, resta un momento. Stanotte ho sognato la valle. C\'erano tutti, e tutti cantavano. Ma io non sentivo nulla.' },
      { s: 'Maestra Orla', t: 'Radici, vento, mare, fuoco: li hai svegliati uno a uno. E adesso la valle canta come non cantava da cento anni. Forse, però, canta troppo forte.' },
      { s: 'Maestra Orla', t: 'C\'è qualcuno che non abbiamo mai invitato. È più vecchio dell\'Albero, e non ha mai chiesto niente. Vai a vedere come sta l\'Albero Madre, ti prego. Con il cuore aperto, e con la spada al fianco.' },
    ], { npc });
    F.silQ = true; g.ui.objective('Raggiungi l\'Albero Madre, a sud del borgo'); g.attachMarkers(); g.saveGame(); return true;
  }
  // the song is taken from the tree
  async steal() {
    if (this.busy) return; this.busy = true; const g = this.game, ow = g.overworld, p = g.player, F = this.F, S = g.save, [tx, tz] = L.tree, ty = ow.terrain.heightAt(tx, tz); const { Silenzio } = await import('../entities/enemies5.js'); let B = null;
    await g.cutscene(async () => {
      ow.weather.set('clear', true); g.camRig.setCut(V(tx + 9, ty + 3, tz - 19), V(tx, ty + 8, tz), 1); await wait(2300); g.audio.stopMusic(1.6); g.audio.play('hush', { pitch: 0.7 });
      B = new Silenzio(g, tx - 4.5, tz - 9, { R: 14 }); B.pos.y = ow.terrain.heightAt(tx - 4.5, tz - 9); const y0 = B.pos.y; B.setState('intro'); B.targetable = false; B.fade = 1; ow.scene.add(B.obj); const tick = () => { const y = B.pos.y; B.update(1 / 60); B.pos.y = y; B.obj.position.set(B.pos.x, y0, B.pos.z); }; this.tick = tick; g.addTicker(tick);
      const q = B.obj.position; g.camRig.setCut(V(q.x + 5.5, y0 + 2.4, q.z - 8), V(q.x, y0 + 4.1, q.z), 1.1); await wait(2600); g.audio.play('hush'); await wait(1400);
      // the ribbon of the song leaves the branches
      const t0 = performance.now(), C = PHASES.map((x) => x.color); g.audio.melody([0, 2, 4, 3, 1, 2, 3, 4], 0.34); g.camRig.setCut(V(tx + 13, ty + 4, tz - 17), V(tx - 3, ty + 6, tz - 5), 1); while (performance.now() - t0 < 3200) { const k = (performance.now() - t0) / 3200; for (let i = 0; i < 4; i++) { const a = k * 9 + i * 1.57, r = 5 * (1 - k) + 0.4; g.particles.emit({ x: lerp(tx, q.x, k) + Math.sin(a) * r, y: lerp(ty + 11, y0 + 4.6, k), z: lerp(tz, q.z, k) + Math.cos(a) * r, count: 2, velSpread: 0.3, color: C[i], color2: '#ffffff', size: 0.4, size1: 0.03, life: 1.2 }); } await wait(30); }
      F.silOn = true; F.silV = {}; g.audio.play('stomp', { pitch: 0.4 }); g.audio.play('hush', { pitch: 0.5, vol: 1.4 }); g.camRig.shake(0.25, 1.2); g.ui.flash('#ffffff', 0.5); this.g = Math.max(this.g, 0.35); g.camRig.setCut(V(tx + 26, ty + 15, tz - 34), V(tx - 4, ty + 6, tz), 0.6); B.setState('free'); await wait(4200);
    });
    if (this.tick) { g.removeTicker(this.tick); this.tick = null; } if (B) ow.scene.remove(B.obj);
    await g.say([{ s: '', t: 'Il canto se n\'è andato. Non il vento, non l\'acqua, non i passi: proprio il canto. E, con lui, i colori.' }, { s: '', t: 'Ma quattro strofe risuonano ancora, lontane, dove i Custodi le hanno tenute strette.' }]);
    g.ui.objective('Ritrova le quattro strofe presso i templi dei Custodi'); this.sync(); g.attachMarkers(); g.updateMusic(true); g.saveGame(); this.busy = false;
  }
  // the shades are gone: the Guardian gives its verse back
  async verse(site) {
    const g = this.game, ow = g.overworld, v = site.v, i = site.i, F = this.F, p = g.player, [wx, wz] = v.who, wy = ow.collision.heightAt(wx, wz, 60), y = (v.id === 'maree' ? Math.max(0.2, wy) : wy) + (v.up || 0), C = PHASES[i].color; let sp = null; this.busy = true; await wait(700);
    const dx = site.pos.x - wx, dz = site.pos.z - wz, d = Math.hypot(dx, dz) || 1, far = 14.5, cx = wx + dx / d * far + dz / d * 5, cz = wz + dz / d * far - dx / d * 5, cy = Math.max(ow.collision.heightAt(cx, cz, 60), y) + 2.2;
    await g.cutscene(async () => {
      p.setLock(null); p.yaw = Math.atan2(wx - p.pos.x, wz - p.pos.z); g.audio.play('bell', { pitch: 0.75 }); g.camRig.setCut(V(cx, cy, cz), V(wx, y + 3, wz), 1.1); await wait(700); sp = new Spirit(g, v, wx, y, wz); this.spirit = sp; ow.entities.push(sp); ow.scene.add(sp.obj); g.audio.play(['roar', 'screech', 'serpent', 'tortoise'][i], { vol: 0.4, pitch: 0.8 }); await wait(2600);
      g.audio.melody(v.notes, 0.75); g.particles.magic(site.pos.x, site.pos.y + 3, site.pos.z, C, 80); await wait(1700); site.gone = true; (F.silV = F.silV || {})[v.id] = true; this.sites = this.sites.filter((s) => s !== site); this.key = this.stamp(); g.audio.valleyK = this.count; this.wave = { p: site.pos.clone(), t: 0 }; g.audio.play('secret'); g.ui.flash(C, 0.22); g.particles.ring(p.pos.x, p.pos.y + 0.3, p.pos.z, C, 9, 80); g.updateMusic(true); await wait(2400);
    });
    await g.say([[{ s: '', t: 'Morvath non ha più rovi negli occhi. China la testa coronata di rami, e il bosco ricorda di essere verde.' }], [{ s: '', t: 'Strix apre le ali senza un fruscio. Una piuma di luce ti sfiora la guancia: il vento ha di nuovo una direzione.' }], [{ s: '', t: 'Levania canta sott\'acqua, e tu la senti con le ossa più che con le orecchie. L\'azzurro torna, un\'onda alla volta.' }], [{ s: '', t: 'Brontea sbuffa, e l\'aria sa di pane e di camino. Il rosso torna per ultimo, come le braci sotto la cenere.' }]][i]);
    sp.want = 0; const n = this.count; g.ui.areaTitle(v.name, `${n} di 4`);
    if (n < 4) { const L2 = VERSES.filter((q) => !F.silV[q.id]); g.ui.objective(L2.length === 1 ? `L'ultima strofa è ${L2[0].where}` : `Ritrova le strofe rimaste: ${L2.length} su 4`); } else { await wait(1800); await g.say([{ s: '', t: 'Quattro strofe. Le canticchi sottovoce, una dopo l\'altra, e si incastrano come se non si fossero mai lasciate.' }]); await g.flute.teach('valley', 'La valle'); g.ui.objective('Suona il Canto della Valle sotto l\'Albero Madre'); }
    g.attachMarkers(); g.saveGame(); this.busy = false;
  }
  // -------------------------------------------------------------- the song, whole
  async song() {
    const g = this.game, p = g.player, d = Math.hypot(p.pos.x - L.tree[0], p.pos.z - L.tree[1]);
    if (!this.on) { for (let i = 0; i < 4; i++) g.particles.ring(p.pos.x, p.pos.y + 0.3 + i * 0.4, p.pos.z, PHASES[i].color, 4 + i, 50); g.ui.toast('Per un momento tutta la valle canta con te. Poi, insieme, tacete. Ed è bello anche quello.', 4200); return; }
    if (d > 24) { g.ui.toast('Il canto vola verso sud, dove l\'Albero Madre aspetta. Suonalo laggiù.', 3400); return; }
    return this.enter();
  }
  async enter(quick) {
    const g = this.game, ow = g.overworld, p = g.player, [tx, tz] = L.tree, ty = ow.terrain.heightAt(tx, tz); if (g.transitioning) return; g.transitioning = true; this.reached = 0;
    if (!quick) await g.cutscene(async () => { g.audio.stopMusic(1); g.camRig.setCut(V(p.pos.x + 5, p.pos.y + 1.6, p.pos.z + 5), V(p.pos.x, p.pos.y + 2.6, p.pos.z), 1.2); for (let k = 0; k < 70; k++) { const a = k * 0.5; for (let i = 0; i < 4; i++) g.particles.emit({ x: p.pos.x + Math.sin(a + i * 1.57) * (2.6 - k * 0.02), y: p.pos.y + k * 0.09, z: p.pos.z + Math.cos(a + i * 1.57) * (2.6 - k * 0.02), count: 2, vy: 1.4, velSpread: 0.25, color: PHASES[i].color, color2: '#ffffff', size: 0.26, size1: 0.02, life: 1.5 }); if (k % 18 === 0) g.audio.play('bell', { pitch: 0.75 + k * 0.012 }); if (k === 34) g.camRig.setCut(V(tx + 8, ty + 3, tz - 20), V(tx, ty + 12, tz), 0.8); await wait(45); } });
    g.mode = 'cutscene'; g.saveGame(); await g.ui.whiteout(true, 900); p.setLock(null); g.setLevel(g.buildDungeon('silenzio')); g.save.level = 'overworld'; const sp = g.dungeon.playerSpawn(); p.setPos(sp.x, 0, sp.z, sp.yaw); p.state = 'normal'; g.camRig.snapBehind(p); g.camRig.pitch = 0.24; g.camRig.pivot.set(sp.x, 1.5, sp.z); g.camRig.clearCut(); g.audio.setAmbience('dungeon'); g.audio.setReverb(0.75); g.ui.updateHud(); g.save.hp = g.save.maxHp; g.save.arrows = Math.max(g.save.arrows, 20); g.ui.updateHud();
    await g.warmLevel(); await g.ui.whiteout(false, 1200); g.mode = 'play'; g.transitioning = false; g.updateMusic(true); g.ui.areaTitle(g.dungeon.title, g.dungeon.subtitle); g.ui.objective('Avvicinati al Silenzio');
  }
  kneel() { const g = this.game; g.dungeon.bossOn = false; g.dungeon.done = true; g.dungeon.waiting = true; g.audio.stopMusic(1.4); g.ui.objective('Suona il Canto della Valle'); setTimeout(() => { if (g.level.name === 'silenzio' && g.mode === 'play') g.say([{ s: '', t: 'La maschera è piena di crepe, e dalle crepe esce luce. Il Silenzio non combatte più. Aspetta.' }, { s: '', t: 'Forse aspettava da sempre che qualcuno suonasse per lui.' }]); }, 1500); }
  async finale() {
    const g = this.game, S = g.save, F = this.F, H = g.dungeon, B = H.boss, p = g.player, ow = g.overworld; this.busy = true; g.endingMusic = true;
    await g.cutscene(async () => { p.yaw = Math.atan2(B.pos.x - p.pos.x, B.pos.z - p.pos.z); g.camRig.setCut(V(B.pos.x + 4.5, 3, B.pos.z + 8.5), V(B.pos.x, 3.4, B.pos.z), 1); await wait(2200); });
    await g.say([
      { s: 'Il Silenzio', t: 'Cantate. Dall\'alba alla notte, cantate. E nessuno, mai, che si fermi a sentire me.' },
      { s: '', t: 'Arin riprende il flauto. Suona le prime sette note. Poi lo abbassa, e aspetta.' },
      { s: '', t: 'E in quell\'attesa c\'è tutto: il bosco che respira, il mare che si ritira, la brace che crepita piano. C\'è posto per tutti.' },
      { s: 'Il Silenzio', t: 'Quello spazio... è per me?' },
      { s: '', t: 'Arin annuisce. Senza una pausa, un canto è soltanto rumore. Poi suona l\'ultima nota.' },
    ]);
    await g.cutscene(async () => {
      g.camRig.setCut(V(B.pos.x + 1.5, 4.6, B.pos.z + 9), V(B.pos.x, 4.2, B.pos.z), 0.8); g.audio.melody([4], 1.6); H.lightRing(4); for (const c of B.cracks) c.visible = true; await wait(1500); B.setState('free'); g.audio.play('heartContainer'); for (let i = 0; i < 4; i++) { g.particles.magic(B.pos.x, 4 + i, B.pos.z, PHASES[i].color, 60); await wait(420); } g.camRig.setCut(V(9, 8, 19), V(0, 6, 0), 0.5); await wait(2600); S.flags.silDone = true; S.flags.endTime5 = S.playTime; S.dream = S.dream || {}; S.dream.cloaks = S.dream.cloaks || {}; S.dream.cloaks.aurora = true; g.secondo.finished(); await g.ui.whiteout(true, 1400);
    });
    // the valley, all of it, under the tree at sunset
    const [tx, tz] = L.tree, ty = ow.terrain.heightAt(tx, tz), Fz = g.festa, keep = []; g.transitioning = true; g.mode = 'cutscene'; g.setLevel(ow); S.level = 'overworld'; g.save.silence = undefined; delete g.save.silence; ow.area = 'tree'; ow.weather.set('clear', true); ow.sky.transition = null; ow.sky.time = 0.735; ow.respawnEnemies(); this.g = 0; this.sync(); g.audio.setAmbience('outdoor'); g.audio.setReverb(0.25); g.ui.bossBar(null);
    const N = ow.entities.filter((e) => e.npc && e.obj); N.forEach((n, i) => { keep.push([n, n.pos.clone(), n.baseYaw, n.path]); const a = Math.PI + (i - (N.length - 1) / 2) * 0.3, r = 15.5 + (i % 2) * 1.6, x = tx + Math.sin(a) * r, z = tz + Math.cos(a) * r; n.pos.set(x, ow.collision.heightAt(x, z, 60), z); n.path = null; n.baseYaw = n.yaw = Math.atan2(tx - x, tz - z); n.obj.position.copy(n.pos); if (n.collider) { n.collider.x = x; n.collider.z = z; } }); const px = tx, pz = tz - 10.5; p.setPos(px, ow.collision.heightAt(px, pz, 60), pz, 0); p.state = 'normal'; p.setCloak('aurora'); S.dream.cloak = 'aurora';
    const sp = VERSES.map((v, i) => { const a = Math.PI + (i - 1.5) * 1.02 + Math.PI, r = 21, x = tx + Math.sin(a) * r, z = tz + Math.cos(a) * r, s = new Spirit(g, { ...v, face: Math.atan2(tx - x, tz - z) }, x, ow.terrain.heightAt(x, z), z); s.U.uC.value.set(PHASES[i].color); ow.entities.push(s); ow.scene.add(s.obj); return s; }); if (ow.greatTree.userData.bloom) ow.greatTree.userData.bloom();
    await g.cutscene(async () => {
      g.camRig.setCut(V(tx + 3, ty + 2.4, tz - 21), V(tx, ty + 5, tz), 0, { snap: true }); await g.warmLevel(); g.audio.valleyK = 4; g.audio.playMusic('valley', 0.8); await g.ui.whiteout(false, 1800); g.camRig.setCut(V(tx - 7, ty + 3.6, tz - 24), V(tx, ty + 7, tz), 0.25); await wait(5200);
      g.camRig.setCut(V(tx + 5.5, ty + 2.1, tz - 5.5), V(tx - 1, ty + 1.6, tz - 14), 0, { snap: true }); await wait(120); g.camRig.setCut(V(tx + 3, ty + 1.9, tz - 5.8), V(tx - 2, ty + 1.7, tz - 14), 0.3); await wait(4600);
      if (Fz && Fz.rocket) { const base = Fz.fy; for (let k = 0; k < 5; k++) setTimeout(() => { Fz.fy = Fz.fy ?? ty; Fz.rocket(); }, k * 700); setTimeout(() => { Fz.fy = base; }, 6000); } g.camRig.setCut(V(tx + 26, ty + 17, tz - 40), V(tx, ty + 9, tz + 4), 0, { snap: true }); await wait(100); g.camRig.setCut(V(tx + 19, ty + 22, tz - 46), V(tx, ty + 10, tz + 4), 0.2); await wait(6000);
    });
    await g.say([{ s: 'Maestra Orla', t: 'Senti, Arin? Adesso, tra una nota e l\'altra, c\'è qualcuno che ascolta. È così che un canto diventa casa.' }, { s: 'Pia', t: 'Ma allora quello piccolino, bianco bianco, sotto l\'Albero... può restare? Per favore!' }, { s: '', t: 'Tra le radici, una cosina bianca ha chiuso gli occhi. Non dorme. Sta ascoltando.' }]);
    await g.ui.fade(true, 900); for (const s of sp) { s.remove = true; ow.scene.remove(s.obj); } for (const [n, q, y, path] of keep) { n.pos.copy(q); n.baseYaw = n.yaw = y; n.path = path; n.obj.position.copy(q); if (n.collider) { n.collider.x = q.x; n.collider.z = q.z; } }
    g.transitioning = false; g.ui.objective('Il Canto della Valle è tornato. Esplora in libertà'); g.attachMarkers(); g.saveGame(); g.showCredits(5); await g.ui.fade(false, 900); g.endingMusic = false; this.busy = false;
  }
}
