// L'album di Pia: a lens for Corrado's spyglass, more than forty subjects to find around the valley, the sea and below it. What is
// framed well is recognised on the spot; the picture itself, taken from the screen, fills the page and hangs at Arin's home.
// save.album = { id: stars }; the pictures live apart, one small JPEG each, under the key of the slot.
import * as THREE from 'three';
import { L as PLACE } from '../world/terrain.js';
import { ISLES } from '../world/isles.js';
import { clamp } from '../engine/noise.js';
import { VEGLIA, TABLE } from './giornata.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), W = 320, H = 180, FAR = 400;
const who = (name) => (g) => (g.level === g.overworld ? g.level.entities.filter((e) => e.npc && e.name === name && e.obj?.visible !== false).map((e) => [e.pos.x, e.pos.y + 0.95, e.pos.z, 0.95]) : []);
const beast = (id, r = 0.7, h = 0.8) => (g) => g.level.entities.filter((e) => e.bestiaryId === id && e.alive).map((e) => [e.pos.x, e.pos.y + h, e.pos.z, r]);
const ground = (g, x, z) => g.overworld.terrain.heightAt(x, z), over = (g) => g.level === g.overworld, deep = (g) => (g.level.name === 'deep' ? g.level : null);
const spot = (x, y, z, r) => (g) => (over(g) ? [[x, Math.max(0, ground(g, x, z)) + y, z, r]] : []);
// the trees that wear a given colour in a season (the same sum as in the leaves' shader)
const crowns = (g, season, a, b) => { if (!over(g) || g.overworld.seasons.now !== season) return []; const c = g.camera.position; return g.overworld.treeList.filter((t) => t.type !== 'pine' && !t.gone && Math.hypot(t.x - c.x, t.z - c.z) < 60).filter((t) => { const r = t.x * 1.31 + t.z * 2.17, q = r - Math.floor(r); return q >= a && q < b; }).map((t) => [t.x, t.y + 5 * t.s, t.z, 3 * t.s]); };
// far things of the sky: a direction from the eye, and how wide they look
const sky = (g, d, wide) => { const c = g.camera.position; return [[c.x + d.x * FAR, c.y + d.y * FAR, c.z + d.z * FAR, FAR * wide, true]]; };
export const GROUPS = [['animali', 'Animali'], ['persone', 'Persone'], ['creature', 'Creature'], ['luoghi', 'Luoghi e cielo']];
export const SUBJECTS = [
  { id: 'farfalla', g: 'animali', name: 'Farfalla', hint: 'Vola sui prati fioriti, quando c\'è il sole.', at: (g) => (over(g) ? g.overworld.wildlife.butterflies.filter((b) => b.g.visible).map((b) => { const p = b.g.position; return [p.x, p.y, p.z, 0.3]; }) : []) },
  { id: 'stormo', g: 'animali', name: 'Stormo in volo', hint: 'Girano alti sopra il borgo e sopra le rovine.', at: (g) => (over(g) ? g.overworld.wildlife.flocks.filter((f) => f.birds[0].g.visible).map((f) => { const p = f.birds[0].g.position; return [p.x, p.y, p.z, 4]; }) : []) },
  { id: 'gallina', g: 'animali', name: 'Gallina', hint: 'Gino ne ha cinque. In teoria.', at: (g) => g.level.entities.filter((e) => e.chicken && e.obj.visible).map((e) => [e.pos.x, e.pos.y + 0.3, e.pos.z, 0.4]) },
  { id: 'nuvola', g: 'animali', name: 'Nuvola', hint: 'Una cavalla bianca, dalle parti del mulino.', at: (g) => (over(g) && g.overworld.mare?.obj.visible !== false ? [[g.overworld.mare.pos.x, g.overworld.mare.pos.y + 1.2, g.overworld.mare.pos.z, 1.4]] : []) },
  { id: 'volpe', g: 'animali', name: 'Nocciola', hint: 'Un guaito nella Selva, a ovest del borgo.', at: (g) => { const R = g.fox.rig, p = g.fox.pos; return R?.obj.visible && (over(g) || g.level.home) ? [[p.x, p.y + 0.35, p.z, 0.55]] : []; } },
  { id: 'granchio', g: 'animali', name: 'Granchio', hint: 'Cammina di lato sulla spiaggia a ponente.', at: beast('granchio', 0.6, 0.4) },
  { id: 'gabbiano', g: 'animali', name: 'Gabbiano', hint: 'Dove finisce la terra. Attenzione al pane.', at: (g) => (over(g) ? g.sea.gulls.filter((q) => q.o.visible).map((q) => [q.o.position.x, q.o.position.y + 0.15, q.o.position.z, 0.6]) : []) },
  { id: 'delfino', g: 'animali', name: 'Delfino', hint: 'In mare aperto, se la barca corre.', at: (g) => (over(g) ? g.sea.dolphins.filter((q) => q.o.visible && q.o.position.y > -0.5).map((q) => [q.o.position.x, q.o.position.y, q.o.position.z, 1.2]) : []) },
  { id: 'briciola', g: 'animali', name: 'Briciola', hint: 'Dorme in casa di Arin, se trova una cesta.', at: (g) => (g.level.home ? g.level.entities.filter((e) => e.purr !== undefined).map((e) => [e.pos.x, e.pos.y + 0.25, e.pos.z, 0.38]) : []) },
  { id: 'orla', g: 'persone', name: 'Maestra Orla', hint: 'Nel borgo, con il suo bastone.', at: who('Maestra Orla') },
  { id: 'pia', g: 'persone', name: 'Pia', hint: 'Ti ha dato lei la lente!', at: who('Pia') },
  { id: 'bruno', g: 'persone', name: 'Bruno', hint: 'Dietro il banco della bottega.', at: who('Bruno') },
  { id: 'tomas', g: 'persone', name: 'Tomas', hint: 'Di guardia alla porta del borgo.', at: who('Tomas') },
  { id: 'lena', g: 'persone', name: 'Lena', hint: 'Porta la posta, sempre in cammino.', at: who('Lena') },
  { id: 'gino', g: 'persone', name: 'Gino', hint: 'Vicino al suo mulino.', at: who('Gino') },
  { id: 'brando', g: 'persone', name: 'Brando', hint: 'Dove il martello suona, vicino al Lago Specchio.', at: who('Brando') },
  { id: 'marta', g: 'persone', name: 'Marta', hint: 'Sulla riva del Lago Specchio.', at: who('Marta') },
  { id: 'corrado', g: 'persone', name: 'Corrado', hint: 'Al faro, con gli occhi sul mare.', at: who('Corrado') },
  { id: 'gelatina', g: 'creature', name: 'Gelatina', hint: 'Saltella nei prati. Fotografala prima di litigarci.', at: beast('gelatina', 0.7, 0.4) },
  { id: 'scheletro', g: 'creature', name: 'Scheletro notturno', hint: 'Nei campi, quando fa buio. Non sta mai fermo in posa.', at: beast('scheletro', 1, 0.9) },
  { id: 'favilla', g: 'creature', name: 'Favilla', hint: 'La piccola fiamma del Monte Brace.', at: (g) => { const o = g.flame.here && g.flame.obj; return o && o.visible ? [[...o.getWorldPosition(V()).toArray(), 0.45]] : []; } },
  { id: 'zefira', g: 'creature', name: 'Zefira', hint: 'La balena che nuota tra le isole del cielo.', at: (g) => (over(g) && g.isles.whale?.obj.visible ? [[g.isles.whale.pos.x, g.isles.whale.pos.y + 1, g.isles.whale.pos.z, 7]] : []) },
  { id: 'lenta', g: 'creature', name: 'Nonna Lenta', hint: 'Una collina, nei prati a sud. Aspetta, si è mossa?', at: (g) => { const N = g.lenta; if (!over(g) || !N.ready || !N.up) return []; const h = N.rings[N.rings.length - 9]; return [[N.pos.x, N.pos.y + 5, N.pos.z, 7], [h.x, h.t + 1, h.z, 2.5]]; } },
  { id: 'ottone', g: 'creature', name: 'Ottone', hint: 'Otto braccia e un cappello, nel gorgo a ponente.', at: (g) => { const O = g.sea.octo; return over(g) && O.up > 0.4 ? [[-470, 3, -74, 4]] : []; } },
  { id: 'teodora', g: 'creature', name: 'Teodora', hint: 'Duecento anni, e nessuna fretta. Sotto il mare.', at: (g) => { const D = deep(g); return D ? [[...D.turtle.pos.toArray(), 1.8]] : []; } },
  { id: 'manta', g: 'creature', name: 'Manta', hint: 'Gira intorno al campanile di Marena.', at: (g) => { const D = deep(g); return D ? [[...D.manta.obj.position.toArray(), 2.6]] : []; } },
  { id: 'murena', g: 'creature', name: 'Murena', hint: 'Affacciata alla sua tana, nella foresta di alghe.', at: (g) => { const D = deep(g), m = D?.moray; return m ? [[m.pos.x + Math.sin(m.yaw) * 0.6, m.pos.y + 0.2, m.pos.z + Math.cos(m.yaw) * 0.6, 0.8]] : []; } },
  { id: 'albero', g: 'luoghi', name: 'L\'Albero Madre', hint: 'Il cuore della valle, a nord del borgo.', at: spot(PLACE.tree[0], 11, PLACE.tree[1], 9) },
  { id: 'mulino', g: 'luoghi', name: 'Il mulino', hint: 'Le pale girano a ovest del borgo.', at: spot(PLACE.mill[0], 6, PLACE.mill[1], 5.5) },
  { id: 'faro', g: 'luoghi', name: 'Il faro', hint: 'L\'ultima luce prima del mare.', at: spot(PLACE.light[0], 8, PLACE.light[1], 7) },
  { id: 'rovine', g: 'luoghi', name: 'Le Rovine', hint: 'Pietre antiche, oltre i campi a ovest.', at: spot(PLACE.ruins[0], 3, PLACE.ruins[1], 9) },
  { id: 'torre', g: 'luoghi', name: 'La Torre degli Echi', hint: 'Sola, nel bosco a ovest. Rimanda indietro ogni passo.', at: spot(PLACE.tower[0], 9, PLACE.tower[1], 7) },
  { id: 'brace', g: 'luoghi', name: 'Monte Brace', hint: 'Il monte più alto. Da lontano viene meglio.', at: (g) => (over(g) ? [[PLACE.mount[0], ground(g, ...PLACE.mount) - 6, PLACE.mount[1], 20]] : []) },
  { id: 'mercato', g: 'luoghi', name: 'Il Mercato della Luna', hint: 'Certe notti, sopra le Rovine, c\'è una luna in più.', at: (g) => (over(g) && g.mercato.k > 0.9 ? [[g.mercato.moon.position.x, g.mercato.moon.position.y, g.mercato.moon.position.z, 1.5]] : []) },
  { id: 'veglia', g: 'luoghi', name: 'La veglia', hint: 'La sera, in piazza, tutti attorno al fuoco.', at: (g) => { const J = g.giornata; return over(g) && J.k > 0.8 && J.at('veglia') >= 3 ? [[VEGLIA[0], J.y + 0.8, VEGLIA[1], 2.2]] : []; } },
  { id: 'tavolata', g: 'persone', name: 'La tavolata', hint: 'A mezzogiorno, nel borgo, si mangia insieme.', at: (g) => { const J = g.giornata; return over(g) && J.at('tavola') >= 3 ? [[TABLE[0], ground(g, TABLE[0], TABLE[1]) + 0.9, TABLE[1], 1.5]] : []; } },
  { id: 'bottone', g: 'creature', name: 'Bottone', hint: 'Uno scarabeo che porta una carovana intera. Con le antenne d\'oro.', at: (g) => { const D = g.desert, o = over(g) ? (D.shown ? D.root : null) : D.on ? D.beast : null; return o ? [[o.position.x, o.position.y + 1.6, o.position.z, 1.8]] : []; } },
  { id: 'piramide', g: 'luoghi', name: 'La piramide', hint: 'Nove gradini, e la sabbia ne ha già contati due.', at: (g) => (g.desert.on ? [[g.level.tip.x, g.level.tip.y - 8, g.level.tip.z, 11]] : []) },
  { id: 'ossa', g: 'luoghi', name: 'La balena di sabbia', hint: 'Quando il deserto era un mare, qualcuno ci nuotava.', at: (g) => (g.desert.on ? [[-98, 7, 42, 7]] : []) },
  { id: 'mirtilla', g: 'persone', name: 'Regina Mirtilla', hint: 'Ha novemila figlie e sa il nome di tutte.', at: (g) => { const M = g.meadow; return M.on && M.queen ? [[M.queen.pos.x, M.queen.pos.y + 1.7, M.queen.pos.z, 1.2]] : []; } },
  { id: 'coccinella', g: 'creature', name: 'Una coccinella', hint: 'Porta fortuna. Quando è grande come un carro, ne porta di più.', at: (g) => (g.meadow.on ? g.meadow.bugs.map((b) => [b.x, b.o.position.y + 0.7, b.z, 1.2]) : []) },
  { id: 'formicaio', g: 'luoghi', name: 'Il formicaio', hint: 'Un palazzo con le lanterne, alto quanto un ginocchio.', at: (g) => (g.meadow.on ? [[2, 7, -14, 11]] : []) },
  { id: 'cirillo', g: 'persone', name: 'Mastro Cirillo', hint: 'Dove c\'è un cantiere, o un tavolo pieno di progetti.', at: who('Mastro Cirillo') },
  { id: 'zelia', g: 'persone', name: 'Zelia', hint: 'Segui il profumo del pane.', at: who('Zelia') },
  { id: 'elpidio', g: 'persone', name: 'Elpidio', hint: 'Guarda sempre in su. Meglio fotografarlo da sotto.', at: who('Elpidio') },
  { id: 'airone', g: 'persone', name: 'Il Maestro Airone', hint: 'Su una gamba sola, dove c\'è un pesce che non abbocca.', at: (g) => { const A = g.maestro.A; return over(g) && g.maestro.was && A ? [[A.pos.x, A.pos.y + 1.3, A.pos.z, 1]] : []; } },
  { id: 'orologio', g: 'luoghi', name: 'La torre dell\'orologio', hint: 'Quattro facce, e tutte dicono la stessa cosa.', at: (g) => { const B = g.borgo; return over(g) && B.has('torre') ? [[B.B.torre.P.x, B.B.torre.y + 9.8, B.B.torre.P.z, 2.6]] : []; } },
  { id: 'regina', g: 'luoghi', name: 'La regina della notte', hint: 'Un fiore che si apre solo al buio, sotto un tetto di vetro.', at: (g) => { const B = g.borgo, s = B.B?.serra; if (!over(g) || !B.has('serra') || s.open < 0.6) return []; const p = s.w(0, 1.4, -0.6); return [[p.x, p.y, p.z, 0.6]]; } },
  { id: 'autunno', g: 'luoghi', name: 'Il rosso d\'autunno', hint: 'Un grande albero, quando il canto giusto l\'ha acceso.', at: (g) => crowns(g, 'autumn', 0.6, 0.84) },
  { id: 'ciliegio', g: 'luoghi', name: 'Un ciliegio in fiore', hint: 'Rosa dalla testa ai piedi. Solo in primavera.', at: (g) => crowns(g, 'spring', 0, 0.4) },
  { id: 'falo', g: 'luoghi', name: 'Un falò', hint: 'Tre campi, tre fuochi, tre pentole.', at: (g) => (over(g) ? g.cooking.camps.map((c) => [c.x, c.y + 0.7, c.z, 1]) : []) },
  { id: 'isole', g: 'luoghi', name: 'Un\'isola nel cielo', hint: 'Guarda in alto, molto in alto.', at: (g) => (over(g) && (g.save.flags.skyOpen || g.save.items.glider) ? ISLES.map((q) => [q.x, q.y, q.z, q.r]) : []) },
  { id: 'elio', g: 'luoghi', name: 'La lampada di Elio', hint: 'Sull\'isola dall\'altra parte della stessa luce.', at: (g) => { const M = g.sea.land?.lamp; return over(g) && M && g.save.flags.elioLit ? [[M.x, M.y + 1, M.z, 1.8]] : []; } },
  { id: 'marena', g: 'luoghi', name: 'Il campanile di Marena', hint: 'L\'unico campanile dove suonano i pesci.', at: (g) => { const D = deep(g); return D ? [[0, 11, -29, 8]] : []; } },
  { id: 'arcobaleno', g: 'luoghi', name: 'Arcobaleno', hint: 'Dopo la pioggia, con il sole alle spalle.', at: (g) => { const w = over(g) && g.overworld.weather, s = g.overworld.sky.sunDir; if (!w || !(w.rainbow > 0.3)) return []; const e = 0.73 - Math.asin(clamp(s.y, -1, 1)), h = Math.hypot(s.x, s.z) || 1; return e > 0.05 ? sky(g, V(-s.x / h * Math.cos(e), Math.sin(e), -s.z / h * Math.cos(e)), 0.2) : []; } },
  { id: 'tramonto', g: 'luoghi', name: 'Il sole sull\'orizzonte', hint: 'All\'alba o al tramonto, quando si può guardare.', at: (g) => { const s = g.overworld.sky.sunDir; return over(g) && s.y > -0.04 && s.y < 0.24 && !(g.overworld.weather.k > 0.5) ? sky(g, s, 0.09) : []; } },
  { id: 'luna', g: 'luoghi', name: 'La luna', hint: 'Nelle notti serene. Con la lente si vedono i suoi mari.', at: (g) => (over(g) && g.overworld.sky.isNight && g.overworld.sky.moonDir ? sky(g, g.overworld.sky.moonDir, 0.07) : []) },
];
export const PRIZES = [10, 20, SUBJECTS.length];
const byId = Object.fromEntries(SUBJECTS.map((s) => [s.id, s])), _v = V(), star = (n) => '★'.repeat(n) + '<i>' + '★'.repeat(3 - n) + '</i>', stars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

export class Album {
  constructor(game) { this.game = game; this.seen = []; this.t = 0; this.pics = null; this.slot = 0; this.hudOn = false; }
  get S() { return this.game.save; } get F() { return this.S.flags; } get on() { return !!this.F.album; } get got() { return this.S.album || (this.S.album = {}); } get n() { return SUBJECTS.reduce((n, s) => n + (this.got[s.id] ? 1 : 0), 0); }
  // ---------------------------------------------------------------- the pictures, kept apart from the saved game
  key(n = this.game.slot) { return 'ventora-album-' + n; }
  load() { if (this.pics && this.slot === this.game.slot) return this.pics; this.slot = this.game.slot; try { this.pics = JSON.parse(localStorage.getItem(this.key()) || '{}'); } catch (e) { this.pics = {}; } return this.pics; }
  store() { try { localStorage.setItem(this.key(), JSON.stringify(this.pics)); return true; } catch (e) { return false; } }
  forget(n) { try { localStorage.removeItem(this.key(n)); } catch (e) { /* nothing kept, nothing to forget */ } if (n === this.slot) this.pics = null; }
  // the ones on the wall: those chosen by hand first, then the newest
  wall(n = 6) { const P = this.load(), h = this.S.albumWall || []; return [...h, ...Object.keys(P).reverse().filter((k) => !h.includes(k))].filter((k) => P[k] && byId[k]).slice(0, n).map((k) => ({ id: k, src: P[k], name: byId[k].name })); }

  // ---------------------------------------------------------------- what the lens sees
  look() {
    const g = this.game, c = g.camera, out = [], tan = Math.tan(c.fov * Math.PI / 360), eye = c.position; c.updateMatrixWorld();
    for (const s of SUBJECTS) {
      let L; try { L = s.at(g); } catch (e) { continue; } let best = null;
      for (const [x, y, z, r, inSky] of L) {
        const d = Math.hypot(x - eye.x, y - eye.y, z - eye.z); if (d < r * 0.4 || d > 460) continue; const size = r / (d * tan); if (size < (inSky ? 0.02 : 0.075)) continue; _v.set(x, y, z).project(c); if (_v.z > 1 || Math.abs(_v.x) > 0.86 || Math.abs(_v.y) > 0.84) continue; if (g.player.spyOn && Math.hypot(_v.x * c.aspect, _v.y) > 0.84) continue;
        if (!this.clear(eye, x, y, z, r, d, inSky)) continue; const mid = Math.hypot(_v.x * c.aspect, _v.y), stars = 1 + (mid < 0.36 ? 1 : 0) + (inSky ? (size > 0.16 ? 1 : 0) : size > 0.24 && size < 1.25 ? 1 : 0), q = { s, x: _v.x, y: _v.y, size: Math.min(size, 0.8), stars, d }; if (!best || q.stars > best.stars || (q.stars === best.stars && d < best.d)) best = q;
      }
      if (best) out.push(best);
    }
    return out;
  }
  clear(e, x, y, z, r, d, inSky) {
    const g = this.game, lv = g.level, k = inSky ? 160 / d : Math.max(0, 1 - r * 1.15 / d); if (k <= 0) return true; const X = e.x + (x - e.x) * k, Y = e.y + (y - e.y) * k, Z = e.z + (z - e.z) * k;
    if (lv.collision.raycast(e.x, e.y, e.z, X, Y, Z) < 0.985) return false; if (lv !== g.overworld) return true; for (let i = 1; i < 14; i++) { const q = (i / 14) ** 1.4; if (lv.terrain.heightAt(e.x + (X - e.x) * q, e.z + (Z - e.z) * q) > e.y + (Y - e.y) * q + 0.15) return false; } return true;
  }
  // ---------------------------------------------------------------- the click
  shoot() { if (!this.on || this.wait > 0) return; this.wait = 0.45; this.snap = true; }
  // right after the frame is drawn, before the canvas is given to the screen
  drawn() {
    if (!this.snap) return; this.snap = false; const g = this.game, S = this.S, seen = this.look(), P = this.load(); g.audio.play('scatto'); g.ui.flash('#ffffff', 0.16); if (!seen.length) { g.ui.toast('Bella vista! Ma nell\'album di Pia non c\'è posto per questa.', 1900); return; }
    let src = ''; try { const c = this.cv || (this.cv = Object.assign(document.createElement('canvas'), { width: W, height: H })), q = g.secondo.picture(), k = Math.min(q.width / W, q.height / H), w = W * k * (g.player.spyOn ? 0.78 : 1), h = H * k * (g.player.spyOn ? 0.78 : 1); c.getContext('2d').drawImage(q, (q.width - w) / 2, (q.height - h) / 2, w, h, 0, 0, W, H); src = c.toDataURL('image/jpeg', 0.74); } catch (e) { /* the page still remembers the subject */ }
    const neu = seen.filter((q) => !this.got[q.s.id]), better = seen.filter((q) => this.got[q.s.id] && q.stars > this.got[q.s.id]); for (const q of seen) { const had = this.got[q.s.id] || 0; if (q.stars >= had) { this.got[q.s.id] = q.stars; if (src) { delete P[q.s.id]; P[q.s.id] = src; } } } if (src) this.store();
    if (neu.length) { g.audio.play('secret'); g.ui.toast(`${neu.map((q) => q.s.name).join(', ')} ${stars(neu[0].stars)} · album ${this.n} di ${SUBJECTS.length}`, 3200); if (this.F.album && PRIZES.some((k, i) => this.n >= k && (this.F.albumPrize || 0) <= i)) setTimeout(() => g.ui.toast('Pia sarà felicissima: falle vedere l\'album!', 3000), 2200); g.saveGame(); } else if (better.length) { g.audio.play('gem'); g.ui.toast(`${better[0].s.name}: questa è venuta meglio! ${stars(better[0].stars)}`, 2400); g.saveGame(); } else g.ui.toast(`${seen[0].s.name}: ce l'hai già. ${stars(this.got[seen[0].s.id])}`, 1800);
  }
  // the corners around what is recognised, as long as the lens is open
  update(dt) {
    this.wait = Math.max(0, (this.wait || 0) - dt); const g = this.game, open = this.on && ((g.mode === 'play' && g.player.spyOn) || g.mode === 'photo'); if (!open) { if (this.hudOn) { this.hudOn = false; this.el.classList.remove('on'); } return; }
    if (!this.el) { this.el = Object.assign(document.createElement('div'), { id: 'lens' }); document.body.appendChild(this.el); this.el.innerHTML = '<p></p>' + '<div class="fr"><b></b></div>'.repeat(5); } if (!this.hudOn) { this.hudOn = true; this.el.classList.add('on'); this.t = 0; } const tip = g.mode === 'photo' ? '' : g.keyText('Clic o {KeyJ} per scattare · rotellina per avvicinare'); if (tip !== this.tip) { this.tip = tip; this.el.firstChild.innerHTML = tip; } if ((this.t -= dt) <= 0) { this.t = 0.09; this.seen = this.look().sort((a, b) => (this.got[a.s.id] ? 1 : 0) - (this.got[b.s.id] ? 1 : 0) || b.stars - a.stars).slice(0, 5); }
    [...this.el.querySelectorAll('.fr')].forEach((f, i) => { const q = this.seen[i]; f.classList.toggle('on', !!q); if (!q) return; const k = Math.max(26, q.size * innerHeight * 0.55), had = this.got[q.s.id]; f.style.cssText = `left:${((q.x + 1) / 2 * innerWidth).toFixed(1)}px;top:${((1 - q.y) / 2 * innerHeight).toFixed(1)}px;width:${(k * 2).toFixed(0)}px;height:${(k * 2).toFixed(0)}px`; f.classList.toggle('new', !had); const h = `${q.s.name} <em>${star(q.stars)}</em>`; if (f.dataset.h !== h) { f.dataset.h = h; f.firstChild.innerHTML = h; } });
  }
  // ---------------------------------------------------------------- the page in the menu
  html() {
    if (!this.on) return '<p class="albempty">Pagine bianche, per ora. Pia ha qualcosa da mostrarti, nel borgo.</p>'; const P = this.load(), h = this.wall().map((q) => q.id);
    return `<p class="albtop"><b>${this.n}</b> di ${SUBJECTS.length} · scatta con il cannocchiale o dalla modalità foto. Tocca una foto per appenderla in casa di Arin.</p>` + GROUPS.map(([k, name]) => { const L = SUBJECTS.filter((s) => s.g === k); return `<h4>${name} <small>${L.filter((s) => this.got[s.id]).length} di ${L.length}</small></h4><div class="albgrid">` + L.map((s) => { const n = this.got[s.id], p = P[s.id]; return n ? `<button class="alb got${h.includes(s.id) ? ' hung' : ''}" data-ph="${s.id}" aria-label="${s.name}">${p ? `<img src="${p}" alt="">` : '<span class="noimg"></span>'}<b>${s.name}</b><em>${star(n)}</em></button>` : `<div class="alb"><span class="noimg">?</span><b>${s.name}</b><small>${s.hint}</small></div>`; }).join('') + '</div>'; }).join('');
  }
  bind(el) { if (this.bound) return; this.bound = true; el.addEventListener('click', (e) => { const b = e.target.closest('[data-ph]'); if (!b) return; const S = this.S, id = b.dataset.ph, w = (S.albumWall || []).filter((k) => k !== id); if ((S.albumWall || []).includes(id)) S.albumWall = w; else S.albumWall = [id, ...w].slice(0, 6); this.game.audio.play('select'); const y = el.scrollTop; el.innerHTML = this.html(); el.scrollTop = y; }); }

  // ---------------------------------------------------------------- Pia
  marker() { const F = this.F, S = this.S; return S.items.spyglass && F.fireflyReward ? !F.album || PRIZES.some((k, i) => this.n >= k && (F.albumPrize || 0) <= i) : false; }
  async pia(npc) {
    const g = this.game, F = this.F, S = this.S, n = this.n; if (!this.marker()) { if (F.album && n < SUBJECTS.length && !(this.said > g.time)) { this.said = g.time + 40; const m = SUBJECTS.filter((s) => !this.got[s.id]); await g.say([{ s: 'Pia', t: 'Hai fatto altre foto? Dai, fammi vedere!' }], { npc }); g.ui.toast(`Mancano ${m.length} foto. Pia vorrebbe tanto vedere: ${m[(Math.random() * m.length) | 0].name}.`, 4200); return true; } return false; }
    if (!F.album) {
      await g.say([
        { s: 'Pia', t: 'Guarda cosa ho trovato in soffitta! È una lente magica. La metti sul cannocchiale, fai clic, e quello che vedi ci resta dentro.' },
        { s: 'Pia', t: 'Io ho provato, ma vengono solo foto dei miei piedi. Tu però vai dappertutto!' },
        { s: 'Pia', t: 'Ho preparato un album con più di quaranta posti vuoti. Animali, persone, mostri, la luna... Me lo riempi? Ti prego ti prego ti prego!' },
      ], { npc }); F.album = true; S.album = S.album || {}; g.audio.play('fanfare'); g.ui.toast(g.keyText('L\'album di Pia! Apri il cannocchiale con {KeyC} e scatta con un clic'), 5600); g.saveGame(); return true;
    }
    const k = F.albumPrize || 0; F.albumPrize = k + 1;
    if (k === 0) { await g.say([{ s: 'Pia', t: 'Dieci foto! Questa la voglio grande come una porta. Ah, e ho chiesto a Bruno di farti delle cornici.' }, { s: 'Pia', t: 'Le ho già appese a casa tua. Un po\' storte, ma l\'arte è così.' }], { npc }); S.gems = Math.min(999, S.gems + 80); g.ui.gemPlus(80); g.ui.updateHud(); g.audio.play('gem'); g.ui.toast('Le tue foto ora sono appese in casa di Arin!', 3600); }
    else if (k === 1) { await g.say([{ s: 'Pia', t: 'Venti! Sai che la sera le guardo tutte in fila, e mi sembra di esserci stata anch\'io?' }, { s: 'Pia', t: 'Questo l\'ho cucito io, con un pezzetto di ogni colore che hai fotografato. I punti storti sono fatti apposta.' }], { npc }); S.dream = S.dream || {}; (S.dream.cloaks = S.dream.cloaks || {}).ricordi = 1; g.audio.play('fanfare'); g.ui.toast('Manto dei Ricordi: un nuovo mantello per Arin. Indossalo dall\'inventario.', 4600); }
    else { await g.say([{ s: 'Pia', t: 'L\'album è pieno. Tutto, tutto, tutto! C\'è la valle intera, qui dentro.' }, { s: 'Pia', t: 'Sull\'ultima pagina ho messo una foto anch\'io. È venuta mossa, ma ci sei tu che torni a casa. È la mia preferita.' }], { npc }); await g.itemGetAsync('heartContainer'); }
    g.saveGame(); return true;
  }
}
Album.SUBJECTS = SUBJECTS;
