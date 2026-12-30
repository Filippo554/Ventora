// The Night of Fireworks: Miccia, a cart on the south shore of the lake, a raft with three tubes in the middle of it, and a
// notebook. Every line of the notebook is a tube, every square a moment of the music: what is written there goes up, and bursts on
// the beat. The people of the village each want to see something. On the last night of the year the sky does it by itself.
import * as THREE from 'three';
import { VLight } from '../engine/vlights.js';
import { NPC } from '../entities/props.js';
import { Fuochi3D, FORME, COLORI } from '../engine/fuochi.js';
import { Kit } from '../world/treno.js';
import { wait } from './flute.js';

const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), $ = (id) => document.getElementById(id);
export const RIVA = [78, 55, Math.atan2(104 - 78, 24 - 55)], ZATTERA = [104, 24], TEMPI = 24, TUBI = 3, PASSO = 1.2, UP = 1.25, GUIDA = 2.4;
const LOOK = { rig: { model: 'Rogue', hide: ['Knife_Offhand', '1H_Crossbow', '2H_Crossbow', 'Knife', 'Throwable', 'Rogue_Cape'], recolor: { '0,1': '#b8432e', '1,1': '#3a3f6a', '1,0': '#5a3524', '3,2': '#f0c060' }, scale: 0.86, iris: '#7a4a2a', idle: 'Idle', hair: ['bruno', '#e0d8cc'] }, look: { hair: '#d8d0c8', top: '#b8432e', bottom: '#3a3440', scale: 1 } };
const SVG = {
  peonia: '<g fill="currentColor"><circle r="1.7"/>' + Array.from({ length: 8 }, (_, i) => `<circle cx="${(Math.cos(i * TAU / 8) * 7).toFixed(1)}" cy="${(Math.sin(i * TAU / 8) * 7).toFixed(1)}" r="1.5"/>`).join('') + '</g>',
  salice: '<path d="M0-7Q-7-7-7.500 6M0-7Q-3.500-7-3.800 7.500M0-7V8M0-7Q3.500-7 3.800 7.500M0-7Q7-7 7.500 6"/>', anello: '<ellipse rx="8" ry="3.600" transform="rotate(-18)"/><circle r="1.4" fill="currentColor"/>',
  palma: '<path d="M0 8V0M0 0Q-3-7-8-3M0 0Q3-7 8-3M0 0Q-1.500-8-4-8M0 0Q1.500-8 4-8M0 0Q-6-2-7.500 3M0 0Q6-2 7.500 3"/>', cuore: '<path d="M0 7C-11-1-6-8-3.200-7Q-1-6.500 0-3.800Q1-6.500 3.200-7C6-8 11-1 0 7Z"/>',
  stella: '<path d="M0-8L2-2.500H8L3.200 1.200L5 7.200L0 3.600L-5 7.200L-3.200 1.200L-8-2.500H-2Z"/>', spirale: '<path d="M0 0Q3-3 0-4.500T-6 0T1 7T8-1"/>', crepitio: '<path d="M-7-5l3 2M7-6l-3 3M-6 6l2.500-3M6 6L4 3M0-8v4M0 8V4M-8 1h4M8 1H4"/><circle r="1.500" fill="currentColor"/>',
  volpe: '<path d="M-6.500-7.500L-3-3H3L6.500-7.500L7.500 0L0 7.500L-7.500 0Z"/><g fill="currentColor"><circle cx="-2.800" r="1"/><circle cx="2.800" r="1"/></g>', farfalla: '<path d="M0-5V6M0-2C-4-9-9-7-8-2Q-7 1 0 1C-7 1-7 7-3 7Q-1 6 0 1M0-2C4-9 9-7 8-2Q7 1 0 1C7 1 7 7 3 7Q1 6 0 1"/>',
};
const icona = (f) => `<svg viewBox="-10 -10 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${SVG[f]}</svg>`;
const base = FORME.filter((f) => !f.dono).map((f) => f.id);
// what each of them would like to see: how it is asked, what is said when it is there
export const DESIDERI = [
  { id: 'pia', chi: 'Pia', t: 'Un cuore rosso', ok: (S) => S.some((r) => r.some((c) => c && c[0] === 'cuore' && c[1] === 'rosso')), d: 'Pia ha strillato così forte che l\'ha sentita anche il mulino. Era <b>il suo cuore rosso</b>.' },
  { id: 'gino', chi: 'Gino', t: 'Tre salici d\'oro, uno dietro l\'altro', ok: (S) => S.some((_, i) => i + 2 < S.length && [0, 1, 2].every((k) => S[i + k].some((c) => c && c[0] === 'salice' && c[1] === 'oro'))), d: 'Gino dice che <b>i salici d\'oro</b> sembrano vele che si ammainano. Ha detto proprio così, e poi ha tossito.' },
  { id: 'tomas', chi: 'Tomas', t: 'Tre fuochi insieme, proprio alla fine', ok: (S) => { let u = -1; S.forEach((r, i) => { if (r.some(Boolean)) u = i; }); return u >= 0 && S[u].every(Boolean); }, d: 'Tomas aspettava <b>la botta finale</b>. Adesso dice che lui non ha sussultato. Io l\'ho visto.' },
  { id: 'lena', chi: 'Lena', t: 'Tutti e sei i colori', ok: (S) => COLORI.every((k) => S.some((r) => r.some((c) => c && c[1] === k.id))), d: 'Lena li ha contati sulle dita: <b>sei colori</b>, non ne mancava uno. Li mette in una lettera.' },
  { id: 'orla', chi: 'Orla', t: 'Tre tempi di silenzio, prima dell\'ultimo', ok: (S) => { let u = -1; S.forEach((r, i) => { if (r.some(Boolean)) u = i; }); return u > 3 && [1, 2, 3].every((k) => !S[u - k].some(Boolean)) && S.slice(0, u - 3).some((r) => r.some(Boolean)); }, d: 'Orla ha chiuso gli occhi nel <b>silenzio</b>, e li ha riaperti in tempo. Dice che quella era la parte più bella.' },
  { id: 'brando', chi: 'Brando', t: 'Tutte e otto le forme del quaderno', ok: (S) => base.every((f) => S.some((r) => r.some((c) => c && c[0] === f))), d: 'Brando ha brontolato per tutto il tempo: «E adesso manca la spirale. Ah, no, eccola». <b>Otto forme</b>, tutte.' },
];
const vuoto = () => Array.from({ length: TEMPI }, () => Array(TUBI).fill(null));
// the one Miccia keeps for the days without ideas
const ESEMPIO = () => { const S = vuoto(), m = (i, r, f, c) => { S[i][r] = [f, c]; }; m(0, 1, 'peonia', 'oro'); m(2, 0, 'peonia', 'azzurro'); m(2, 2, 'peonia', 'viola'); m(4, 1, 'anello', 'bianco'); m(5, 1, 'anello', 'verde'); m(6, 0, 'palma', 'oro'); m(7, 2, 'palma', 'rosso'); m(8, 1, 'stella', 'azzurro'); m(10, 0, 'spirale', 'viola'); m(11, 2, 'spirale', 'verde'); m(12, 1, 'crepitio', 'bianco'); m(13, 0, 'crepitio', 'oro'); m(14, 1, 'cuore', 'viola'); m(16, 0, 'salice', 'oro'); m(17, 2, 'salice', 'oro'); m(19, 0, 'peonia', 'rosso'); m(19, 2, 'peonia', 'verde'); m(20, 1, 'peonia', 'azzurro'); m(22, 0, 'salice', 'bianco'); m(22, 1, 'crepitio', 'rosso'); return S; };
// the turn of the year, by the clock of whoever is playing: from the thirty-first of December to Epiphany
export const oggi = () => (window.__oggi ? new Date(window.__oggi) : new Date());
export function festivo(d = oggi()) { const m = d.getMonth(), g = d.getDate(); return m === 11 && g === 31 ? { vigilia: true, anno: d.getFullYear() + 1 } : m === 0 && g <= 6 ? { anno: d.getFullYear() } : null; }

export class Fuochi {
  constructor(game) { this.game = game; this.gara = null; this.f = 'peonia'; this.c = 'oro'; this.vt = 0; this.fest = 0; }
  get S() { return this.game.save; }
  get F() { return this.game.save.flags; }
  get D() { return this.S.fuochi || (this.S.fuochi = { show: ESEMPIO().map((r) => r.map((c) => c && c.join(':'))), ok: {}, n: 0 }); }
  get fatti() { return DESIDERI.filter((d) => this.D.ok[d.id]).length; }
  get show() { return this.D.show.map((r) => r.map((c) => c && c.split(':'))); }
  aperta(f) { return !f.dono || this.fatti >= f.dono; }

  // ---------------------------------------------------------------- the shore, the cart, the raft
  build(ow) {
    const g = this.game, [x, z, rot] = RIVA, T = ow.terrain; this.ow = ow; this.cielo = new Fuochi3D(g, ow.scene); const w = this.w = (a, b) => [x + Math.cos(rot) * a + Math.sin(rot) * b, z - Math.sin(rot) * a + Math.cos(rot) * b];
    const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, ...o }), M = { s: std({}), l: std({ roughness: 0.5, metalness: 0.35 }), luce: new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc070').multiplyScalar(1.8) }) };
    // the cart: red boards, an awning with stars, bundles of rockets
    const [cx, cz] = w(-2.6, -0.4), cy = T.heightAt(cx, cz), G = new THREE.Group(), K = new Kit(); G.position.set(cx, cy, cz); G.rotation.y = rot + 0.35; const R = '#b8432e', O = '#e8b04a', L = '#7a5234';
    K.box('s', 2.3, 0.14, 1.25, L, 0, 0.78, 0).box('s', 2.36, 0.5, 0.08, R, 0, 1.08, 0.6).box('s', 2.36, 0.5, 0.08, R, 0, 1.08, -0.6).box('s', 0.08, 0.5, 1.2, R, -1.14, 1.08, 0).box('s', 0.08, 0.5, 1.2, R, 1.14, 1.08, 0); for (const s of [-1, 1]) { K.box('l', 2.4, 0.05, 0.1, O, 0, 1.34, s * 0.6, null, 0.01).toro('s', 0.42, 0.055, L, -0.1, 0.42, s * 0.78, null).cyl('s', 0.08, 0.08, 0.16, O, -0.1, 0.42, s * 0.78, [Math.PI / 2, 0, 0]); for (let i = 0; i < 4; i++) K.box('s', 0.05, 0.8, 0.05, L, -0.1, 0.42, s * 0.78, [0, 0, i * Math.PI / 4], 0.01); }
    for (const [a, b] of [[-1.05, -0.52], [1.05, -0.52], [-1.05, 0.52], [1.05, 0.52]]) K.cyl('s', 0.035, 0.04, 1.35, L, a, 1.95, b, null, 8); for (let i = 0; i < 6; i++) K.box('s', 0.42, 0.05, 1.5, i % 2 ? '#f0e4cc' : '#2e3f7a', -1.05 + i * 0.42, 2.66 - Math.abs(i - 2.5) * 0.05, 0, null, 0.02);
    for (let i = 0; i < 13; i++) { const a = -0.95 + (i % 7) * 0.31, b = i < 7 ? -0.26 : 0.18, h = 0.62 + (i * 7 % 5) * 0.09, c = COLORI[i % 6].a; K.cyl('s', 0.07, 0.07, h * 0.6, c, a, 1.12 + h * 0.3, b, [0.05 * (i % 3), 0, 0.04 * (i % 4 - 1.5)], 10).add('s', new THREE.ConeGeometry(0.1, 0.17, 10), '#f4ead6', a, 1.21 + h * 0.6, b); }
    K.box('s', 0.09, 0.09, 1.5, L, 1.5, 0.62, 0.3, [0, 0.9, 0]).box('s', 0.09, 0.09, 1.5, L, 1.5, 0.62, -0.3, [0, 2.24, 0]); K.ball('luce', 0.1, '#ffffff', -1.18, 2.42, 0.8).ball('luce', 0.1, '#ffffff', 1.18, 2.42, 0.8); K.fino(M, G); this.lu = new VLight('#ffb868', 0, 9, 1.6); this.lu.position.set(0, 2.1, 1.3); G.add(this.lu); ow.scene.add(G); ow.collision.addBox(cx, cz, 1.25, 0.75, rot + 0.35, cy - 1, cy + 2.8);
    // the notebook on its stand
    const [nx, nz] = w(0.9, 1.5), ny = T.heightAt(nx, nz), N = new THREE.Group(), Q = new Kit(); N.position.set(nx, ny, nz); N.rotation.y = rot + Math.PI; Q.cyl('s', 0.05, 0.07, 1, L, 0, 0.5, 0, null, 10).cyl('s', 0.24, 0.28, 0.06, L, 0, 0.03, 0).box('s', 0.86, 0.05, 0.58, '#5a3524', 0, 1.05, 0, [0.42, 0, 0], 0.02).box('s', 0.4, 0.03, 0.52, '#f6eeda', -0.205, 1.09, 0.01, [0.42, 0, 0.03], 0.01).box('s', 0.4, 0.03, 0.52, '#f6eeda', 0.205, 1.09, 0.01, [0.42, 0, -0.03], 0.01); for (let i = 0; i < 12; i++) Q.box('s', 0.045, 0.012, 0.045, COLORI[i * 5 % 6].a, (i % 4 - 1.5) * 0.085 + (i < 6 ? -0.2 : 0.2), 1.12 - (Math.floor(i / 4) - 1) * 0.045, 0.01 + (Math.floor(i / 4) - 1) * 0.13, [0.42, 0, 0], 0.004); Q.fino(M, N); ow.scene.add(N); ow.collision.addCircle(nx, nz, 0.28, ny - 1, ny + 1.3);
    // the raft: planks on barrels, three tubes, a lantern
    const Z = this.zat = new THREE.Group(), B = new Kit(); Z.position.set(ZATTERA[0], 0.12, ZATTERA[1]); Z.rotation.y = rot; for (let i = 0; i < 7; i++) B.box('s', 0.5, 0.12, 3.2, i % 2 ? '#8a6242' : '#7a5636', -1.6 + i * 0.535, 0.3, 0); for (const a of [-1.1, 1.1]) B.cyl('s', 0.34, 0.34, 3, '#6a4630', a, 0, 0, [Math.PI / 2, 0, 0], 14); [-1.15, 0, 1.15].forEach((a, i) => { B.cyl('l', 0.24, 0.27, 1.15, ['#4a4e5c', '#54586a', '#4a4e5c'][i], a, 0.92, 0, null, 18).toro('l', 0.25, 0.04, O, a, 1.46, 0, [Math.PI / 2, 0, 0]).toro('l', 0.27, 0.03, O, a, 0.6, 0, [Math.PI / 2, 0, 0]); }); B.cyl('s', 0.035, 0.05, 1.8, L, 0, 1.2, 1.35, null, 8).ball('luce', 0.13, '#ffffff', 0, 2.15, 1.35); B.fino(M, Z); ow.scene.add(Z);
    const [mx, mz] = w(1.9, 0.5); this.mic = new NPC(g, mx, mz, { id: 'miccia', name: 'Miccia', yaw: rot + Math.PI, ...LOOK, talk: () => this.talk(), marker: () => !this.F.miccia }); this.lib = { pos: V(nx, ny, nz), alive: true, update() {}, interact: { label: 'Apri il quaderno dei fuochi', range: 1.9, can: () => g.mode === 'play' && !!this.F.miccia && g.player.state === 'normal', do: () => this.quaderno() } }; ow.staticEntities.push(this.mic, this.lib); T.clearGrass(cx, cz, 1.7); T.clearGrass(nx, nz, 0.7);
  }
  sync() { this.fine(); this.cielo?.spegni(); this.vt = 0; }
  valleyMarkers(out) { if (!this.F.fuochiFine) out.push({ x: RIVA[0], z: RIVA[1], color: '#ff9a6a', shape: this.F.miccia ? undefined : 'star', r: 7 }); }

  // ---------------------------------------------------------------- Miccia
  async talk() {
    const g = this.game, F = this.F, o = { npc: this.mic }, A = (t) => ({ s: 'Miccia', t }), h = festivo();
    if (!F.miccia) {
      await g.say([A('Un passo indietro! ... No, niente. Era spenta.'), A('Io sono <b>Miccia</b>. Faccio i fuochi. Quelli buoni, che non bruciano niente: fanno solo girare la testa all\'insù.'), A('La zattera è in mezzo al lago, i tubi sono carichi. Mi manca una cosa sola: qualcuno che <b>decida</b>.'), A('Ogni riga del quaderno è un tubo, ogni casella un momento della musica. Ci metti un fuoco, e lui scoppia a tempo.'), A('In paese hanno già cominciato a chiedere. Pia vuole un cuore. Rosso, ha detto. Tre volte.')], o); F.miccia = true; g.saveGame();
    } else if (h) await g.say([A(h.vigilia ? 'Stanotte finisce l\'anno! A mezzanotte in punto parte tutto quello che ho. Tu resta con il naso in su.' : `Buon ${h.anno}! In queste notti non riesco a tenerli fermi: partono da soli.`)], o);
    else await g.say([A(F.fuochiFine ? 'Hanno chiesto tutti quello che volevano, e l\'hanno avuto. Adesso il quaderno è solo per te.' : `Desideri esauditi: <b>${this.fatti} di ${DESIDERI.length}</b>. Gli altri aspettano, con il naso già in su.`)], o);
    const r = await g.choose(['Apri il quaderno', 'Accendi lo spettacolo', 'Più tardi'], 'Il quaderno dei fuochi'); if (r === 0) return this.quaderno(); if (r === 1) return this.accendi();
  }

  // ---------------------------------------------------------------- the notebook
  html() {
    const S = this.show, D = this.D; return `<p class="slotlead">Scegli una forma e un colore, poi riempi le caselle: una riga per tubo, una colonna per ogni momento della musica.</p>
    <div class="fq-scelte"><div class="fq-forme">${FORME.map((f) => { const a = this.aperta(f); return `<button class="fq-f${this.f === f.id ? ' on' : ''}" data-f="${f.id}" ${a ? '' : 'disabled'}>${a ? icona(f.id) : '<svg viewBox="-10 -10 20 20"></svg>'}<span>${a ? f.n : f.dono + ' desideri'}</span></button>`; }).join('')}</div>
    <div class="fq-colori">${COLORI.map((c) => `<button class="fq-c${this.c === c.id ? ' on' : ''}" data-c="${c.id}" style="--c:${c.a}" title="${c.n}" aria-label="${c.n}"></button>`).join('')}</div></div>
    <div class="fq-griglia" style="--n:${TEMPI}">${Array.from({ length: TUBI }, (_, r) => S.map((row, i) => this.cella(i, r, row[r])).join('')).join('')}</div>
    <div class="fq-sotto"><ul class="fq-des">${DESIDERI.map((d) => `<li class="${D.ok[d.id] ? 'ok' : d.ok(S) ? 'pronto' : ''}" data-d="${d.id}"><b>${d.chi}</b> ${d.t}</li>`).join('')}</ul>
    <div class="fq-tasti"><button class="btn" id="fq-via">Accendi</button><button class="btn small" id="fq-caso">Sorprendimi</button><button class="btn small" id="fq-mic">Quello di Miccia</button><button class="btn small" id="fq-vuoto">Svuota</button></div></div>`;
  }
  cella(i, r, c) { const k = c && COLORI.find((q) => q.id === c[1]); return `<button class="fq-q${i % 4 === 0 ? ' b' : ''}${c ? ' pieno' : ''}" data-i="${i}" data-r="${r}" aria-label="Tubo ${r + 1}, tempo ${i + 1}${c ? ': ' + FORME.find((f) => f.id === c[0]).n + ' ' + k.n.toLowerCase() : ''}" ${c ? `style="color:${k.a}"` : ''}>${c ? icona(c[0]) : ''}</button>`; }
  scrivi(S) { this.D.show = S.map((r) => r.map((c) => c && c.join(':'))); }
  async quaderno() {
    const g = this.game; if (this.aperto) return; let via = false; await g.cutscene(async () => {
      g.input.exitLock(); g.audio.play('pagina', { vol: 0.6 }); this.aperto = true; const [x, z] = this.w(0.9, 2.9), p = g.player; p.vel.set(0, 0, 0); g.camRig.setCut(V(...(([a, b]) => [a, 2.6, b])(this.w(3, -4.5))), V(x, 7, z), 0.8, {}); await new Promise((fine) => {
        const mostra = () => g.ui.openModal('Il quaderno dei fuochi', this.html(), (R) => {
          const agg = () => { const S = this.show; R.querySelectorAll('.fq-des li').forEach((l) => { const d = DESIDERI.find((q) => q.id === l.dataset.d); if (!this.D.ok[d.id]) l.className = d.ok(S) ? 'pronto' : ''; }); };
          R.querySelectorAll('.fq-f').forEach((b) => b.addEventListener('click', () => { this.f = b.dataset.f; R.querySelectorAll('.fq-f').forEach((q) => q.classList.toggle('on', q === b)); g.audio.play('menu'); }));
          R.querySelectorAll('.fq-c').forEach((b) => b.addEventListener('click', () => { this.c = b.dataset.c; R.querySelectorAll('.fq-c').forEach((q) => q.classList.toggle('on', q === b)); g.audio.play('menu'); }));
          // the same fire again takes it away; keeping the button down paints
          const metti = (b, k) => { const i = +b.dataset.i, r = +b.dataset.r, S = this.show, v = S[i][r], u = v && v[0] === this.f && v[1] === this.c; if (k === undefined) k = !u; if (k === !!u) return k; S[i][r] = k ? [this.f, this.c] : null; this.scrivi(S); const t = document.createElement('div'); t.innerHTML = this.cella(i, r, S[i][r]); const n = t.firstChild; b.className = n.className; b.innerHTML = n.innerHTML; b.style.color = k ? COLORI.find((q) => q.id === this.c).a : ''; b.setAttribute('aria-label', n.getAttribute('aria-label')); g.audio.play(k ? 'pickup' : 'menu', { vol: 0.35, pitch: 0.8 + i * 0.03 }); agg(); return k; };
          let giu = null; const G = R.querySelector('.fq-griglia'); G.addEventListener('pointerdown', (e) => { const b = e.target.closest('.fq-q'); if (b) { giu = metti(b); this.dito = true; } }); G.addEventListener('pointerover', (e) => { const b = e.target.closest('.fq-q'); if (b && giu !== null && e.buttons) metti(b, giu); else if (!e.buttons) giu = null; }); G.addEventListener('click', (e) => { const b = e.target.closest('.fq-q'); if (b && !this.dito) metti(b); this.dito = false; });
          const T = (id, f) => R.querySelector('#' + id).addEventListener('click', f); T('fq-via', () => { via = true; g.audio.play('select'); g.ui.hide('menuModal'); }); T('fq-vuoto', () => { this.scrivi(vuoto()); g.audio.play('back'); mostra(); }); T('fq-mic', () => { this.scrivi(ESEMPIO()); g.audio.play('select'); mostra(); }); T('fq-caso', () => { this.scrivi(this.sorpresa()); g.audio.play('select'); mostra(); });
          document.querySelector('#menuModal .card').classList.add('largo');
        }); mostra(); this.chiudi = fine;
      }); this.aperto = false; g.saveGame();
    }); g.camRig.snapBehind(g.player); if (via) await this.accendi();
  }
  // a show that holds together: it starts quietly, keeps to one or two shapes at a time, and ends with everything it has
  sorpresa() { const S = vuoto(), R = Math.random, F = FORME.filter((f) => this.aperta(f)).map((f) => f.id), C = COLORI.map((c) => c.id), pick = (a) => a[Math.floor(R() * a.length)]; for (let b = 0; b < 5; b++) { const f = pick(F), c = pick(C), c2 = pick(C); for (let i = 0; i < 4; i++) { const t = b * 4 + i, n = i === 0 ? 1 + (b > 1) : R() < 0.35 + b * 0.1 ? 1 : 0, o = Math.floor(R() * 3); for (let k = 0; k < n; k++) S[t][(o + k * 1 + (n > 1 && k ? 1 : 0)) % 3] = [f, k || i % 2 ? c2 : c]; } } for (let r = 0; r < 3; r++) S[22][r] = [r === 1 ? 'crepitio' : 'salice', r === 1 ? pick(C) : 'oro']; S[21][1] = ['peonia', pick(C)]; return S; }

  // ---------------------------------------------------------------- the show
  dove(r, i = 0) { const [zx, zz] = ZATTERA, a = RIVA[2], l = (r - 1) * 17 + Math.sin(i * 2.4 + r) * 3; return { x: zx + Math.cos(a) * l, z: zz - Math.sin(a) * l, y: 19.5 + ((i * 7 + r * 5) % 4) * 1.9 + (r === 1 ? 3 : 0), bx: zx + Math.cos(a) * (r - 1) * 1.15, by: 1.4, bz: zz - Math.sin(a) * (r - 1) * 1.15 }; }
  async accendi() { if (this.busy) return; this.busy = true; try { await this.spettacolo(); } finally { this.busy = false; } }
  async spettacolo() {
    const g = this.game, ow = this.ow, p = g.player, S = this.show, sky = ow.sky; if (this.gara || g.transitioning) return; if (!S.some((r) => r.some(Boolean))) return g.say([{ s: 'Miccia', t: 'Il quaderno è bianco. Sarebbe lo spettacolo più silenzioso della valle.' }], { npc: this.mic });
    const t0 = sky.time, giorno = !sky.isNight; await g.cutscene(async () => {
      g.audio.stopMusic(0.8); await g.ui.fade(true, 600); sky.transition = null; sky.time = 0.9; ow.weather.set('clear', true); const [ax, az] = this.w(0.75, 4.6), [mx, mz] = this.w(-1.0, 4.7), H = (x, z) => ow.collision.heightAt(x, z), m = this.mic, m0 = [m.pos.x, m.pos.z]; p.setLock(null); p.vel.set(0, 0, 0); p.setPos(ax, H(ax, az), az, RIVA[2]); m.pos.set(mx, H(mx, mz), mz); m.yaw = RIVA[2]; m.guarda = RIVA[2];
      const c0 = this.w(-0.25, 1.5), y = H(...this.w(0, 0)), look = V(ZATTERA[0], 14.5, ZATTERA[1]); g.camRig.setCut(V(c0[0], y + 0.62, c0[1]), look, 1, { snap: true, drift: V(0.01, 0.008, -0.008) }); await wait(200); g.audio.restartTrack('fuochi', GUIDA); g.endingMusic = true; this.gara = { t: -GUIDA, S, i: 0, fine: PASSO * (S.reduce((a, r, i) => (r.some(Boolean) ? i : a), 0) + 1) + 3.6 }; this.salta = false; const finito = new Promise((r) => { this.gara.r = r; }); await g.ui.fade(false, 900); g.ui.tip('fuochi', `<b>${g.input.label('Space')}</b> per saltare lo spettacolo.`, 4);
      await finito; const tutto = !this.salta; this.gara = null; await g.ui.fade(true, tutto ? 900 : 350); this.cielo.spegni(); g.endingMusic = false; g.audio.stopMusic(1.2); m.pos.set(m0[0], H(...m0), m0[1]); m.guarda = null; m.yaw = m.baseYaw; if (giorno && !this.F.templeOpen) sky.time = t0; const [bx, bz] = this.w(1.5, 2.4); p.setPos(bx, H(bx, bz), bz, RIVA[2] + 2.6); this.tutto = tutto;
    }); g.camRig.clearCut(); g.camRig.snapBehind(p); g.mode = 'play'; await g.ui.fade(false, 600); if (this.tutto) await this.giudizio(S); g.saveGame();
  }
  async giudizio(S) {
    const g = this.game, D = this.D, A = (t) => ({ s: 'Miccia', t }), n0 = this.fatti; D.n++; this.F.fuochi = true; const nuovi = DESIDERI.filter((d) => !D.ok[d.id] && d.ok(S)); for (const d of nuovi) { D.ok[d.id] = true; this.S.gems = Math.min(999, this.S.gems + 20); } const n = this.fatti;
    if (nuovi.length) { await g.say([A(nuovi.length > 1 ? 'Li senti? Applaudono fin dall\'altra riva!' : 'Senti? Qualcuno applaude!'), ...nuovi.map((d) => A(d.d))], { npc: this.mic }); g.audio.play('secret'); g.ui.toast(`Desideri esauditi: ${n} di ${DESIDERI.length} · +${nuovi.length * 20} gemme`, 3600); for (const f of FORME) if (f.dono && n0 < f.dono && n >= f.dono) { await g.say([A(f.id === 'volpe' ? 'Per questo ti insegno una forma mia. Mi è venuta guardando una certa volpe che ti gira intorno: la <b>Volpe</b>.' : 'E questa non l\'ho mai fatta vedere a nessuno. Ci ho messo trent\'anni: la <b>Farfalla</b>. È tua.')], { npc: this.mic }); g.ui.toast(`Nuova forma nel quaderno: ${f.n}`, 3600); } } else await g.say([A(n === DESIDERI.length ? 'Ah. Anche stavolta mi sono dimenticato di chiudere la bocca.' : 'Bello! Però qualcuno in paese aspetta ancora. Guarda i desideri, in fondo al quaderno.')], { npc: this.mic });
    if (n === DESIDERI.length && !this.F.fuochiFine) { this.F.fuochiFine = true; await g.say([A('Li hai accontentati tutti. Sai cosa resta, di un fuoco? Niente. Solo le facce di chi l\'ha guardato.'), A('Tieni questo. È cucito con la carta dei razzi: di notte, a volte, luccica.'), { s: '', t: 'È il <b>Manto dei Fuochi</b>. Più 100 gemme.\nPuoi cambiare mantello dall\'inventario.' }], { npc: this.mic }); ((this.S.dream ||= {}).cloaks ||= {}).fuochi = true; this.S.gems = Math.min(999, this.S.gems + 100); g.audio.play('fanfare'); }
  }
  fine() { if (this.gara) { const r = this.gara.r; this.gara = null; r && r(); } }
  // what goes up at this moment: `a` seconds of music
  passo(dt) {
    const G = this.gara, g = this.game; G.t += dt; while (G.i < TEMPI && G.t >= G.i * PASSO - UP) { G.S[G.i].forEach((c, r) => { if (c) this.cielo.lancia({ ...this.dove(r, G.i), f: c[0], c: c[1], up: UP, vol: 0.75, muto: r > 0 && !!G.S[G.i][r - 1] }); }); G.i++; }
    if (G.t > -1 && (g.input.hit('Space') || g.input.hit('KeyE') || g.input.hit('Escape'))) { this.salta = true; this.fine(); } else if (G.t > G.fine) this.fine();
  }
  // fireworks on their own: behind the title, and on the nights around the new year
  vetrina(dt, ritmo = 1.5, vol = 0.22) { this.vt -= dt; if (this.vt > 0) return; const R = Math.random, F = FORME, n = R() < 0.3 ? 2 : 1; this.vt = ritmo * (0.55 + R() * 0.9); for (let k = 0; k < n; k++) { const r = Math.floor(R() * 3), d = this.dove(k ? (r + 1) % 3 : r, Math.floor(R() * 40)); this.cielo.lancia({ ...d, f: F[Math.floor(R() * F.length)].id, c: COLORI[Math.floor(R() * COLORI.length)].id, vol, muto: k > 0 }); } }

  // ---------------------------------------------------------------- midnight
  capodanno(dt) {
    const g = this.game, h = festivo(); if (!h || g.mode === 'title') return; const d = oggi(), s = h.vigilia ? (new Date(d.getFullYear(), 11, 31, 24) - d) / 1000 : -1, el = $('conto');
    if (h.vigilia && s <= 10.4 && s > 0) { this.attesa = h.anno; const n = Math.ceil(s); if (n !== this.nn && n <= 10) { this.nn = n; el.textContent = n; el.className = 'su'; void el.offsetWidth; el.className = 'su via'; g.audio.play('bell', { vol: 0.5 }); } }
    else if (this.attesa) { const a = this.attesa; this.attesa = 0; this.nn = 0; el.textContent = `Buon ${a}!`; el.className = 'su anno'; setTimeout(() => { el.className = ''; }, 7000); g.audio.play('fanfare'); this.fest = 75; if (g.level === this.ow && !this.ow.sky.isNight) { this.ow.sky.transition = null; this.ow.sky.goTo(0.92, 2.5); } }
    if (g.level !== this.ow || this.gara || g.transitioning) return; const notte = this.ow.sky.isNight; if (notte && !this.notte0) this.fest = Math.max(this.fest, 50); this.notte0 = notte; if (this.fest > 0) { this.fest -= dt; if (notte) this.vetrina(dt, 1.1, 0.6); }
  }
  update(dt) {
    if (!this.cielo) return; const g = this.game, ow = this.ow; if (this.aperto && this.chiudi && $('menuModal').classList.contains('hide')) { const f = this.chiudi; this.chiudi = null; f(); }
    if (this.gara) this.passo(dt); this.capodanno(dt); if (this.cielo.attivi || this.cielo.luci.length) this.cielo.update(dt); else if (this.cielo.k) this.cielo.update(dt); this.cielo.illumina(ow.sky.hemi);
    const n = ow.sky.isNight; this.lu.intensity = n ? 3.4 : 0; this.zat.position.y = 0.12 + Math.sin(g.time * 0.9) * 0.05; this.zat.rotation.z = Math.sin(g.time * 0.7) * 0.02; this.zat.rotation.x = Math.cos(g.time * 0.8) * 0.02;
  }
}
