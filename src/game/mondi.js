// I Mondi: a door on the title screen straight into any of the little worlds of the valley, without finishing the story
// first. They live in a save of their own (slot 4), which starts with sword, shield and bow, ten hearts and the valley already
// safe; the three ordinary adventures are never touched. Each card leads to whoever keeps that world, who opens it as always.
import { wait } from './flute.js';

export const SLOT = 4;
const V0 = (n) => [n.pos.x, n.pos.z];
// id, name, what it is, the flag that says it is done, hour of the day, who to stand in front of, what to do
export const MONDI = [
  { id: 'fuochi', nome: 'La Notte dei Fuochi', t: 'Componi lo spettacolo, poi alza gli occhi', fine: 'fuochiFine', ora: 0.86, chi: (g) => g.fuochi.mic, fa: (g) => g.fuochi.talk() },
  { id: 'giostre', nome: 'Il Luna Park spento', t: 'Autoscontri, montagne russe, specchi che mentono', fine: 'giostreFine', ora: 0.79, chi: (g) => g.giostre.gir, fa: (g) => g.giostre.talk() },
  { id: 'occhio', nome: 'Il Museo del Colpo d\'Occhio', t: 'Le cose sono grandi quanto ti sembrano', fine: 'occhioFine', ora: 0.42, chi: (g) => g.occhio.pal, fa: (g) => g.occhio.talk() },
  { id: 'treno', nome: 'Il Treno delle Cose Perdute', t: 'Di corsa sui tetti, fino alle stelle', fine: 'trenoFine', ora: 0.78, chi: (g) => g.treno.adele, fa: (g) => g.treno.talk() },
  { id: 'organo', nome: 'Il Grande Organo', t: 'Un mondo che si muove a tempo di musica', fine: 'organoFine', ora: 0.62, chi: (g) => g.organo.cel, fa: (g) => g.organo.talk() },
  { id: 'tela', nome: 'La Tela Bianca', t: 'È tutto bianco, finché non lo dipingi', fine: 'telaFine', ora: 0.4, chi: (g) => g.tela.iride, fa: (g) => g.tela.talk() },
  { id: 'lune', nome: 'L\'Orto delle Lune', t: 'Mondi rotondi, e il giù che gira con te', fine: 'luneFine', ora: 0.76, chi: (g) => g.lune.nonna, fa: (g) => g.lune.talk() },
  { id: 'gigante', nome: 'Il Gigante nel sonno', t: 'Una montagna che cammina, da scalare', fine: 'giganteFine', ora: 0.4, chi: (g) => g.gigante.nives, fa: (g) => g.gigante.talk() },
  { id: 'teatro', nome: 'Il Teatro delle Ombre', t: 'Sagome di carta e una lanterna', fine: 'teatroFine', ora: 0.77, chi: (g) => g.teatro.fosco, fa: (g) => g.teatro.talk() },
  { id: 'libro', nome: 'Il Libro delle Parole', t: 'Cambi una parola, cambia il mondo', fine: 'libroFine', ora: 0.4, chi: (g) => g.libro.ottavia, fa: (g) => g.libro.talk() },
  { id: 'ora', nome: 'L\'Ora Zero', t: 'Dentro l\'orologio, il tempo torna indietro', fine: 'oraFine', ora: 0.99, dove: (g) => [g.ora.door.x, g.ora.door.z], fa: (g) => { g.save.flags.tredici = true; return g.ora.enter(); } },
  { id: 'erba', nome: 'Il Regno nell\'Erba', t: 'Arin è alto come una formica', fine: 'erbaFine', ora: 0.4, dove: (g) => g.meadow.C, fa: (g) => g.meadow.shrink() },
  { id: 'deserto', nome: 'Il Mare di Sabbia', t: 'Dune da scivolare e un tempio sepolto', fine: 'sabbiaFine', ora: 0.45, chi: (g) => g.desert.guide, fa: (g) => g.desert.valleyTalk(g.desert.guide) },
  { id: 'miniera', nome: 'La Miniera di Monte Brace', t: 'Una corsa in carrello tra i cristalli', ora: 0.45, dove: (g) => { const e = porta(g, 'La miniera'); return V0(e); }, fa: (g) => g.mine.ask() },
  { id: 'torre', nome: 'La Torre degli Echi', t: 'Dodici piani, ogni volta diversi', ora: 0.7, dove: (g) => V0(porta(g, 'Entra nella Torre degli Echi')), fa: (g) => g.tower.ask() },
];
const porta = (g, l) => g.overworld.staticEntities.find((e) => e.interact && e.interact.label === l);

export class Mondi {
  constructor(game) { this.game = game; this.qui = null; }
  get on() { return this.game._slot === SLOT; }
  html() {
    const S = this.game.readSlot(SLOT), F = S?.flags || {}, n = MONDI.filter((m) => m.fine && F[m.fine]).length, tot = MONDI.filter((m) => m.fine).length;
    return `<p class="slotlead">Scegli e parti. È una partita a sé, già pronta: spada, scudo, arco e dieci cuori. Le tue avventure non cambiano.</p><div class="mondi">${MONDI.map((m) => `<button class="mondo" data-m="${m.id}"><img src="assets/mondi/${m.id}.webp" alt="" loading="lazy" width="432" height="243"><b>${m.nome}</b><span>${m.t}</span>${F[m.fine] ? '<i>Completato</i>' : ''}</button>`).join('')}</div>${S ? `<p class="mondi-fondo">Completati ${n} di ${tot}. <button class="btn small" id="b-mondi0">Ricomincia da capo</button></p>` : ''}`;
  }
  open() {
    const g = this.game; g.ui.openModal('I Mondi', this.html(), (r) => {
      r.querySelectorAll('.mondo').forEach((b) => b.addEventListener('click', () => { g.audio.play('select'); g.ui.hide('menuModal'); this.go(b.dataset.m); }));
      const z = r.querySelector('#b-mondi0'); if (z) z.addEventListener('click', () => { if (!z.dataset.ok) { z.dataset.ok = 1; z.textContent = 'Cancello tutto? Premi ancora'; g.audio.play('menu'); return; } g.clearSlot(SLOT); g.audio.play('back'); this.open(); });
    }); document.querySelector('#menuModal .card').classList.add('largo');
  }
  // the first time: a valley already saved, and what is needed to go anywhere
  seme(S) {
    Object.assign(S.items, { sword: true, shield: true, bow: true, flute: true }); Object.assign(S.songs, { awake: true, sun: true, breeze: true }); S.hp = S.maxHp = 40; S.arrows = 30; S.potions = 1; S.gems = 100;
    Object.assign(S.flags, { gotGear: true, swordTaken: true, templeOpen: true, bossDead: true, ending: true, cirillo: true, morvathIntro: true, usedSun: true, bowHint: true, mineKey: true }); S.borgo = { done: { torre: true }, stars: {}, on: null, t: 0 }; S.mondi = true; return S;
  }
  async go(id) {
    const g = this.game, m = MONDI.find((q) => q.id === id); if (!m) return; if (this.on && g.sessionPlayed && g.mode !== 'title') g.saveGame(); g._slot = SLOT; this.qui = null; this.dentro = false; if (await g.reloadFor('mondo:' + id)) return;
    if (!g.readSlot(SLOT)) { g.album.forget(SLOT); g.save = this.seme(g.freshSave()); } else g.adopt(g.readSlot(SLOT)); const S = g.save; S.objective = ''; S.flags.ending = true; g.overworld.sky.time = m.ora; g.overworld.openSeal(true); g.overworld.greatTree.userData.bloom();
    for (const e of g.overworld.entities) if (e.flag && e.lid) { e.opened = !!S.flags[e.flag]; e.lid.rotation.x = e.opened ? -1.9 : 0; }
    await g.startPlaying('village', true, true); g.overworld.sky.time = m.ora; const n = m.chi && m.chi(g), p = g.player, C = g.overworld.collision; let x, z, yaw;
    if (n) { const a = n.yaw || 0; x = n.pos.x + Math.sin(a) * 1.9; z = n.pos.z + Math.cos(a) * 1.9; yaw = a + Math.PI; } else { [x, z] = m.dove(g); yaw = p.yaw; }
    p.setPos(x, n ? C.heightAt(x, z, n.pos.y + 1.2) : g.overworld.terrain.heightAt(x, z), z, yaw); p.lastSafe.copy(p.pos); g.camRig.snapBehind(p); g.camRig.pivot.copy(p.pos); this.qui = id; g.saveGame(); await wait(500); g.mode = 'play'; await g.ui.fade(false, 700); g.ui.areaTitle(m.nome, m.t); await wait(1500); if (g.mode === 'play' && g.level === g.overworld) await m.fa(g);
  }
  // back in the valley: how to go to another one
  update() { const g = this.game; if (!this.on || !this.qui) return; if (g.level !== g.overworld) this.dentro = true; else if (this.dentro && g.mode === 'play' && !g.transitioning) { this.dentro = false; if (!g.save.flags.mondiVisti) { g.save.flags.mondiVisti = true; g.ui.tip('mondi', 'Sei nella valle: puoi girarla quanto vuoi. Per cambiare mondo apri la <b>Pausa</b> e scegli <b>I Mondi</b>.', 12); } } }
}
