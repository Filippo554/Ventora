// Two more ways to run the Gran Premio delle Zucche. Testa a testa: two people, one screen cut down the middle, six neighbours
// in between. Prova a tempo: nobody on the road but one's own ghost (or Lampo's, the first time), and Ruzzola's three medals.
// These are methods of Zucche (game/zucche.js), kept apart because the race itself does not need them.
// save.zucche.duelli, save.zucche.crono = { orto: { t: best time, m: 1..3 } }; the ghosts live outside the save, one key per slot and road
import * as THREE from 'three';
import { clamp, damp, lerp } from '../engine/noise.js';
import { PISTE } from '../world/piste.js';
import { Kart, Parco, PILOTI } from '../entities/kart.js';
import { Rig } from '../entities/rig.js';
import { HERO_LOOK } from '../entities/player.js';
import { dress } from '../entities/wear.js';
import { wait } from './flute.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), $ = (i) => document.getElementById(i);
// gold, silver, bronze for each road, in seconds
export const MEDAGLIE = { orto: [102, 110, 121], cucina: [100, 108, 119], comete: [100, 108, 119] }, METALLI = ['', 'Bronzo', 'Argento', 'Oro'], TINTE = ['', '#d88a4a', '#dfe6f0', '#ffd24a'];
const ORTAGGI = { zucca: 'la zucca', pomodoro: 'il pomodoro', melanzana: 'la melanzana', cavolo: 'il cavolo', baccello: 'il baccello', carota: 'la carota', peperone: 'il peperone' }, PASSO = 0.125;
export const tempo2 = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}.${String(Math.floor(t * 100 % 100)).padStart(2, '0')}`;
export const medaglia = (id, t) => { const M = MEDAGLIE[id]; return t <= M[0] ? 3 : t <= M[1] ? 2 : t <= M[2] ? 1 : 0; };
const spiega = (el, righe) => { el.innerHTML = righe.map(([a, b]) => `<span><kbd>${a}</kbd> ${b}</span>`).join(''); };

export const DUELLO = {
  // ---------------------------------------------------------------- how shall we run?
  async come(chi) {
    const g = this.game, D = this.D, c = await g.choose(['Corri il Gran Premio', 'Testa a testa: in due, a schermo diviso', 'Prova a tempo, contro il tuo fantasma', 'Più tardi'], chi); if (c < 0 || c === 3) return -1; this.due = 0; this.crono = c === 2; if (c !== 1) return this.scegli(chi);
    if (!await this.ortaggio(chi)) return -1; return this.scegli(chi);
  },
  async ortaggio(chi) {
    const g = this.game, L = PILOTI.slice(1, 7), c = await g.choose(L.map((p) => `${p.nome}, con ${ORTAGGI[p.ort]}`), chi || 'Chi guida il secondo kart?'); if (c < 0 || !L[c]) return false; this.due = c + 1; this.punti = [0, 0]; return true;
  },

  // ---------------------------------------------------------------- the second pair of hands: the last pad plugged in, or the arrows
  comandi2() {
    const i = this.game.input, D = this.game.duo, pad = D.presta && D.idx >= 0; let x = 0, y = 0, salto = i.down('ShiftRight') || i.down('Numpad0'), via = i.hit('ShiftRight') || i.hit('Numpad0'), usa = i.hit('Enter') || i.hit('NumpadEnter') || i.hit('ControlRight'); if (i.down('ArrowLeft')) x--; if (i.down('ArrowRight')) x++; if (i.down('ArrowUp')) y++; if (i.down('ArrowDown')) y--;
    if (pad) { x += D.ax[0] + (D.btn(15) ? 1 : 0) - (D.btn(14) ? 1 : 0); if (D.btn(0) || D.btn(7) || D.ax[1] < -0.45 || D.btn(12)) y++; if (D.btn(1) || D.btn(6) || D.ax[1] > 0.6 || D.btn(13)) y--; salto ||= D.btn(4) || D.btn(5); via ||= D.hit(4) || D.hit(5); usa ||= D.hit(2) || D.hit(3); }
    return { ster: clamp(x, -1, 1), gas: clamp(y, -1, 1), salto, via, usa };
  },
  istruzioni() {
    const g = this.game, P = [['A', 'gas'], ['B', 'freno'], ['LB RB', 'sbanda'], ['X', 'usa']], T = [['W A S D', 'guida'], ['Spazio', 'sbanda'], ['E', 'usa']], F = [['↑ ← ↓ →', 'guida'], ['Shift destro', 'sbanda'], ['Invio', 'usa']], a = $('gp-chi'), b = $('gp-chi2'); if (!this.due) { a.textContent = ''; return; }
    spiega(a, g.gamepad.pad() ? P : T); a.insertAdjacentHTML('afterbegin', `<b>${PILOTI[0].nome}</b>`); spiega(b, g.duo.idx >= 0 ? P : F); b.insertAdjacentHTML('afterbegin', `<b>${PILOTI[this.due].nome}</b>`); for (const e of [a, b]) e.classList.add('su'); const tk = this.tk0; setTimeout(() => { if (this.tk0 === tk) for (const e of [a, b]) e.classList.remove('su'); }, 9000);
  },

  // ---------------------------------------------------------------- two views, one after the other, each on its half
  gemello() { let e = $('gp2'); if (e) return e; e = $('gp').cloneNode(true); e.id = 'gp2'; e.querySelector('#gp-esiti')?.remove(); for (const q of e.querySelectorAll('[id]')) q.id += '2'; $('gp').after(e); return e; },
  disegna(dt) {
    const g = this.game, r = g.renderer, cam = g.camera, W = innerWidth, H = innerHeight, S = this.sv ||= { p: V(), q: new THREE.Quaternion(), u: V(), f: 60 }, k = this.k[this.due], v = this.vi[1]; S.p.copy(cam.position); S.q.copy(cam.quaternion); S.u.copy(cam.up); S.f = cam.fov;
    r.setScissorTest(true);
    for (const i of [0, 1]) { if (i) { cam.position.copy(v.pos); cam.up.copy(v.up); cam.lookAt(v.look); cam.fov = v.fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); this.L.guarda(cam, i ? k.pos : this.k[0].pos); r.setViewport(i * W / 2, 0, W / 2, H); r.setScissor(i * W / 2, 0, W / 2, H); g.composer.render(i ? 0 : dt); }
    r.setScissorTest(false); r.setViewport(0, 0, W, H); cam.position.copy(S.p); cam.quaternion.copy(S.q); cam.up.copy(S.u); cam.fov = S.f; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  },
  // where the second eye is
  occhio2(dt) { const k = this.k[this.due], v = this.vi[1]; if (!k) return; const snap = v.S; this.inquadra(k, v, dt); const q = snap ? 1 : 1 - Math.exp(-16 * dt); (v.pos ||= V()).lerp(v.a, q); (v.look ||= V()).lerp(v.b, q); (v.up ||= V(0, 1, 0)).lerp(v.f.u, snap ? 1 : 1 - Math.exp(-9 * dt)).normalize(); v.fov = damp(v.fov || 70, 70 + clamp(k.v - 20, 0, 18) * 0.75, 4, dt); },

  // ---------------------------------------------------------------- the end of a race for two
  arriva2(k) {
    const n = k.fine, j = k.io ? 0 : 1; this.vi[j].A = 0; this.numero(n < 4 ? ['', 'Primo posto!', 'Secondo posto!', 'Terzo posto!'][n] : `${n}° posto`, k); this.game.audio.play(n < 4 ? 'fanfare' : 'secret', { vol: 0.8 }); this.coriandoli(k);
    if (this.k[0].fine && this.k[this.due].fine) this.pagella(); else this.scade = this.gt + 40;
  },
  async pagella() {
    const g = this.game, tk = this.tk0 = {}, vivo = () => this.on && this.tk0 === tk, a = this.k[0], b = this.k[this.due]; this.scade = 0; this.st = 'arrivo'; const vince = (a.fine || 99) < (b.fine || 99) ? a : b; this.punti[vince === a ? 0 : 1]++; const D = this.D; D.duelli = (D.duelli || 0) + 1; this.S.gems += 25; g.saveGame(); await wait(3000); if (!vivo()) return;
    this.tutto = true; this.resti(); $('gp-esiti').innerHTML = `<h3>${vince.nome} batte ${(vince === a ? b : a).nome}!</h3><ol>${this.righe()}</ol><p>Stasera: ${a.nome} <b>${this.punti[0]}</b> · ${b.nome} <b>${this.punti[1]}</b> · +25 gemme</p>`; $('gp-esiti').classList.add('su'); this.hudVia(true); g.ui.updateHud(); await wait(700); if (!vivo()) return;
    const c = await g.choose(['Rivincita', 'Cambia pista', 'Cambia ortaggio', 'Torna nella valle'], 'Testa a testa'); if (!vivo()) return; if (c === 0) return this.ancora(); if (c === 1) { const m = await this.scegli('Testa a testa'); if (!vivo()) return; if (m >= 0) return m === this.n ? this.ancora() : this.cambia(m); } if (c === 2) { const P = this.punti; if (await this.ortaggio('Testa a testa') && vivo()) { this.punti = P; return this.cambia(this.n); } } if (vivo()) return this.leave();
  },
  righe() { const f = tempo2; return this.ordine.map((k, i) => `<li class="${k.um ? 'io' : ''}"><i style="background:${k.p.col}"></i><b>${i + 1}</b><span>${k.nome}</span><em>${f(k.tf)}</em></li>`).join(''); },
  // whoever is still on the road gets a time all the same
  resti() { this.ordine.filter((k) => !k.fine).forEach((k, i) => { k.tf = this.gt + (PISTE[this.n].giri * this.T.L - k.prog) / 25 + i * 0.13; }); },

  // ---------------------------------------------------------------- against the clock
  chiave() { return `ventora-fantasma-${this.game.slot}-${PISTE[this.n].id}`; },
  leggiFantasma() { if (!this.D.crono?.[PISTE[this.n].id]) return null; try { const q = JSON.parse(localStorage.getItem(this.chiave()) || 'null'); return q && q.v === 1 && Array.isArray(q.d) && q.d.length > 50 ? q : null; } catch (e) { return null; } },
  spettro() {
    const S = this.L.scene, q = this.nastro = this.leggiFantasma(), P = this.Pf = new Parco(S), p = q ? PILOTI[0] : PILOTI[7], k = this.kf = new Kart(this, p, q ? 0 : 7), o = this.mf = P.add(p); k.io = false; k.nome = q ? 'Il tuo fantasma' : 'Il fantasma di Lampo'; k.ombra = true; if (q) { const R = o.rig = dress(new Rig('Rogue', HERO_LOOK)); R.play('Sit_Chair_Idle', { fade: 0 }); R.root.position.set(0, p.y, -0.34); o.B.add(R.root); }
    const velo = (m) => { const n = m.clone(); n.onBeforeCompile = m.onBeforeCompile; n.customProgramCacheKey = m.customProgramCacheKey; n.transparent = true; n.opacity = 0.42; n.depthWrite = true; if (n.emissive) { n.emissive.set(q ? '#5ab8ff' : '#ffc860'); n.emissiveIntensity = 0.55; } return n; }; const nuovi = new Map(); P.G.traverse((m) => { if (!m.isMesh || m === o.bo) return; m.castShadow = false; m.renderOrder = 4; const f = (x) => { if (!nuovi.has(x)) nuovi.set(x, velo(x)); return nuovi.get(x); }; m.material = Array.isArray(m.material) ? m.material.map(f) : f(m.material); });
  },
  // the ghost: a tape played back, or Lampo who does not see anyone
  passoOmbra(dt) {
    const k = this.kf; if (!k) return; const q = this.nastro; if (q) { const u = this.gt / PASSO, i = Math.floor(u), n = q.d.length / 5; if (i >= n - 1) { k.finito = true; } else { const f = u - i, A = i * 5, z = (j, s) => lerp(q.d[A + j], q.d[A + 5 + j], f) / s; const pr = z(0, 20), v = (q.d[A + 5] - q.d[A]) / 20 / PASSO; k.ster = damp(k.ster, clamp((z(4, 50) - k.vis) * 2, -1, 1), 6, dt); k.prog = k.s = pr; k.d = z(1, 50); k.h = Math.max(0, z(2, 50)); k.a = z(3, 50); k.v = v; k.visN = z(4, 50); } }
    else if (!k.fine) { k.el = 1; k.guida(dt, k.pensa(dt)); if (k.prog >= PISTE[this.n].giri * this.T.L) { k.fine = 1; k.finito = true; } const b = Math.floor(k.prog / this.T.L); if (b >= 1 && b > k.giri.length) k.giri.push(this.gt); }
  },
  mostraOmbra(dt) { const k = this.kf, o = this.mf; if (!k) return; k.mostra(dt, this.Pf, o); if (k.visN !== undefined && this.nastro) { k.vis = k.visN; } const lontano = Math.abs(this.T.delta(k.s, this.k[0].s)) < 2.6 && Math.abs(k.d - this.k[0].d) < 1.4; if (k.finito || this.game.camera.position.distanceToSquared(k.pos) < 12 || lontano) this.Pf.nascondi(o); },
  registra() { const k = this.k[0], R = this.reg; if (!R || k.fine) return; while (R.length / 5 <= this.gt / PASSO) R.push(Math.round(k.prog * 20), Math.round(k.d * 50), Math.round(k.h * 50), Math.round(k.a * 50), Math.round(clamp(k.vis, -9, 9) * 50)); },
  // how far from the ghost, in seconds, at the end of a lap
  scarto(giro) { const q = this.nastro, L = giro * this.T.L; if (!q) return this.kf?.giri?.[giro - 1] === undefined ? null : this.gt - this.kf.giri[giro - 1]; for (let i = 5; i < q.d.length; i += 5) if (q.d[i] / 20 >= L) { const a = q.d[i - 5] / 20, b = q.d[i] / 20; return this.gt - (i / 5 - 1 + (L - a) / (b - a || 1)) * PASSO; } return null; },
  giroCrono(b) { const s = this.scarto(b), e = $('gp-scarto'); if (s === null) { e.textContent = this.nastro || this.kf ? 'Davanti al fantasma' : ''; e.style.color = '#8af0a0'; } else { e.textContent = `${s <= 0 ? '−' : '+'}${Math.abs(s).toFixed(2)}`; e.style.color = s <= 0 ? '#8af0a0' : '#ff9a8a'; } e.classList.remove('su'); void e.offsetWidth; e.classList.add('su'); },
  async fineCrono() {
    const g = this.game, io = this.k[0], P = PISTE[this.n], D = this.D, tk = this.tk0 = {}, vivo = () => this.on && this.tk0 === tk, C = D.crono ||= {}, R = C[P.id], t = io.tf, m = medaglia(P.id, t), meglio = !R || t < R.t, nuova = m > (R?.m || 0); this.st = 'arrivo'; this.vi[0].A = 0; this.numero(tempo2(t)); g.audio.play(m || meglio ? 'fanfare' : 'secret'); for (let i = 0; i < (m || meglio ? 5 : 1); i++) setTimeout(() => vivo() && this.coriandoli(), i * 380);
    C[P.id] = { t: Math.min(t, R?.t || 1e9), m: Math.max(m, R?.m || 0) }; const gemme = nuova ? [0, 20, 40, 80][m] : 5; this.S.gems += gemme; if (meglio && this.reg) try { localStorage.setItem(this.chiave(), JSON.stringify({ v: 1, t, d: this.reg })); } catch (e) { /* no room: the time stays, the ghost does not */ } g.saveGame(); await wait(3800); if (!vivo()) return;
    const M = MEDAGLIE[P.id], best = Math.min(...io.giri), pross = m < 3 ? `${METALLI[m + 1]} a ${tempo2(M[2 - m])}` : 'Più di così, nemmeno Lampo'; $('gp-esiti').innerHTML = `<h3>${tempo2(t)}</h3><div class="med">${[1, 2, 3].map((q) => `<i class="${Math.max(m, R?.m || 0) >= q ? 'su' : ''}" style="--c:${TINTE[q]}"><b></b>${METALLI[q]}<em>${tempo2(M[3 - q])}</em></i>`).join('')}</div><p>${io.giri.map((q, i) => `${i + 1}° ${tempo2(q)}`).join(' · ')}</p><p>${meglio && R ? `<b>Nuovo record</b>, ${(R.t - t).toFixed(2)} in meno. ` : R && !meglio ? `Il tuo record: ${tempo2(R.t)}. ` : ''}Giro migliore ${tempo2(best)} · +${gemme} gemme</p><p>${pross}</p>`; $('gp-esiti').classList.add('su'); this.hudVia(true); g.ui.updateHud(); await wait(600); if (!vivo()) return;
    if (nuova && m === 3) await g.say([{ s: 'Ruzzola', t: ['Oro! L\'ho fusa stamattina. È cioccolato, dentro. Non dirlo a nessuno.', 'Oro anche qui? Le pentole di rame le ho quasi finite.', 'Oro sulle comete. La appendo alla rimessa, così la vedono da lassù.'][this.n] }]); if (!vivo()) return;
    const c = await g.choose([meglio ? 'Sfida il nuovo fantasma' : 'Ancora una', 'Cambia pista', 'Torna nella valle'], 'Prova a tempo'); if (!vivo()) return; if (c === 0) return this.cambia(this.n, true); if (c === 1) { const n = await this.scegli('Prova a tempo'); if (!vivo()) return; if (n >= 0) return this.cambia(n); } return this.leave();
  },
};
