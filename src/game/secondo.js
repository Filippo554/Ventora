// The Second Song: after the end, the whole adventure again in a valley seen in a mirror. The picture is turned over by the page
// (body.specchio), so the world, its physics and its saves stay exactly the same; what has to follow is turned here: the commands,
// the words for east and west, the sounds, the maps, the photos. Foes are tougher, and now and then one is made of gold.
// save.canto2 = true, save.scaglie (golden scales), flags.specchioFine
import * as THREE from 'three';

const TURN = { ovest: 'est', est: 'ovest', destra: 'sinistra', sinistra: 'destra', occidentale: 'orientale', orientale: 'occidentale' };
// not the buttons of the mouse, the sticks of a pad or the halves of a screen: those stay where they are
const WORDS = /(\b(?:clic|tasto|levetta|stick|grilletto|dorsale|metà|pulsante|mano)\s+(?:di\s+)?)?(?<![\wàèéìòù])(nord-|sud-)?(ovest|est|destra|sinistra|occidentale|orientale)(?![\wàèéìòù])/gi;
export const turnWords = (s) => String(s).replace(WORDS, (all, keep, pre, w) => { if (keep) return all; const n = TURN[w.toLowerCase()], c = w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase(); return (pre || '') + (c ? n[0].toUpperCase() + n.slice(1) : n); });
// every canvas somebody writes on is remembered: signs, banners and notices must read well in the mirror too
if (typeof CanvasRenderingContext2D !== 'undefined') { const P = CanvasRenderingContext2D.prototype, base = P.fillText; P.fillText = function (...a) { this.canvas.written = true; return base.apply(this, a); }; }
const PLAY = new Set(['play', 'fishing', 'photo', 'cutscene', 'dialog']), GOLD = new THREE.Color('#ffb52a');
export const PRIZES = [[5, 60, 0], [15, 120, 0], [30, 0, 1]];
// what a first journey hands on to the second
export function inherit(old) {
  const F = old.flags || {}, out = { canto2: true, scaglie: 0, gems: Math.min(200, Math.floor((old.gems || 0) / 2)), flags: {} }; if (old.dream && old.dream.cloaks) out.dream = { cloaks: { ...old.dream.cloaks }, cloak: old.dream.cloak }; if (old.home) out.home = JSON.parse(JSON.stringify(old.home)); if (F.surf) out.flags.surf = true; if (F.cera) out.flags.cera = true; if (old.tec) out.tec = old.tec; if (F.did) out.flags.did = { ...F.did }; if (F.tips) out.flags.tips = { ...F.tips }; return out;
}

export class Secondo {
  constructor(game) { this.game = game; this.shown = null; this.unlock(); }
  get on() { const g = this.game; return !!(g.save && g.save.canto2 && g.mode !== 'title' && g.mode !== 'loading'); }
  get sign() { return this.on ? -1 : 1; }
  get tough() { return this.game.save?.canto2 ? 1.5 : 1; }
  words(t) { return this.on && t ? turnWords(t) : t; }
  // the maps are turned over with the picture: their names are written the other way round, so they read well
  unlock() { for (const id of ['mm', 'pmap']) { const cv = document.getElementById(id); if (!cv) continue; const c = cv.getContext('2d'); for (const f of ['fillText', 'strokeText']) { const base = c[f].bind(c); c[f] = (s, x, y) => { if (!this.on) return base(s, x, y); c.save(); c.translate(x, y); c.scale(-1, 1); base(s, 0, 0); c.restore(); }; } } }
  // before anything reads the commands of this frame
  update() { const g = this.game, on = this.on; if (on !== this.shown) { this.shown = on; document.body.classList.toggle('specchio', on); g.audio.side = on ? -1 : 1; } g.input.mirror = on && PLAY.has(g.mode); const L = g.level, key = on ? L : null, n = L && L.scene ? L.scene.children.length : 0; if (key !== this.readL || (on && n !== this.readN)) { this.readN = n; this.readable(on, key === this.readL ? L : L || this.readL); this.readL = key; } }
  // the boards of the world, turned back
  readable(on, L) { if (!L || !L.scene) return; const K = ['map', 'alphaMap', 'emissiveMap']; L.scene.traverse((o) => { if (!o.material) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) for (const k of K) { const t = m[k]; if (!t || !t.image || !t.image.written || !!t.turned === on) continue; t.turned = on; t.repeat.x *= -1; t.offset.x = 1 - t.offset.x; } }); }
  // a copy of the picture as the player sees it
  picture() { const q = this.game.canvas; if (!this.on) return q; const c = Object.assign(document.createElement('canvas'), { width: q.width, height: q.height }), x = c.getContext('2d'); x.translate(q.width, 0); x.scale(-1, 1); x.drawImage(q, 0, 0); return c; }
  // one foe in eight comes back in gold: twice as hard, and it leaves a scale
  gild(e) { if (!this.game.save?.canto2 || e.boss || e.noGold || Math.random() > 0.125) return; e.gold = true; e.obj.scale.multiplyScalar(1.12); for (const m of e.mats) { if (m.color) { const c = m.color, hi = Math.max(c.r, c.g, c.b), lo = Math.min(c.r, c.g, c.b); if (!m.map && (hi < 0.06 || (lo > 0.7 && hi - lo < 0.2))) continue; } if (m.color) m.color.lerp(GOLD, 0.72); if ('metalness' in m) { m.metalness = 0.75; m.roughness = 0.28; } if (m.emissive && !m.map) { m.emissive.lerp(GOLD, 0.5); m.emissiveIntensity = Math.max(0.12, Math.min(0.4, m.emissiveIntensity || 0)); } } }
  killed(e) {
    if (!e.gold) return; const g = this.game, S = g.save, n = S.scaglie = (S.scaglie || 0) + 1; for (let i = 0; i < 5; i++) g.spawnPickup('gem', e.pos.clone().add(new THREE.Vector3(Math.random() - 0.5, 0.6, Math.random() - 0.5))); g.particles.magic(e.pos.x, e.pos.y + 0.8, e.pos.z, '#ffd060', 40); g.audio.play('crystal', { vol: 0.9 }); const P = PRIZES.find((p) => p[0] === n), next = PRIZES.find((p) => p[0] > n);
    g.ui.toast(n === 1 ? 'Una scaglia d\'oro! Nel Secondo Canto certi nemici la portano addosso.' : `Scaglie d'oro: ${n}${next ? ` · un premio a ${next[0]}` : ''}`, 3000); if (!P) return; const [, gems, manto] = P;
    if (gems) { S.gems = Math.min(999, S.gems + gems); g.ui.gemPlus?.(gems); g.ui.updateHud(); } if (manto) this.cloak('dorato', 'Trenta scaglie d\'oro: il Manto delle Scaglie è tuo!');
  }
  cloak(id, text) { const g = this.game, S = g.save; S.dream = S.dream || {}; (S.dream.cloaks ||= {})[id] = true; g.audio.play('fanfare'); setTimeout(() => g.ui.toast(text, 5200), 1600); g.saveGame(); }
  // the last chapter, heard twice
  finished() { const F = this.game.save.flags; if (!this.game.save.canto2 || F.specchioFine) return; F.specchioFine = true; this.cloak('specchio', 'Hai cantato la valle due volte: il Manto dello Specchio è tuo!'); }
}
