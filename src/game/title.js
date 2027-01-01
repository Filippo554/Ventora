// Title screen: cinematic camera shots over the valley, Arin hero shot,
// animated logo, "press any key" stage, keyboard/mouse menu, wind overlay.

import { oggi } from './fuochi.js';

const $ = (id) => document.getElementById(id);
const ease = (u) => u * u * (3 - 2 * u);
const lerp = (a, b, t) => a + (b - a) * t;

// y of from/to is metres above the terrain at that point; look y is absolute.
const SHOTS = [
  { id: 'hero', t: 0.705, dur: 19, hero: [-6, 96, 6, 40],
    from: [-9.9, 3.3, 102.2], lookFrom: [-13, 1.9, 40], to: [-8.7, 3.0, 100.5], lookTo: [-15.5, 1.8, 40] },
  { id: 'lake', t: 0.715, dur: 13,
    from: [62, 4.2, 14], lookFrom: [112, 2, 38], to: [66, 3.6, 30], lookTo: [114, 2, 22] },
  { id: 'village', t: 0.765, dur: 13,
    from: [-27, 13, 16], lookFrom: [4, 1, 44], to: [-19, 11, 11], lookTo: [9, 1, 47] },
  { id: 'tree', t: 0.3, dur: 13,
    from: [22.5, 2.4, 65], lookFrom: [10.5, 13, 108], to: [18.5, 3.3, 71], lookTo: [7.5, 14, 108] },
  { id: 'ruins', t: 0.69, dur: 13,
    from: [-79, 4, -1], lookFrom: [-118, 4, -23], to: [-85, 4.2, -7], lookTo: [-118, 4, -29] },
  // the lake at night, with somebody trying out fireworks (first of all in the days around the new year)
  { id: 'fuochi', t: 0.9, dur: 18, fuochi: true,
    from: [84, 2.6, 53.5], lookFrom: [104, 11, 24], to: [87, 3.4, 51.5], lookTo: [104, 14, 24] },
];

const DESC = {
  'b-new': 'Inizia l\'avventura di Arin dall\'inizio.',
  'b-load': 'Riprendi una delle tre partite salvate.',
  'b-mondi': 'Cinquantaquattro avventure da giocare subito, senza finire la storia.',
  'b-controls': 'Tastiera, mouse e tasti rapidi.',
  'b-options': 'Audio, grafica e telecamera.',
  'b-ach': 'Le imprese compiute nella valle, in tutte le partite.',
  'b-about': 'Chi ha reso possibile Ventora.',
  'b-exit': 'Chiudi Ventora e torna al desktop.',
};

export class TitleScreen {
  constructor(game) {
    this.g = game;
    this.root = $('title');
    this.menu = $('t-menu');
    this.desc = $('t-desc');
    this.dip = this.root.querySelector('.t-dip');
    this.stage = 'press';
    this.sel = 0;
    this.shot = 0; this.shotT = 0; this.dipping = false;
    this.booted = false;
    this.wind = new WindOverlay($('t-wind'));
    this.bind();
  }

  get active() { return this.g.mode === 'title'; }
  items() { return [...this.menu.querySelectorAll('.t-item')].filter((b) => b.style.display !== 'none'); }

  bind() {
    const go = (e) => {
      if (!this.active || this.stage !== 'press') return;
      if (e && e.type === 'keydown' && ['F5', 'F11', 'F12'].includes(e.code)) return;
      this.toMenu();
    };
    addEventListener('keydown', (e) => {
      if (!this.active) return;
      if (this.stage === 'press') { go(e); return; }
      if (!$('menuModal').classList.contains('hide')) return;
      const it = this.items();
      if (['ArrowDown', 'KeyS'].includes(e.code)) { this.select((this.sel + 1) % it.length, true); e.preventDefault(); }
      else if (['ArrowUp', 'KeyW'].includes(e.code)) { this.select((this.sel - 1 + it.length) % it.length, true); e.preventDefault(); }
      else if (['Enter', 'Space', 'KeyE'].includes(e.code)) { e.preventDefault(); it[this.sel]?.click(); }
    });
    this.root.addEventListener('pointerdown', (e) => { if (this.stage === 'press') { e.preventDefault(); go(e); } });
    this.menu.addEventListener('pointerover', (e) => {
      const b = e.target.closest('.t-item'); if (!b) return;
      const i = this.items().indexOf(b); if (i >= 0 && i !== this.sel) this.select(i, true);
    });
    $('b-ach').addEventListener('click', () => {
      this.g.audio.init(); this.g.audio.play('select');
      this.g.ui.openModal('Traguardi', this.g.ach.html());
    });
    $('b-about').addEventListener('click', () => {
      this.g.audio.init(); this.g.audio.play('select');
      this.g.ui.openModal('Riconoscimenti', aboutHTML());
    });
  }

  enter() {
    const g = this.g;
    this.root.classList.toggle('booted', this.booted);
    this.stage = this.booted ? 'menu' : 'press';
    this.root.classList.toggle('menu-on', this.stage === 'menu');
    this.root.classList.remove('leaving');
    this.restartIntro();
    this.refresh();
    this.select(0, false);
    { const d = oggi(), m = d.getMonth(), n = d.getDate(), a = m === 11 && n >= 28 ? d.getFullYear() + 1 : m === 0 && n <= 6 ? d.getFullYear() : 0; $('t-anno').textContent = !a ? '' : m === 0 ? `Buon ${a}!` : n === 31 ? `Stanotte arriva il ${a}: a mezzanotte guarda il cielo` : `Sul lago provano già i fuochi per il ${a}`; this.shot = a ? SHOTS.length - 1 : 0; this.startShot(this.shot); }
    this.booted = true;
    g.player.obj.visible = true;
    const gi = g.gpuInfo();
    if (gi.soft && !$('t-warn')) {
      const w = document.createElement('div'); w.id = 't-warn';
      w.textContent = /Electron/.test(navigator.userAgent) ? 'La scheda video non è in uso e il gioco sarà lento: aggiorna i driver della scheda video e riavvia Ventora.' : 'Il browser sta usando il processore per la grafica: il gioco sarà lento. Attiva l\'accelerazione hardware (Chrome: Impostazioni → Sistema) e riavvia il browser.';
      this.root.appendChild(w);
    }
  }
  restartIntro() {
    // restart CSS reveal animations
    this.root.classList.remove('intro'); void this.root.offsetWidth; this.root.classList.add('intro');
  }
  leave() {
    this.root.classList.add('leaving');
    const p = this.g.player; p.state = 'normal';
  }
  toMenu() {
    const a = this.g.audio; a.init(); a.play('select');
    this.stage = 'menu'; this.root.classList.add('menu-on');
    this.select(0, false);
  }
  refresh() {
    const s = this.g.saveSummary();
    const c = $('b-continue');
    c.style.display = s ? '' : 'none'; c.disabled = !s;
    $('b-load').style.display = s ? '' : 'none';
    this.contDesc = s;
  }
  select(i, sound) {
    const it = this.items(); if (!it.length) return;
    this.sel = Math.max(0, Math.min(i, it.length - 1));
    it.forEach((b, k) => b.classList.toggle('on', k === this.sel));
    const b = it[this.sel];
    if (b.id === 'b-continue' && this.contDesc) {
      const s = this.contDesc;
      this.desc.innerHTML = `<b>${s.area}</b><span>Partita ${s.n}</span><span>${s.time}</span><span class="t-hearts">${'<i></i>'.repeat(s.hearts)}</span>${s.obj ? `<em>${s.obj}</em>` : ''}`;
    } else this.desc.textContent = DESC[b.id] || '';
    this.desc.classList.remove('pop'); void this.desc.offsetWidth; this.desc.classList.add('pop');
    if (sound) this.g.audio.play('menu');
  }

  // ---------------------------------------------------------------- camera
  startShot(i) {
    const g = this.g, ow = g.overworld, T = ow.terrain, S = SHOTS[i];
    this.shot = i; this.shotT = 0;
    ow.sky.time = S.t;
    const p = g.player; g.fuochi.cielo?.spegni(); g.fuochi.vt = 0.2;
    if (S.hero) {
      const [x, z, lx, lz] = S.hero;
      const yaw = Math.atan2(lx - x, lz - z);
      p.setPos(x, T.heightAt(x, z), z, yaw);
      p.obj.rotation.set(0, yaw, 0);
      p.obj.visible = true;
    } else p.obj.visible = false;
    p.state = 'cutscene';
    this.base = (v) => [v[0], T.heightAt(v[0], v[2]) + v[1], v[2]];
    this.cFrom = this.base(S.from); this.cTo = this.base(S.to);
  }
  update(dt) {
    const g = this.g, S = SHOTS[this.shot];
    this.shotT += dt; if (S.fuochi && this.shotT < S.dur - 1.5) g.fuochi.vetrina(dt, 1.25);
    const u = ease(Math.min(1, this.shotT / S.dur));
    const tm = g.time;
    const cam = g.camera;
    cam.position.set(
      lerp(this.cFrom[0], this.cTo[0], u) + Math.sin(tm * 0.37) * 0.06,
      lerp(this.cFrom[1], this.cTo[1], u) + Math.sin(tm * 0.53) * 0.04,
      lerp(this.cFrom[2], this.cTo[2], u) + Math.cos(tm * 0.29) * 0.06);
    cam.lookAt(lerp(S.lookFrom[0], S.lookTo[0], u), lerp(S.lookFrom[1], S.lookTo[1], u), lerp(S.lookFrom[2], S.lookTo[2], u));
    // shot transitions through a soft dip to black
    const left = S.dur - this.shotT;
    if (left < 0.9 && !this.dipping) { this.dipping = true; this.dip.classList.add('on'); }
    if (left <= 0) {
      this.startShot((this.shot + 1) % SHOTS.length);
      this.dipping = false; setTimeout(() => this.dip.classList.remove('on'), 60);
    }
    // Arin idles in the wind, gear on the back
    const p = g.player;
    if (p.obj.visible && p.model && p.rigged) {
      p.model.play('Idle', { fade: 0.3 });
      p.model.update(dt);
      p.mount(p.sword, p.swordBack); p.mount(p.shield, p.shieldBack);
      p.sword.visible = true; p.shield.visible = false; p.quiver.visible = false; p.bow.visible = false; p.wear(dt, 'title', true);
    }
    this.wind.update(dt);
  }
  // debug helper for tests: jump to a shot at a normalized time
  debugShot(i, u = 0.5, over) {
    if (over) Object.assign(SHOTS[i], over);
    this.startShot(i); const S = SHOTS[i]; this.shotT = S.dur * u - 1 / 30; this.dipping = true;
    this.dip.classList.remove('on');
  }
}

// ---------------------------------------------------------------- wind overlay
class WindOverlay {
  constructor(cv) {
    this.cv = cv; this.ctx = cv.getContext('2d');
    this.streaks = []; this.leaves = [];
    this.resize(); addEventListener('resize', () => this.resize());
    for (let i = 0; i < 7; i++) this.streaks.push(this.newStreak(true));
    for (let i = 0; i < 16; i++) this.leaves.push(this.newLeaf(true));
  }
  resize() {
    const r = Math.min(devicePixelRatio || 1, 1.5);
    this.w = innerWidth; this.h = innerHeight; this.r = r;
    this.cv.width = Math.round(this.w * r); this.cv.height = Math.round(this.h * r);
  }
  newStreak(init) {
    const w = this.w, h = this.h;
    return { x: init ? Math.random() * w * 1.4 - w * 0.2 : -Math.random() * w * 0.3 - 100, y: h * (0.12 + Math.random() * 0.8),
      len: 180 + Math.random() * 320, amp: 8 + Math.random() * 22, k: 0.004 + Math.random() * 0.006, ph: Math.random() * 6.28,
      sp: 160 + Math.random() * 220, a: 0.1 + Math.random() * 0.16, curl: Math.random() < 0.45, life: 0, w: 1 + Math.random() * 1.4 };
  }
  newLeaf(init) {
    const w = this.w, h = this.h, cols = ['#9bc25a', '#c8d86a', '#e0b84a', '#7aa84a', '#f2d08a', '#ffffff'];
    return { x: init ? Math.random() * w : -30 - Math.random() * 200, y: Math.random() * h, s: 4 + Math.random() * 6,
      vx: 50 + Math.random() * 90, vy: -6 + Math.random() * 18, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 4,
      flip: Math.random() * 6.28, vf: 2 + Math.random() * 4, ph: Math.random() * 6.28, c: cols[(Math.random() * cols.length) | 0] };
  }
  update(dt) {
    const c = this.ctx, w = this.w, h = this.h;
    c.setTransform(this.r, 0, 0, this.r, 0, 0);
    c.clearRect(0, 0, w, h);
    c.lineCap = 'round';
    for (let i = 0; i < this.streaks.length; i++) {
      const s = this.streaks[i];
      s.x += s.sp * dt; s.life += dt; s.ph += dt * 0.8;
      if (s.x - s.len > w + 40) { this.streaks[i] = this.newStreak(false); continue; }
      const N = 26; let px, py;
      for (let j = 0; j <= N; j++) {
        const f = j / N; let x = s.x - s.len * (1 - f), y = s.y + Math.sin(s.ph + x * s.k) * s.amp;
        if (s.curl && f > 0.82) { // curl the head of the gust into a small spiral
          const q = (f - 0.82) / 0.18, ang = q * 5.2, rad = 26 * (1 - q * 0.6);
          x = s.x - s.len * 0.18 + 26 + Math.sin(ang) * rad; y = y - 26 + Math.cos(ang) * rad;
        }
        if (j > 0) {
          const fade = Math.sin(f * Math.PI) * Math.min(1, s.life * 1.5);
          c.globalAlpha = s.a * fade; c.strokeStyle = '#fffaf0'; c.lineWidth = s.w * (0.5 + f);
          c.beginPath(); c.moveTo(px, py); c.lineTo(x, y); c.stroke();
        }
        px = x; py = y;
      }
    }
    for (let i = 0; i < this.leaves.length; i++) {
      const L = this.leaves[i];
      L.ph += dt; L.x += (L.vx + Math.sin(L.ph * 0.9) * 30) * dt; L.y += (L.vy + Math.sin(L.ph * 1.7) * 22) * dt;
      L.rot += L.vr * dt; L.flip += L.vf * dt;
      if (L.x > w + 40 || L.y > h + 40 || L.y < -60) { this.leaves[i] = this.newLeaf(false); continue; }
      c.save(); c.translate(L.x, L.y); c.rotate(L.rot); c.scale(1, Math.cos(L.flip));
      c.globalAlpha = L.c === '#ffffff' ? 0.55 : 0.85; c.fillStyle = L.c;
      c.beginPath(); c.moveTo(-L.s, 0); c.quadraticCurveTo(0, -L.s * 0.7, L.s, 0); c.quadraticCurveTo(0, L.s * 0.7, -L.s, 0); c.fill();
      c.restore();
    }
    c.globalAlpha = 1;
  }
}

function aboutHTML() {
  return `<div class="about">
  <p class="lead">Un'avventura originale nella valle del vento.</p>
  <div class="grid2">
    <div><h4>Personaggi e oggetti</h4><p>KayKit di Kay Lousberg, licenza CC0.</p></div>
    <div><h4>Texture fotografiche</h4><p>Poly Haven, licenza CC0.</p></div>
    <div><h4>Motore grafico</h4><p>three.js (licenza MIT).</p></div>
    <div><h4>Musica ed effetti</h4><p>Composti e sintetizzati in tempo reale nel gioco.</p></div>
  </div>
  <p class="small">Mondo, storia, enigmi e musiche sono stati creati per Ventora.</p></div>`;
}
