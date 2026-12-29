// The masks: worn from the bag, one at a time, each with a gift of its own. save.masks = { own: {id:1}, on: id, said: {} }
import * as THREE from 'three';
import { maskModel } from '../entities/mask.js';

export const MASKS = {
  volpe: { name: 'Maschera della Volpe', what: 'Si corre più svelti', color: '#e2782a' },
  rana: { name: 'Maschera della Rana', what: 'All\'aperto la capriola diventa un gran balzo; sott\'acqua si nuota più in fretta', color: '#5fae3c' },
  cinghiale: { name: 'Maschera del Cinghiale', what: 'La capriola è una carica che travolge i nemici', color: '#7a5644' },
  gufo: { name: 'Maschera del Gufo', what: 'La mappa mostra i tesori e i segreti vicini', color: '#b98a54' },
  luna: { name: 'Maschera della Luna', what: 'I mostri si accorgono di te solo da vicino', color: '#aeb9e4' },
  sole: { name: 'Maschera del Sole', what: 'Di giorno, all\'aperto, i cuori tornano poco a poco', color: '#f4b830' },
};
export const FIVE = ['volpe', 'rana', 'cinghiale', 'gufo', 'luna'];
// what people say the first time they see Arin with one on; Pia has something to say about each
const SEEN = {
  'Maestra Orla': [{ s: 'Maestra Orla', t: 'Una maschera del Mercato della Luna... Credevo che non lo vedesse più nessuno, da quando ero bambina.' }],
  Bruno: [{ s: 'Bruno', t: 'Oh! Per un attimo ho nascosto la cassa. Sei tu, là sotto?' }],
  Tomas: [{ s: 'Tomas', t: 'Alt, chi va là? Ah. Il passo lo riconosco, la faccia un po\' meno.' }],
  Lena: [{ s: 'Lena', t: 'Con quella addosso, la posta come te la consegno? «Alla volpe, alla rana, a chi c\'è sotto»?' }],
  Gino: [{ s: 'Gino', t: 'Le galline hanno smesso di fare uova per guardarti. Complimenti, credo.' }],
  Marta: [{ s: 'Marta', t: 'I pesci non si spaventano di una maschera. Io invece un pochino sì.' }],
  Corrado: [{ s: 'Corrado', t: 'Da lontano sembravi una polena. Mancava solo la nave attaccata dietro.' }],
  Brando: [{ s: 'Brando', t: 'Bel lavoro d\'intaglio. Chi l\'ha fatta ha mani piccole e tanta pazienza.' }],
};
const PIA = {
  volpe: { s: 'Pia', t: 'Una volpe! Allora io sono la gallina. No, aspetta. Io sono un\'altra volpe!' }, rana: { s: 'Pia', t: 'Cra! Hai detto cra? Devi dire cra, se no non vale.' },
  cinghiale: { s: 'Pia', t: 'Che naso enorme! Riesci a sentire dove ho nascosto i biscotti?' }, gufo: { s: 'Pia', t: 'Con quegli occhi vedi anche i segreti? Allora non guardare me, che ne ho uno.' },
  luna: { s: 'Pia', t: 'Sei la luna! Ma se sei qui, stanotte chi c\'è su in cielo?' }, sole: { s: 'Pia', t: 'Quanto brilli! Stai qui vicino, così asciugo le calze.' },
};
const _v = new THREE.Vector3();

export class Masks {
  constructor(game) { this.game = game; this.shown = null; this.model = null; this.sunT = 0; this.hit = new Set(); }
  static MASKS = MASKS;
  get S() { const s = this.game.save; return s.masks || (s.masks = { own: {}, on: null, said: {} }); }
  get on() { return this.game.save?.masks?.on || null; }
  get n() { return Object.keys(MASKS).filter((k) => this.game.save?.masks?.own[k]).length; }
  get five() { return FIVE.every((k) => this.game.save?.masks?.own[k]); }
  get speed() { return this.on === 'volpe' ? 1.18 : 1; }
  get swim() { return this.on === 'rana' ? 1.35 : 1; }
  make(rig, id) { return maskModel(rig, id); }
  give(id) { this.S.own[id] = 1; this.S.on = id; }
  // the same button puts one on and takes it off
  wear(id) { const S = this.S; if (!S.own[id]) return; S.on = S.on === id ? null : id; this.game.audio.play('select', { pitch: S.on ? 1 : 0.8 }); }
  // the drawing follows the save, whatever changed it
  sync() {
    const R = this.game.player?.model, id = this.on; if (!R?.headBone || (this.shown === id && this.rig === R)) return; if (this.model) { this.model.parent?.remove(this.model); this.model.traverse((o) => o.material?.dispose()); this.model = null; } this.shown = id; this.rig = R; if (id) { this.model = maskModel(R, id); if (this.model) R.headBone.add(this.model); }
  }
  // the roll of the boar and of the frog
  roll(p) {
    const g = this.game; this.hit.clear(); if (this.on === 'rana' && !g.level.indoor && !g.level.home && p.onGround && !p.lockTarget) { p.vel.y = 8.6; p.onGround = false; p.iframes = Math.max(p.iframes, 0.45); g.audio.play('plop', { vol: 0.9, pitch: 0.7 }); }
    if (this.on === 'cinghiale') g.audio.play('stomp', { vol: 0.35, pitch: 1.3 });
  }
  charge(p) {
    if (this.on !== 'cinghiale') return; const g = this.game; for (const e of g.level.entities) { if (!e.enemy || !e.alive || !e.hurt || this.hit.has(e) || Math.abs(e.pos.y - p.pos.y) > 2) continue; const dx = e.pos.x - p.pos.x, dz = e.pos.z - p.pos.z, d = Math.hypot(dx, dz); if (d > (e.radius || 0.5) + 0.95) continue; this.hit.add(e); const r = e.hurt(e.boss ? 1 : 2, { dir: _v.set(dx / (d || 1), 0, dz / (d || 1)).clone(), kind: 'sword', knock: 15, from: p.pos }); if (r) { g.hitStop(0.05); g.camRig.shake(0.2, 0.2); g.audio.play('hit', { vol: 0.9, pitch: 0.7 }); } }
  }
  // people notice, once
  async react(npc) {
    const g = this.game, id = this.on, S = this.S; if (!id || !npc.name || g.silence?.on) return; const pia = npc.name === 'Pia', k = pia ? 'Pia ' + id : npc.name, l = pia ? [PIA[id]] : SEEN[npc.name]; if (!l || S.said[k]) return; S.said[k] = 1; await g.say(l, { npc });
  }
  markers(out) {
    if (this.on !== 'gufo') return; const g = this.game, p = g.player.pos, F = g.save.flags; for (const e of g.level.entities) { const d = Math.hypot(e.pos.x - p.x, e.pos.z - p.z); if (d > 60) continue; if (e.heartPiece && e.obj?.visible !== false) out.push({ x: e.pos.x, z: e.pos.z, color: '#ff7a90', shape: 'heart', r: 5 }); else if (e.content !== undefined && e.flag && !F[e.flag] && !e.opened && e.obj?.visible !== false) out.push({ x: e.pos.x, z: e.pos.z, color: '#ffd24a', shape: 'square', r: 5 }); else if (e.secret && e.flag && !F[e.flag]) out.push({ x: e.pos.x, z: e.pos.z, color: '#c8a8ff', shape: 'star', r: 5 }); }
  }
  update(dt) {
    const g = this.game, S = g.save, p = g.player; if (!S || g.mode === 'title') return; this.sync(); const id = this.on, L = g.level;
    // under the moon the eyes of the monsters slide past, until something hurts them
    if (id === 'luna' || this.dim) { this.dim = id === 'luna'; for (const e of L.entities) { if (!e.enemy || e.boss || e.aggro === undefined) continue; if (this.dim) { if (e.aggro0 === undefined) { e.aggro0 = e.aggro; e.hp0 = e.hp; } e.aggro = e.hp < e.hp0 ? e.aggro0 : e.aggro0 * 0.38; } else if (e.aggro0 !== undefined) { e.aggro = e.aggro0; e.aggro0 = undefined; } } }
    if (id === 'sole' && L === g.overworld && !L.sky.isNight && g.mode === 'play' && S.hp > 0 && S.hp < S.maxHp) { this.sunT += dt; if (this.sunT > 9) { this.sunT = 0; S.hp++; g.ui.updateHud(); g.audio.play('heart', { vol: 0.4 }); g.particles.magic(p.pos.x, p.pos.y + 1.5, p.pos.z, '#ffd860', 10); } }
  }
}
