import { ISLETS } from '../world/archipelago.js';
import { WHERE } from './maestro.js';
import { TECNICHE } from '../entities/tecniche.js';
import { DISHES, INGR, food, dishById } from './cooking.js';
import { bestiaryHTML } from './bestiary.js';
import { BLADES } from './forge.js';
import { CLOAKS } from './dream.js';
import { MASKS } from './masks.js';
import { frostN, FROST_HINTS } from './snow.js';
import { featherN } from './glide.js';
import { bellN } from './isles.js';
import { HEART_TOTAL } from './achievements.js';
import { lettersFound, LETTER_N, LETTER_HINTS } from '../entities/letters.js';
import * as THREE from 'three';
import { SONGS, NOTE_KEYS } from './flute.js';
import { fmt } from './race.js';
import { ACTIONS, RESERVED, keyName } from '../engine/input.js';

const $ = (id) => document.getElementById(id);
const NOTE_COL = ['#ff8a8a', '#ffd070', '#8aff8a', '#80d0ff', '#d090ff'];
const NOTE_Y = [86, 70, 54, 38, 18];

function heartSVG(q, last) {
  const p = 'M15 26C7 20 2 15 2 9.5 2 5.4 5.2 2.5 9 2.5c2.6 0 4.6 1.4 6 3.4 1.4-2 3.4-3.4 6-3.4 3.8 0 7 2.9 7 7 0 5.5-5 10.5-13 16.5z';
  const id = 'h' + Math.random().toString(36).slice(2, 7);
  return `<svg viewBox="0 0 30 28" class="${last ? 'last' : ''}"><defs><clipPath id="${id}"><rect x="0" y="0" width="${(30 * q) / 4}" height="28"/></clipPath></defs><path d="${p}" fill="rgba(20,10,14,.7)" stroke="#3a0a12" stroke-width="1.5"/><path d="${p}" fill="#ff3a50" clip-path="url(#${id})"/><path d="M8 6.5c-2 .4-3 2-3 3.6" stroke="#ffb0b8" stroke-width="2" fill="none" stroke-linecap="round" clip-path="url(#${id})"/><path d="${p}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.4"/></svg>`;
}

export const ICONS = {
  sword: $('s-sword') ? $('s-sword').querySelector('svg').outerHTML : '',
  bow: $('s-bow') ? $('s-bow').querySelector('svg').outerHTML : '',
  flute: $('s-flute') ? $('s-flute').querySelector('svg').outerHTML : '',
  potion: $('s-potion') ? $('s-potion').querySelector('svg').outerHTML : '',
  shield: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#8a5a32" stroke="#b8bec6" stroke-width="3"/><circle cx="20" cy="20" r="4" fill="#d8a838"/><path d="M20 8a12 12 0 0 1 10 6M30 26a12 12 0 0 1-10 6M10 26a12 12 0 0 1 0-12" stroke="#e8d8b0" stroke-width="2" fill="none"/></svg>',
  bigKey: '<svg viewBox="0 0 20 24"><circle cx="10" cy="6" r="5" fill="none" stroke="#f0c040" stroke-width="3"/><circle cx="10" cy="6" r="1.8" fill="#ff3060"/><path d="M10 11v12M10 18h6M10 22h5" stroke="#f0c040" stroke-width="3"/></svg>',
  cipolla: '<svg viewBox="0 0 40 40"><circle cx="20" cy="6" r="3" fill="none" stroke="#d8b060" stroke-width="2"/><rect x="17.5" y="8" width="5" height="4" fill="#d8b060"/><circle cx="20" cy="24" r="13" fill="#f4ead0" stroke="#d8b060" stroke-width="3"/><path d="M20 24V15M20 24l-6 3" stroke="#2a2230" stroke-width="2" stroke-linecap="round"/><path d="M29 30a10 10 0 0 1-14 2l3-1m-3 1l.5-3.4" fill="none" stroke="#c8702a" stroke-width="1.6"/></svg>',
  gauntlet: '<svg viewBox="0 0 40 40"><path d="M12 30V14a2 2 0 0 1 4 0v-3a2 2 0 0 1 4 0v-1a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v12c0 4-3 6-7 6h-3c-3 0-6-2-6-4z" fill="#8a6040" stroke="#3a2414" stroke-width="1.5"/><rect x="11" y="29" width="17" height="5" rx="1.5" fill="#d0a050"/><path d="M20 21m-3 0a3 3 0 1 0 6 0" fill="none" stroke="#9fe0ff" stroke-width="2"/></svg>',
  favilla: '<svg viewBox="0 0 40 40"><path d="M21 4c2 7 11 11 11 20a12 12 0 0 1-24 0c0-6 4-8 5-13 3 2 4 4 4 7 3-3 5-8 4-14z" fill="#ff8a2a"/><path d="M20 17c1 4 6 5 6 11a6 6 0 0 1-12 0c0-5 5-6 6-11z" fill="#ffe08a"/><circle cx="17.6" cy="28" r="1.3" fill="#3a1606"/><circle cx="22.4" cy="28" r="1.3" fill="#3a1606"/></svg>',
  amber: '<svg viewBox="0 0 40 40"><circle cx="20" cy="7" r="3" fill="none" stroke="#d0a050" stroke-width="2"/><path d="M20 10c3 7 10 11 10 18a10 9 0 0 1-20 0c0-7 7-11 10-18z" fill="#ffa626"/><path d="M20 19c1 4 4 5 4 9a4 4 0 0 1-8 0c0-4 3-5 4-9z" fill="#fff0b0"/></svg>',
  emberHeart: '<svg viewBox="0 0 40 40"><path d="M20 5l11 6 4 11-8 11H13L5 22 9 11z" fill="#4a3632"/><path d="M20 5l-3 10 6 6-5 12M9 11l8 4M35 22l-12-1M5 22l12-7" fill="none" stroke="#ff8a2a" stroke-width="2.4" stroke-linecap="round"/></svg>',
  starBlade: '<svg viewBox="0 0 40 40"><path d="M34 4l-4 10-14 14-4-4L26 8z" fill="#eaf0ff" stroke="#8a7aff" stroke-width="1.6"/><path d="M9 21l10 10M12 28l-6 6" stroke="#d8aa48" stroke-width="3.4" stroke-linecap="round"/><path d="M30 24l1.6 4.4L36 30l-4.4 1.6L30 36l-1.6-4.4L24 30l4.4-1.6z" fill="#ffe9a0"/></svg>',
  starIron: '<svg viewBox="0 0 40 40"><path d="M8 24l6-13 11-3 8 10-3 12-13 3z" fill="#4c4860" stroke="#2a2638" stroke-width="1.5"/><path d="M16 14l4 7-5 6M27 13l-3 8 5 5" fill="none" stroke="#8fc4ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M31 5l1.2 3.4L35.6 9.600l-3.400 1.200L31 14.200l-1.200-3.400-3.400-1.200 3.400-1.200z" fill="#dcecff"/></svg>',
  emberBlade: '<svg viewBox="0 0 40 40"><path d="M33 5l-3 9-14 14-4-4L26 10z" fill="#ffc890" stroke="#ff6a1a" stroke-width="1.6"/><path d="M9 21l10 10M12 28l-6 6" stroke="#d8aa48" stroke-width="3.4" stroke-linecap="round"/></svg>',
  hook: '<svg viewBox="0 0 40 40"><path d="M9 31l13-13" stroke="#8a5f38" stroke-width="6" stroke-linecap="round"/><path d="M12 28l3 3M17 23l3 3" stroke="#e0b050" stroke-width="2.4"/><path d="M22 18l6-6" stroke="#9aa3b0" stroke-width="3"/><path d="M22 8c4-3 11-1 12 5M32 18c3-3 2-9-3-12M24 9c-1 5 4 11 9 9" fill="none" stroke="#b8c2ce" stroke-width="2.6" stroke-linecap="round"/></svg>',
  lantern: '<svg viewBox="0 0 40 40"><path d="M20 3v5" stroke="#8a6040" stroke-width="2"/><path d="M15 8h10M15 32h10" stroke="#5a3a22" stroke-width="3" stroke-linecap="round"/><ellipse cx="20" cy="20" rx="11" ry="11.5" fill="#ffa83a" stroke="#c86a1a" stroke-width="1.4"/><path d="M20 8.6c-5 4-5 19 0 22.8M20 8.6c5 4 5 19 0 22.8M9.4 17h21.2M9.4 23h21.2" fill="none" stroke="#c86a1a" stroke-width="1" opacity=".7"/><ellipse cx="20" cy="21" rx="4" ry="6" fill="#fff2b0"/></svg>',
  tidePearl: '<svg viewBox="0 0 40 40"><path d="M5 25c4-4 7-4 10 0s6 4 10 0 7-4 10 0" fill="none" stroke="#38c8c0" stroke-width="2.2"/><path d="M7 31c4-3 6-3 9 0s6 3 9 0 5-3 8 0" fill="none" stroke="#38c8c0" stroke-width="1.6" opacity=".7"/><circle cx="20" cy="16" r="9" fill="#eafcff" stroke="#7ff0ea" stroke-width="1.6"/><path d="M15 13c1-3 4-4 6-4" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>',
  windHeart: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="7" fill="#e8f8ff" stroke="#60c8ff" stroke-width="2"/><ellipse cx="20" cy="20" rx="15" ry="6" fill="none" stroke="#9fdcff" stroke-width="1.6" transform="rotate(-25 20 20)"/><ellipse cx="20" cy="20" rx="15" ry="6" fill="none" stroke="#9fdcff" stroke-width="1.6" transform="rotate(35 20 20)"/></svg>',
  seed: '<svg viewBox="0 0 40 40"><circle cx="20" cy="24" r="9" fill="#ffe08a" stroke="#ffb030" stroke-width="2"/><path d="M20 15c-2-6-8-8-10-6 2 4 6 6 10 6zM20 15c2-6 8-8 10-6-2 4-6 6-10 6z" fill="#7ad050"/></svg>',
  firefly: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="7" fill="#ffe070"/><circle cx="20" cy="20" r="14" fill="#ffd040" opacity=".25"/></svg>',
  belt: '<svg viewBox="0 0 40 40"><path d="M3 16h34v9H3z" fill="#8a5a32" stroke="#3a220e" stroke-width="1.5"/><rect x="15" y="13" width="10" height="15" rx="2" fill="none" stroke="#e8c060" stroke-width="2.5"/><path d="M20 20.5h6" stroke="#e8c060" stroke-width="2.5"/><circle cx="8" cy="20.5" r="1.4" fill="#3a220e"/><circle cx="32" cy="20.5" r="1.4" fill="#3a220e"/></svg>',
  lure: '<svg viewBox="0 0 40 40"><path d="M20 3v6" stroke="#c8ccd4" stroke-width="2"/><ellipse cx="20" cy="18" rx="7" ry="10" fill="#ffd24a" stroke="#a87010" stroke-width="1.5"/><ellipse cx="18" cy="15" rx="2.4" ry="4" fill="#fff6c8" opacity=".8"/><path d="M20 28v5a4 4 0 0 1-8 0" fill="none" stroke="#c8ccd4" stroke-width="2"/><path d="M12 33l-1.6-2.6" stroke="#c8ccd4" stroke-width="2"/></svg>',
  postBag: '<svg viewBox="0 0 40 40"><path d="M9 12a11 9 0 0 1 22 0" fill="none" stroke="#5a3a20" stroke-width="2.5"/><rect x="6" y="9" width="17" height="11" rx="1" transform="rotate(-8 14 14)" fill="#f4ead2" stroke="#9a8a6a" stroke-width="1"/><rect x="5" y="14" width="30" height="20" rx="3" fill="#8a5a32" stroke="#3a220e" stroke-width="1.5"/><path d="M5 17h30v6a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="#5a3a20"/><rect x="17" y="23" width="6" height="5" rx="1" fill="#e8c060"/></svg>',
  bowString: '<svg viewBox="0 0 40 40"><path d="M12 4c14 6 14 26 0 32" fill="none" stroke="#8a5a32" stroke-width="3.5" stroke-linecap="round"/><path d="M12 4v32" stroke="#ffe9a8" stroke-width="1.8"/><path d="M12 4v32" stroke="#ffd24a" stroke-width="4" opacity=".3"/><path d="M6 20h25M27 16l6 4-6 4z" stroke="#d8dce4" stroke-width="1.8" fill="#d8dce4" stroke-linejoin="round"/></svg>',
  spyglass: '<svg viewBox="0 0 40 40"><g transform="rotate(-32 20 20)"><rect x="3" y="14" width="15" height="12" rx="1.5" fill="#5a3422" stroke="#2a160c" stroke-width="1.2"/><rect x="17" y="15.5" width="11" height="9" fill="#d8a83e" stroke="#6a4a10" stroke-width="1.2"/><rect x="27" y="17" width="9" height="6" fill="#e8c060" stroke="#6a4a10" stroke-width="1.2"/><path d="M3 13v14M17.5 14v12M27.5 15v10" stroke="#ffe49a" stroke-width="2"/></g></svg>',
  carrot: '<svg viewBox="0 0 40 40"><path d="M26 14C22 22 14 31 7 34c2-8 9-17 16-22z" fill="#f0862a" stroke="#a04c10" stroke-width="1.4"/><path d="M20 19l3 2M16 24l3 2M12 28l2 1.6" stroke="#a04c10" stroke-width="1.2"/><path d="M24 14c0-5 2-8 5-10 0 4-1 6-2 8 3-2 6-2 9-1-3 3-7 5-11 5z" fill="#5aa43c" stroke="#2f6a20" stroke-width="1.2"/></svg>',
  glider: '<svg viewBox="0 0 40 40"><path d="M3 21 Q20 1 37 21 Q20 13 3 21Z" fill="#efe2c0" stroke="#8a5a2a" stroke-width="1.6"/><path d="M13 14 Q20 9 27 14 L20 17Z" fill="#d8742a"/><path d="M5 20 L16 33 H24 L35 20 M20 15 V33" fill="none" stroke="#7a5230" stroke-width="1.5"/></svg>',
  goldTack: '<svg viewBox="0 0 40 40"><path d="M10 32 C3 14 11 5 20 5 S37 14 30 32" fill="none" stroke="#7a5010" stroke-width="9" stroke-linecap="round"/><path d="M10 32 C3 14 11 5 20 5 S37 14 30 32" fill="none" stroke="#f0c44a" stroke-width="6" stroke-linecap="round"/><g fill="#7a5010"><circle cx="9.5" cy="26" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="14" cy="9" r="1.3"/><circle cx="26" cy="9" r="1.3"/><circle cx="31" cy="18" r="1.3"/><circle cx="30.5" cy="26" r="1.3"/></g></svg>',
  lens: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#9fd8e4" fill-opacity=".45" stroke="#c9983a" stroke-width="3"/><circle cx="20" cy="20" r="10" fill="none" stroke="#dff6fa" stroke-width="2"/><circle cx="20" cy="20" r="5" fill="#f2fdff"/><path d="M20 5v30M5 20h30" stroke="#c9983a" stroke-width="1.3"/></svg>',
  map: '<svg viewBox="0 0 40 40"><path d="M5 9l9-3 12 3 9-3v25l-9 3-12-3-9 3z" fill="#f0dcae" stroke="#7a5a2a" stroke-width="1.5" stroke-linejoin="round"/><path d="M14 6v25M26 9v25" stroke="#c8ac78" stroke-width="1.2"/><path d="M9 25c4-1 6-6 10-6s6 3 9 0" fill="none" stroke="#a0442a" stroke-width="1.5" stroke-dasharray="2 2"/><path d="M27 13l4 4m0-4l-4 4" stroke="#c0302a" stroke-width="2.2"/></svg>',
};

// map markers differ by shape as well as colour, for colour-blind eyes:
// circle someone or somewhere, square a chest, triangle a door, star the goal or the guardian
const shakeV = (s) => (s.shake === false ? 0 : s.shake === true || s.shake == null ? 1 : +s.shake);
function markerPath(c, m, k) {
  c.beginPath();
  if (m.shape === 'star') { for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2; const rr = (i % 2 ? 6 : 13) * k; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } }
  else if (m.shape === 'square') { const h = (m.r || 7) * k * 0.95; c.rect(-h, -h, h * 2, h * 2); }
  else if (m.shape === 'tri') { const h = (m.r || 7) * k * 1.4; c.moveTo(0, -h); c.lineTo(h, h * 0.72); c.lineTo(-h, h * 0.72); }
  else if (m.shape === 'heart') { const h = (m.r || 7) * k * 1.15; c.moveTo(0, h); c.bezierCurveTo(-h * 1.6, -h * 0.05, -h * 0.7, -h * 1.3, 0, -h * 0.45); c.bezierCurveTo(h * 0.7, -h * 1.3, h * 1.6, -h * 0.05, 0, h); }
  else c.arc(0, 0, (m.r || 7) * k, 0, Math.PI * 2);
  c.closePath();
}
function legendIcon(col, shape) {
  const P = { star: 'M8 1 10 6h5l-4 3.5 1.5 5.5L8 11.8 3.5 15 5 9.5 1 6h5z', square: 'M3 3h10v10H3z', tri: 'M8 1.5l6.5 12H1.5z', arrow: 'M8 1l6 14-6-4-6 4z', heart: 'M8 14C2 9.6 1 6.4 2.7 4.2 4.3 2.2 7 2.7 8 4.7 9 2.7 11.7 2.2 13.3 4.2 15 6.4 14 9.6 8 14z' }[shape];
  const body = P ? `<path d="${P}" fill="${col}" stroke="#000" stroke-width="1.5" stroke-linejoin="round"/>` : `<circle cx="8" cy="8" r="5.5" fill="${col}" stroke="#000" stroke-width="1.5"/>`;
  return `<svg class="lg" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">${body}</svg>`;
}

export class UI {
  constructor(game) {
    this.game = game;
    this.hearts = $('hearts');
    this.typing = false;
    this.reticleTarget = null;
    this.mm = $('mm').getContext('2d');
    this.keys5 = $('keys5');
    this.keys5.innerHTML = [0, 1, 2, 3, 4].map((i) => `<div id="k5-${i}"><kbd>${i + 1}</kbd><i style="background:${NOTE_COL[i]}"></i></div>`).join('');
    this.dlgResolve = null;
    this.areaTimer = null;
    this.toastTimer = null;
    this.hintShown = 0;
  }
  show(id) { $(id).classList.remove('hide'); }
  hide(id) { $(id).classList.add('hide'); }
  loading(p, txt) { $('loadbar').style.width = Math.round(p * 100) + '%'; if (txt) $('loadtxt').textContent = txt; }
  doneLoading() { const l = $('loading'); l.style.opacity = 0; setTimeout(() => l.classList.add('hide'), 800); }

  // ---------------------------------------------------------------- HUD
  updateHud() {
    const S = this.game.save;
    const n = S.maxHp / 4; let html = '';
    for (let i = 0; i < n; i++) { const q = Math.max(0, Math.min(4, S.hp - i * 4)); html += heartSVG(q, q > 0 && (i === n - 1 || S.hp - (i + 1) * 4 <= 0)); }
    if (this._hk !== html.length + ':' + S.hp + ':' + S.maxHp) {
      this.hearts.innerHTML = html; $('wallet').style.setProperty('--righe', Math.ceil(n / 10) - 1); this._hk = html.length + ':' + S.hp + ':' + S.maxHp;
      // a heart that fills pops with a glow, one that empties shakes (not on a load: hearts only react to play)
      const qs = Array.from({ length: n }, (_, i) => Math.max(0, Math.min(4, S.hp - i * 4)));
      if (this.heartQ && this.hudSeen) qs.forEach((q, i) => { const was = this.heartQ[i] ?? -1, el = this.hearts.children[i]; if (el && q !== was) el.classList.add(q > was ? 'gain' : 'hit'); });
      this.heartQ = qs;
    }
    this.hearts.classList.toggle('low', S.hp <= 4);
    this.showGems(S.gems);
    const dun = !!(this.game.level && this.game.level.indoor), DS = (dun && this.game.level.D) || S.dungeon;
    $('keyw').style.display = dun && !['silenzio', 'colombaia', 'traslochi', 'stormo', 'mazzo', 'fila', 'barchetta', 'gregge', 'crepe', 'corda', 'vespera', 'carillon', 'grinza', 'strappo', 'ponte', 'cortile', 'scacchi', 'drago', 'freccia', 'polvere', 'onda', 'scarpe', 'vaso', 'rigattiere', 'sportello', 'modellino', 'radio', 'clessidra', 'tinta', 'naso', 'lastra', 'binari', 'fili', 'funivia', 'caduta', 'punta', 'insonni', 'sapone', 'madre', 'ago', 'bacchetta', 'torre', 'miniera', 'orologio', 'libro', 'ombre', 'colosso', 'lune', 'tela', 'treno', 'organo', 'giostre', 'occhio', 'zucche', 'hotel', 'bosco', 'lana', 'rottami', 'citta', 'montagna', 'sospeso', 'palazzo', 'vicolo', 'grotta', 'torta', 'fiume', 'serra', 'flipper', 'guardia', 'cena', 'golf', 'tasca', 'locanda', 'seta'].includes(this.game.level.name) ? 'flex' : 'none';
    $('keys').textContent = DS.keys;
    $('bigkeyw').classList.toggle('hide', !(dun && DS.bigKey));
    // an item not found yet leaves no grey placeholder; its slot appears with a short glow
    if (S.potions > 0) S.flags.hadPotion = true;
    for (const [id, has] of [['s-sword', S.items.sword], ['s-bow', S.items.bow], ['s-flute', S.items.flute], ['s-potion', S.flags.hadPotion]]) {
      const el = $(id), was = !el.classList.contains('none');
      el.classList.toggle('none', !has);
      if (has && !was && this.hudSeen) { el.classList.remove('new'); void el.offsetWidth; el.classList.add('new'); setTimeout(() => el.classList.remove('new'), 2200); }
    }
    this.hudSeen = true;
    $('s-potion').classList.toggle('off', !S.potions);
    { const pc = $('potcount'); if (pc) { pc.textContent = S.potions || 0; pc.style.display = (S.maxPotions || 1) > 1 ? '' : 'none'; } }
    $('arrows').textContent = S.arrows;
    // inside the white canvas the same key throws colour
    const pt = !!this.game.level?.pittura, sb = $('s-bow'); this.arco ??= sb.querySelector('svg').innerHTML; if (pt !== !!this.pennello) { this.pennello = pt; sb.querySelector('svg').innerHTML = pt ? '<path d="M20 4c6 9 10 14 10 20a10 10 0 0 1-20 0c0-6 4-11 10-20z" fill="#ff8a3c"/><path d="M20 34a10 10 0 0 1-10-10c0-2 .5-4 1.4-6 3 5 8 3 11 6s2 8-2.400 10z" fill="#3f9ad8"/><path d="M26 17c2 3 3 5 3 7" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' : this.arco; }
    // in the museum the hand is an eye, and the bow key turns what one is holding
    const lv0 = this.game.level, oc = lv0?.occhiata ? 1 : lv0?.mantice && this.game.save.hotel?.mantice ? 2 : lv0?.ghiande ? 3 : lv0?.lana ? 4 : lv0?.rottami ? 5 : lv0?.citta ? 6 : lv0?.montagna ? 7 : lv0?.sospeso ? 8 : lv0?.palazzo ? 9 : 0, ss = $('s-sword'); if (oc !== (this.pupilla || 0)) { this.pupilla = oc; const q = ss.querySelector('svg'); this.lama ??= q.innerHTML; q.innerHTML = oc === 9 ? '<rect x="6" y="4" width="28" height="32" rx="2.500" fill="#fff6e4" stroke="#46203e" stroke-width="1.8"/><path d="M20 9l9 5v10l-9 5-9-5V14z" fill="#ffd45a" stroke="#46203e" stroke-width="1.6" stroke-linejoin="round"/><path d="M11 14l9 5v10l-9-5z" fill="#f2a088"/><path d="M29 14l-9 5v10l9-5z" fill="#b45a7a"/><path d="M20 9l9 5v10l-9 5-9-5V14zM11 14l9 5 9-5M20 19v10" fill="none" stroke="#46203e" stroke-width="1.6" stroke-linejoin="round"/>' : oc === 8 ? '<path d="M20 2v9" stroke="#fff6dc" stroke-width="2.4" stroke-linecap="round"/><path d="M20 10c-7 0-8 8-9 14-.500 3-3 5-4 7 4 1 5-1 7-1s3 3 6 3 4-3 6-3 3 2 7 1c-1-2-3.500-4-4-7-1-6-2-14-9-14z" fill="#ffd45a" stroke="#8a5a1c" stroke-width="1.6" stroke-linejoin="round"/><circle cx="20" cy="34" r="2.600" fill="#fff6c0"/>' : oc === 7 ? '<rect x="5" y="10" width="30" height="21" rx="3" fill="#fff2d6" stroke="#4a3018" stroke-width="1.8"/><path d="M6 12l14 11 14-11" fill="none" stroke="#4a3018" stroke-width="1.8"/><circle cx="20" cy="23" r="3.4" fill="#d8382a"/>' : oc === 6 ? '<path d="M10 34V18a10 10 0 0 1 20 0v16z" fill="#ffc23a" stroke="#4a3018" stroke-width="1.8"/><path d="M20 8a10 10 0 0 1 10 10v16H20z" fill="#7a86ff" stroke="#4a3018" stroke-width="1.8"/><circle cx="26" cy="23" r="1.8" fill="#fff6e0"/>' : oc === 5 ? '<path d="M8 6l12 12M20 6a7 7 0 0 0-9 9L4 22a3.2 3.2 0 0 0 5 5l7-7a7 7 0 0 0 9-9l-4 4-4-1-1-4z" fill="#d8dce4" stroke="#4a3a30" stroke-width="1.6" stroke-linejoin="round"/>' : oc === 4 ? '<circle cx="22" cy="21" r="13" fill="#e0485e"/><path d="M12 14c8 0 15 5 18 16M10 21c7-1 13 3 16 12M17 9c8 1 14 6 17 15" fill="none" stroke="#ffb0ba" stroke-width="2" stroke-linecap="round"/><path d="M2 15h6M1 22h5M3 29h6" stroke="#fff1cf" stroke-width="2.4" stroke-linecap="round"/>' : oc === 3 ? '<path d="M9 17c0 12 6 17 11 19 5-2 11-7 11-19z" fill="#c8843a"/><path d="M6 17c0-8 7-11 14-11s14 3 14 11c0 2-28 2-28 0z" fill="#6f4a24"/><path d="M19 7l1-5 3 1-1 4z" fill="#5a3a1c"/>' : oc === 2 ? '<path d="M22 12L37 5v30L22 28z" fill="#ffd870" stroke="#8a5a1c" stroke-width="1.6"/><rect x="14" y="14" width="9" height="12" rx="2" fill="#c88a40"/><path d="M3 10h11v20H3z" fill="#b0402e"/><path d="M3 15h11M3 20h11M3 25h11" stroke="#6a2018" stroke-width="2"/>' : oc ? '<path d="M3 20C10 8 30 8 37 20 30 32 10 32 3 20z" fill="#fff6e4" stroke="#d8a848" stroke-width="2"/><circle cx="20" cy="20" r="7" fill="#3f8a9a"/><circle cx="20" cy="20" r="3.4" fill="#141a2a"/><circle cx="22.500" cy="17.500" r="1.6" fill="#fff"/>' : this.lama; if (!pt) sb.querySelector('svg').innerHTML = oc === 1 ? '<path d="M31 14A13 13 0 1 0 33 22" fill="none" stroke="#f0d080" stroke-width="3.600" stroke-linecap="round"/><path d="M33 5v11H22z" fill="#f0d080"/>' : this.arco; }
    $('arrows').style.display = S.items.bow && !pt && !oc ? '' : 'none';
  }
  // the gem counter climbs to a new total with a soft tick instead of jumping (a purchase or a load shows at once)
  showGems(total) {
    const el = $('gems'), g = this.game;
    if (this.gemShown === undefined || !this.hudSeen || total < this.gemShown || total - this.gemShown > 500) { this.gemShown = total; el.textContent = total; return; }
    if (total === this.gemShown || this.gemTick) return;
    const w = $('wallet'); w.classList.remove('pop'); void w.offsetWidth; w.classList.add('pop');
    this.gemAcc = 0;
    this.gemTick = (dt) => {
      const goal = g.save.gems, diff = goal - this.gemShown;
      if (diff <= 0) { this.gemShown = goal; el.textContent = goal; g.removeTicker(this.gemTick); this.gemTick = null; return; }
      this.gemAcc += dt * Math.max(25, diff * 2.5);
      const k = Math.floor(this.gemAcc); if (k <= 0) return; this.gemAcc -= k;
      const prev = this.gemShown; this.gemShown = Math.min(goal, prev + k); el.textContent = this.gemShown;
      if (Math.floor(this.gemShown / 2) !== Math.floor(prev / 2)) g.audio.play('blip');
    };
    g.addTicker(this.gemTick);
  }
  // '+5' / '+20' rising beside the counter for the big gems
  gemPlus(n) {
    const t = document.createElement('i'); t.className = 'gemplus'; t.textContent = '+' + n;
    $('wallet').appendChild(t); setTimeout(() => t.remove(), 1000);
  }
  // a new game or a loaded save starts with still counters and hearts
  resetHudAnim() { if (this.gemTick) { this.game.removeTicker(this.gemTick); this.gemTick = null; } this.gemShown = undefined; this.heartQ = null; this._hk = null; this.hudSeen = false; }
  objective(text) { this.game.save.objective = text || ''; $('objtxt').textContent = this.game.secondo.words(text) || ''; $('objective').style.opacity = text ? 1 : 0; if (this.tipLeft > 0) this.placeTip(); }
  areaTitle(name, sub = '') {
    $('areaname').textContent = name; $('areasub').textContent = sub;
    const a = $('area'); a.style.opacity = 1;
    clearTimeout(this.areaTimer); this.areaTimer = setTimeout(() => (a.style.opacity = 0), 3200);
  }
  prompt(label, key) {
    if (!label) return this.hide('prompt');
    $('prompttxt').textContent = label; const k = $('prompt').querySelector('kbd'), want = key || this.talkKey; if (want && k && k.textContent !== want) k.textContent = want; this.show('prompt');
  }
  // the dish at work: its name, and a ring that empties
  showMeal(m) {
    const e = this.mealEl || (this.mealEl = $('meal')), on = !!(m && m.t > 0 && dishById(m.id)), key = on ? m.id : ''; if (!e) return; if (this.mealKey !== key) { this.mealKey = key; e.classList.toggle('on', on); if (on) { e.querySelector('b').textContent = dishById(m.id).name; e.querySelector('small').textContent = dishById(m.id).what; e.style.setProperty('--c', dishById(m.id).color); } }
    if (on) { const s = Math.ceil(m.t); if (s !== this.mealS) { this.mealS = s; e.style.setProperty('--p', (m.t / dishById(m.id).time * 100).toFixed(1)); e.querySelector('i').textContent = s > 59 ? Math.ceil(s / 60) + '′' : s; e.classList.toggle('end', s <= 15); } }
  }
  toast(msg, ms = 2200) { const t = $('toast'); t.textContent = this.game.secondo.words(msg); t.style.opacity = 1; clearTimeout(this.toastTimer); this.toastTimer = setTimeout(() => (t.style.opacity = 0), ms); }
  // one-time tips (save.flags.tips): a small card under the objective. Its time only runs while playing,
  // so a tip that falls into a dialogue waits; a second tip queues behind the first.
  // A tip counts as seen only once it is on screen (a queued one lost to a reload comes back), and 'still' is asked
  // again when its turn comes: advice that no longer fits by then (the move was learnt meanwhile) is dropped.
  tip(id, html, secs = 7, still = null) {
    const F = this.game.save.flags, T = F.tips || (F.tips = {}), Q = this.tipQ || (this.tipQ = []);
    if (T[id] || Q.some((q) => q[0] === id)) return false;
    Q.push([id, html, secs, still]);
    return true;
  }
  tipTick(dt) {
    const el = $('tipcard'); if (!el) return;
    const g = this.game, live = g.mode === 'play' || g.mode === 'fishing';
    if (this.tipLeft > 0) {
      if (live) this.tipLeft -= dt;
      if (this.tipLeft <= 0) { el.classList.remove('on'); this.tipGap = 0.8; }
      return;
    }
    if (this.tipGap > 0) { this.tipGap -= dt; return; }
    while (live && this.tipQ && this.tipQ.length) {
      const [id, html, secs, still] = this.tipQ.shift();
      const T = g.save.flags.tips || (g.save.flags.tips = {});
      if (T[id] || (still && !still())) continue;
      T[id] = 1;
      el.innerHTML = (/^<small>/.test(html) ? '' : '<small>Consiglio</small>') + html;
      this.placeTip();
      el.classList.add('on'); this.tipLeft = secs; g.audio.play('tip');
      break;
    }
  }
  // just above the objective, whatever its height, also when its text changes under the card
  placeTip() { const ob = $('objective'), r = ob && !this.game.touch ? ob.getBoundingClientRect() : null; $('tipcard').style.bottom = r && r.height > 0 ? Math.round(innerHeight - r.top + 10) + 'px' : ''; }
  clearTips() { this.tipQ = []; this.tipLeft = 0; this.tipGap = 0; $('tipcard')?.classList.remove('on'); }
  // a full-screen tint: hits, photos. 'Lampi attenuati' keeps it faint and slow, for eyes that suffer bright flashes
  flash(color, t = 0.25) {
    const f = $('flash'), soft = this.game.settings.flashes === 'soft';
    f.style.transition = 'none'; f.style.background = color; f.style.opacity = soft ? 0.15 : 0.45;
    requestAnimationFrame(() => { f.style.transition = `opacity ${soft ? Math.max(t, 0.5) : t}s`; f.style.opacity = 0; });
  }
  whiteout(on, ms = 600) { if (on && this.game.settings.flashes === 'soft') ms = Math.max(ms, 1000); const f = $('flash'); f.style.transition = `opacity ${ms}ms`; f.style.background = '#fff'; return this.scopri(f, on, ms); }
  fade(on, ms = 600) { const f = $('fade'); f.style.transition = `opacity ${ms}ms`; return this.scopri(f, on, ms); }
  // the curtain does not go up before the new place has been drawn at least once: otherwise one sees the old one again
  async scopri(f, on, ms) { const g = this.game, k = (f.turno = (f.turno || 0) + 1); if (!on) for (let i = 0; i < 60 && g.level && g.disegnato !== g.level; i++) { await new Promise((r) => setTimeout(r, 16)); if (f.turno !== k) break; } if (f.turno === k) f.style.opacity = on ? 1 : 0; await new Promise((r) => setTimeout(r, ms)); }
  cinematic(on) { $('cine-bars').classList.toggle('on', on); document.body.classList.toggle('cine', on); }
  lockTarget(t) { this.reticleTarget = t; this.pipKey = null; $('reticle').classList.toggle('hide', !t); if (!t) $('reticle').classList.remove('open'); }
  crosshair(on) { $('crosshair').classList.toggle('hide', !on); }
  bossBar(frac, name) { if (frac === null) { this.hide('boss'); return; } this.show('boss'); if (name) $('bossname').textContent = name; $('bossbar').style.width = Math.max(0, frac * 100) + '%'; }
  hint(html) { $('hint').innerHTML = html; }
  updateReticle(camera) {
    const t = this.reticleTarget; if (!t) return;
    const v = new THREE.Vector3(t.pos.x, t.pos.y + (t.aimY ?? (t.height || 1) * 0.6), t.pos.z).project(camera); v.x *= this.game.secondo.sign;
    const r = $('reticle');
    r.style.transform = `translate(${(v.x * 0.5 + 0.5) * innerWidth}px, ${(-v.y * 0.5 + 0.5) * innerHeight}px)`;
    // health pips under the reticle (not for a boss: it has its bar) and a gold reticle while the guard is open
    const mh = Math.round(t.maxHp || 0), max = Math.min(10, mh), boss = t.boss || mh >= 12 || !(mh > 1);
    const key = boss ? '' : Math.max(0, Math.ceil(t.hp || 0)) + '/' + max;
    if (key !== this.pipKey) { this.pipKey = key; const hp = Math.max(0, Math.ceil(t.hp || 0)); $('rpips').innerHTML = key ? Array.from({ length: max }, (_, i) => `<i${i < hp ? '' : ' class="off"'}></i>`).join('') : ''; }
    r.classList.toggle('open', !!t.guardOpen);
  }

  // ---------------------------------------------------------------- dialogue
  line(name, text, opts = {}) {
    const d = $('dlg');
    d.classList.remove('hide'); d.classList.toggle('cine', !!opts.cinematic); this.dlgChi = name || '';
    $('dlgname').textContent = name || ''; $('dlgname').style.display = name ? '' : 'none';
    $('choices').innerHTML = '';
    const el = $('dlgtxt'); el.textContent = '';
    $('dlgmore').style.visibility = 'hidden';
    const said = this.game.secondo.words(text), v = said === text ? this.game.voice : null; if (!v) this.game.voice?.stop(); // a line with its east and west changed is only read
    this.parole(said); this.typing = true; this.shown = 0; this.typeAcc = 0; this.openT = this.game.time;
    this.voiced = !!(v && v.has(name, text));
    if (v) v.play(name, text);
    return new Promise((res) => { this.dlgResolve = res; });
  }
  // a line may carry <b>words</b> in it: they are counted without their marks, and shown in bold as they are written
  parole(t) { this.gras = []; let s = '', at = -1; for (const q of t.split(/(<\/?b>)/)) { if (q === '<b>') at = s.length; else if (q === '</b>') { if (at >= 0) this.gras.push([at, s.length]); at = -1; } else s += q; } this.full = s; }
  scrivi(n) { const el = $('dlgtxt'), s = this.full; el.textContent = ''; let i = 0; for (const [a, b] of this.gras) { if (a >= n) break; el.append(s.slice(i, a)); const k = document.createElement('b'); k.textContent = s.slice(a, Math.min(b, n)); el.append(k); i = Math.min(b, n); } if (i < n) el.append(s.slice(i, n)); }
  closeDialogue() { this.hide('dlg'); this.chiusa = this.game.time; this.typing = false; this.game.voice?.stop(); }
  choose(options, name) {
    const d = $('dlg'); d.classList.remove('hide', 'cine');
    $('dlgname').textContent = name || ''; $('dlgname').style.display = name ? '' : 'none';
    $('dlgmore').style.visibility = 'hidden'; // the question stays there while one thinks of the answer
    if (this.full && this.dlgChi === (name || '') && this.game.time - (this.chiusa ?? -9) < 0.7) this.scrivi(this.full.length); else $('dlgtxt').textContent = '';
    this.full = ''; const c = $('choices');
    c.innerHTML = options.map((o, i) => `<button data-i="${i}">${this.game.secondo.words(o).replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[m])}</button>`).join('');
    this.choiceSel = 0; this.choiceN = options.length; this.openT = this.game.time;
    this.markChoice();
    return new Promise((res) => {
      this.choiceResolve = res;
      c.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => this.pickChoice(+b.dataset.i)));
    });
  }
  markChoice() { $('choices').querySelectorAll('button').forEach((b, i) => { b.classList.toggle('sel', i === this.choiceSel); if (i === this.choiceSel && b.scrollIntoView) b.scrollIntoView({ block: 'nearest' }); }); }
  pickChoice(i) { const r = this.choiceResolve; this.choiceResolve = null; $('choices').innerHTML = ''; this.game.audio.play('select'); r && r(i); }
  updateDialogue(dt) {
    const inp = this.game.input; if (this.openT === this.game.time) return; // the key that opened it must not answer it too
    const adv = inp.hit('KeyE') || inp.hit('Space') || inp.hit('Enter') || inp.mHit(0);
    if (this.choiceResolve) {
      if (inp.hit('KeyW') || inp.hit('ArrowUp')) { this.choiceSel = (this.choiceSel + this.choiceN - 1) % this.choiceN; this.markChoice(); this.game.audio.play('menu'); }
      if (inp.hit('KeyS') || inp.hit('ArrowDown')) { this.choiceSel = (this.choiceSel + 1) % this.choiceN; this.markChoice(); this.game.audio.play('menu'); }
      if (inp.hit('KeyE') || inp.hit('Enter') || inp.hit('Space')) this.pickChoice(this.choiceSel);
      return;
    }
    if (!this.dlgResolve) return;
    if (this.typing) {
      this.typeAcc += dt * (this.game.settings.textSpeed || 55);
      const n = Math.floor(this.typeAcc);
      if (n > this.shown) {
        this.shown = Math.min(this.full.length, n);
        this.scrivi(this.shown);
        if (this.shown % 3 === 0 && !this.voiced) this.game.audio.play('blip');
      }
      if (adv && this.shown > 2) { this.shown = this.full.length; this.scrivi(this.shown); }
      if (this.shown >= this.full.length) { this.typing = false; $('dlgmore').style.visibility = 'visible'; }
      return;
    }
    if (adv) { const r = this.dlgResolve; this.dlgResolve = null; this.game.voice?.stop(); this.game.audio.play('menu'); r(); }
  }

  // ---------------------------------------------------------------- flute
  fluteOpen(songs, o = {}) {
    this.show('flute'); this.fluteClear();
    $('flutetitle').textContent = o.teaching ? o.teaching : 'Flauto del Vento';
    this.fluteRelabel();
    const pad = this.game.gamepad?.active;
    $('flutemsg').textContent = o.teaching ? '' : pad ? `Suona con ${[0, 1, 2, 3, 4].map((i) => this.noteGlyph(i)).join(' ')} · ▲ per riporre` : `Suona con ${NOTE_KEYS.map((k) => this.game.input.label(k)).join(' ')} · Esc o ${this.game.input.label('KeyF')} per riporre`;
    $('songs').innerHTML = Object.entries(SONGS).filter(([id]) => songs[id] && !o.teaching).map(([, s]) => `<span style="color:${s.color}"><b>${s.name}</b>  ${s.notes.map((n) => this.noteGlyph(n)).join(' ')}</span>`).join('') || (o.teaching ? '' : '<span>Non conosci ancora nessuna melodia.</span>');
  }
  fluteClose() { this.hide('flute'); }
  fluteClear() { $('staff').innerHTML = ''; this.staffN = 0; this.ghost = 0; }
  // a lesson: the melody to repeat drawn faintly on the staff
  fluteGhost(notes) {
    this.fluteClear(); const st = $('staff'); this.ghost = notes.length;
    notes.forEach((i, k) => { const n = document.createElement('div'); n.className = 'n ghost'; n.style.left = (8 + k * 11.5) + '%'; n.style.top = NOTE_Y[i] - 12 + 'px'; n.style.background = NOTE_COL[i]; n.style.color = NOTE_COL[i]; st.appendChild(n); });
  }
  // the key (and the touch button) of the note expected next, or none
  fluteNext(i) {
    for (let k = 0; k < 5; k++) $('k5-' + k).classList.toggle('next', k === i);
    document.querySelectorAll('#t-notes .tb').forEach((b, k) => b.classList.toggle('next', k === i));
  }
  fluteMessage(m) { $('flutemsg').textContent = m; }
  fluteNote(i, kind) {
    const st = $('staff');
    const gh = this.ghost && kind === 'ok' && st.children[this.staffN];
    if (gh && gh.classList.contains('ghost')) {
      gh.classList.remove('ghost'); gh.style.transform = 'scale(1.4)'; requestAnimationFrame(() => (gh.style.transform = 'scale(1)')); this.staffN++;
      const k = $('k5-' + i); k.classList.add('hit'); setTimeout(() => k.classList.remove('hit'), 160);
      return;
    }
    if (this.staffN >= 8) { st.innerHTML = ''; this.staffN = 0; }
    const n = document.createElement('div'); n.className = 'n';
    n.style.left = (8 + this.staffN * 11.5) + '%'; n.style.top = NOTE_Y[i] - 12 + 'px';
    n.style.background = kind === 'bad' ? '#ff5050' : NOTE_COL[i]; n.style.color = kind === 'bad' ? '#ff5050' : NOTE_COL[i];
    n.style.transform = 'scale(1.4)'; st.appendChild(n); requestAnimationFrame(() => (n.style.transform = 'scale(1)'));
    this.staffN++;
    const k = $('k5-' + i); k.classList.add('hit'); setTimeout(() => k.classList.remove('hit'), 160);
  }
  fluteReplay(notes, step, clear = false) {
    this.fluteClear();
    notes.forEach((n, i) => setTimeout(() => this.fluteNote(n), i * step));
  }
  fluteSong(name, color) {
    const b = $('songbanner'); b.textContent = name; b.style.color = color; b.style.opacity = 1;
    setTimeout(() => (b.style.opacity = 0), 2600);
  }

  // ---------------------------------------------------------------- minimap
  drawMinimap(level, player) {
    const c = this.mm, W = 380, R = W / 2;
    c.save(); c.clearRect(0, 0, W, W);
    c.fillStyle = level.indoor ? '#0a0c12' : '#1a2a3a'; c.fillRect(0, 0, W, W);
    const yaw = this.game.camRig.yaw;
    c.translate(R, R); c.rotate(yaw);
    const scale = level.mapZoom || (level.indoor ? 2.6 : 2.0);
    if (level.mapImage) {
      // overworld image covers WORLD metres
      const img = level.mapImage; const k = img.width / level.mapSize;
      c.save(); c.scale(scale / k, scale / k);
      c.drawImage(img, -(player.pos.x + level.mapSize / 2) * k, -(player.pos.z + level.mapSize / 2) * k);
      c.restore();
    }
    if (level.drawMap) level.drawMap(c, scale, player);
    // markers
    if (level.mapMarkers) for (const m of level.mapMarkers()) {
      const x = (m.x - player.pos.x) * scale, y = (m.z - player.pos.z) * scale;
      const d = Math.hypot(x, y); if (m.near && d > R - 10) continue; const k = d > R - 14 ? (R - 14) / d : 1;
      c.save(); c.translate(x * k, y * k); c.rotate(-yaw);
      c.fillStyle = m.color; c.strokeStyle = '#000'; c.lineWidth = 3;
      markerPath(c, m, 1); c.stroke(); c.fill(); c.restore();
    }
    c.restore();
    // player arrow (always up)
    c.save(); c.translate(R, R);
    const rel = player.yaw - yaw + Math.PI;
    c.rotate(-rel);
    c.fillStyle = '#ffd24a'; c.strokeStyle = '#000'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(0, -18); c.lineTo(12, 14); c.lineTo(0, 6); c.lineTo(-12, 14); c.closePath(); c.stroke(); c.fill();
    c.restore();
    // north marker
    c.save(); c.translate(R, R); c.rotate(yaw);
    c.fillStyle = '#ff6060'; c.font = 'bold 30px Cinzel, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.translate(0, -R + 26); c.rotate(-yaw); c.fillText('N', 0, 0);
    c.restore();
  }

  // ---------------------------------------------------------------- menus
  buildInventory() {
    const g = this.game, S = g.save;
    const items = [
      ['sword', 'Spada di Frassino', g.gamepad?.active ? 'Tasto ' + g.glyphs().atk.replace(/<[^>]+>/g, '') : 'Clic sinistro', ICONS.sword],
      ['shield', 'Scudo di Quercia', g.gamepad?.active ? 'Tasto ' + g.glyphs().shield.replace(/<[^>]+>/g, '') : 'Clic destro', ICONS.shield],
      ['flute', 'Flauto del Vento', 'Tasto ' + g.glyphs().flute.replace(/<[^>]+>/g, ''), ICONS.flute],
      ['bow', 'Arco di Betulla', `${S.arrows}/${S.maxArrows} frecce`, ICONS.bow],
      ['potion', 'Pozione rossa', S.potions ? ((S.maxPotions || 1) > 1 ? `${S.potions}/${S.maxPotions} · ` : '') + 'Tasto ' + g.glyphs().potion.replace(/<[^>]+>/g, '') : 'Vuota', ICONS.potion],
      ['belt', 'Cintura da viaggio', 'Porta due pozioni', ICONS.belt],
      ['lure', 'Esca dorata', 'I pesci grossi abboccano prima', ICONS.lure],
      ['postBag', 'Borsa della postina', 'Venti frecce in più', ICONS.postBag],
      ['bowString', 'Corda di Tomas', 'Frecce più veloci e più dritte', ICONS.bowString],
      ['map', 'Mappa del cercatore', 'Forzieri e frammenti sulla mappa', ICONS.map],
      ['carrots', 'Carote di Gino', S.carrots ? 'Ne restano ' + S.carrots : '', ICONS.carrot],
      ['goldTack', 'Finimenti d\'oro', 'Nuvola galoppa più veloce', ICONS.goldTack],
      ['lens', 'Lente del faro', 'Riportala a Corrado', ICONS.lens],
      ['spyglass', 'Cannocchiale', 'Tasto ' + (g.glyphs().spy || 'C').replace(/<[^>]+>/g, ''), ICONS.spyglass],
      ['gauntlet', 'Guanto del Vento', 'Tasto ' + (g.glyphs().gust || 'G').replace(/<[^>]+>/g, ''), ICONS.gauntlet],
      ['cipolla', S.flags.cipollaD ? 'La Cipolla d\'oro' : 'La Cipolla', 'Tasto ' + (g.glyphs().rew || 'X').replace(/<[^>]+>/g, '') + ': riavvolge', ICONS.cipolla],
      ['hook', 'Rampino', 'Tasto ' + (g.glyphs().hook || 'T').replace(/<[^>]+>/g, ''), ICONS.hook],
      ['glider', 'Vela di Gino', 'In aria, ' + g.input.label('Space'), ICONS.glider],
      ['tidePearl', 'Perla delle Maree', 'Il respiro del mare', ICONS.tidePearl],
      ['favilla', 'Favilla', S.flags.emberDone ? 'Non si spegne più' : 'L\'ultima scintilla del monte', ICONS.favilla],
      ['amber', 'Goccia d\'Ambra', 'Il nido caldo di Favilla', ICONS.amber],
      ['emberHeart', 'Cuore di Brace', 'Il calore della montagna', ICONS.emberHeart],
      ['emberBlade', 'Lama di Brace', 'Colpi più forti', ICONS.emberBlade],
      ...(g.save.forge ? [['forge', BLADES[g.save.forge - 1].name, BLADES[g.save.forge - 1].what, ICONS.starBlade]] : []), ...(g.save.star ? [['star', 'Ferro di stella', `${g.save.star}: per Brando, il fabbro`, ICONS.starIron]] : []),
      ['lantern', 'Lanterna della Festa', 'Ti segue di notte', ICONS.lantern],
      ['seed', 'Seme di Luce', 'Il cuore della Selva', ICONS.seed],
      ['windHeart', 'Cuore dei Venti', 'Il respiro delle Rupi', ICONS.windHeart],
    ];
    const html = items.map(([id, n, s, ic]) => {
      const has = id === 'potion' ? S.potions > 0 : id === 'carrots' ? S.carrots > 0 : id === 'forge' || id === 'star' ? true : !!S.items[id];
      return `<div class="${has ? '' : 'off'}">${ic}<b>${has ? n : '???'}</b><small>${has ? s : ''}</small></div>`;
    }).join('');
    const songs = Object.entries(SONGS).map(([id, s]) => `<div class="${S.songs[id] ? '' : 'off'}"><b style="color:${s.color}">${S.songs[id] ? s.name : '???'}</b><small>${S.songs[id] ? s.notes.map((n) => this.noteGlyph(n)).join(' · ') : ''}</small><small>${S.songs[id] ? s.desc : ''}</small></div>`).join('');
    const FD = food(S), pantry = `<h3 class="cz" style="margin:18px 0 8px;color:var(--gold)">Dispensa</h3><div class="inv">${Object.entries(INGR).map(([id, i]) => `<div class="${FD.bag[id] ? '' : 'off'}"><b style="color:${i.color}">${i.name}${FD.bag[id] ? ' × ' + FD.bag[id] : ''}</b><small>${i.where}</small></div>`).join('')}</div>
      <h3 class="cz" style="margin:18px 0 8px;color:var(--gold)">Ricette</h3><div class="inv">${Object.entries(DISHES).map(([id, d]) => `<div class="${FD.known[id] ? '' : 'off'}"><b>${FD.known[id] ? d.name : '???'}</b><small>${FD.known[id] ? d.of.map((k) => INGR[k].name.toLowerCase()).join(' + ') : d.hint}</small>${FD.known[id] ? `<small>${d.what}</small>` : ''}</div>`).join('')}</div>`;
    const hp = S.maxHp / 4, DR = S.dream, worn = (DR && DR.cloak) || 'rosso';
    const cloaks = DR ? `<h3 class="cz" style="margin:18px 0 8px;color:var(--gold)">Mantelli</h3><div class="cloaks">${Object.entries(CLOAKS).map(([id, c]) => { const has = id === 'rosso' || DR.cloaks[id]; return `<button class="btn cloak${id === worn ? ' on' : ''}" data-cloak="${id}"${has ? '' : ' disabled'}><i style="background:${has ? c.color : '#444'}"></i><b>${has ? c.name : '???'}</b><small>${has ? (id === worn ? 'Indossato' : 'Indossa') : c.how}</small></button>`; }).join('')}</div>` : '';
    const MS = S.masks, masks = MS && Object.keys(MS.own).length ? `<h3 class="cz" style="margin:18px 0 8px;color:var(--gold)">Maschere</h3><div class="cloaks">${Object.entries(MASKS).map(([id, c]) => { const has = !!MS.own[id], on = MS.on === id; return `<button class="btn cloak${on ? ' on' : ''}" data-mask="${id}"${has ? '' : ' disabled'}><i style="background:${has ? c.color : '#444'}"></i><b>${has ? c.name : '???'}</b><small>${has ? c.what + (on ? ' · Indossata' : '') : 'Al Mercato della Luna'}</small></button>`; }).join('')}</div>` : '';
    $('p-inv').innerHTML = `<div class="inv">${html}</div><h3 class="cz" style="margin:18px 0 8px;color:var(--gold)">Melodie</h3><div class="inv">${songs}</div>${pantry}${masks}${cloaks}
      <p style="margin-top:16px;opacity:.85">Cuori: <b>${hp}</b> · Frammenti di cuore: <b>${(S.heartPieces || 0) % 4}/4</b> (trovati ${S.heartPieces || 0}/${HEART_TOTAL}) · Gemme: <b>${S.gems}</b> · Lucciole dorate: <b>${S.fireflies + (S.flags.fireflyReward ? 5 : 0)}/5</b>${S.fish && S.fish.caught ? ` · Pesci pescati: <b>${S.fish.caught}</b>` : ''} · Tempo di gioco: <b>${Math.floor(S.playTime / 60)} min</b></p>`;
  }
  wearCloak(id) {
    const g = this.game, D = g.save.dream; if (!D || (id !== 'rosso' && !D.cloaks[id])) return;
    D.cloak = id; g.player.setCloak(id); g.audio.play('select'); this.buildInventory(); document.querySelector(`[data-cloak="${id}"]`)?.focus();
  }
  // quest journal: main objective, side quests (hidden until discovered) and collectibles
  journalHTML() { return this.game.secondo.words(this.journal()); }
  journal() {
    const S = this.game.save, F = S.flags, esc = (t) => String(t || '').replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[m]);
    const bar = (n, of) => `<div class="qbar"><i style="width:${Math.round(100 * Math.min(1, n / of))}%"></i></div>`;
    const q = (state, title, text, extra = '') => `<div class="q ${state}"><div class="qh"><b>${title}</b><span class="qs">${{ done: 'Completata', on: 'In corso', new: 'Da scoprire' }[state]}</span></div><p>${text}</p>${extra}</div>`;
    const out = [];
    // chapters, the current one first
    const ch1 = q(F.ending ? 'done' : 'on', 'Capitolo 1 · Il Canto della Valle', F.ending ? 'L\'Albero Madre è di nuovo in fiore: il Custode del Tempio delle Radici è libero dai rovi.' : esc(S.objective) || 'Esplora il villaggio di Ventora.');
    if (F.ending) {
      out.push(F.windDone ? q('done', 'Capitolo 2 · Il Cuore dei Venti', 'Il mulino di Gino gira di nuovo e il vento buono soffia su tutta la valle. Puoi esplorarla in libertà.')
        : F.ch2 ? q('on', 'Capitolo 2 · Il Cuore dei Venti', esc(S.objective) || 'Raggiungi le Rupi del Vento, a est.')
        : q('new', 'Capitolo 2 · ???', 'Da est soffia un vento inquieto. La Maestra Orla ha qualcosa da dirti.'));
    }
    if (F.windDone && F.lightDone) out.unshift(F.tideDone ? q('done', 'Capitolo 3 · Il Respiro del Mare', 'La Perla delle Maree brilla nel faro. Le onde vanno e vengono, come devono.') : F.tideQuest ? q('on', 'Capitolo 3 · Il Respiro del Mare', S.items.tidePearl ? 'Porta la Perla delle Maree a Corrado, al faro.' : F.tideOpen ? 'Il Tempio delle Maree è emerso davanti alla spiaggia dell\'ovest.' : 'Suona il Canto delle Maree sulla spiaggia dell\'ovest, davanti alla guglia che spunta dal mare.') : q('new', 'Capitolo 3 · ???', 'Il faro è acceso, ma il mare è immobile. Corrado scruta l\'orizzonte.'));
    if (F.tideDone && F.festa === 2) out.unshift(F.emberDone ? q('done', 'Capitolo 4 · Il Fuoco che Dorme', 'Il Monte Brace è sveglio, e le terme fumano ai suoi piedi. Favilla ha deciso di restare con te.') : F.emberQuest ? q('on', 'Capitolo 4 · Il Fuoco che Dorme', S.items.emberHeart ? 'Posa il Cuore di Brace nella conca davanti al tempio.' : F.emberOpen ? 'Riporta la fiamma nel Tempio della Brace, sotto la montagna.' : S.items.favilla ? 'Porta Favilla al Monte Brace, a sud-est, e accendi i due bracieri davanti al portale.' : 'Al falò sulla strada del lago c\'è ancora una scintilla. Vai a vedere.') : q('new', 'Capitolo 4 · ???', 'La Maestra Orla ha freddo, e non è colpa della stagione.'));
    if (F.silQ) { const V4 = F.silV || {}, nv = Object.keys(V4).length; out.unshift(F.silDone ? q('done', 'Capitolo 5 · Il Silenzio', 'Il Canto della Valle è completo: quattro strofe, e una pausa. Il piccolo Silenzio ascolta, sotto l\'Albero Madre.') : q('on', 'Capitolo 5 · Il Silenzio', !F.silOn ? 'La Maestra Orla teme per l\'Albero Madre, a sud del borgo.' : S.songs.valley ? 'Suona il Canto della Valle sotto l\'Albero Madre.' : 'Il canto è svanito, e con lui i colori. Ogni Custode ne ha conservata una strofa, presso il proprio tempio.', F.silOn ? bar(nv, 4) + `<small>${nv}/4 strofe</small>` : '')); }
    else if (F.orlaEmberEnd) out.unshift(q('new', 'Capitolo 5 · ???', 'La Maestra Orla ha fatto un sogno strano. Parlale.'));
    out.push(ch1);
    const side = [];
    if (F.tideDone) side.push(F.festa === 2 ? q('done', 'La Festa delle Lanterne', 'Le lanterne sono volate in cielo. Ogni notte il tamburo in piazza invita a ballare.', S.danceBest ? `<small>miglior ballo ${Math.round(S.danceBest * 100)}%${F.danceMedal ? ' · ' + ['', 'bronzo', 'argento', 'oro'][F.danceMedal] : ''}</small>` : '') : F.festa ? q('on', 'La Festa delle Lanterne', 'Il borgo è in festa! Batti il tamburo in piazza e balla.') : q('new', '???', 'Maestra Orla sorride più del solito.'));
    const chicks = [0, 1, 2, 3, 4].filter((i) => F['chick' + i]).length;
    side.push(F.ginoDone ? q('done', 'Le galline di Gino', 'Tutte e cinque le galline sono tornate nel recinto.')
      : F.ginoQuest ? q('on', 'Le galline di Gino', chicks >= 5 ? 'Le galline sono al sicuro: torna da Gino.' : 'Rincorri le galline sulla collina del mulino finché non si fermano, poi acchiappale.', bar(chicks, 5) + `<small>${chicks}/5 nel recinto</small>`)
      : q('new', '???', 'Al villaggio qualcuno ha perso qualcosa che chioccia.'));
    side.push(F.fireflyReward ? q('done', 'Le lucciole di Pia', 'Pia custodisce le cinque lucciole dorate nel suo barattolo.')
      : F.fireflyQuest ? q('on', 'Le lucciole di Pia', S.fireflies >= 5 ? 'Hai tutte le lucciole: portale a Pia.' : 'Cerca le lucciole dorate nella valle. Si fanno vedere solo di notte.', bar(S.fireflies, 5) + `<small>${S.fireflies}/5 lucciole</small>`)
      : q('new', '???', 'Una bambina del villaggio guarda il cielo ogni sera.'));
    if (F.ch2 || F.lenaQuest) {
      const n = lettersFound(F), list = LETTER_HINTS.map((h, i) => `<li class="${F['letter' + i] ? 'ok' : ''}">${F['letter' + i] ? '✓ ' : ''}${h}</li>`).join('');
      side.push(F.lenaDone ? q('done', 'Le lettere di Lena', 'Tutte e quattro le lettere sono tornate nella borsa della postina.')
        : F.lenaQuest ? q('on', 'Le lettere di Lena', n >= LETTER_N ? 'Hai tutte le lettere: riportale a Lena, al villaggio.' : 'Il vento ha sparso per la valle le lettere di Lena, la postina. Quelle in alto si fanno cadere con una freccia o una raffica.', bar(n, LETTER_N) + `<small>${n}/${LETTER_N} lettere</small><ul class="qlist">${list}</ul>`)
        : q('new', '???', 'Al villaggio la postina cerca qualcuno, con la borsa vuota.'));
    }
    side.push(F.horse ? q('done', 'Nuvola', S.songs.gallop ? 'Nuvola è tua amica. Suona il Canto del Galoppo e arriverà.' : 'Nuvola è tua amica! Torna da Gino: conosce la melodia per chiamarla.')
      : F.horseQuest ? q('on', 'Nuvola', 'Una cavalla selvaggia pascola nei prati a ovest del mulino. Avvicinati piano, non muoverti e offrile una carota.')
      : q('new', '???', 'Nei prati a ovest del mulino qualcosa di bianco corre veloce come il vento.'));
    if (F.horse) side.push(F.raceMedal >= 3 ? q('done', 'La corsa dei prati', 'Medaglia d\'oro! I Finimenti d\'oro brillano sul dorso di Nuvola.', S.raceBest ? `<small>record ${fmt(S.raceBest.t)}</small>` : '')
      : q('on', 'La corsa dei prati', 'Accanto al mulino, un cartello segna la partenza: due giri in sella a Nuvola, contro il tempo.', S.raceBest ? `<small>record ${fmt(S.raceBest.t)}${F.raceMedal ? ' · ' + ['', 'bronzo', 'argento'][F.raceMedal] : ''}</small>` : ''));
    side.push(F.lightDone ? q('done', 'Il faro spento', 'Il faro della costa gira di nuovo ogni notte, e le vele sono tornate all\'orizzonte.')
      : F.lightQuest ? q('on', 'Il faro spento', S.items.lens ? 'Hai la lente: riportala a Corrado, al faro.' : F.lensSet ? (S.songs.sun ? 'La lente è al suo posto. Suona il Canto del Sole ai piedi del faro.' : 'La lente è al suo posto. Serve la melodia del sole: cercala alle Rovine, a ovest.') : 'Il Re Granchio ha rubato la lente del faro. Si nasconde sotto la sabbia della spiaggia, appena a nord del promontorio.')
      : q('new', '???', 'A ovest, dove il fiume diventa mare, una torre non fa più luce.'));
    const caught = (S.fish && S.fish.caught) || 0, best = S.fish ? Math.max(0, ...Object.values(S.fish.records || {})) : 0;
    side.push(F.hp7 ? q('done', 'Il Baffo d\'Argento', 'Hai preso il pesce leggendario del Lago Specchio. Il nonno di Marta sarebbe fiero.', `<small>${caught} pesci presi · record ${best} cm</small>`)
      : F.martaMet ? q('on', 'Il Baffo d\'Argento', 'Nelle acque scure del Lago Specchio nuota un pesce leggendario. Marta ti presta la canna.', `<small>${caught} pesci presi${best ? ` · record ${best} cm` : ''}</small>`)
      : q('new', '???', 'Sulla riva del Lago Specchio c\'è chi aspetta con pazienza.'));
    if (F.brando || S.star) { const n = S.forge || 0, B = BLADES[n]; side.push(q(B ? 'on' : 'done', 'Ferro di stella', !F.brando ? 'Hai trovato un metallo caduto dal cielo. Un fabbro lavora lungo la strada del Monte Brace: segui il fumo.' : B ? `Nelle notti serene cadono le stelle: spacca la pietra nel cratere e porta il ferro a Brando. ${B.name}: ${S.star || 0} di ${B.iron} ferri di stella, e ${B.gems} gemme.` : 'La Stella del Mattino splende: più di così, nessuna spada ha mai cantato.')); }
    if (F.bossDead && S.tower?.runs) { const n = S.tower.best || 0; side.push(q(S.tower.wins ? 'done' : 'on', 'La Torre degli Echi', S.tower.wins ? `Hai vinto la tua eco. La Torre può salire ancora: il piano più alto finora è il ${n}.` : `Nel bosco a ponente una torre ricorda ogni nemico vinto. Piano più alto: ${n} di 12.`)); }
    if (F.vegliaVista) { const n = S.veglia?.n || 0; side.push(q(n >= 7 ? 'done' : 'on', 'Le storie della veglia', n >= 7 ? 'Sai tutte le storie della valle. Il fuoco in piazza resta acceso ogni sera.' : `La sera, in piazza, gli abitanti si siedono attorno al fuoco e qualcuno racconta. Una storia ogni sera (${n} di 7).`)); }
    if (F.mercato || F.mercatoVisto) { const n = this.game.masks.n; side.push(q(n >= 6 ? 'done' : 'on', 'Una luna in più', n >= 6 ? 'Hai tutte le maschere del Mercato della Luna. Si cambiano dallo zaino, e il mercato torna ogni notte alle Rovine.' : F.mercato ? `Il Mercato della Luna apre ogni notte alle Rovine del Sole. I mercanti danno maschere in cambio di cose buone della valle (${n} di 6).` : 'Di notte, a ovest, sopra le Rovine del Sole, brilla una luna che di giorno non c\'è.')); }
    if (F.lentaSeen) { const n = [0, 1, 2].filter((i) => F['spina' + i]).length; side.push(q(F.lentaDono ? 'done' : 'on', 'La collina nei prati', F.lentaDono ? 'Nonna Lenta fa il suo giro nei prati a sud, e la sua gente ti saluta dalle finestre. Quando passa un\'alba nuova, bussa alla porta di mezzo.' : F.lentaUp ? 'Nonna Lenta si è svegliata! Sul suo guscio ci sono delle porticine: sali dalla coda e prova a bussare.' : `Nei prati a sud del borgo dorme un guscio grande come una casa. Sulla strada che lo avvolge sono cresciute tre spine nere (${n} di 3).`)); }
    if (F.ortoOn) { const O = S.orto || {}, n = O.done || 0; side.push(q(n >= 9 && F.zuccaFatta ? 'done' : 'on', 'L\'orto di Arin', n >= 9 ? (F.zuccaFatta ? 'Ordini evasi, zucca intagliata: l\'orto più famoso della valle.' : 'La zucca gigante aspetta acqua e pazienza.') : F.zuccaSeme && !F.zuccaFatta ? 'Il seme gigante di Orla va piantato nell\'aiuola rotonda. E sulla bacheca ci sono sempre ordini nuovi.' : 'Semina, innaffia, raccogli. Sulla bacheca il borgo lascia i suoi ordini; altri semi li vende Bruno.', `<small>${n} ordini su 9</small>`)); }
    if (F.mineKey) { const M = S.mine || {}; side.push(q(M.medal >= 3 ? 'done' : 'on', 'La miniera di Monte Brace', !M.done ? 'Brando ti ha dato la chiave della miniera di suo nonno, sul fianco del monte, vicino alle pozze calde. Il carrello aspetta.' : M.medal >= 3 ? 'Medaglia d\'oro! I cristalli della montagna ti conoscono per nome.' : F.talpaVinta ? 'Hai battuto la Talpona. Ora prova a raccogliere più cristalli.' : 'In fondo alla miniera vive la Talpona. Quando allunga il naso, colpisci.', M.best ? `<small>record ${M.best} cristalli</small>` : '')); }
    if (F.foxHeard || F.foxFree) { const X = S.fox || {}, n = (X.toys || []).length, k = X.given || 0; side.push(q(F.foxDen >= 3 ? 'done' : 'on', F.foxFree ? X.name : 'Un lamento nella selva', !F.foxFree ? 'Qualcuno guaisce tra gli alberi, vicino al sentiero per il tempio. Segui la stella sulla mappa.' : F.foxDen >= 3 ? 'La tana è di nuovo piena: tre cuccioli, e otto giochi per litigare.' : `Lascia che fiuti: sotto terra ci sono otto vecchi giochi. Trovati ${n} di 8, riportati alla tana ${k}.`)); }
    if (F.album) { const A = this.game.album, n = A.n, m = n >= 20 ? 36 : n >= 10 ? 20 : 10; side.push(q((F.albumPrize || 0) >= 3 ? 'done' : 'on', 'L\'album di Pia', n >= 36 ? ((F.albumPrize || 0) >= 3 ? 'Trentasei foto: c\'è la valle intera.' : 'L\'album è pieno! Pia non sta nella pelle.') : `Hai fotografato ${n} soggetti su 36 con la lente di Pia. Il prossimo regalo arriva a quota ${m}. Gli indizi sono nella scheda Album.`)); }
    if (F.perla) { const n = [0, 1, 2, 3, 4].filter((k) => F['conch' + k]).length, m = Array.from({ length: 10 }, (_, k) => F['perl' + k]).filter(Boolean).length; side.push(q(F.carillon ? 'done' : 'on', 'La ninna nanna di Marena', (F.carillon ? 'Le lampade di Marena sono di nuovo accese, e le conchiglie cantano intonate.' : F.conchIn ? 'Le conchiglie sono in piazza. Ripeti la ninna nanna di Teodora.' : F.marena ? `Sotto il mare c'è Marena, il primo borgo. Riporta in piazza le cinque conchiglie canterine: ${n} di 5.` : 'Ottone indica il fondo del mare. Tuffati accanto a lui e guarda.') + (m ? ` Perle trovate: ${m} di 10.` : ''))); }
    if (F.sughero) side.push(q(F.secchio ? 'done' : 'on', 'La campana del molo', F.secchio ? 'La campana suona di nuovo sul molo, e Ottone porta con orgoglio un secchio di rame. Storto.' : F.campana ? 'Ottone è rimasto senza cappello. Portagli il secchio di rame di Corrado.' : F.polpo ? 'La campana è a bordo. Riportala a Corrado.' : 'Dove il mare gira in tondo, a sud-ovest dell\'Atollo, galleggia una campana. Sotto la campana, dicono, ci sono due occhi.'));
    if (F.boatRode) side.push(F.regMedal >= 3 ? q('done', 'La Regata di Ponente', 'Medaglia d\'oro! Le Vele di Stelle sono tue.', S.regBest ? `<small>record ${fmt(S.regBest.t)}</small>` : '') : q('on', 'La Regata di Ponente', 'Al largo del molo, due boe a scacchi segnano la partenza: un giro intorno alle isole, contro il tempo.', S.regBest ? `<small>record ${fmt(S.regBest.t)}${F.regMedal ? ' · ' + ['', 'bronzo', 'argento'][F.regMedal] : ''}</small>` : ''));
    if (F.boat) { const n = [0, 1, 2, 3, 4].filter((i) => F['pag' + i]).length; side.push(q(F.elioDone ? 'done' : 'on', 'La rotta di Ponente', F.elioDone ? 'Elio e Corrado si davano la buonanotte ogni sera, da una riva all\'altra. Ora le due luci si parlano di nuovo.' : F.elioLit ? 'La lampada di Elio è accesa. Corrado deve saperlo.' : F.elioOpen ? 'La nebbia si è aperta: l\'isola di Elio è a ponente, dritto oltre i Sussurranti.' : `Sali in barca al molo della Costa dell'Ovest e cerca le pagine del diario di Elio (${n} di 5).`)); }
    if (F.skyQuest) { const n = bellN(F); side.push(S.songs.whale ? q('done', 'Il canto del cielo', 'Le campane suonano di nuovo e Zefira è tornata. Suona il Canto del Cielo all\'aperto: verrà a prenderti.') : q('on', 'Il canto del cielo', !F.skyOpen ? 'La girandola di pietra a ovest del mulino aspetta il Canto della Brezza.' : n < 4 ? 'Quattro campane su quattro isole: una per la spada, una per il coraggio, una per l\'arco, una per il vento.' : 'Le campane si rispondono. L\'altare del santuario ti aspetta, sull\'isola più alta.', bar(n, 4))); }
    if (S.items.glider) { const n = featherN(F), md = F.skyMedal ? ' · ' + ['', 'bronzo', 'argento', 'oro'][F.skyMedal] : '', best = S.skyBest ? `<small>miglior Giro del cielo ${S.skyBest.toFixed(1).replace('.', ',')} s${md}</small>` : ''; side.push(F.skyCloak ? q('done', 'La vela di Gino', 'Dodici piume d\'oro, e il cielo intero per giocare.', best) : q('on', 'La vela di Gino', n === 12 ? 'Hai tutte le piume! Mostrale a Gino.' : 'Strix ha lasciato dodici piume d\'oro nel cielo della valle. Le colonne d\'aria ti portano in alto.', bar(n, 12) + best)); }
    else if (F.windDone && F.ginoDone) side.push(q('new', '???', 'Gino sta cucendo qualcosa di molto grande.'));
    if (S.canto2) { const n = S.scaglie || 0; side.push(q(F.specchioFine ? 'done' : 'on', 'Il Secondo Canto', F.specchioFine ? 'Hai cantato la valle due volte, da una parte e dall\'altra dello specchio.' : 'La valle è la stessa, vista allo specchio. I nemici colpiscono più forte, e alcuni sono d\'oro: ognuno lascia una scaglia.', bar(Math.min(n, 30), 30) + `<small>scaglie d'oro ${n}${n < 30 ? `/${n < 5 ? 5 : n < 15 ? 15 : 30} per il prossimo premio` : ''}</small>`)); }
    if (F.nadira) { let n = 0; for (let i = 0; i < 12; i++) if (F['rosa' + i]) n++; const md = F.duneMedal ? ' · ' + ['', 'bronzo', 'argento', 'oro'][F.duneMedal] : ''; side.push(q(F.sabbiaFine ? 'done' : 'on', 'Il Mare di Sabbia', F.sabbiaFine ? 'L\'acqua dell\'oasi è tornata, e Bottone ci fa il bagno con i bagagli.' : !F.surf ? 'Nadira cerca qualcuno che aggiusti le cose. Bottone conosce la strada.' : F.mordisabbia ? 'Mordisabbia non beve più. Nadira ti aspetta all\'oasi.' : F.corno ? 'Il Corno delle Dune va suonato sul bordo della fossa, a nord-ovest.' : F.piramide ? 'La piramide è aperta.' : F.sabir ? 'Quattro specchi si passavano il sole fino alla porta della piramide. Il vento li ha girati.' : 'Sabir, vicino alla tenda gialla, dice di sapere perché l\'acqua cala.', F.surf ? `<small>rose del deserto ${n}/12${S.duneBest ? ` · miglior discesa ${S.duneBest.toFixed(1).replace('.', ',')} s${md}` : ''}</small>` : '')); }
    if (F.erba) { const M = this.game.meadow, n = M.sacs, l = M.found, r = M.given; side.push(q(F.erbaFine ? 'done' : 'on', 'Il Regno nell\'Erba', F.erbaFine ? 'La Colonna Due è tornata al granaio, e Dama Falce fa la guardia.' : F.damafalce ? 'Dama Falce ha perso, ed è felicissima. Regina Mirtilla ti aspetta.' : !F.mirtilla ? 'Le formiche ti aspettano: segui la colonna fino al formicaio.' : n < 5 ? 'Dama Falce duella solo con chi profuma di fiori. Serve il polline dei cinque fiori più belli.' : 'Profumi di primavera. Dama Falce ti aspetta sulla grande foglia, a nord-ovest.', F.mirtilla && !F.damafalce ? bar(n, 5) : '')); side.push(q(F.petali ? 'done' : 'on', 'Oggetti smarriti', F.petali ? 'Otto cose perse, otto cose ritrovate. E un mantello cucito da novemila zampe.' : l > r ? 'Nel cesto accanto al cerchio di funghi c\'è qualcosa da restituire.' : 'Nel Regno nell\'Erba sono cadute otto cose della valle. Viste da lì, sono gigantesche.', F.petali ? '' : bar(l, 8))); }
    if (F.miccia) side.push(q(F.fuochiFine ? 'done' : 'on', 'La Notte dei Fuochi', F.fuochiFine ? 'Tutti hanno visto quello che volevano. Il quaderno di Miccia, sulla riva sud del lago, è sempre aperto.' : `Sulla riva sud del lago Miccia aspetta il tuo spettacolo. Desideri esauditi: ${Object.values(S.fuochi?.ok || {}).filter(Boolean).length} di 6.`));
    if (F.compasso) side.push(q(F.cittaFine && F.cittaDono ? 'done' : 'on', 'La Città Senza Porte', !F.cittaFine ? `Compasso ha disegnato una città perfetta e si è dimenticato le porte. Nel prato a sud del borgo ce n\'è una sola: da lì si entra. Disegna tu tutte le altre. Persone raggiunte: ${['canale', 'gemelli', 'slancio', 'luce', 'treno'].filter((k) => S.citta?.fatte?.[k]).length} di 5.` : !F.cittaDono ? 'La città adesso ha quarantuno porte. Compasso ti aspetta accanto alla porta sola.' : `Cerchi di Ombretta: ${Object.keys(S.citta?.cerchi || {}).length} di 6. La tavola è sempre apparecchiata.`));
    if (F.barchetta) { const n = this.game.barchetta.stelle, k = this.game.barchetta.prossima; side.push(q(F.barchettaFine && F.barchettaDono ? 'done' : 'on', 'La Barchetta di Carta', !F.barchettaFine ? 'Mastro Tappo vuole riaprire il fiume, un tratto alla volta. Aspetta alla fontana asciutta, a sud del borgo.' : !F.barchettaDono ? 'Tappo e Fosca hanno qualcosa per te, alla fontana.' : 'Il fiume arriva al mare. E le lettere pure.', `<small>Tratti ${k} su 6 · stelle ${n} su 18</small>`)); }
    if (F.gregge) { const n = this.game.gregge.stelle, k = this.game.gregge.prossimo; side.push(q(F.greggeFine && F.greggeDono ? 'done' : 'on', 'Il Gregge di Nuvole', !F.greggeFine ? 'Nonna Pisola non dorme da tre inverni: le mancano quaranta pecore di nuvola. Aspetta accanto al letto, nel prato a nord del borgo.' : !F.greggeDono ? 'Pisola si è svegliata. Ha qualcosa per te, al letto nel prato.' : 'Quarantuno. E quando piove, è merito loro.', `<small>Pascoli ${k} su 7 · stelle ${n} su 21${this.game.save.gregge?.conta ? ` · in un minuto ${this.game.save.gregge.conta} pecore` : ''}</small>`)); }
    if (F.crepe) { const n = this.game.crepe.stelle, k = this.game.crepe.prossimo; side.push(q(F.crepeFine && F.crepeDono ? 'done' : 'on', 'La Bottega delle Crepe', !F.crepeFine ? 'Mastro Coccio era una giara: ora ha le mani di tazzina e una fila di persone che aspettano un vaso. La bottega è sopra il lago, sotto un tetto di tegole.' : !F.crepeDono ? 'Mastro Coccio ha trovato qualcosa in fondo al forno, ed è per te.' : 'Non è della sua terra, non è del suo colore. Però tiene.', `<small>Vasi ${Math.min(k, 7)} su 7 · stelle ${n} su 21${this.game.save.crepe?.quanti ? ` · tutti tuoi: ${this.game.save.crepe.quanti}` : ''}</small>`)); }
    if (F.corda) { const n = this.game.corda.stelle, k = this.game.corda.prossimo; side.push(q(F.cordaFine && F.cordaDono ? 'done' : 'on', 'In Due sulla Corda', !F.cordaFine ? 'Tremolo è un geco e ha paura dell\'altezza: la nonna lo aspetta in cima al Dente del Vento. Tu sali, lui tiene la corda. Lo trovi sul masso, nei prati a ponente.' : !F.cordaDono ? 'Tremolo ha qualcosa per te, da parte della nonna.' : 'Dove si beve in due, si beve in tre.', `<small>Tiri ${Math.min(k, 7)} su 7 · stelle ${n} su 21${this.game.save.corda?.rec ? ` · parete libera: ${this.game.save.corda.rec} m` : ''}</small>`)); }
    if (F.vespera) { const n = this.game.vespera.stelle, k = this.game.vespera.prossimo; side.push(q(F.vesperaFine && F.vesperaDono ? 'done' : 'on', 'Il Faro di Vespera', !F.vesperaFine ? 'Vespera è una falena e non può guardare la sua lampada: le servono due occhi per portare a casa le navi. La trovi sulla panchina, al lampione spento.' : !F.vesperaDono ? 'Vespera ha qualcosa per te, cucito a occhi aperti.' : 'Le luci piccole si possono guardare.', `<small>Notti ${Math.min(k, 8)} su 8 · stelle ${n} su 24${this.game.save.vespera?.rec ? ` · Notte Lunga: ${this.game.save.vespera.rec} navi` : ''}</small>`)); }
    if (F.carillon) { const n = this.game.carillon.stelle, k = this.game.carillon.prossima; side.push(q(F.carillonFine && F.carillonDono ? 'done' : 'on', 'Il Carillon', !F.carillonFine ? 'Mina balla da cent\'anni un valzer senza finale. Le note sono sparse per il palco, e per prenderle serve una compagnia: tu, più volte. Il carillon è sul ceppo, a sud del borgo.' : !F.carillonDono ? 'Mina ha trovato qualcosa sotto il suo perno.' : 'Adesso il valzer finisce. Poi ricomincia.', `<small>Stanze ${Math.min(k, 10)} su 10 · stelle ${n} su 30${this.game.save.carillon?.rec ? ` · giro libero: ${this.game.save.carillon.rec} statuine` : ''}</small>`)); }
    if (F.grinza) { const n = this.game.grinza.stelle, k = this.game.grinza.prossimo, D = this.game.save.grinza || {}; side.push(q(F.grinzaFine && F.grinzaDono ? 'done' : 'on', 'La Lettera Piegata', !F.grinzaFine ? 'La lettera senza indirizzo di Lena si è aperta. Dentro ci sono fogli da piegare, e una volpe che prima era la busta. Lo scrittoio è accanto alla buca delle lettere, a sud-est del borgo.' : !F.grinzaDono ? 'Lena e Grinza hanno qualcosa per te, alla buca delle lettere.' : 'Era per chi la portava. Ogni mattina, sullo scrittoio, c\'è un foglio nuovo.', `<small>Fogli ${Math.min(k, 8)} su 8 · stelle ${n} su 24${D.fatti ? ` · fogli nuovi consegnati: ${D.fatti}` : ''}</small>`)); }
    if (F.strappo) { const n = this.game.strappo.stelle, k = this.game.strappo.prossimo, D = this.game.save.strappo || {}; side.push(q(F.strappoFine && F.strappoDono ? 'done' : 'on', 'Il Cielo Strappato', !F.strappoFine ? 'Il cielo si è scucito. Punto, l\'uccello sarto, ha un ago che è un aquilone e del filo che è luce dell\'alba. Il suo puntaspilli è a sud-ovest del borgo.' : !F.strappoDono ? 'Punto e Virgola hanno cucito qualcosa per te, sotto l\'aquilone.' : 'La luna adesso è un bottone. Ogni giorno, da qualche parte, il cielo si scuce un pochino.', `<small>Strappi ${Math.min(k, 7)} su 7 · stelle ${n} su 21${D.fatti ? ` · altri cieli ricuciti: ${D.fatti}` : ''}</small>`)); }
    if (F.ponte) { const n = this.game.ponte.stelle, k = this.game.ponte.prossimo, D = this.game.save.ponte || {}; side.push(q(F.ponteFine && F.ponteDono ? 'done' : 'on', 'Il Ponte Muto', !F.ponteFine ? 'Istrici da una parte, rospi dall\'altra, e settant\'anni di silenzio. Detto, lo storno che ripete tutto, aspetta sul cartello a due braccia, a sud-est del borgo.' : !F.ponteDono ? 'Detto ha un pacco per te, da parte di tutte e due le rive.' : 'Il cancello è aperto. Ogni giorno c\'è posta da portare di là, e posta da portare di qua.', `<small>Giorni ${Math.min(k, 7)} su 7 · stelle ${n} su 21${D.fatti ? ` · frasi portate: ${D.fatti}` : ''}</small>`)); }
    if (F.cortile) { const n = this.game.cortile.stelle, k = this.game.cortile.prossimo, D = this.game.save.cortile || {}; side.push(q(F.cortileFine && F.cortileDono ? 'done' : 'on', 'La Coppa del Cortile', !F.cortileFine ? 'Undici campionati, undici ultimi posti. L\'Atletico Cortile ha una porta in porta, un cappello in attacco e la maglia numero dieci libera. Mister Tasso aspetta alla porta storta, nei prati a est.' : !F.cortileDono ? 'Mister Tasso e Tredici hanno qualcosa per te, alla porta storta.' : 'La coppa sta in panchina. Ogni giorno, al campo, c\'è qualcuno che vuole giocare.', `<small>Partite ${Math.min(k, 6)} su 6 · stelle ${n} su 18${D.vinte ? ` · vittorie: ${D.vinte}` : ''}</small>`)); }
    if (F.scacchi) { const n = this.game.scacchi.stelle, k = this.game.scacchi.prossimo, D = this.game.save.scacchi || {}; side.push(q(F.scacchiFine && F.scacchiDono ? 'done' : 'on', 'La Partita del Giovedì', !F.scacchiFine ? 'Quarant\'anni fa Fosco si è alzato e ha detto: torno giovedì. Ersilia non ha spostato niente. Ma sulla scacchiera si è posata della polvere, e la polvere ha fame di ricordi.' : !F.scacchiDono ? 'Ersilia e Fosco hanno qualcosa per te, sotto il glicine.' : 'Si gioca di nuovo, ogni giovedì. E un po\' di polvere torna tutti i giorni.', `<small>Giovedì ${Math.min(k, 7)} su 7 · stelle ${n} su 21${D.cadute ? ` · polveri giù dal tavolo: ${D.cadute}` : ''}</small>`)); }
    if (F.bacchetta) { const O = this.game.bacchetta, D = this.game.save.bacchetta || {}; side.push(q(F.bacchettaFine && F.bacchettaDono ? 'done' : 'on', 'La Bacchetta', !F.bacchettaFine ? `Il Maestro Ottavio ti ha messo in mano la bacchetta: lui si siede e guarda. Serate dirette: ${Math.min(8, D.liv || 0)} su 8.` : !F.bacchettaDono ? "Nora è arrivata, dal basso. Ottavio ha qualcosa per te, al palchetto." : `Certe cose arrivano dal basso. Stelle: ${O.stelle} su 21.`)); }
    if (F.ago) { const O = this.game.ago, D = this.game.save.ago || {}; side.push(q(F.agoFine && F.agoDono ? 'done' : 'on', "L'Ago che non Sa", !F.agoFine ? `La bussola di Zaira gira a vuoto: l'Ago ha smesso di sapere dov'è il nord. Venti attraversati: ${Math.min(8, D.liv || 0)} su 8.` : !F.agoDono ? 'Cinque luci hanno detto tutte la stessa parola. Zaira ha qualcosa per te, vicino alla barca.' : `Tremare, e indicare lo stesso. Stelle: ${O.stelle} su 21.`)); }
    if (F.madre) { const O = this.game.madre, D = this.game.save.madre || {}; side.push(q(F.madreFine && F.madreDono ? 'done' : 'on', 'Pasta Madre', !F.madreFine ? `Amata spegne il forno stanotte, e la pasta madre di centododici anni non lo sa ancora. Ore passate: ${Math.min(8, D.liv || 0)} su 8.` : !F.madreDono ? 'Otto comignoli fumano nella valle. Amata ha qualcosa da darti, al forno.' : `Non si chiude un forno che è in ogni casa. Stelle: ${O.stelle} su 21.`)); }
    if (F.sapone) { const O = this.game.sapone, D = this.game.save.sapone || {}; side.push(q(F.saponeFine && F.saponeDono ? 'done' : 'on', 'Parole di sapone', !F.saponeFine ? `A Borgo Lisciva le cose importanti viaggiano nelle bolle. Marsilia ha prestato il ventaglio: le parole devono arrivare intere. Parole: ${Math.min(8, D.liv || 0)} su 8.` : !F.saponeDono ? 'Marsilia e Aleppa hanno litigato tutta la notte su un mantello. È andata benissimo: passa dal calderone.' : `La minestra era ancora calda. Stelle: ${O.stelle} su 24.`)); }
    if (F.insonni) { const O = this.game.insonni, D = this.game.save.insonni || {}; side.push(q(F.insonniFine && F.insonniDono ? 'done' : 'on', 'Il condominio che non dorme', !F.insonniFine ? `In via del Silenzio non dorme più nessuno. I rumori sono la gente: non si spengono, si spostano. Zita fa la guardia al portone. Notti: ${Math.min(8, D.liv || 0)} su 8.` : !F.insonniDono ? 'Zita ha finito la maglia. È per te: passa dal portone.' : `Trentasei gradini, un mazzo di chiavi. Ci siete tutti. Stelle: ${O.stelle} su 24.`)); }
    if (F.punta) { const O = this.game.punta, D = this.game.save.punta || {}; side.push(q(F.puntaFine && F.puntaDono ? 'done' : 'on', 'In punta di piedi', !F.puntaFine ? `Ombretta è alta come un campanile e porta un lago sulla schiena. Cammina in punta di piedi da trecento anni perché non vede dove li mette. Tappe: ${Math.min(8, D.liv || 0)} su 8.` : !F.puntaDono ? 'Ombretta ha una cosa per te, a est. Guarda in su.' : `Adesso appoggia tutta la pianta, e porta i calzini. Stelle: ${O.stelle} su 24.`)); }
    if (F.caduta) { const O = this.game.caduta, D = this.game.save.caduta || {}; side.push(q(F.cadutaFine && F.cadutaDono ? 'done' : 'on', 'La casa che cade', !F.cadutaFine ? `Rondò, un rondone che non si è mai posato, consegna case a domicilio. Cadono a pezzi, e si rimontano in volo. Consegne: ${Math.min(8, D.liv || 0)} su 8.` : !F.cadutaDono ? 'Rondò ha una cosa per te, in cima al palo sulla riva.' : `Sul palo adesso c'è una casa, e la mattina qualcuno si butta dalla finestra. Stelle: ${O.stelle} su 24.`)); }
    if (F.funivia) { const O = this.game.funivia, D = this.game.save.funivia || {}; side.push(q(F.funiviaFine && F.funiviaDono ? 'done' : 'on', 'L\'ultima cabina', !F.funiviaFine ? `Alla funivia della Cima la gente pesa per quello che si porta dentro. Teodoro, l'alce che la guida, sta sempre nel mezzo. Corse: ${Math.min(8, D.liv || 0)} su 8.` : !F.funiviaDono ? 'Teodoro ha trovato una cosa nell\'armadietto della stazione di sopra.' : `Lassù la campana suona di nuovo, due colpi lunghi. Stelle: ${O.stelle} su 24.`)); }
    if (F.fili) { const O = this.game.fili, D = this.game.save.fili || {}; side.push(q(F.filiFine && F.filiDono ? 'done' : 'on', 'Senza Fili', !F.filiFine ? `A Pendolo, il burattinaio, tremano le mani da nove anni. La croce di Filomena la tieni tu: sei fili, otto atti, e qualcuno in sala che aspetta. Atti: ${Math.min(8, D.liv || 0)} su 8.` : !F.filiDono ? 'Pendolo e Filomena hanno cucito una cosa per te.' : `Lo spettacolo è stasera, e stavolta è vero. Stelle: ${O.stelle} su 24.`)); }
    if (F.binari) { const O = this.game.binari, D = this.game.save.binari || {}; side.push(q(F.binariFine && F.binariDono ? 'done' : 'on', 'Venti Binari', !F.binariFine ? `Ortensia è una locomotiva che non sa fermarsi, e Palmiro ha salvato solo venti binari. Si raccolgono da dietro e si posano davanti, fino al mare. Tappe: ${Math.min(8, D.liv || 0)} su 8.` : !F.binariDono ? 'Ortensia e Palmiro hanno cucito una cosa per te.' : `Ortensia adesso sta ferma, con la luce accesa e la gente dentro. Stelle: ${O.stelle} su 24.`)); }
    if (F.lastra) { const O = this.game.lastra, D = this.game.save.lastra || {}; side.push(q(F.lastraFine && F.lastraDono ? 'done' : 'on', 'Due Metà di Ghiaccio', !F.lastraFine ? `Orsola tiene nella paglia una lastra di lago che ricorda una festa di trent’anni fa. Manca chi ballava con lei. Inverni: ${Math.min(8, D.liv || 0)} su 8, lustrini: ${O.nLus} su ${O.nLusT}.` : !F.lastraDono ? 'Orsola e Tino hanno cucito una cosa per te.' : `La stella è intera. Una cartolina all’anno, adesso, e la leggono in due. Stelle: ${O.stelle} su 24.`)); }
    if (F.naso) { const O = this.game.naso, D = this.game.save.naso || {}; side.push(q(F.nasoFine && F.nasoDono ? 'done' : 'on', 'A Naso', !F.nasoFine ? `Tartufo, un vecchio cane, cerca Nilde, che ripara ombrelli. Dice che corre, e che ha sempre un pezzo di vantaggio. Cerche: ${Math.min(8, D.liv || 0)} su 8, ricordi fiutati: ${O.nRic} su ${O.nRicT}.` : !F.nasoDono ? 'Nilde, seduta sotto l’ombrello, ti ha preso le misure. Ha una cosa per te.' : `Adesso vanno insieme, al passo di lei. Stelle: ${O.stelle} su 24.`)); }
    if (F.tinta) { const O = this.game.tinta, D = this.game.save.tinta || {}; side.push(q(F.tintaFine && F.tintaDono ? 'done' : 'on', 'Tinta Unita', !F.tintaFine ? `Undici anni fa Mimì si è nascosta nella Villa delle Tappezzerie, e i gufi la cercano ancora. Serve qualcuno che sappia nascondersi come lei. Sale: ${Math.min(8, D.liv || 0)} su 8, mute ritrovate: ${O.nMute} su 7.` : !F.tintaDono ? 'Mimì, sul palo della tana, sta contando. Ha una cosa per te.' : `Adesso conta Mimì. Fino a cento, e basta. Stelle: ${O.stelle} su 24.`)); }
    if (F.clessidra) { const O = this.game.clessidra, D = this.game.save.clessidra || {}; side.push(q(F.clessidraFine && F.clessidraDono ? 'done' : 'on', 'La Clessidra', !F.clessidraFine ? `Tardiva ha messo su un uovo martedì. Tre minuti, ma l'ultimo granello non vuole scendere: dice che quando arriva lui se ne vanno tutti. Vetri: ${Math.min(8, D.liv || 0)} su 8.` : !F.clessidraDono ? 'Tardiva, a nord, ha un regalo per te. Lo sta finendo adesso. Adesso. Ecco.' : `Ultimo adesso si chiama Primo, per tre minuti alla volta. Stelle: ${O.stelle} su 24.`)); }
    if (F.fruscio) { const O = this.game.radio, D = this.game.save.fruscio || {}; side.push(q(F.fruscioFine && F.fruscioDono ? 'done' : 'on', 'Fruscio', !F.fruscioFine ? `Ovidio è un ghiro e non dorme da duecento giorni. Sua nonna girava la manopola della radio fino a un punto preciso, che lui non trova più. Stanze: ${Math.min(7, D.liv || 0)} su 7.` : !F.fruscioDono ? 'Sopra la radio di Ovidio, a nord-ovest della costa, c\'è qualcuno con l\'ombrello.' : `Il punto era tra una stazione e l'altra. Bastava fermarsi. Stelle: ${O.stelle} su 21.`)); }
    if (F.modello) { const O = this.game.modellino, D = this.game.save.modellino || {}; side.push(q(F.modelloFine && F.modelloDono ? 'done' : 'on', 'Il Modellino Infinito', !F.modelloFine ? `Spanna costruisce da undici anni il modellino del suo paese, con dentro il modellino del suo paese. Manca mezzo millimetro, e non dice perché. Giorni: ${Math.min(7, D.liv || 0)} su 7.` : !F.modelloDono ? 'Al tavolo del modellino, a nord-est del borgo, c\'è qualcuno con le ali.' : `L'ultimo mattone è rimasto storto. Serviva per uscire. Stelle: ${O.stelle} su 21.`)); }
    if (F.dogana) { const O = this.game.sportello, D = this.game.save.dogana || {}; side.push(q(F.doganaFine && F.doganaDono ? 'done' : 'on', 'La Dogana dei Sogni', !F.doganaFine ? `Il commissario Ghirigoro controlla ogni sogno che scende nella valle, e non dorme da quarant'anni. L'ultimo della fila è sempre un signore fatto di buio, e ogni notte ha un documento in più. Notti: ${Math.min(7, D.liv || 0)} su 7.` : !F.doganaDono ? 'Alla Dogana, a sud-ovest, qualcuno ha dormito undici ore.' : `Il buio tiene il posto alle cose, finché torna la luce. E fa il turno di notte. Stelle: ${O.stelle} su 21.`)); }
    if (F.riga) { const O = this.game.rigattiere, D = this.game.save.riga || {}; side.push(q(F.rigaFine && F.rigaDono ? 'done' : 'on', 'Il Rigattiere di Mezzanotte', !F.rigaFine ? `Argenta, la gazza, tiene le cose rimaste senza la loro metà. Chi dorme nella sua bottega sogna di esserci dentro: un calzino, una teiera, una calamita. Le altre metà sono nel negozio di fronte. Notti: ${Math.min(7, D.liv || 0)} su 7.` : !F.rigaDono ? 'Dal rigattiere, a sud, c\'è un\'insegna nuova con due nomi.' : `Trenta passi, tutti insieme in un armadio. Argenta e Tullio hanno un negozio solo. Stelle: ${O.stelle} su 21.`)); }
    if (F.vaso) { const O = this.game.vaso, D = this.game.save.vaso || {}; side.push(q(F.vasoFine && F.vasoDono ? 'done' : 'on', 'Cent\'anni in un Vaso', !F.vasoFine ? `Effi è un'effimera: ha fino a stasera. Nella sua serra, nel prato a sud, c'è un vaso dove in un pomeriggio passano cent'anni, e una famiglia alta sette centimetri che vive sull'albero. Età: ${Math.min(7, D.eta || 0)} su 7.` : !F.vasoDono ? 'Nella serra del prato a sud c\'è un\'Effi nuova, e ha qualcosa per te.' : `L'albero di Iole è cresciuto nel prato a sud, con ogni curva che gli hai dato. Foglie d'oro: ${O.stelle} su 21. Nel vivaio: ${Object.keys(D.lib || {}).length} specie su 5.`)); }
    if (F.scarpe) { const O = this.game.scarpe, D = this.game.save.scarpe || {}; side.push(q(F.scarpeFine && F.scarpeDono ? 'done' : 'on', 'Cento Scarpe', !F.scarpeFine ? `Centina ha cento piedi, e quando allaccia l'ultima scarpa la prima si è già consumata. Le sue scarpe vecchie stanno nelle scatole, in uno stivale grande come una casa nel prato a sud: per riprenderle c'è una cosa sola da fare, e subito. Scarpe: ${O.quante} su 100.` : !F.scarpeDono ? 'Centina ha qualcosa per te, nello stivale del prato a sud.' : `Ha ballato con tutti i piedi, e uno stivale era di Arin. Fiocchi: ${O.stelle} su 30. La fila più lunga: ${D.rec || 0} scarpe.`)); }
    if (F.onda) { const O = this.game.onda, D = this.game.save.onda || {}, k = O.prossimo; side.push(q(F.ondaFine && F.ondaDono ? 'done' : 'on', 'L\'Onda Lunga', !F.ondaFine ? `Lunga è un'onda sola, e gira il mondo da prima delle barche perché ha paura di arrivare. Oreste, il bagnino della spiaggia a est, l'aspetta da trent'anni. Si va a farle compagnia, su una tavola da stiro. Mari passati: ${k} su 6. Cose perdute ritrovate: ${O.trovate} su 15.` : !F.ondaDono ? 'Oreste ha qualcosa per te, sulla spiaggia a est.' : `È arrivata, e adesso torna tutti i giorni. Conchiglie: ${O.stelle} su 18. Cose tornate a casa: ${O.trovate} su 15. Il tubo più lungo: ${(D.tubo || 0).toFixed(1).replace('.', ',')} secondi.`)); }
    if (F.polvere) { const n = this.game.polvere.stelle, k = this.game.polvere.prossimo, D = this.game.save.polvere || {}; side.push(q(F.polvereFine && F.polvereDono ? 'done' : 'on', 'Mille Anni di Polvere', !F.polvereFine ? `Genoveffa, l'elefantessa dei bagni, si è coperta di polvere e non ricorda più un nome. In groppa, con la sua proboscide, si lavano sei ricordi: in uno c'è quel nome. Ricordi lavati: ${k} su 6.` : !F.polvereDono ? 'Genoveffa e Anselmo aspettano alla panchina, nel prato a sud.' : `Anselmo è arrivato. In anticipo. Stelle: ${n} su 18. Litri d'acqua: ${Math.round(D.litri || 0)}.`)); }
    if (F.freccia) { const n = this.game.freccia.stelle, k = this.game.freccia.prossimo, D = this.game.save.freccia || {}; side.push(q(F.frecciaFine && F.frecciaDono ? 'done' : 'on', 'Una Freccia Sola', !F.frecciaFine ? `In sei borghi la pioggia si è fermata a mezz'aria, e i lampioni sono spenti. Zelmira ha un fiammifero solo: un colpo d'arco, guidato con lo sguardo, che li accenda tutti. Borghi riaccesi: ${k} su 6.` : !F.frecciaDono ? 'Zelmira aspetta al suo lampione, a nord-est.' : `Piove di nuovo, dove deve. Stelle: ${n} su 18. Lampioni accesi in tutto: ${D.luci || 0}.`)); }
    if (F.drago) { const n = this.game.drago.stelle, k = this.game.drago.prossimo, D = this.game.save.drago || {}; side.push(q(F.dragoFine && F.dragoDono ? 'done' : 'on', 'Il Drago e le Stelle Spente', !F.dragoFine ? 'Tizzo ha freddo, non ricorda niente, e di notte guarda in su. Ogni notte c\'è una stella in meno. Insieme si può volare fin lì, e svegliarle a tempo di musica.' : !F.dragoDono ? 'Sulla sabbia bruciata, a ovest, ogni tanto scende una luce.' : 'Le costellazioni sono di nuovo al loro posto, sopra la valle. Nelle notti serene si vedono correre ferme.', `<small>Notte ${Math.min(k + 1, 5)} su 5 · stelle ${n} su 15${D.libere ? ` · stelline svegliate: ${D.libere}` : ''}</small>`)); }
    if (F.fila) { const n = this.game.fila.stelle, k = this.game.fila.prossima; side.push(q(F.filaFine && F.filaDono ? 'done' : 'on', 'La Lunga Fila', !F.filaFine ? 'Nella tessera gigante a sud-ovest del borgo c\'è una fila che aspetta da trent\'anni.' : !F.filaDono ? 'Scaglia ha qualcosa per te.' : 'Ogni sera si rialza. Ogni mattina qualcuno sceglie da che parte cominciare.', `<small>Stanze ${k} su 6 · stelle ${n} su 18</small>`)); }
    if (F.mazzo) { const D = S.mazzo || {}, n = Object.keys(D.v || {}).length, c = (D.col || []).length || 12; side.push(q(F.mazzoFine && F.mazzoDono ? 'done' : 'on', 'Il Mazzo dei Venti', !F.mazzoFine ? (n < 7 ? 'In cima al mulino di Ada si gioca a carte col vento. Chi batti ti regala il suo ritratto.' : 'Resta solo Ada, con il mazzo buono.') : !F.mazzoDono ? 'Ada ha qualcosa per te.' : 'Trentasei ritratti, e uno che non sta mai fermo.', `<small>Battuti ${n} su 8 · carte ${c} su 37</small>`)); }
    if (F.stormo) { const D = S.stormo || {}, st = D.st || {}, n = Object.keys(st).length, s = Object.values(st).reduce((a, b) => a + b, 0), c = Object.keys(D.tutte || {}).length; side.push(q(F.stormoFine && F.stormoDono ? 'done' : 'on', 'La Grande Traversata', !F.stormoFine ? (n < 3 ? 'Vetta, la vecchia gru, non vede più. Dalla sua groppa le fai da occhi, e richiami lo stormo disperso.' : 'Manca l\'ultima notte, sopra le nuvole.') : !F.stormoDono ? 'Vetta e Stecco ti aspettano vicino al lago.' : 'Lo stormo è a casa. Adesso davanti ci vola Stecco.', `<small>Tappe ${n} su 4 · stelle ${s} su 12 · stormo al completo ${c} su 4</small>`)); }
    if (F.traslochi) { const D = S.traslochi || {}, st = D.st || {}, n = Object.keys(st).length, s = Object.values(st).reduce((a, b) => a + b, 0), c = Object.keys(D.cuori || {}).length; side.push(q(F.traslochiFine && F.traslochiDono ? 'done' : 'on', 'Le Cinque Case', !F.traslochiFine ? (n < 4 ? 'Nel guscio di Sor Paguro, a sud-est del borgo, ci sono cinque case della stessa persona. Ogni cosa al suo posto canta.' : 'Manca l\'ultima casa. Ha il tetto blu.') : !F.traslochiDono ? 'Sor Paguro ha qualcosa per te, da parte della Maestra.' : 'Le cose sono a posto. Qualcuna aspettava accanto alla porta.', `<small>Case ${n} su 5 · stelle ${s} su 15 · posti del cuore ${c} su 5</small>`)); }
    if (F.cuscini) { const D = S.cuscini || {}, st = D.st || {}, n = Object.keys(st).length, s = Object.values(st).reduce((a, b) => a + b, 0); side.push(q(F.cusciniFine && F.cusciniDono ? 'done' : 'on', 'Il Gran Torneo dei Cuscini', !F.cusciniFine ? (n < 5 ? 'Alla colombaia di Zia Piumina, a ovest del borgo, c\'è chi non dorme da settimane. Si fa a cuscinate, e chi perde dorme.' : 'Dormono tutti e cinque. Resta in piedi solo chi tiene accesa la lampada, da quarant\'anni.') : !F.cusciniDono ? 'Zia Piumina ha dormito. Ha qualcosa per te, alla colombaia a ovest del borgo.' : 'Il materasso è sempre lì, e la lampada ha i suoi turni. Una notte tocca anche a te.', `<small>A nanna ${n} su 6 · stelle ${s} su 18${D.inf ? ` · notte in bianco: ${D.inf}` : ''}</small>`)); }
    if (F.seta) { const D = S.seta || {}, st = D.st || {}, n = Object.keys(st).length, s = Object.values(st).reduce((a, b) => a + b, 0); side.push(q(F.setaFine && F.setaDono ? 'done' : 'on', 'La Via della Seta', !F.setaFine ? (n < 5 ? 'Il baco Bigatto ha invitato tutti a una festa e si è scordato la strada. Si srotola insieme, dall\'arco dei tappeti accanto alla piazza.' : 'La strada è finita. Al caravanserraglio, in fondo, aspettano solo Arin.') : !F.setaDono ? 'La festa è riuscita. Bigatto ha qualcosa per te, all\'arco dei tappeti a sud del borgo.' : 'Il caravanserraglio non chiude mai. Sul telaio c\'è un quadro per ogni mondo.', `<small>Tappe ${n} su 5 · stelle ${s} su 15${D.detto ? ` · saluti ${Object.keys(D.detto).length} su 50` : ''}</small>`)); }
    if (F.alba) { const D = S.alba || {}; side.push(q(F.albaFine && F.albaDono ? 'done' : 'on', 'Chi ha rubato l\'Alba', !F.albaFine ? 'Alla Locanda dell\'Ultima Stella, una nuvola più su, sono le cinque e cinquantacinque da ieri. L\'ispettrice Bubbola aspetta al montacarichi, a est del borgo.' : !F.albaDono ? 'Il caso è chiuso. L\'ispettrice Bubbola ha qualcosa per te, al montacarichi a est del borgo.' : 'L\'Alba cena alla locanda ogni sera. E ogni sera sparisce qualcosa di piccolo: l\'ispettrice ha sempre un caso pronto.', `<small>${!F.albaFine ? `Prove ${(D.prove || []).length} su 10 · confessioni ${(D.conf || []).length} su 6` : `Caso dell'Alba: ${D.st || 0} stelle su 3 · casi piccoli: ${D.piccoli || 0} · di fila: ${D.best || 0}`}</small>`)); }
    if (F.tasca) { const D = S.tasca || {}, n = Object.values(D.st || {}).reduce((a, b) => a + b, 0); side.push(q(F.tascaFine && F.tascaDono ? 'done' : 'on', 'La Valle in Tasca', !F.tascaFine ? 'Il geometra Tasso costruisce valli su misura per chi ha perso la sua, in uno studio dentro una valigia, a sud-ovest del borgo.' : !F.tascaDono ? 'Il geometra ha disfatto le valigie. Ha qualcosa per te, a sud-ovest del borgo.' : 'Il geometra abita qui, adesso. La valigia resta aperta: c\'è sempre un foglio steso.', `<small>Stelle: ${n} su 15${D.best ? ` · valle senza fine: ${D.best} punti` : ''}</small>`)); }
    if (F.golf) { const D = S.golf || {}, n = Object.values(D.st || {}).reduce((a, b) => a + b, 0); side.push(q(F.golfFine && F.golfDono ? 'done' : 'on', 'Le Nove Buche', !F.golfFine ? 'Pertugio, il nipote della Talpona, ha messo una bandiera in ogni buca che ha scavato, a ovest del borgo. Una è occupata.' : !F.golfDono ? 'La zia si è svegliata. Pertugio ha qualcosa per te, sul prato a ovest.' : 'La zia viene tutte le sere, con la sedia. Il campo è sempre aperto.', `<small>Stelle: ${n} su 27${D.giro ? ` · giro: ${D.giro} colpi` : ''}</small>`)); }
    if (F.cena) { const D = S.cena || {}, n = Object.values(D.st || {}).reduce((a, b) => a + b, 0); side.push(q(F.cenaFine && F.cenaDono ? 'done' : 'on', 'La Cena dei Cattivi', !F.cenaFine ? 'All\'Osteria degli Sconfitti mangia chi ha perso contro di te. Cinque cene, fino a San Silvestro.' : !F.cenaDono ? 'La sedia vuota non è più vuota. Bàrtola ti cerca, davanti all\'osteria.' : 'La sala è piena. Il giovedì viene anche Morvath.', `<small>Stelle: ${n} su 15${D.inf ? ` · cenone: ${D.inf} punti` : ''}</small>`)); }
    if (F.guardia) { const D = S.guardia || {}, n = Object.values(D.st || {}).reduce((a, b) => a + b, 0); side.push(q(F.guardiaFine && F.guardiaDono ? 'done' : 'on', 'La Guardia dei Sogni', !F.guardiaFine ? 'Pia non dorme: domani apre la scuola. Capitan Toppa difende il letto con i giocattoli, quattro notti di fila.' : !F.guardiaDono ? 'Domani è arrivato, in orario e senza far paura. Capitan Toppa ti cerca, al guanciale.' : 'Pia dorme come un sasso. Domani, adesso, bussa.', `<small>Stelle: ${n} su 12${D.inf ? ` · notte infinita: ondata ${D.inf}` : ''}</small>`)); }
    if (F.flipper) { const D = S.flipper || {}, n = Object.keys(D.fatti || {}).length; side.push(q(F.flipperFine && F.flipperDono ? 'done' : 'on', 'Il Flipper del Temporale', !F.flipperFine ? 'Nel flipper di Zia Saetta c\'è chiuso un temporale vero. Bisogna fargli fare i suoi cinque tempi, poi affrontarlo sul tavolo.' : !F.flipperDono ? 'Il Temporale è libero, e molto più leggero. Zia Saetta ha qualcosa per te.' : 'Il Temporale fa gocce piccole sopra gli ombrelli di Zia Saetta.', `<small>${F.flipperFine ? '' : `Tempi accesi: ${n} su 5`}${D.best ? `${F.flipperFine ? '' : ' · '}primato: ${String(D.best).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}` : ''}</small>`)); }
    if (F.lancetta) { const D = S.minuto || {}, n = Object.keys(D.carte || {}).length; side.push(q(F.minutoFine && F.minutoDono ? 'done' : 'on', 'L\'Ultimo Minuto', !F.minutoFine ? 'Nella palla di neve sulla panchina c\'è un ballo che non arriva mai a mezzanotte. Con l\'orologio di Rintocco si riavvolge il minuto, e si sposta quello che serve.' : !F.minutoDono ? 'La mezzanotte è arrivata. Rintocco ha qualcosa per te, alla panchina.' : 'Nella palla di neve è un anno nuovo.', `<small>Cartoline del minuto: ${n} su 12${D.best ? ` · record: ${D.best} mosse` : ''}</small>`)); }
    if (F.fotocamera) { const D = S.timidi || {}, n = Object.keys(D.q || {}).length; side.push(q(F.timidiFine && F.timidiDono ? 'done' : 'on', 'Il Fiume dei Timidi', !F.timidiFine ? 'Posa fotografa da quarant\'anni creature che se ne sono appena andate. Dal suo guscio di noce, sulla riva sud del fiume, si scende dove abitano i Timidi.' : !F.timidiDono ? 'Nella foto ci sono tutti. Posa ha qualcosa per te, sulla riva.' : 'La foto di gruppo è appesa in mezzo. Non è scappato nessuno.', `<small>${n} Timidi su 10${D.rec ? ` · record in gara ${String(D.rec).replace(/\B(?=(\d{3})+$)/g, '.')}` : ''}</small>`)); }
    if (F.cucchiaio) { const D = S.torta || {}, t = D.rec ? `${Math.floor(D.rec / 60)}:${String(Math.floor(D.rec % 60)).padStart(2, '0')}` : ''; side.push(q(F.tortaFine && F.tortaDono ? 'done' : 'on', 'Il Compleanno del Gigante', !F.tortaFine ? 'Sotto la campana d\'argento dello Chef Bignè c\'è una torta grande come una collina. È cresciuta sopra le sue sette candeline, e sopra cinque topi pasticceri. Si scava dove si vuole.' : !F.tortaDono ? 'Il Gigante ha detto «buona». Lo Chef Bignè ha qualcosa per te.' : 'Una fetta sola, ma da gigante. Lo Chef ha incorniciato la parola.', `<small>${F.tortaFine ? (t ? `sette candeline in ${t}` : 'la prova a tempo è aperta') : `candeline ${Object.keys(D.c || {}).length}/7 · topi ${Object.keys(D.t || {}).length}/5`}${D.fetta ? ` · mangiata al massimo il ${String(D.fetta).replace('.', ',')}%` : ''}</small>`)); }
    if (F.diapason) { const D = S.grotta || {}, t = D.rec ? `${Math.floor(D.rec / 60)}:${String(Math.floor(D.rec % 60)).padStart(2, '0')}` : ''; side.push(q(F.grottaFine && F.grottaDono ? 'done' : 'on', 'La Grotta che Ascolta', !F.grottaFine ? 'Nel bosco a nord-ovest, dietro una pozza, Olmo ha prestato il suo diapason. Sotto la valle non c\'è luce: si vede solo dove arriva il suono. Nottola cerca i suoi cinque piccoli.' : !F.grottaDono ? 'Cinque voci, un accordo, e un volo. Olmo ha qualcosa da darti.' : 'Nel nido, adesso, ci sono sei conche.', `<small>${F.grottaFine ? (t ? `tutti a casa in ${t}` : 'la prova a tempo è aperta') : `piccoli nel nido ${Object.keys(D.p || {}).length}/5`}${D.volo ? ` · anelli in volo ${D.volo}/24` : ''}</small>`)); }
    if (F.campanello) { const D = S.vicolo || {}, t = D.rec ? `${Math.floor(D.rec / 60)}:${String(Math.floor(D.rec % 60)).padStart(2, '0')}` : ''; side.push(q(F.vicoloFine && F.vicoloDono ? 'done' : 'on', 'Nove Vite', !F.vicoloFine ? 'Nel borgo, accanto a un archetto alto quanto un gatto, Don Baffone presta il suo campanello. Di là, tre vicini non si parlano da vent\'anni.' : !F.vicoloDono ? 'A tavola in tre. Don Baffone vuole raccontarti com\'è andata.' : 'I gatti non fanno dispetti. Fanno incontri.', `<small>${F.vicoloFine ? (t ? `la notte intera in ${t}` : 'la notte a tempo è aperta') : `dispetti ${Object.keys(D.f || {}).length}/9`} · gatti salutati ${Object.keys(D.s || {}).length}/5</small>`)); }
    if (F.compasso) { const D = S.palazzo || {}, t = D.rec ? `${Math.floor(D.rec / 60)}:${String(Math.floor(D.rec % 60)).padStart(2, '0')}` : ''; side.push(q(F.palazzoFine && F.palazzoDono ? 'done' : 'on', 'Il Palazzo che Mente', !F.palazzoFine ? 'A ovest, oltre il mulino, un disegno grande come una casa. Compasso e Squadra non si parlano da cent\'anni, e qualcuno lo sta cancellando.' : !F.palazzoDono ? 'La lanterna è accesa. Compasso ti aspetta davanti al disegno.' : 'Era un cerchio. Era un rettangolo. Era una lanterna.', `<small>${F.palazzoFine ? (t ? `giro dei sei palazzi ${t}` : 'il giro a tempo è aperto') : `palazzi ${Math.min(6, D.p || 0)}/6`}</small>`)); }
    if (F.filo) { const D = S.sospeso || {}, n = (D.tesi || []).length, t = D.rec ? `${Math.floor(D.rec / 60)}:${String(Math.floor(D.rec % 60)).padStart(2, '0')}` : ''; side.push(q(F.sospesoFine && F.sospesoDono ? 'done' : 'on', 'Il Bosco Sospeso', !F.sospesoFine ? 'Tra il mulino e il bosco scende un filo dal cielo. In cima, un bosco appeso: nonna Filò cerca due braccia da altalena per ritendere sei fili che qualcuno, di notte, taglia.' : !F.sospesoDono ? 'Tenaglia vola. Filò ti aspetta sotto il filo.' : 'I sei fili suonano, e Tenaglia dorme in un\'amaca.', `<small>${F.sospesoFine ? (t ? `giro dei sei fili ${t} · ` : '') : `fili tesi ${n}/6 · `}gocce di rugiada ${(D.presi || []).length}/433</small>`)); }
    if (F.bernarda) side.push(q(F.discesaFine && F.discesaDono ? 'done' : 'on', 'La Grande Discesa', !F.discesaFine ? 'Bernarda, il cane della posta, ha una zampa fasciata. A nord del borgo c\'è la sua cabina rossa: porta su, e poi si scende con la tavola. Otto lettere per otto rifugi, da lanciare al volo. E una nona, che nessuno sa dove consegnare.' : !F.discesaDono ? 'La Valanga ha imparato a scendere piano. Bernarda ti aspetta alla cassetta rossa.' : `Record della discesa libera: ${Math.round(S.discesa?.rec || 0).toLocaleString('it-IT')} punti. Lettere in una sola discesa: ${S.discesa?.otto || 0} di 8.`));
    if (F.brugola) side.push(q(F.officinaFine && F.officinaDono ? 'done' : 'on', 'L\'Officina delle Baracche', !F.officinaFine ? `Oltre il mulino, Zia Brugola butta in un tubo tutto quello che non funziona. In fondo c\'è una collina: costruisci una baracca, pezzo per pezzo, e portala da una bandiera all\'altra. Tappa ${1 + (S.officina?.tappa || 0)} di 6.` : !F.officinaDono ? 'Ferrovecchio ha di nuovo la carica. Zia Brugola ti aspetta alla bottega oltre il mulino.' : `Viti d\'oro: ${Object.keys(S.officina?.viti || {}).length} di 18.${S.officina?.rec ? ` Tutta la collina in ${Math.floor(S.officina.rec / 60)}:${String(Math.floor(S.officina.rec % 60)).padStart(2, '0')}.` : ''} Un ditone, dal tubo, saluta chi passa.`));
    if (F.toppa) side.push(q(F.lanaFine && F.lanaDono ? 'done' : 'on', 'Il Paese di Lana', !F.lanaFine ? `Nel cesto da cucito a ovest del borgo c\'è un paese fatto a maglia, rimasto senza Luna. Fai rotolare l\'ultimo pezzetto di gomitolo finché torna grande come una luna. Tappe: ${Math.min(4, S.lana?.tappa || 0)} di 4.` : !F.lanaDono ? 'C\'è di nuovo una luna, nel cesto. Toppa ti aspetta lì accanto, con qualcosa di cucito.' : `Specie arrotolate: ${Object.keys(S.lana?.visti || {}).length}.${S.lana?.rec ? ` La Luna più veloce: ${Math.floor(S.lana.rec / 60)}:${String(Math.floor(S.lana.rec % 60)).padStart(2, '0')}.` : ''} Polpetta fa le fusa accanto al cesto.`));
    if (F.cocciuta) side.push(q(F.ghiandeFine && F.ghiandeDono ? 'done' : 'on', 'Il Popolo delle Ghiande', !F.ghiandeFine ? `Una grande ghianda con la porta, a sud-ovest del borgo, dà su un bosco dove è sempre autunno. Nonna Quercia ha perso le sue tre gocce d\'ambra. Trovate: ${Object.keys(S.ghiande?.gocce || {}).length} di 3.` : !F.ghiandeDono ? 'Cocciuta ha messo le radici. Alla grande ghianda c\'è un regalo, un po\' bavoso.' : 'Il Grufolone russa, l\'alberello cresce, e le ghiande ti aspettano ogni volta che vuoi fischiare.'));
    if (F.ambrogio) side.push(q(F.hotelFine && F.hotelDono ? 'done' : 'on', 'Il Grand Hotel Penombra', !F.hotelFine ? `Una porta girevole nel prato a nord del borgo dà su un albergo di fantasmi che non possono partire: manca il conto. Luci accese: ${Object.keys(S.hotel?.luci || {}).length} di 10.` : !F.hotelDono ? 'Sono partiti tutti, all\'alba. Ambrogio ha qualcosa per te, alla porta girevole.' : `Le stanze sono rifatte e le luci accese. Cartoline trovate: ${(S.hotel?.cartoline || []).length} di 6.`));
    if (F.ruzzola) side.push(q(F.zuccheFine && F.ruzzolaDono ? 'done' : 'on', 'Il Gran Premio delle Zucche', !F.zuccheFine ? `Alla rimessa oltre il mulino si corre dentro gli ortaggi. Bisogna arrivare davanti a Lampo, la lumaca. Piste dove è successo: ${this.game.zucche.davanti} di 3.` : !F.ruzzolaDono ? 'Lampo è passato alla rimessa, a piedi. Ruzzola ha qualcosa per te.' : 'La Coppa della Zucca d\'Oro è tua. Lampo si ferma a guardare il panorama.'));
    if (F.palpebra) side.push(q(F.occhioFine && F.occhioDono ? 'done' : 'on', 'Il Museo del Colpo d\'Occhio', !F.occhioFine ? `Su un tavolo oltre il fiume, sulla via delle rovine, c'è il più piccolo museo del mondo. Sale attraversate: ${S.occhio?.sala || 0} di 4.` : !F.occhioDono ? 'Magnifico sta su una mensola, accanto a una mela. Palpebra aspetta vicino al tavolo.' : `Magnifico fa le visite guidate. Stelline: ${(S.occhio?.stelle || []).length} di 5.`));
    if (F.girandola) side.push(q(F.giostreFine && F.girandolaDono ? 'done' : 'on', 'Il Luna Park spento', !F.giostreFine ? `Nei prati a sud del borgo c'è un Luna Park al buio. Lampadine maestre riaccese: ${Object.values(S.giostre?.acc || {}).filter(Boolean).length} di 4.` : !F.girandolaDono ? 'Le luci sono tornate, e la gente pure. Girandola aspetta al cancello.' : `La Grande Ruota gira. Gettoni: ${(S.giostre?.gett || []).length} di 16. Record: talpe ${S.giostre?.rec?.talpe || 0} punti, autoscontri ${S.giostre?.rec?.auto || '-'} secondi, Bruco ${S.giostre?.rec?.russe || 0} lampadine.`));
    if (F.celeste) side.push(q(F.organoFine && F.celesteDono ? 'done' : 'on', 'Il Grande Organo', !F.organoFine ? 'Il vento della valle è stonato. Nei prati a est, dentro la canna più grande, qualcuno tiene il tempo sbagliato.' : !F.celesteDono ? 'L\'organo ha ritrovato il ritmo, anzi uno nuovo. Celeste aspetta vicino alle canne.' : `Il Contrattempo suona la batteria, e le foglie dondolano. Note d\'oro: ${(S.organo?.note || []).length} di 24.`));
    if (F.adele) { const O = Object.values(S.treno?.og || {}), n = O.filter((v) => v === 2).length; side.push(q(F.trenoFine && F.adeleDono && n === 4 ? 'done' : 'on', 'Il Treno delle Cose Perdute', !F.trenoFine ? 'Il treno di Adele non si ferma mai: dietro l\'ultimo vagone c\'è la Dimenticanza. In testa c\'è un forno che brucia ricordi.' : !F.adeleDono ? 'I vagoni sono tornati tutti. Adele aspetta alla fermata nei prati.' : n < 4 ? `Quattro oggetti da riportare a chi li ha persi: Marta, Gino, Bruno e Pia. Restituiti: ${n} di 4.` : 'Il fanale di coda è acceso, e nessuno resta indietro.')); }
    if (F.iride) { const n = this.game.tela.nPig; side.push(q(F.telaFine && F.irideDono ? 'done' : 'on', 'La Tela Bianca', !F.telaFine ? `Iride ha tolto dal suo quadro tutto quello che non andava, e non è rimasto niente. Colori ritrovati: ${n} di 3.` : F.irideDono ? 'Il quadro è finito, nuvola storta compresa. Il Dubbio adesso sta su una spalla.' : 'Il quadro ha di nuovo tutti i suoi colori. Iride aspetta davanti al cavalletto.')); }
    if (F.ersilia) { const G = this.game.lune; side.push(q(F.luneFine && F.ersiliaDono ? 'done' : 'on', 'L\'Orto delle Lune', !F.luneFine ? `Ersilia coltiva lune, e i tarli gliele mangiano dal di dentro. Semi di Luce raccolti: ${G.nSemi} di 5.` : F.ersiliaDono ? 'Il Re Tarlo aveva solo fame di luce. Adesso è una falena, e di notte passa sopra la valle.' : 'Le lune sono mature. Ersilia aspetta vicino alla scaletta, nella valle.')); }
    if (F.nives) { const G = this.game.gigante; side.push(q(F.giganteFine && F.capreNives ? 'done' : 'on', 'Il gigante che cammina nel sonno', !F.giganteFine ? `La collina di Nives si è alzata e cammina sopra le nuvole. Tre chiodi neri gli danno gli incubi: ${G.nCh} di 3 tolti.` : F.capreNives ? 'Crinale si è seduto dove si vedono le finestre del borgo. Le capre salgono ogni mattina.' : `Crinale è sveglio. Le capre di Nives sono ancora in giro lassù: ${G.nCap} di 5.`)); }
    if (F.fosco) { const n = this.game.teatro.n; side.push(q(F.teatroFine && F.stelleTeatro ? 'done' : 'on', 'Il Teatro delle Ombre', !F.teatro ? 'L\'ombra di Fosco, il burattinaio, è scappata dietro il telo. Il teatrino è in mezzo al borgo.' : !F.teatroFine ? 'Tre atti e un palco nudo. Sposta le lanterne: le ombre delle cose vicine alla luce diventano enormi.' : F.stelleTeatro ? 'Adesso, alla fine, si inchinano in due.' : n >= 15 ? 'Hai tutte le stelle di carta. Portale a Fosco.' : 'L\'ombra è tornata a casa. Dietro il telo ci sono ancora delle stelle di carta.', bar(n, 15) + `<small>stelle di carta ${n}/15</small>`)); }
    if (F.ottavia) { const B = this.game.libro, D = B.D, st = [0, 1, 2, 3, 4].filter((i) => D.st[i]).length, w = Object.keys(D.w).length; side.push(q(F.libroFine && w === 3 ? 'done' : 'on', 'Il Libro delle Parole', !F.libro ? 'Ottavia, la cantastorie, ha un libro le cui parole si sono scollate. Il carretto è a sud del borgo.' : !F.libroFine ? 'Quello che la frase dice, succede. Sposta le parole, trova il timbro di ogni pagina e arriva in fondo.' : !F.parole ? 'Il libro ha un finale. Raccontalo a Ottavia.' : w < 3 ? 'Tre pietre della valle portano scritta una frase. Con l\'Astuccio delle Parole puoi cambiarne la fine.' : 'Il masso, il fiore e lo spaventapasseri hanno la frase che meritavano.', bar(F.libroFine ? w : st, F.libroFine ? 3 : 5) + `<small>${F.libroFine ? `frasi di pietra ${w}/3` : `timbri ${st}/5`}</small>`)); }
    if (F.tredici || F.ora) { const O = this.game.ora, n = O.got, so = [0, 1, 2].filter((i) => F['soglia' + i]).length; side.push(q(F.oraFine && n >= 12 && so === 3 ? 'done' : 'on', 'L\'Ora Zero', !F.ora ? 'La torre ha battuto tredici colpi. Stanotte c\'è luce sotto la porta.' : !S.items.cipolla ? 'Dentro la torre c\'è un orologio molto più grande della torre. Un topolino ti sta aspettando.' : !F.cucu ? 'Qualcuno, in cima, tiene chiusa l\'ultima ora della notte. Sali.' : !F.oraFine ? 'Il Cucù ti deve una canzone: esci dalla torre.' : so < 3 ? 'Il Cucù canta le ore dalla torre. Nella valle, tre soglie cadute aspettano la Cipolla: due ai lati della piana, una oltre il borgo.' : 'Il Cucù canta le ore dalla torre, e le tre soglie sono di nuovo in piedi.', S.items.cipolla ? bar(n, 12) + `<small>minuti perduti ${n}/12</small>` : '')); }
    if (F.airone) { const n = S.tec || 0, K = this.game.tipKeys(), M = this.game.maestro; side.push(q(F.aironeFine ? 'done' : 'on', 'La Via dell\'Airone', F.aironeFine ? 'Il Maestro ha detto «bene». Pesca ancora sulla spiaggia, se hai voglia di un altro duello.' : !M.ripe ? 'Il Maestro aspetta al Lago Specchio, ma prima vuole che tu finisca quello che hai cominciato nella Selva.' : `Il Maestro Airone ti aspetta ${WHERE[Math.min(4, n)]}.`, bar(n, 5) + (n ? `<ul class="qlist">${TECNICHE.slice(0, n).map((t) => `<li class="ok">✓ <b>${t.name}</b> · ${t.key(K)}<br>${t.how}</li>`).join('')}</ul>` : ''))); }
    if (F.ending) { const B = S.borgo || { done: {}, stars: {} }, n = Object.keys(B.done).length, st = Object.keys(B.stars).length, on = B.on && { forno: 'il forno', serra: 'la serra', torre: 'la torre', osservatorio: 'l\'osservatorio' }[B.on]; side.push(!F.cirillo ? q('new', '???', 'In piazza qualcuno ha montato un tavolo pieno di progetti.') : q(F.statua ? 'done' : 'on', 'Il borgo che cresce', F.statua ? 'Forno, serra, torre e osservatorio. E un angolo di piazza in bronzo.' : on ? `Il cantiere è al lavoro: ${on}. ${this.game.borgo.ready ? 'È tutto pronto, Mastro Cirillo ti aspetta.' : 'Ci vuole un po\' di tempo, o una dormita.'}` : n === 4 ? 'Mastro Cirillo ti aspetta al suo tavolo, in piazza.' : 'Scegli con Mastro Cirillo la prossima opera. Un cantiere alla volta.', F.statua ? '' : bar(n, 4) + `<small>${n}/4 opere</small>`)); if (B.done.osservatorio) side.push(q(F.stelle ? 'done' : 'on', 'Le sei costellazioni', F.stelle ? 'Adesso brillano nel cielo della valle, ogni notte serena.' : 'Di notte, dal telescopio di Elpidio, unisci le stelle come nei disegni del taccuino.', bar(st, 6))); }
    if (F.ending) { const n = frostN(F), P = [0, 1, 2].map((i) => F['frost' + i] ? SONGS.snow.notes.slice(i * 2, i * 2 + 2).map((v) => v + 1).join(' ') : '· ·').join(' &nbsp; '), md = F.iceMedal ? ' · ' + ['', 'bronzo', 'argento', 'oro'][F.iceMedal] : '';
      side.push(F.snowman ? q('done', 'La prima neve', 'Brinetto fa la guardia al villaggio finché dura la neve. Sul lago ghiacciato aspetta un fiocco d\'oro.', S.iceBest ? `<small>miglior valzer ${S.iceBest.toFixed(1).replace('.', ',')} s${md}</small>` : '')
        : F.snowQuest ? q('on', 'La prima neve', !S.songs.snow ? 'Tre bucaneve di ghiaccio ricordano due note ciascuno. Insieme fanno il Canto della Neve.' : !F.snowSeen ? 'Suona il Canto della Neve all\'aperto.' : F.manQuest ? 'Fai rotolare tre palle di neve, una grande, una media e una piccola, fino al cerchio di Pia.' : 'Nevica! Corri da Pia, al villaggio.', S.songs.snow ? '' : bar(n, 3) + `<small>note: ${P}</small><ul class="qlist">${FROST_HINTS.map((h, i) => `<li class="${F['frost' + i] ? 'ok' : ''}">${F['frost' + i] ? '✓ ' : ''}${h}</li>`).join('')}</ul>`)
        : q('new', '???', 'Pia ha una domanda strana sull\'inverno.'));
      if (F.snowSeen) side.push(F.springSeen ? q('done', 'Le quattro stagioni', 'La valle cambia vestito quando vuoi tu. Suona di nuovo un canto per mandare a casa la sua stagione.') : q('on', 'Le quattro stagioni', !S.songs.leaves ? (F.leafMet ? 'La foglia rossa scappa di posto in posto e a ogni fermata lascia cadere una nota. Seguila.' : 'Se c\'è un canto per l\'inverno, ce ne saranno altri. Al borgo qualcuno ha visto una foglia rossa che non si posa mai.') : !F.autumnSeen ? 'Suona il Canto delle Foglie all\'aperto.' : !S.songs.bloom ? 'Sulla riva, tra il borgo e il Lago Specchio, cinque boccioli cantano nel sonno. Ripeti quello che cantano.' : 'Suona il Canto dei Boccioli all\'aperto.', S.songs.leaves ? '' : bar(F.leafAt || 0, 6))); }
    if (F.ending) { const B = (S.dream && S.dream.best) || {}, n = Object.keys(B).length; side.push(B.trio ? q('done', 'Il Sogno dei Custodi', 'Hai vinto i tre sogni di fila. Il Manto dei Custodi è tuo.', `<small>record ${fmt(B.trio)}</small>`) : F.dreamMet ? q('on', 'Il Sogno dei Custodi', 'Dormi sotto l\'Albero Madre e sfida ancora i Custodi. Ogni sogno vinto lascia un mantello.', bar(n, 4) + `<small>${n}/4 sogni vinti</small>`) : q('new', '???', 'L\'erba sotto l\'Albero Madre in fiore invita a dormire.')); }
    const hp = S.heartPieces || 0, songs = Object.keys(SONGS).filter((k) => S.songs[k]).length, songN = Object.keys(SONGS).length;
    const col = [q(hp >= HEART_TOTAL ? 'done' : 'on', 'Frammenti di cuore', 'Sparsi per la valle, nascosti o in premio. Ogni quattro, un cuore in più.', bar(hp, HEART_TOTAL) + `<small>${hp}/${HEART_TOTAL} trovati</small>`),
      q(songs >= songN ? 'done' : 'on', 'Melodie del flauto', 'Antiche canzoni incise nella pietra della valle.', bar(songs, songN) + `<small>${songs}/${songN} imparate</small>`)];
    if (F.inDue) { const D = this.game.duo.S; col.push(q('on', 'In due', 'Quello che Scintilla ha fatto per Arin finora.', `<small>${D.raccolte} oggetti raccolti · ${D.lampi} nemici abbagliati · ${D.frecce} frecce accese · ${D.cuori} cuori donati · ${D.salvi} ${D.salvi === 1 ? 'volta' : 'volte'} Arin di nuovo in piedi</small>`)); }
    const done = side.filter((h) => h.includes('q done')).length;
    return `<h3 class="cz kbh">Storia</h3><div class="quests">${out.join('')}</div>
      <h3 class="cz kbh">Missioni secondarie <small>${done}/${side.length}</small></h3><div class="quests">${side.join('')}</div>
      <h3 class="cz kbh">Collezione</h3><div class="quests">${col.join('')}</div>`;
  }
  controlsHTML() {
    if (this.game.touch) {
      const t = [['Muoviti', 'Joystick: tocca e trascina nella metà sinistra'], ['Corri', 'Spingi il joystick fino al bordo'], ['Telecamera', 'Trascina nella metà destra'], ['Spada / combo', 'Pulsante Spada'], ['Fendente rotante', 'Tieni premuto Spada'], ['Scudo', 'Tieni premuto Scudo'], ['Capriola', 'Pulsante Capriola'], ['Aggancia bersaglio', 'Pulsante Mira'], ['Parla / interagisci', 'Pulsante Parla (si illumina vicino a persone e oggetti)'], ['Arco', 'Arco, trascina per mirare, Scocca per tirare'], ['Flauto', 'Flauto, poi tocca le cinque note'], ['Pausa', 'Pulsante in alto a destra']];
      return `<div class="grid2">${t.map(([a, b]) => `<div class="ctl"><span>${a}</span><span>${b}</span></div>`).join('')}</div>`;
    }
    const K = (c) => `<kbd>${this.game.input.label(c)}</kbd>`;
    const rows = [
      ['Muoviti', K('KeyW') + K('KeyA') + K('KeyS') + K('KeyD')], ['Corri', K('ShiftLeft')], ['Telecamera', 'Mouse · frecce · rotellina'],
      ['Spada / combo', `<kbd>Clic sx</kbd> o ${K('KeyJ')}`], ['Fendente rotante', 'Tieni premuto <kbd>Clic sx</kbd>'], ['Scudo', `<kbd>Clic dx</kbd> o ${K('KeyK')}`],
      ['Capriola / schivata', K('Space')], ['Aggancia bersaglio', `${K('KeyQ')} · ${K('Tab')} cambia`], ['Interagisci / parla', K('KeyE')],
      ['Arco (mira)', `${K('KeyR')}, poi <kbd>Clic sx</kbd>`], ['Flauto', `${K('KeyF')}, note ${NOTE_KEYS.map(K).join('')}`], ['Pozione', K('KeyH')], ['Cannocchiale', K('KeyC')], ['Rampino', K('KeyT')],
      ['Mappa / pausa', `<kbd>Esc</kbd> o ${K('KeyP')}`],
    ];
    const ps = this.game.gamepad?.style === 'ps', f = (x, p) => `<kbd class="pb">${ps ? p : x}</kbd>`, k = (t) => `<kbd>${t}</kbd>`;
    const pad = [
      ['Muoviti / corri', `Levetta sinistra · premila (${k('L3')}) o spingila a fondo per correre`], ['Telecamera', `Levetta destra · ${k('R3')} aggancia`],
      ['Spada / combo', `${f('X', '□')} · tieni premuto per il fendente rotante`], ['Scudo', `${k(ps ? 'R1' : 'RB')} o ${k(ps ? 'L2' : 'LT')}`],
      ['Capriola', f('B', '○')], ['Interagisci / parla', `${f('A', '✕')} (vicino a persone e oggetti, altrimenti capriola)`],
      ['Aggancia bersaglio', `${k(ps ? 'L1' : 'LB')} · ${k('◀')}${k('▶')} cambia`], ['Arco', `${f('Y', '△')} per mirare, ${k(ps ? 'R2' : 'RT')} per scoccare`],
      ['Flauto', `${k('▲')}, note ${f('A', '✕')}${f('X', '□')}${f('Y', '△')}${f('B', '○')}${k(ps ? 'R1' : 'RB')}`], ['Pozione', k('▼')],
      ['Pausa / mappa', `${k(ps ? 'Options' : 'Start')} · ${k(ps ? 'Share' : 'View')} apre la mappa`], ['Nei menu', `Croce o levetta, ${f('A', '✕')} conferma, ${f('B', '○')} indietro, ${k(ps ? 'L1' : 'LB')}${k(ps ? 'R1' : 'RB')} cambia scheda`],
    ];
    const grid = (r) => `<div class="grid2">${r.map(([a, b]) => `<div class="ctl"><span>${a}</span><span>${b}</span></div>`).join('')}</div>`;
    const duo = '<h3 class="cz" style="margin:18px 0 10px;color:var(--gold)">In due: Scintilla</h3>' + grid(this.game.duo.righe());
    const padFirst = this.game.gamepad?.active;
    const kbH = '<h3 class="cz" style="margin:4px 0 10px;color:var(--gold)">Tastiera e mouse</h3>', padH = '<h3 class="cz" style="margin:18px 0 10px;color:var(--gold)">Controller</h3>';
    return (padFirst ? padH.replace('18px', '4px') + grid(pad) + kbH.replace('4px', '18px') + grid(rows) : kbH + grid(rows) + padH + grid(pad)) + duo;
  }
  isFullscreen() { try { return window.ventoraDesktop ? window.ventoraDesktop.isFullscreen() : !!document.fullscreenElement; } catch (e) { return false; } }
  setFullscreen(on) {
    if (window.ventoraDesktop) { window.ventoraDesktop.setFullscreen(on); return; }
    try { if (on && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch (e) {}
  }
  openPauseTab(t) { const b = document.querySelector(`#ptabs button[data-t="${t}"]`); if (b) b.click(); }
  noteGlyph(i) {
    const g = this.game.gamepad; if (!g || !g.active) return this.game.input.label(NOTE_KEYS[i]);
    return (g.style === 'ps' ? ['✕', '□', '△', '○', 'R1'] : ['A', 'X', 'Y', 'B', 'RB'])[i];
  }
  fluteRelabel() {
    for (let i = 0; i < 5; i++) { const k = document.querySelector(`#k5-${i} kbd`); if (k) k.textContent = this.noteGlyph(i); }
  }
  optionsHTML() {
    const s = this.game.settings;
    return `
      <h3 class="cz kbh">Audio</h3>
      <label class="opt"><span>Volume generale</span><input type="range" id="o-master" min="0" max="1" step="0.05" value="${s.master}"><output>${Math.round(s.master * 100)}</output></label>
      <label class="opt"><span>Musica</span><input type="range" id="o-music" min="0" max="1" step="0.05" value="${s.music}"><output>${Math.round(s.music * 100)}</output></label>
      <label class="opt"><span>Effetti</span><input type="range" id="o-sfx" min="0" max="1" step="0.05" value="${s.sfx}"><output>${Math.round(s.sfx * 100)}</output></label>
      <label class="opt"><span>Voci</span><input type="range" id="o-voice" min="0" max="1" step="0.05" value="${s.voice ?? 0.9}"><output>${Math.round((s.voice ?? 0.9) * 100)}</output></label>
      <label class="opt"><span>Dialoghi parlati</span><input type="checkbox" id="o-voices" ${s.voices !== false ? 'checked' : ''} style="width:24px;height:24px"><span></span></label>
      <h3 class="cz kbh">Comandi e telecamera</h3>
      <label class="opt"><span>${this.game.touch ? "Sensibilità telecamera" : "Sensibilità mouse"}</span><input type="range" id="o-sens" min="0.4" max="2.5" step="0.1" value="${s.sens}"><output>${s.sens.toFixed(1)}</output></label>
      <label class="opt"><span>Inverti asse Y</span><input type="checkbox" id="o-inv" ${s.invertY ? 'checked' : ''} style="width:24px;height:24px"><span></span></label>
      <label class="opt"><span>Campo visivo</span><input type="range" id="o-fov" min="50" max="80" step="1" value="${s.fov || 60}"><output>${s.fov || 60}°</output></label>
      <label class="opt"><span>Scuotimento telecamera</span><input type="range" id="o-shake" min="0" max="1" step="0.1" value="${shakeV(s)}"><output>${Math.round(shakeV(s) * 100)}%</output></label>
      <label class="opt"><span>Vibrazione controller</span><input type="checkbox" id="o-rumble" ${s.rumble !== false ? 'checked' : ''} style="width:24px;height:24px"><span></span></label>
      ${this.game.touch ? '' : `<h3 class="cz kbh">In due</h3>
      <label class="opt"><span>Chi guida Scintilla</span><select id="o-duo"><option value="auto">Il secondo controller, premendo A</option><option value="pad">L'unico controller (Arin con tastiera e mouse)</option><option value="mouse">Il mouse (Arin con il controller)</option><option value="no">Nessuno</option></select><span></span></label>
      <p style="opacity:.7;font-size:14px">Chi sta accanto vola con Arin: Scintilla è una lucciola che raccoglie gemme, acceca i nemici, accende le frecce e, a lanterna piena, restituisce un cuore.</p>`}
      <h3 class="cz kbh">Gioco</h3>
      <label class="opt"><span>Difficoltà</span><select id="o-diff"><option value="facile">Storia (danni dimezzati)</option><option value="normale">Normale</option><option value="difficile">Eroica (danni +50%)</option></select><span></span></label>
      <label class="opt"><span>Meteo dinamico</span><input type="checkbox" id="o-weather" ${s.weather !== false ? 'checked' : ''} style="width:24px;height:24px"><span></span></label>
      <label class="opt"><span>Scheletri notturni</span><input type="checkbox" id="o-night" ${s.nightFoes !== false ? 'checked' : ''} style="width:24px;height:24px"><span></span></label>
      <h3 class="cz kbh">Testi</h3>
      <label class="opt"><span>Velocità del testo</span><select id="o-tspeed"><option value="28">Lenta</option><option value="55">Normale</option><option value="110">Veloce</option><option value="9999">Istantanea</option></select><span></span></label>
      <label class="opt"><span>Dimensione dei testi</span><select id="o-tsize"><option value="0.9">Piccola</option><option value="1">Normale</option><option value="1.15">Grande</option><option value="1.3">Molto grande</option></select><span></span></label>
      <h3 class="cz kbh">Accessibilità</h3>
      <label class="opt"><span>Luminosità</span><input type="range" id="o-bright" min="0.8" max="1.4" step="0.05" value="${s.bright ?? 1}"><output>${Math.round((s.bright ?? 1) * 100)}%</output></label>
      <label class="opt"><span>Lampi sullo schermo</span><select id="o-flash"><option value="full">Normali</option><option value="soft">Attenuati</option></select><span></span></label>
      <label class="opt"><span>Allarme salute bassa</span><select id="o-lowhp"><option value="loop">Continuo</option><option value="three">Tre volte</option><option value="off">Spento</option></select><span></span></label>
      <h3 class="cz kbh">Grafica</h3>
      <label class="opt"><span>Qualità grafica</span><select id="o-quality"><option value="ultra">Ultra (schede video potenti)</option><option value="alta">Alta</option><option value="media">Media</option><option value="bassa">Bassa</option></select><span></span></label>
      <label class="opt"><span>Risoluzione automatica</span><input type="checkbox" id="o-autores" ${s.autoRes ? 'checked' : ''} style="width:24px;height:24px"><span></span></label>
      <label class="opt"><span>Schermo intero</span><input type="checkbox" id="o-full" ${this.isFullscreen() ? 'checked' : ''} style="width:24px;height:24px"><span></span></label>
      <label class="opt"><span>Mostra FPS</span><input type="checkbox" id="o-fps" ${s.showFps ? 'checked' : ''} style="width:24px;height:24px"><span></span></label>
      <p style="opacity:.7;font-size:14px">La qualità cambia ombre, densità dell'erba, bagliore e risoluzione. La risoluzione automatica la abbassa da sola quando il gioco rallenta. Le modifiche all'erba si applicano alla prossima partita caricata.</p>
      ${(() => { const gi = this.game.gpuInfo(); return gi.soft ? `<p class="gpuwarn"><b>Attenzione:</b> il browser sta disegnando la grafica con il processore (${gi.name.replace(/</g, '&lt;')}). Il gioco sarà lento: attiva l'accelerazione hardware nelle impostazioni del browser (Chrome: Impostazioni → Sistema) e riavvialo.</p>` : `<p style="opacity:.6;font-size:13px;margin:4px 0 0">Scheda video in uso: ${gi.name.replace(/</g, '&lt;')}</p>`; })()}
      ${window.ventoraDesktop && window.ventoraDesktop.updateStatus ? `<h3 class="cz kbh">Aggiornamenti</h3>
      <p id="o-updst" style="font-size:15px;margin:4px 0"></p>
      <label class="opt"><span>Chiave GitHub (sola lettura)</span><input type="password" id="o-updkey" autocomplete="off" spellcheck="false" placeholder="github_pat_…" style="width:100%;font:inherit;padding:6px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.35);color:inherit"><span></span></label>
      <div class="row kbrow"><button class="btn small" id="o-updsave">Salva chiave</button><button class="btn small" id="o-updcheck">Controlla ora</button><button class="btn small" id="o-updgo" style="display:none">Riavvia e aggiorna</button></div>
      <p style="opacity:.65;font-size:13px">Il gioco si aggiorna da solo a ogni avvio. Se il repository del gioco è privato serve una chiave di GitHub con il solo permesso di lettura: resta cifrata su questo computer.</p>` : ''}
      ${this.game.touch ? '' : `<h3 class="cz kbh">Tasti</h3><div class="keybinds" id="o-keys">${this.keysHTML()}</div>
      <div class="row kbrow"><button class="btn small" id="o-keyreset">Ripristina tasti predefiniti</button><span id="o-keymsg"></span></div>`}`;
  }
  bindOptions(root) {
    const g = this.game, s = g.settings;
    root.querySelector('#o-quality').value = s.quality;
    root.querySelector('#o-diff').value = s.difficulty || 'normale';
    root.querySelector('#o-diff').addEventListener('change', (e) => { s.difficulty = e.target.value; g.applySettings(); });
    const bind = (id, key, fmt) => { const el = root.querySelector('#' + id); el.addEventListener('input', () => { s[key] = +el.value; el.nextElementSibling.textContent = fmt(+el.value); g.applySettings(); }); };
    bind('o-master', 'master', (v) => Math.round(v * 100)); bind('o-music', 'music', (v) => Math.round(v * 100)); bind('o-sfx', 'sfx', (v) => Math.round(v * 100)); bind('o-sens', 'sens', (v) => v.toFixed(1)); bind('o-voice', 'voice', (v) => Math.round(v * 100));
    root.querySelector('#o-voices').addEventListener('change', (e) => { s.voices = e.target.checked; g.applySettings(); if (!s.voices) g.voice.stop(); });
    root.querySelector('#o-inv').addEventListener('change', (e) => { s.invertY = e.target.checked; g.applySettings(); });
    root.querySelector('#o-quality').addEventListener('change', (e) => { s.quality = e.target.value; g.applySettings(true); });
    root.querySelector('#o-autores').addEventListener('change', (e) => { s.autoRes = e.target.checked; g.applySettings(true); });
    root.querySelector('#o-full').addEventListener('change', (e) => this.setFullscreen(e.target.checked));
    root.querySelector('#o-weather').addEventListener('change', (e) => { s.weather = e.target.checked; g.applySettings(); });
    root.querySelector('#o-night').addEventListener('change', (e) => { s.nightFoes = e.target.checked; g.applySettings(); });
    root.querySelector('#o-fps').addEventListener('change', (e) => { s.showFps = e.target.checked; g.applySettings(); });
    bind('o-fov', 'fov', (v) => v + '°');
    const sel = (id, key, v) => { const el = root.querySelector('#' + id); el.value = String(v); if (el.selectedIndex < 0) el.selectedIndex = 1; el.addEventListener('change', () => { s[key] = +el.value; g.applySettings(); }); };
    sel('o-tspeed', 'textSpeed', s.textSpeed || 55); sel('o-tsize', 'textSize', s.textSize || 1);
    const pick = (id, key, v) => { const el = root.querySelector('#' + id); el.value = v; if (el.selectedIndex < 0) el.selectedIndex = 0; el.addEventListener('change', () => { s[key] = el.value; g.applySettings(); }); };
    if (root.querySelector('#o-duo')) pick('o-duo', 'duo', s.duo || 'auto');
    pick('o-flash', 'flashes', s.flashes || 'full'); pick('o-lowhp', 'lowHpAlarm', s.lowHpAlarm || 'loop');
    bind('o-bright', 'bright', (v) => Math.round(v * 100) + '%');
    bind('o-shake', 'shake', (v) => Math.round(v * 100) + '%');
    root.querySelector('#o-rumble').addEventListener('change', (e) => { s.rumble = e.target.checked; g.applySettings(); if (s.rumble) g.gamepad.rumble(0.5, 0.7, 180); });
    const us = root.querySelector('#o-updst');
    if (us) {
      const D = window.ventoraDesktop, show = (msg) => { const st = D.updateStatus() || {}; us.textContent = `Versione ${st.version || '?'} · ${msg || st.status || ''}${st.key ? ' · chiave salvata' : ''}`; root.querySelector('#o-updgo').style.display = /riavvia/i.test(msg || st.status || '') ? '' : 'none'; };
      show();
      root.querySelector('#o-updsave').addEventListener('click', () => { const el = root.querySelector('#o-updkey'); const r = D.setUpdateKey(el.value); el.value = ''; show(r); });
      root.querySelector('#o-updcheck').addEventListener('click', async () => { show('Controllo in corso…'); const r = await D.checkUpdates(); show(r && r.status); });
      root.querySelector('#o-updgo').addEventListener('click', () => { if (this.game.mode !== 'title') this.game.saveGame(); D.restart(); });
    }
    const keys = root.querySelector('#o-keys');
    if (keys) {
      keys.addEventListener('click', (e) => { const b = e.target.closest('button[data-a]'); if (b) this.captureKey(b.dataset.a, root); });
      root.querySelector('#o-keyreset').addEventListener('click', () => { this.stopCapture(root); s.keys = {}; g.applySettings(); this.refreshKeys(root, 'Tasti predefiniti ripristinati.'); });
    }
  }
  keysHTML() {
    const inp = this.game.input, cap = this.capturing;
    return ACTIONS.map(([c, name]) => `<button class="kb${cap === c ? ' wait' : ''}${inp.keyFor(c) !== c ? ' moved' : ''}" data-a="${c}"><span>${name}</span><kbd>${cap === c ? 'Premi un tasto…' : keyName(inp.keyFor(c))}</kbd></button>`).join('');
  }
  refreshKeys(root, msg = '') {
    const k = root.querySelector('#o-keys'); if (k) k.innerHTML = this.keysHTML();
    const m = root.querySelector('#o-keymsg'); if (m) m.textContent = msg;
    if (this.capturing) root.querySelector(`#o-keys button[data-a="${this.capturing}"]`)?.focus();
  }
  // wait for the next key and bind it to an action; a key already in use swaps places
  captureKey(action, root) {
    this.stopCapture(root, false);
    this.capturing = action; this.refreshKeys(root, 'Premi il nuovo tasto, Esc per annullare.');
    const g = this.game, s = g.settings;
    const onKey = (e) => {
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.repeat) return;
      if (e.code === 'Escape') { this.stopCapture(root); this.refreshKeys(root, ''); return; }
      if (RESERVED.has(e.code) || !e.code) { this.refreshKeys(root, `${keyName(e.code)} è riservato: scegline un altro.`); return; }
      const binds = { ...(s.keys || {}) }, cur = (c) => binds[c] || c, old = cur(action);
      const other = ACTIONS.find(([c]) => c !== action && cur(c) === e.code);
      binds[action] = e.code;
      if (other) binds[other[0]] = old;
      for (const k of Object.keys(binds)) if (binds[k] === k) delete binds[k];
      s.keys = binds; this.stopCapture(root); g.applySettings();
      const nm = ACTIONS.find(([c]) => c === action)[1];
      this.refreshKeys(root, other ? `${nm}: ${keyName(e.code)} · ${other[1]} passa a ${keyName(old)}.` : `${nm}: ${keyName(e.code)}.`);
      g.audio.play('menu');
    };
    const onUp = (e) => { e.stopImmediatePropagation(); };
    const onDown = (e) => { if (!e.target.closest?.(`button[data-a="${action}"]`)) { this.stopCapture(root); this.refreshKeys(root, ''); } };
    addEventListener('keydown', onKey, true); addEventListener('keyup', onUp, true); addEventListener('mousedown', onDown, true);
    this.capOff = () => { removeEventListener('keydown', onKey, true); removeEventListener('keyup', onUp, true); removeEventListener('mousedown', onDown, true); };
  }
  stopCapture(root, redraw = true) {
    if (this.capOff) { this.capOff(); this.capOff = null; }
    const was = this.capturing; this.capturing = null;
    if (was && redraw) this.refreshKeys(root);
  }
  // ---------------------------------------------------------------- full map (pause tab)
  drawWorldMap() {
    const g = this.game, lv = g.level, p = g.player, cv = $('pmap'); if (!cv || !lv) return;
    const c = cv.getContext('2d'), W = cv.width, t = performance.now() / 1000;
    c.save(); c.clearRect(0, 0, W, W);
    const arrow = (x, y, yaw) => {
      c.save(); c.translate(x, y); c.rotate(-yaw - Math.PI);
      c.fillStyle = '#ffd24a'; c.strokeStyle = '#1a1208'; c.lineWidth = 5; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(0, -24); c.lineTo(16, 18); c.lineTo(0, 8); c.lineTo(-16, 18); c.closePath(); c.stroke(); c.fill(); c.restore();
    };
    const marker = (m, x, y) => {
      c.save(); c.translate(x, y); c.fillStyle = m.color; c.strokeStyle = '#000'; c.lineWidth = 4;
      markerPath(c, m, 1.45); c.stroke(); c.fill(); c.restore();
    };
    const leg = [['#ffd24a', 'Tu', 'arrow'], ['#ffe070', 'Obiettivo', 'star'], ['#ffd24a', 'Qualcuno ti cerca', 'dot']];
    if (lv.name === 'overworld' && g.save.items.map) leg.push(['#ff6078', 'Frammento di cuore', 'heart'], ['#e8b04a', 'Forziere', 'square']);
    if (lv.name === 'overworld' && p.pos.x < -176) {
      c.fillStyle = '#1d4a63'; c.fillRect(0, 0, W, W); const sc = W / 430, at = { pos: { x: -365, z: 5 } }; c.save(); c.translate(W / 2, W / 2); lv.game.sea.chart(c, sc, at); c.strokeStyle = 'rgba(200,230,240,.12)'; c.lineWidth = 2; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(i * 90, -W); c.lineTo(i * 90, W); c.moveTo(-W, i * 90); c.lineTo(W, i * 90); c.stroke(); }
      c.textAlign = 'center'; c.font = '700 30px Cinzel, Georgia, serif'; for (const I of ISLETS) { const n = I.id === 'elio' && !g.save.flags.elioOpen ? 'Nebbia' : I.name, y = (I.z - 5 + I.r + 9) * sc, x = (I.x + 365) * sc, hw = c.measureText(n).width / 2 + 14, X = Math.max(-W / 2 + hw, Math.min(W / 2 - hw, x)); c.lineWidth = 7; c.strokeStyle = 'rgba(8,24,36,.85)'; c.strokeText(n, X, y); c.fillStyle = '#fff1cf'; c.fillText(n, X, y); }
      for (const m of lv.mapMarkers ? lv.mapMarkers() : []) if (m.x < -160) marker(m, (m.x + 365) * sc, (m.z - 5) * sc); arrow((p.pos.x + 365) * sc, (p.pos.z - 5) * sc, p.yaw); c.restore(); c.fillStyle = '#f0cc78'; c.textAlign = 'center'; c.font = '600 32px Cinzel, Georgia, serif'; c.fillText('Il mare di Ponente', W / 2, 52); leg.push(['#5fd0e8', g.save.boat ? g.save.boat.n : 'Barca', 'star']);
    } else if (lv.name === 'overworld' && lv.mapImage) {
      const SPAN = 330, img = lv.mapImage, k = img.width / lv.mapSize, s = W / SPAN;
      const src0 = (lv.mapSize - SPAN) / 2 * k;
      c.filter = 'sepia(0.32) saturate(0.95) brightness(1.02)';
      c.drawImage(img, src0, src0, SPAN * k, SPAN * k, 0, 0, W, W); c.filter = 'none';
      const toM = (x, z) => [(x + SPAN / 2) * s, (z + SPAN / 2) * s];
      // parchment vignette
      const vg = c.createRadialGradient(W / 2, W / 2, W * 0.3, W / 2, W / 2, W * 0.72); vg.addColorStop(0, 'rgba(40,24,8,0)'); vg.addColorStop(1, 'rgba(30,18,6,0.55)');
      c.fillStyle = vg; c.fillRect(0, 0, W, W);
      // labels
      const LBL = [['Borgo di Ventora', 0, 40], ['Albero Madre', 0, 104], ['Rovine del Sole', -98, -2], ['Lago Specchio', 100, 30], ['Tempio delle Radici', 0, -128], ['Mulino', -48, 74], ['Selva Antica', -40, -78], ['Piana dei Venti', 60, -20], ['Rupi del Vento', 130, -60], ['Monte Brace', 112, 122]];
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 36px Cinzel, Georgia, serif';
      for (const [n, x, z] of LBL) { let [mx, my] = toM(x, z); const hw = c.measureText(n).width / 2 + 12; mx = Math.max(hw, Math.min(W - hw, mx)); c.lineWidth = 8; c.strokeStyle = 'rgba(20,12,4,.85)'; c.strokeText(n, mx, my); c.fillStyle = '#fff1cf'; c.fillText(n, mx, my); }
      // compass
      c.save(); c.translate(W - 92, 122); c.fillStyle = 'rgba(20,14,8,.65)'; c.beginPath(); c.arc(0, 0, 58, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(240,204,120,.7)'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#f0cc78'; c.beginPath(); c.moveTo(0, -44); c.lineTo(12, 0); c.lineTo(0, 8); c.lineTo(-12, 0); c.closePath(); c.fill();
      c.fillStyle = '#8a7a5a'; c.beginPath(); c.moveTo(0, 44); c.lineTo(12, 0); c.lineTo(0, -8); c.lineTo(-12, 0); c.closePath(); c.fill();
      c.font = '700 30px Cinzel, Georgia, serif'; c.fillStyle = '#fff1cf'; c.lineWidth = 6; c.strokeStyle = 'rgba(20,12,4,.85)'; c.strokeText('N', 0, -78); c.fillText('N', 0, -78); c.restore();
      for (const m of lv.mapMarkers ? lv.mapMarkers() : []) { const [x, y] = toM(m.x, m.z); marker(m, x, y); }
      const [px, py] = toM(Math.max(-SPAN / 2, Math.min(SPAN / 2, p.pos.x)), Math.max(-SPAN / 2, Math.min(SPAN / 2, p.pos.z)));
      c.strokeStyle = `rgba(255,210,74,${0.5 + Math.sin(t * 4) * 0.2})`; c.lineWidth = 3; c.beginPath(); c.arc(px, py, 34, 0, Math.PI * 2); c.stroke();
      arrow(px, py, p.yaw);
    } else if (lv.name === 'deserto') {
      const s = W / lv.mapSize, toM = (x, z) => [(x + lv.mapSize / 2) * s, (z + lv.mapSize / 2) * s]; c.drawImage(lv.mapImage, 0, 0, W, W); const vg = c.createRadialGradient(W / 2, W / 2, W * 0.3, W / 2, W / 2, W * 0.72); vg.addColorStop(0, 'rgba(70,34,8,0)'); vg.addColorStop(1, 'rgba(70,34,8,0.6)'); c.fillStyle = vg; c.fillRect(0, 0, W, W); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 34px Cinzel, Georgia, serif';
      for (const [n, x, z] of [['L\'oasi', 0, 122], ['La piramide', -20, -74], ['La Grande Duna', 112, -118], ['La fossa', -112, -130], ['La balena', -98, 72], ['L\'Ago del Sole', 74, -10]]) { const [mx, my] = toM(x, z); c.lineWidth = 8; c.strokeStyle = 'rgba(50,22,4,.85)'; c.strokeText(n, mx, my); c.fillStyle = '#fff1cf'; c.fillText(n, mx, my); }
      for (const m of lv.mapMarkers()) marker(m, ...toM(m.x, m.z)); arrow(...toM(p.pos.x, p.pos.z), p.yaw); leg.splice(2, 1, ['#8ad0c0', 'Gente dell\'oasi', 'dot'], ['#ff9a80', 'Rosa del deserto', 'dot']);
    } else if (lv.name === 'erba') {
      const s = W / lv.mapSize, toM = (x, z) => [(x + lv.mapSize / 2) * s, (z + lv.mapSize / 2) * s]; c.drawImage(lv.mapImage, 0, 0, W, W); const vg = c.createRadialGradient(W / 2, W / 2, W * 0.34, W / 2, W / 2, W * 0.72); vg.addColorStop(0, 'rgba(14,36,8,0)'); vg.addColorStop(1, 'rgba(14,36,8,0.7)'); c.fillStyle = vg; c.fillRect(0, 0, W, W); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 34px Cinzel, Georgia, serif';
      for (const [n, x, z] of [['Il cerchio di funghi', 0, 94], ['Il formicaio', 2, -26], ['La grande foglia', -56, -76], ['Lo stagno', 52, 20]]) { const [mx, my] = toM(x, z); c.lineWidth = 8; c.strokeStyle = 'rgba(16,34,6,.85)'; c.strokeText(n, mx, my); c.fillStyle = '#f4ffd8'; c.fillText(n, mx, my); }
      for (const m of lv.mapMarkers()) marker(m, ...toM(m.x, m.z)); arrow(...toM(p.pos.x, p.pos.z), p.yaw); leg.splice(2, 1, ['#e8a070', 'Formiche', 'dot'], ['#fff0b0', 'Oggetto smarrito', 'dot']);
    } else {
      c.fillStyle = '#0c0d12'; c.fillRect(0, 0, W, W);
      const sc = 7.5; c.save(); c.translate(W / 2, W / 2);
      if (lv.drawMap) lv.drawMap(c, sc, p);
      for (const m of lv.mapMarkers ? lv.mapMarkers() : []) marker(m, (m.x - p.pos.x) * sc, (m.z - p.pos.z) * sc);
      arrow(0, 0, p.yaw); c.restore();
      c.textAlign = 'center'; c.font = '600 30px Cinzel, Georgia, serif'; c.fillStyle = '#f0cc78'; c.fillText(lv.title || '', W / 2, 50);
      if (lv.name === 'rottami') leg.splice(1, 2, ['#ffb060', 'Bandiera', 'dot'], ['#fff0c0', 'La prossima tappa', 'star']); else if (lv.name === 'lana') leg.splice(1, 2, ['#ff9a4a', 'La collina che russa', 'star'], ['#e03050', 'Forbici, troppo grandi', 'dot'], ['#80c070', 'Forbici da arrotolare', 'dot']); else if (lv.name === 'bosco') leg.splice(1, 2, ['#ffa020', 'Goccia d\'ambra', 'star'], ['#ff6a4a', 'Da portare', 'dot'], ['#c03020', 'Bestia', 'dot']); else if (lv.name === 'hotel') leg.splice(1, 2, ['#9ad0ff', 'Fantasma', 'dot'], ['#ff7ac0', 'Ospite di riguardo', 'dot']); else if (lv.name === 'zucche') leg.splice(1, 2, ['#ffe07a', 'Lampo', 'dot'], ['#ff8a3a', 'Chi corre', 'dot']); else if (lv.name === 'occhio') leg.splice(1, 2, ['#ffd050', 'Stellina', 'star'], ['#8ad8ff', 'Cosa da prendere', 'dot']); else if (lv.name === 'giostre') leg.splice(1, 2, ['#ff9ad0', 'Attrazione spenta', 'star'], ['#ffd050', 'Gettone', 'dot']); else if (lv.name === 'organo') leg.splice(1, 2, ['#ffd050', 'Nota d\'oro', 'star'], ['#ff7a5a', 'Croma', 'dot']); else if (lv.name === 'treno') leg.splice(1, 2, ['#ffd890', 'Da raccogliere', 'star'], ['#ff7a5a', 'Valigino', 'dot']); else if (lv.name === 'tela') leg.splice(1, 2, ['#3fb552', 'Barattolo di colore', 'star'], ['#ff9a3c', 'Da colorare', 'dot']); else if (lv.name === 'lune') leg.splice(1, 2, ['#ffd870', 'Germoglio', 'star'], ['#ff7a5a', 'Tarlo', 'dot']); else if (lv.name === 'colosso') leg.splice(1, 2, ['#a060ff', 'Chiodo nero', 'star'], ['#fff0c0', 'Capra di Nives', 'dot']); else if (lv.name === 'ombre') leg.splice(1, 2, ['#ffe070', 'Stella di carta', 'star'], ['#ff9a48', 'Lanterna', 'square']); else if (lv.name === 'libro') leg.splice(1, 2, ['#f6cf5c', 'Parola', 'square'], ['#e04838', 'Timbro', 'star']); else if (lv.name === 'orologio') leg.splice(1, 2, ['#8ad0ff', 'Montacarichi', 'square'], ['#ffe070', 'Minuto perduto', 'dot']); else leg.splice(1, 2, ['#ffd24a', 'Forziere', 'square'], ['#d0d4dc', 'Porta chiusa a chiave', 'tri'], lv.name === 'silenzio' ? ['#f4f0ff', 'Il Silenzio', 'star'] : lv.name === 'dungeon4' ? ['#ff8a3a', 'Brontea', 'star'] : lv.name === 'dungeon3' ? ['#30e0d0', 'Levania', 'star'] : lv.name === 'dungeon2' ? ['#40c0ff', 'Strix', 'star'] : ['#ff4060', 'Il custode', 'star']);
    }
    c.restore();
    $('pmap-leg').innerHTML = leg.map(([col, n, shape]) => `<span>${legendIcon(col, shape)}${n}</span>`).join('') + (g.save.objective ? `<span style="flex-basis:100%;text-align:center;color:#f0cc78">${g.save.objective.replace(/</g, '&lt;')}</span>` : '');
  }
  openPause() {
    this.buildInventory(); if (!this.cloakOn) { this.cloakOn = true; $('p-inv').addEventListener('click', (e) => { const b = e.target.closest('[data-cloak]'); if (b && !b.disabled) this.wearCloak(b.dataset.cloak); const m = e.target.closest('[data-mask]'); if (m && !m.disabled) { const id = m.dataset.mask; this.game.masks.wear(id); this.buildInventory(); document.querySelector(`[data-mask="${id}"]`)?.focus(); } }); }
    if (!$('p-map').classList.contains('hide')) this.drawWorldMap();
    if (!$('p-ach').classList.contains('hide')) $('p-ach').innerHTML = this.game.ach.html();
    if (!$('p-beast').classList.contains('hide')) $('p-beast').innerHTML = bestiaryHTML(this.game.save);
    if (!$('p-album').classList.contains('hide')) { $('p-album').innerHTML = this.game.album.html(); this.game.album.bind($('p-album')); }
    if (!$('p-quest').classList.contains('hide')) $('p-quest').innerHTML = this.journalHTML();
    $('p-ctl').innerHTML = this.controlsHTML();
    $('p-opt').innerHTML = this.optionsHTML(); this.bindOptions($('p-opt'));
    { const b = $('b-pmondi'); b.style.display = this.game.mondi.on ? '' : 'none'; for (const i of ['b-pgara', 'b-pvia']) { $(i).style.display = this.game.zucche.on || this.game.gomitolo.on || this.game.officina.on || this.game.citta.on || this.game.discesa.on || this.game.sospeso.on || this.game.palazzo.on || this.game.vicolo.on || this.game.grotta.on || this.game.torta.on || this.game.timidi.on || this.game.minuto.on || this.game.flipper.on || this.game.guardia.on || this.game.cena.on || this.game.golf.on || this.game.tasca.on || this.game.alba.on || this.game.seta.on || this.game.cuscini.on || this.game.traslochi.on || this.game.stormo.on || this.game.mazzo.on || this.game.fila.on || this.game.barchetta.on || this.game.gregge.on || this.game.crepe.on || this.game.corda.on || this.game.vespera.on || this.game.carillon.on || this.game.grinza.on || this.game.strappo.on || this.game.ponte.on || this.game.cortile.on || this.game.scacchi.on || this.game.drago.on || this.game.freccia.on || this.game.polvere.on || this.game.onda.on || this.game.scarpe.on || this.game.vaso.on || this.game.rigattiere.on || this.game.sportello.on || this.game.modellino.on || this.game.radio.on || this.game.clessidra.on || this.game.tinta.on || this.game.naso.on || this.game.lastra.on || this.game.binari.on || this.game.fili.on || this.game.funivia.on || this.game.caduta.on || this.game.punta.on || this.game.insonni.on || this.game.sapone.on || this.game.madre.on || this.game.ago.on || this.game.bacchetta.on ? '' : 'none'; $(i).textContent = this.game.bacchetta.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia questo pezzo') : this.game.ago.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia questo vento') : this.game.madre.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia quest\'ora') : this.game.sapone.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia questa parola') : this.game.insonni.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia questa notte') : this.game.punta.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia questa tappa') : this.game.caduta.on ? (i === 'b-pvia' ? 'Torna a terra' : 'Ricomincia questa casa') : this.game.funivia.on ? (i === 'b-pvia' ? 'Scendi dalla funivia' : 'Ricomincia questa corsa') : this.game.fili.on ? (i === 'b-pvia' ? 'Esci dal teatrino' : 'Ricomincia questo atto') : this.game.binari.on ? (i === 'b-pvia' ? 'Scendi alla prossima' : 'Ricomincia questa tappa') : this.game.lastra.on ? (i === 'b-pvia' ? 'Lascia il ghiaccio' : 'Ricomincia questo inverno') : this.game.naso.on ? (i === 'b-pvia' ? 'Lascia la cerca' : 'Ricomincia questa cerca') : this.game.tinta.on ? (i === 'b-pvia' ? 'Esci dalla villa' : 'Ricomincia questa sala') : this.game.clessidra.on ? (i === 'b-pvia' ? 'Esci dalla clessidra' : 'Ricomincia questo vetro') : this.game.radio.on ? (i === 'b-pvia' ? 'Esci dalla radio' : 'Ricomincia questa stanza') : this.game.modellino.on ? (i === 'b-pvia' ? 'Esci dal modellino' : 'Ricomincia questo giorno') : this.game.sportello.on ? (i === 'b-pvia' ? 'Lascia lo sportello' : 'Ricomincia questa notte') : this.game.rigattiere.on ? (i === 'b-pvia' ? 'Svegliati' : 'Ricomincia questa notte') : this.game.vaso.on ? (i === 'b-pvia' ? 'Esci dalla serra' : this.game.vaso.lib ? 'Un seme nuovo' : 'Ricomincia questa età') : this.game.scarpe.on ? (i === 'b-pvia' ? 'Esci dallo stivale' : 'Ricomincia lo scaffale') : this.game.onda.on ? (i === 'b-pvia' ? 'Torna a riva' : 'Ricomincia il mare') : this.game.polvere.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia il ricordo') : this.game.freccia.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia il borgo') : this.game.drago.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la notte') : this.game.scacchi.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la partita') : this.game.cortile.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la partita') : this.game.ponte.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la giornata') : this.game.strappo.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Scuci tutto e ricomincia') : this.game.grinza.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia il foglio') : this.game.carillon.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la stanza') : this.game.vespera.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la notte') : this.game.corda.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia il tiro') : this.game.crepe.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia il vaso') : this.game.gregge.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia il pascolo') : this.game.barchetta.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia il tratto') : this.game.fila.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Svuota e ricomincia la stanza') : this.game.mazzo.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la partita') : this.game.stormo.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la tappa') : this.game.traslochi.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la stanza') : this.game.cuscini.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia l\'incontro') : this.game.seta.on ? (i === 'b-pvia' ? 'Torna nella valle' : this.game.seta.T ? 'Ricomincia la tappa' : 'Torna al portone') : this.game.alba.on ? (i === 'b-pvia' ? 'Torna nella valle' : this.game.alba.finito ? 'Rientra nella locanda' : 'Ricomincia il caso') : this.game.tasca.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia questa valle') : this.game.golf.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la buca') : this.game.cena.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la cena') : this.game.guardia.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la notte') : this.game.flipper.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la partita') : this.game.minuto.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Rimetti tutto com\'era') : this.game.timidi.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia dalla sorgente') : this.game.torta.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia dalla torta intera') : this.game.grotta.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la grotta') : this.game.vicolo.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia la notte') : this.game.palazzo.on ? (i === 'b-pvia' ? 'Torna nella valle' : this.game.palazzo.gara ? 'Ricomincia dal primo palazzo' : 'Ricomincia questo palazzo') : this.game.sospeso.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia dal primo filo') : this.game.discesa.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia dalla cima') : this.game.citta.on ? (i === 'b-pvia' ? (this.game.citta.z?.id === 'piazza' ? 'Torna nella valle' : 'Torna in piazza') : 'Ricomincia questo posto') : this.game.officina.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia dal cortile') : this.game.gomitolo.on ? (i === 'b-pvia' ? 'Torna nella valle' : 'Ricomincia da un bottone') : i === 'b-pvia' ? 'Lascia la corsa' : 'Ricomincia la corsa'; } } this.show('pause');
  }
  // the small turning wind sign by the minimap while the game saves by itself
  saveNote() {
    const el = $('savenote'); if (!el) return;
    el.classList.add('on'); clearTimeout(this.saveNoteT);
    this.saveNoteT = setTimeout(() => el.classList.remove('on'), 1700);
  }
  openModal(title, html, onBind, narrow = false) { $('mmTitle').textContent = title; $('mmBody').innerHTML = html; $('menuModal').querySelector('.card').classList.remove('largo'); $('menuModal').querySelector('.card').classList.toggle('narrow', narrow); onBind && onBind($('mmBody')); this.show('menuModal'); }
}
