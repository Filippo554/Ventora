// Touch controls for phones and tablets: a floating joystick on the left,
// drag-to-look on the right, action buttons, item buttons and flute notes.
// Everything is fed into the same Input object the keyboard uses, so the
// rest of the game does not need to know where a press came from.
export function wantsTouch() {
  try {
    if (/[?&]touch=1/.test(location.search)) return true;
    if (/[?&]touch=0/.test(location.search)) return false;
    return (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window && matchMedia('(hover: none)').matches);
  } catch (e) { return false; }
}

const CSS = `
#touch{position:fixed;inset:0;z-index:15;pointer-events:none;user-select:none;-webkit-user-select:none;touch-action:none}
#touch .tb{position:absolute;pointer-events:auto;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-direction:column;
  background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.22),rgba(20,24,34,.55));border:2px solid rgba(255,230,170,.55);color:#fff;
  font:800 11px Nunito,system-ui,sans-serif;text-shadow:0 1px 2px #000;box-shadow:0 3px 10px rgba(0,0,0,.45);touch-action:none}
#touch .tb svg{width:52%;height:52%;pointer-events:none}
#touch .tb span{margin-top:1px;pointer-events:none;letter-spacing:.02em}
#touch .tb.on{background:radial-gradient(circle at 35% 30%,rgba(255,240,180,.55),rgba(120,90,30,.6));transform:scale(.94)}
#touch .tb.off{opacity:.25}
#touch #t-stick{position:absolute;width:132px;height:132px;margin:-66px 0 0 -66px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:rgba(10,14,22,.28);display:none;pointer-events:none}
#touch #t-knob{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px 0 0 -29px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff8,#ffd67a88);border:2px solid #ffe6a8}
#touch #t-stickhint{position:absolute;left:9%;bottom:16%;width:110px;height:110px;border-radius:50%;border:2px dashed rgba(255,255,255,.22);pointer-events:none}
#touch .notes{position:absolute;left:50%;bottom:4%;transform:translateX(-50%);display:none;gap:12px}
#touch .notes .tb{position:relative;width:64px;height:64px;font-size:20px}
body.touch #hint,body.touch #clickhint,body.touch #items b{display:none!important}
body.touch #items{right:auto;left:50%;transform:translateX(-50%) scale(.85);top:6px}
body.touch #minimap{width:120px;height:120px;right:auto;left:12px;top:64px;bottom:auto}
body.touch #objective{display:none}
body.touch #prompt{bottom:auto;top:20%}
body.touch #flute .msg{font-size:0}
body.touch #flute .msg::after{content:'Tocca le note in basso · ✕ per chiudere';font-size:15px}
body.touch #keys5{display:none}
body.touch #flute{top:8px;bottom:auto;padding:8px 16px 10px;width:min(620px,70vw)}
body.touch #flute h3{font-size:16px}
body.touch #staff{height:76px;margin:4px 0 6px;transform-origin:top;}
body.touch #songs{margin-top:4px;font-size:12px}
#touch .notes{z-index:30}
body.touch #area h2{font-size:clamp(22px,6vmin,44px)}
body.touch #area p{font-size:13px}
@media (max-height:520px){body.touch #title .t-head{width:min(440px,58vw);top:4px}body.touch .t-sub{font-size:17px}body.touch #title .t-bottom{bottom:16px}body.touch .t-item{min-height:36px;font-size:16px}body.touch .t-desc{min-height:0;margin-top:4px;font-size:13px}body.touch .t-desc em{display:none}body.touch .t-foot{display:none}}
#t-rotate{position:fixed;inset:0;z-index:50;display:none;align-items:center;justify-content:center;flex-direction:column;gap:14px;background:#0b0e16;color:#f4ead2;font:700 18px Nunito,system-ui,sans-serif;text-align:center;padding:30px}
@media (orientation:portrait){body.touch #t-rotate{display:flex}}
@media (max-height:500px){#touch .tb.big{width:76px!important;height:76px!important}}
`;

const ICON = {
  sword: '<svg viewBox="0 0 40 40"><path d="M29 4h7v7L20 27l-7-7z" fill="#e8eef4"/><path d="M11 22l7 7-3 3-7-7z" fill="#d8a838"/><path d="M8 29l3 3-4 4-3-3z" fill="#7a4a2a"/></svg>',
  shield: '<svg viewBox="0 0 40 40"><path d="M20 4l13 5v10c0 9-6 14-13 17C13 33 7 28 7 19V9z" fill="#4a7ac8" stroke="#e8eef4" stroke-width="2.5"/><path d="M20 10v20M12 17h16" stroke="#ffd24a" stroke-width="2.5"/></svg>',
  roll: '<svg viewBox="0 0 40 40"><path d="M30 12a12 12 0 1 0 2 12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M33 6v9h-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  talk: '<svg viewBox="0 0 40 40"><path d="M6 9h28v17H18l-8 7v-7H6z" fill="#fff"/><circle cx="14" cy="17.5" r="2" fill="#333"/><circle cx="20" cy="17.5" r="2" fill="#333"/><circle cx="26" cy="17.5" r="2" fill="#333"/></svg>',
  rew: '<svg viewBox="0 0 40 40"><path d="M9 20a11 11 0 1 0 4-8.5M13 5v7h7M20 13v8l5 3" fill="none" stroke="#ffd870" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  gust: '<svg viewBox="0 0 40 40"><path d="M5 15h20a5 5 0 1 0-5-5M5 22h26a5 5 0 1 1-5 5M5 29h12" fill="none" stroke="#bfe6ff" stroke-width="3.2" stroke-linecap="round"/></svg>',
  bow: '<svg viewBox="0 0 40 40"><path d="M8 4c22 4 28 10 28 32" fill="none" stroke="#c08a4a" stroke-width="4"/><path d="M8 4 36 36" stroke="#eee" stroke-width="1.2"/><path d="M14 26 30 10" stroke="#e8c890" stroke-width="2.5"/></svg>',
  flute: '<svg viewBox="0 0 40 40"><rect x="4" y="17" width="32" height="7" rx="3.5" fill="#8ab8d8" transform="rotate(-30 20 20)"/></svg>',
  potion: '<svg viewBox="0 0 40 40"><path d="M16 6h8v8c6 2 9 6 9 12a13 13 0 0 1-26 0c0-6 3-10 9-12z" fill="#ff4a64" stroke="#fff" stroke-width="1.5"/></svg>',
  target: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="12" fill="none" stroke="#ffd24a" stroke-width="3"/><circle cx="20" cy="20" r="3" fill="#ffd24a"/><path d="M20 2v8M20 30v8M2 20h8M30 20h8" stroke="#ffd24a" stroke-width="3"/></svg>',
  pause: '<svg viewBox="0 0 40 40"><rect x="11" y="9" width="6" height="22" rx="1.5" fill="#fff"/><rect x="23" y="9" width="6" height="22" rx="1.5" fill="#fff"/></svg>',
  close: '<svg viewBox="0 0 40 40"><path d="M10 10l20 20M30 10 10 30" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>',
};

export class TouchControls {
  constructor(game) {
    this.game = game; this.input = game.input;
    this.stick = null; this.look = null; this.btns = {};
    document.body.classList.add('touch');
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const root = this.root = document.createElement('div'); root.id = 'touch'; root.style.display = 'none';
    root.innerHTML = `<div id="t-stickhint"></div><div id="t-stick"><div id="t-knob"></div></div><div class="notes" id="t-notes"></div>`;
    document.body.appendChild(root);
    const rot = document.createElement('div'); rot.id = 't-rotate'; rot.innerHTML = '<svg width="72" height="72" viewBox="0 0 40 40"><rect x="12" y="4" width="16" height="28" rx="3" fill="none" stroke="#ffd24a" stroke-width="2.5" transform="rotate(-90 20 20)"/><path d="M8 30a14 14 0 0 0 22 4" fill="none" stroke="#fff" stroke-width="2.5"/></svg><div>Ruota il telefono in orizzontale per giocare</div>'; document.body.appendChild(rot);
    const ph = document.getElementById('t-presshint'); if (ph) ph.textContent = 'Gioca in orizzontale, meglio con le cuffie'; const pk = document.querySelector('.t-press span'); if (pk) pk.textContent = 'Tocca per iniziare'; const tk = document.getElementById('t-keys'); if (tk) tk.textContent = 'Joystick a sinistra · trascina a destra per guardare';
    this.stickEl = root.querySelector('#t-stick'); this.knob = root.querySelector('#t-knob');
    const vmin = () => Math.min(innerWidth, innerHeight);
    // [id, icon, label, key, hold, right%, bottom%, size factor]
    const layout = [
      ['sword', 'sword', 'Spada', 'KeyJ', true, 0.05, 0.13, 0.24],
      ['roll', 'roll', 'Capriola', 'Space', true, 0.215, 0.05, 0.17],
      ['shield', 'shield', 'Scudo', 'KeyK', true, 0.035, 0.42, 0.17],
      ['talk', 'talk', 'Parla', 'KeyE', true, 0.215, 0.27, 0.17],
      ['target', 'target', 'Mira', 'KeyQ', false, 0.2, 0.5, 0.13],
      ['bow', 'bow', 'Arco', 'KeyR', false, 0.03, 0.64, 0.13],
      ['flute', 'flute', 'Flauto', 'KeyF', false, 0.15, 0.7, 0.13],
      ['potion', 'potion', 'Pozione', 'KeyH', false, 0.27, 0.72, 0.13],
      ['gust', 'gust', 'Vento', 'KeyG', false, 0.03, 0.84, 0.13],
      ['rew', 'rew', 'Riavvolgi', 'KeyX', false, 0.32, 0.4, 0.14],
    ];
    this.layout = layout;
    for (const [id, icon, label, key, hold] of layout) this.btns[id] = this.button(icon, label, key, hold, id === 'sword');
    const pz = this.button('pause', '', null, false); pz.el.style.cssText += ';width:46px;height:46px;right:12px;top:12px';
    pz.el.addEventListener('touchstart', (e) => { e.preventDefault(); if (this.game.mode === 'play') this.game.pause(); else if (this.game.mode === 'pause') this.game.resume(); }, { passive: false });
    this.pauseBtn = pz;
    // fishing: the sword button casts and reels, this one puts the rod away
    this.fishExit = this.button('close', 'Esci', 'Escape', false);
    // flute notes
    const notes = root.querySelector('#t-notes'); const col = ['#ff9090', '#ffd070', '#90ff90', '#80d0ff', '#d090ff'];
    for (let i = 0; i < 5; i++) { const b = document.createElement('div'); b.className = 'tb'; b.innerHTML = `<i style="display:block;width:22px;height:22px;border-radius:50%;background:${col[i]};pointer-events:none"></i>`; this.tapKey(b, 'Digit' + (i + 1)); notes.appendChild(b); }
    const x = document.createElement('div'); x.className = 'tb'; x.innerHTML = ICON.close; this.tapKey(x, 'Escape'); notes.appendChild(x);
    this.notes = notes;
    this.place = () => {
      const m = vmin();
      for (const [id, , , , , rx, by, sz] of layout) { const b = this.btns[id].el; const s = Math.round(Math.max(52, Math.min(120, m * sz))); b.style.width = b.style.height = s + 'px'; b.style.right = Math.round(innerWidth * rx * (innerWidth > innerHeight ? 0.62 : 1) + 8) + 'px'; b.style.bottom = Math.round(innerHeight * by + 8) + 'px'; b.classList.toggle('big', id === 'sword'); }
      const t = this.btns.talk.el, x = this.fishExit.el; x.style.width = t.style.width; x.style.height = t.style.height; x.style.right = t.style.right; x.style.bottom = t.style.bottom;
    };
    addEventListener('resize', this.place); this.place();
    // joystick + camera drag on the canvas
    const c = game.canvas;
    const opt = { passive: false };
    c.addEventListener('touchstart', (e) => this.onStart(e), opt);
    c.addEventListener('touchmove', (e) => this.onMove(e), opt);
    c.addEventListener('touchend', (e) => this.onEnd(e), opt);
    c.addEventListener('touchcancel', (e) => this.onEnd(e), opt);
    // taps elsewhere (dialogue boxes) still advance text
    document.getElementById('dlg')?.addEventListener('touchstart', (e) => { if (e.target.closest('button, #choices')) return; e.preventDefault(); this.tap('Enter'); }, opt);
    this.input.lockFailed = true; this.input.lockPermanent = true; // never ask for pointer lock on touch screens
    this.input.requestLock = () => {};
  }
  button(icon, label, key, hold, big) {
    const el = document.createElement('div'); el.className = 'tb'; el.innerHTML = ICON[icon] + (label ? `<span>${label}</span>` : ''); this.root.appendChild(el);
    const b = { el, key, hold, id: null };
    if (key) {
      el.addEventListener('touchstart', (e) => { e.preventDefault(); this.game.audio.init?.(); el.classList.add('on'); if (hold) { b.id = e.changedTouches[0].identifier; this.input.vPress(key); } else this.tap(key); }, { passive: false });
      const end = (e) => { e.preventDefault(); el.classList.remove('on'); if (hold) this.input.vRelease(key); };
      el.addEventListener('touchend', end, { passive: false }); el.addEventListener('touchcancel', end, { passive: false });
    }
    return b;
  }
  tapKey(el, key) { el.addEventListener('touchstart', (e) => { e.preventDefault(); el.classList.add('on'); this.tap(key); }, { passive: false }); el.addEventListener('touchend', (e) => { e.preventDefault(); el.classList.remove('on'); }, { passive: false }); }
  tap(key) { this.input.vPress(key); this.input.vReleaseLater(key); }
  onStart(e) {
    e.preventDefault(); this.game.audio.init?.();
    const mode = this.game.mode;
    if (mode === 'dialog' || mode === 'cutscene' || mode === 'forge') { this.tap('Enter'); return; }
    for (const t of e.changedTouches) {
      if (t.clientX < innerWidth * 0.42 && !this.stick && (mode === 'play' || mode === 'fishing' || mode === 'telescopio')) {
        this.stick = { id: t.identifier, x: t.clientX, y: t.clientY };
        this.stickEl.style.display = 'block'; this.stickEl.style.left = t.clientX + 'px'; this.stickEl.style.top = t.clientY + 'px'; this.knob.style.transform = '';
      } else if (!this.look) this.look = { id: t.identifier, x: t.clientX, y: t.clientY, t: performance.now(), moved: 0 };
    }
  }
  onMove(e) {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (this.stick && t.identifier === this.stick.id) {
        let dx = t.clientX - this.stick.x, dy = t.clientY - this.stick.y; const R = 58, L = Math.hypot(dx, dy);
        if (L > R) { dx *= R / L; dy *= R / L; }
        this.knob.style.transform = `translate(${dx}px,${dy}px)`;
        const k = Math.min(1, L / R);
        this.input.axis.x = (dx / R); this.input.axis.y = -(dy / R); this.input.axis.on = k > 0.12;
        if (k > 0.94) this.input.vPress('ShiftLeft'); else this.input.vRelease('ShiftLeft');
      } else if (this.look && t.identifier === this.look.id) {
        const dx = t.clientX - this.look.x, dy = t.clientY - this.look.y; this.look.x = t.clientX; this.look.y = t.clientY; this.look.moved += Math.abs(dx) + Math.abs(dy);
        this.input.mouse.dx += dx * 2.2; this.input.mouse.dy += dy * 2.2;
      }
    }
  }
  onEnd(e) {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (this.stick && t.identifier === this.stick.id) { this.stick = null; this.stickEl.style.display = 'none'; this.input.axis.x = this.input.axis.y = 0; this.input.axis.on = false; this.input.vRelease('ShiftLeft'); }
      else if (this.look && t.identifier === this.look.id) {
        // a quick tap on the right while aiming shoots
        if (this.look.moved < 12 && performance.now() - this.look.t < 260 && (this.game.player?.state === 'aim' || this.game.mode === 'telescopio')) this.tap('KeyJ');
        this.look = null;
      }
    }
  }
  update() {
    const g = this.game, m = g.mode, S = g.save;
    const fishing = m === 'fishing', lens = m === 'telescopio', teaching = !!g.flute?.listening;
    const show = ['play', 'flute', 'pause'].includes(m) || m === 'dialog' || fishing || lens || teaching;
    this.root.style.display = show ? 'block' : 'none';
    const playing = m === 'play';
    const fl = m === 'flute';
    this.notes.style.display = fl || teaching ? 'flex' : 'none';
    this.notes.lastChild.style.display = teaching ? 'none' : ''; // no "put away" during a lesson
    this.fishExit.el.style.display = fishing || lens ? 'flex' : 'none';
    for (const [id, b] of Object.entries(this.btns)) {
      let vis = playing || ((fishing || lens) && id === 'sword');
      if (id === 'bow') vis = playing && S.items.bow;
      if (id === 'gust') vis = playing && S.items.gauntlet;
      if (id === 'rew') vis = playing && S.items.cipolla && !!(this.game.tempo.aim || this.game.tempo.cur);
      if (id === 'shield') vis = playing && S.items.shield;
      if (id === 'flute') vis = playing && S.items.flute;
      if (id === 'potion') vis = playing && (S.potions || S.items.potion);
      if (id === 'target') vis = playing && S.items.sword;
      if (g.player?.state === 'aim' && playing) vis = id === 'bow' || id === 'roll';
      b.el.style.display = vis ? 'flex' : 'none';
    }
    const canTalk = !document.getElementById('prompt')?.classList.contains('hide');
    this.btns.talk.el.classList.toggle('off', !canTalk);
    this.btns.sword.el.querySelector('span').textContent = lens ? 'Unisci' : fishing ? 'Lancia' : g.player?.state === 'aim' ? 'Scocca' : 'Spada';
    this.btns.roll.el.querySelector('span').textContent = g.level?.flat || g.level?.salto ? 'Salta' : 'Capriola';
    if (g.player?.state === 'aim') this.btns.sword.el.style.display = 'flex';
    this.pauseBtn.el.style.display = playing || m === 'pause' ? 'flex' : 'none';
    root_hint(this.root, playing && !this.stick && (S.playTime || 0) < 120);
    if (!playing && !fishing && !lens && this.stick) { this.stick = null; this.stickEl.style.display = 'none'; this.input.axis.x = this.input.axis.y = 0; this.input.axis.on = false; }
  }
}
function root_hint(root, on) { const h = root.querySelector('#t-stickhint'); if (h) h.style.display = on ? 'block' : 'none'; }
