// Gamepad support (standard mapping: Xbox / PlayStation / Switch Pro via browser).
// Gameplay is driven through the same virtual keys the touch controls use, so every
// system that reads Input keeps working unchanged. Menus get a small focus navigator.
const DZ = 0.2;
const dz = (v) => (Math.abs(v) < DZ ? 0 : (v - Math.sign(v) * DZ) / (1 - DZ));
// standard mapping indices
const B = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, BACK: 8, START: 9, L3: 10, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
const MODALS = ['menuModal', 'pause', 'gameover', 'credits'];

const clamp1 = (v) => Math.max(-1, Math.min(1, v));
export class GamepadInput {
  constructor(game) {
    this.g = game; this.prev = new Array(17).fill(false); this.cur = new Array(17).fill(false);
    this.active = false; this.held = new Set(); this.navT = 0; this.navDir = null; this.focusEl = null;
    this.style = 'xbox'; this.rumbleUntil = 0; this.rumbleS = 0;
    addEventListener('gamepadconnected', (e) => {
      this.style = /054c|playstation|dualshock|dualsense/i.test(e.gamepad.id) ? 'ps' : 'xbox';
      const n = navigator.getGamepads ? [...navigator.getGamepads()].filter((p) => p && p.connected && p.buttons.length >= 12).length : 1;
      game.ui?.toast?.(n > 1 && (game.settings?.duo || 'auto') === 'auto' ? 'Secondo controller: premi A per volare con Arin' : 'Controller collegato', n > 1 ? 5000 : undefined);
    });
    addEventListener('gamepaddisconnected', () => { if (!this.pad()) { this.setActive(false); this.releaseAll(); game.ui?.toast?.('Controller scollegato'); } });
    const kb = (e) => { if (e.isTrusted && !this.g.duo?.mouse) this.setActive(false); };
    addEventListener('keydown', kb, true); addEventListener('mousedown', kb, true);
    addEventListener('mousemove', (e) => { if (e.isTrusted && !this.g.duo?.mouse && Math.abs(e.movementX) + Math.abs(e.movementY) > 6) this.setActive(false); }, true);
  }
  pad() {
    const ps = navigator.getGamepads ? navigator.getGamepads() : [];
    const hers = this.g.duo ? this.g.duo.idx : -1; for (let i = 0; i < ps.length; i++) { const p = ps[i]; if (i !== hers && p && p.connected && p.buttons.length >= 12) return p; } // the second player's is not ours
    return null;
  }
  setActive(on) {
    if (this.active === on) return;
    this.active = on; document.body.classList.toggle('pad', on);
    if (!on) { this.clearFocus(); }
    this.g.onInputStyle && this.g.onInputStyle(on ? this.style : 'kb');
  }
  // force feedback (dual-rumble on Xbox / PlayStation pads in Chromium): strong = low motor, weak = high motor
  rumble(strong, weak = strong, ms = 120) {
    if (!this.active || this.g.settings?.rumble === false) return;
    const p = this.pad(), v = p && p.vibrationActuator;
    if (!v || !v.playEffect) return;
    const now = performance.now();
    if (now < this.rumbleUntil && strong < this.rumbleS) return; // a light tick never cuts a big rumble short
    ms = Math.min(2500, Math.max(40, ms)); this.rumbleUntil = now + ms; this.rumbleS = strong;
    const c = (x) => Math.min(1, Math.max(0, x));
    try { const r = v.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: c(strong), weakMagnitude: c(weak) }); r && r.catch && r.catch(() => {}); } catch (e) { /* unsupported pad */ }
  }
  btn(i) { return this.cur[i]; }
  hit(i) { return this.cur[i] && !this.prev[i]; }
  rel(i) { return !this.cur[i] && this.prev[i]; }
  hold(key, on) {
    const inp = this.g.input;
    if (on && !this.held.has(key)) { this.held.add(key); inp.vPress(key); }
    else if (!on && this.held.has(key)) { this.held.delete(key); inp.vRelease(key); }
  }
  tap(key) { const inp = this.g.input; inp.vPress(key); inp.vReleaseLater(key); }
  releaseAll() { for (const k of [...this.held]) this.hold(k, false); const a = this.g.input.axis; a.x = a.y = 0; a.on = false; }
  // synthetic key for DOM listeners (title menu, global shortcuts)
  key(code) {
    dispatchEvent(new KeyboardEvent('keydown', { code, key: code, bubbles: true }));
    dispatchEvent(new KeyboardEvent('keyup', { code, key: code, bubbles: true }));
  }

  update(dt) {
    // a pad pressed while another window has the focus does not play this game
    const p = document.hasFocus() ? this.pad() : null;
    if (!p) { if (this.held.size) this.releaseAll(); return; }
    this.prev = this.cur.slice();
    for (let i = 0; i < 17; i++) { const b = p.buttons[i]; this.cur[i] = !!b && (b.pressed || b.value > 0.45); }
    const lx = dz(p.axes[0] || 0), ly = dz(p.axes[1] || 0), rx = dz(p.axes[2] || 0), ry = dz(p.axes[3] || 0);
    const anyInput = this.cur.some((v, i) => v && !this.prev[i]) || Math.hypot(lx, ly) > 0.3 || Math.hypot(rx, ry) > 0.3;
    if (anyInput) { this.setActive(true); this.g.audio?.init?.(); }
    if (!this.active) return;
    const g = this.g, inp = g.input;
    // directional "navigation" signal with auto-repeat (stick or d-pad)
    let nav = null;
    if (this.btn(B.UP) || ly < -0.6) nav = 'up'; else if (this.btn(B.DOWN) || ly > 0.6) nav = 'down';
    else if (this.btn(B.LEFT) || lx < -0.6) nav = 'left'; else if (this.btn(B.RIGHT) || lx > 0.6) nav = 'right';
    let navHit = null;
    if (nav !== this.navDir) { this.navDir = nav; this.navT = 0.38; navHit = nav; }
    else if (nav) { this.navT -= dt; if (this.navT <= 0) { this.navT = 0.11; navHit = nav; } }

    const modal = MODALS.find((id) => { const el = document.getElementById(id); return el && !el.classList.contains('hide'); });
    if (g.mode === 'title' || g.mode === 'loading' || modal) {
      this.releaseAll();
      if (modal && !(g.mode === 'title' && modal === 'menuModal' && false)) this.menuNav(modal, navHit);
      else if (g.mode === 'title') {
        if (navHit === 'up') this.key('ArrowUp'); else if (navHit === 'down') this.key('ArrowDown');
        if (this.hit(B.A) || this.hit(B.START)) this.key('Enter');
        const upd = document.getElementById('t-upd'); if (this.hit(B.Y) && upd && !upd.classList.contains('hide')) document.getElementById('b-upd').click();
      }
      if (modal === 'pause' && (this.hit(B.START) || this.hit(B.B) && !this.focusIsRange())) g.resume();
      return;
    }
    this.clearFocus();
    // photo mode reads the pad directly (sticks, LB/RB, A, B/Start): no gameplay keys
    if (g.mode === 'photo') { this.releaseAll(); return; }
    if (g.mode === 'dance') {
      this.releaseHolds(); inp.axis.x = inp.axis.y = 0; inp.axis.on = false;
      for (const [k, a, b] of [['KeyA', B.LEFT, B.X], ['KeyS', B.DOWN, B.A], ['KeyW', B.UP, B.Y], ['KeyD', B.RIGHT, B.B]]) if (this.hit(a) || this.hit(b)) this.tap(k);
      if (this.hit(B.START)) this.tap('Escape'); return;
    }
    if (g.mode === 'forge') { this.releaseHolds(); inp.axis.on = false; if (this.hit(B.A) || this.hit(B.X) || this.hit(B.RT)) this.tap('KeyJ'); return; }
    if (g.mode === 'fishing') {
      const a = inp.axis; a.x = lx; a.y = -ly; a.on = Math.hypot(lx, ly) > 0.05;
      this.hold('KeyJ', this.btn(B.X) || this.btn(B.A) || this.btn(B.RT));
      if (this.hit(B.B) || this.hit(B.START)) this.tap('Escape');
      return;
    }
    if (g.mode === 'telescopio') { // either stick moves the lens
      const u = Math.abs(rx) + Math.abs(ry) > Math.abs(lx) + Math.abs(ly) ? [rx, ry] : [lx, ly], a = inp.axis; a.x = u[0]; a.y = -u[1]; a.on = Math.hypot(...u) > 0.05;
      if (this.hit(B.A) || this.hit(B.X) || this.hit(B.RT)) this.tap('KeyE'); if (this.hit(B.B) || this.hit(B.START)) this.tap('Escape');
      return;
    }
    // at the wheel: A or RT to go, B or LT to stop, a shoulder to slide, X or Y for what is in the basket
    if (g.zucche?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; a.x = lx + (this.btn(B.RIGHT) ? 1 : 0) - (this.btn(B.LEFT) ? 1 : 0); this.steer = Math.max(-1, Math.min(1, a.x)); a.x = a.y = 0; a.on = false; for (const k of ['KeyJ', 'KeyK', 'ShiftLeft']) this.hold(k, false);
      this.hold('KeyW', this.btn(B.A) || this.btn(B.RT) || ly < -0.45 || this.btn(B.UP)); this.hold('KeyS', this.btn(B.B) || this.btn(B.LT) || ly > 0.6 || this.btn(B.DOWN)); this.hold('Space', this.btn(B.LB) || this.btn(B.RB)); if (this.hit(B.X) || this.hit(B.Y)) this.tap('KeyE'); if (this.hit(B.START)) g.pause(); return;
    }
    // the paper boat: the stick walks, A digs, B pours, Y calls the boat back, X looks from above
    if (g.barchetta?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; a.x = clamp1(lx); a.y = clamp1(-ly); a.on = Math.hypot(a.x, a.y) > 0.16; g.barchetta.pad = { scava: this.btn(B.A) || this.btn(B.RT), versa: this.btn(B.B) || this.btn(B.LT), corri: this.btn(B.RB) || this.btn(B.LB) }; if (this.hit(B.Y)) this.tap('KeyF'); if (this.hit(B.X)) this.tap('KeyR'); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.barchetta?.pad) g.barchetta.pad = null;
    if (g.gregge?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; a.x = clamp1(lx); a.y = clamp1(-ly); a.on = Math.hypot(a.x, a.y) > 0.16; g.gregge.pad = { x: clamp1(rx), y: clamp1(ry), giu: this.btn(B.B) || this.btn(B.LT), abb: this.hit(B.A) || this.hit(B.RT) }; if (this.hit(B.Y)) this.tap('KeyF'); if (this.hit(B.X)) this.tap('KeyR'); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.gregge?.pad) g.gregge.pad = null;
    if (g.crepe?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) : 0); g.crepe.pad = { x: q(lx), y: q(-ly), rx: q(rx), ry: q(ry), a: this.btn(B.A) || this.btn(B.RT), b: this.btn(B.B) || this.btn(B.LT) }; if (this.hit(B.Y)) this.tap('KeyF'); if (this.hit(B.X)) this.tap('Space'); if (this.hit(B.RB)) this.tap('KeyE'); if (this.hit(B.LB)) this.tap('KeyR'); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.crepe?.pad) g.crepe.pad = null;
    if (g.corda?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) : 0); g.corda.pad = { x: q(lx) || q(rx), y: q(-ly) || q(-ry), l: this.btn(B.LT) || this.btn(B.LB), r: this.btn(B.RT) || this.btn(B.RB) }; if (this.hit(B.A)) this.tap('Space'); if (this.hit(B.X) || this.hit(B.Y)) this.tap('KeyF'); if (this.hit(B.B)) this.tap('KeyS'); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.corda?.pad) g.corda.pad = null;
    if (g.vespera?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) : 0); g.vespera.pad = { x: q(lx) || q(rx), y: q(-ly) || q(-ry), s: this.btn(B.RT) || this.btn(B.LT) }; if (this.hit(B.A)) this.tap('Space'); if (this.hit(B.X)) this.tap('KeyF'); if (this.hit(B.RB) || this.hit(B.Y)) this.tap('KeyE'); if (this.hit(B.LB)) this.tap('KeyQ'); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.vespera?.pad) g.vespera.pad = null;
    if (g.carillon?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; a.x = clamp1(lx); a.y = clamp1(-ly); a.on = Math.hypot(a.x, a.y) > 0.16; g.carillon.pad = { giu: this.btn(B.RT) || this.btn(B.LT) }; if (this.hit(B.A)) this.tap('Space'); if (this.hit(B.Y)) this.tap('KeyF'); if (this.hit(B.B)) this.tap('KeyQ'); if (this.hit(B.X)) this.tap('KeyH'); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.carillon?.pad) g.carillon.pad = null;
    if (g.grinza?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) : 0); g.grinza.pad = { x: q(lx) || q(rx), y: q(-ly) || q(-ry), a: this.btn(B.A) || this.btn(B.RT), y1: this.btn(B.Y) || this.btn(B.LT) }; if (this.hit(B.X)) this.tap('KeyX'); if (this.hit(B.B)) this.tap('KeyZ'); if (this.hit(B.LB)) this.tap('KeyH'); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.grinza?.pad) g.grinza.pad = null;
    if (g.strappo?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) : 0); g.strappo.pad = { x: q(lx) || q(rx), y: q(-ly) || q(-ry), a: this.btn(B.A) || this.btn(B.RT), b: this.btn(B.B) || this.btn(B.LT) }; if (this.hit(B.X)) this.tap('KeyZ'); if (this.hit(B.LB)) this.tap('KeyH'); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.strappo?.pad) g.strappo.pad = null;
    if (g.ponte?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) : 0); g.ponte.pad = { x: q(lx), y: q(ly), cx: q(rx), cy: q(ry) }; if (this.hit(B.A)) this.tap('KeyE'); if (this.hit(B.B)) this.tap('KeyZ'); if (this.hit(B.LB)) this.tap('KeyH'); for (const [b, k] of [[B.UP, 'ArrowUp'], [B.DOWN, 'ArrowDown'], [B.LEFT, 'ArrowLeft'], [B.RIGHT, 'ArrowRight']]) if (this.hit(b)) this.tap(k); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.ponte?.pad) g.ponte.pad = null;
    if (g.cortile?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.16 ? clamp1(v) : 0), dx = (this.btn(B.RIGHT) ? 1 : 0) - (this.btn(B.LEFT) ? 1 : 0), dy = (this.btn(B.UP) ? 1 : 0) - (this.btn(B.DOWN) ? 1 : 0); inp.axis.x = q(lx) || dx; inp.axis.y = q(-ly) || dy; inp.axis.on = !!(inp.axis.x || inp.axis.y); g.cortile.pad = { tiro: this.btn(B.X), corre: this.btn(B.RT) || this.btn(B.RB) }; if (this.hit(B.A)) this.tap('KeyE'); if (this.hit(B.B)) this.tap('Space'); if (this.hit(B.Y)) this.tap('KeyQ'); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.drago?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) : 0); g.drago.pad = { x: q(lx), y: q(-ly), cx: q(rx), cy: q(-ry), a: this.btn(B.RT) || this.btn(B.RB) }; if (this.hit(B.A) || this.hit(B.B)) this.tap('Space'); if (this.hit(B.LT) || this.hit(B.LB) || this.hit(B.X) || this.hit(B.Y)) this.tap('KeyE'); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.drago?.pad) g.drago.pad = null;
    if (g.rigattiere?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.16 ? clamp1(v) : 0); g.rigattiere.pad = { x: q(lx), y: q(ly), sa: this.btn(B.A), us: this.btn(B.X) || this.btn(B.RT), en: this.hit(B.Y), al: this.hit(B.RB) || this.hit(B.B) }; if (this.hit(B.START)) g.pause(); return;
    }
    if (g.rigattiere?.pad) g.rigattiere.pad = null;
    if (g.sportello?.on && (g.mode === 'play' || g.sportello.fase === 'fine') && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) * Math.abs(v) : 0); g.sportello.pad = { x: q(lx), y: q(ly), ok: this.hit(B.A), pa: this.hit(B.X), to: this.hit(B.B), la: this.hit(B.Y), va: this.hit(B.RB) }; if (g.mode === 'play' && this.hit(B.START)) g.pause(); return;
    }
    if (g.sportello?.pad) g.sportello.pad = null;
    if (g.modellino?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && ((g.mode === 'play' && g.modellino.modo === 'pinze') || g.modellino.conta)) {
      const q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) * Math.abs(v) : 0); g.modellino.pad = { x: q(lx) + q(rx) * 0.5, y: q(ly) + q(ry) * 0.5, ok: this.hit(B.A) || this.hit(B.X), no: this.hit(B.B) }; if (g.mode === 'play' && this.hit(B.START)) g.pause(); return;
    }
    if (g.modellino?.pad) g.modellino.pad = null;
    if (g.radio?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.radio.conta)) {
      const R = g.radio, q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) * Math.abs(v) : 0); if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      R.pad = { x: clamp1(q(lx) + (this.btn(B.RB) || this.btn(B.RT) ? 1 : 0) - (this.btn(B.LB) || this.btn(B.LT) ? 1 : 0)) }; const a = inp.axis; a.x = R.tieni ? 0 : clamp1(lx); a.y = R.tieni ? 0 : clamp1(-ly); a.on = Math.hypot(a.x, a.y) > 0.16; inp.mouse.dx += rx * Math.abs(rx) * 1100 * dt; inp.mouse.dy += ry * Math.abs(ry) * 800 * dt;
      if (this.hit(B.LB) || this.hit(B.LT)) this.tap('KeyQ'); if (this.hit(B.RB) || this.hit(B.RT)) this.tap('KeyR'); if (this.hit(B.A)) this.tap('Space'); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.radio?.pad) g.radio.pad = null;
    if (g.clessidra?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.clessidra.conta)) {
      const R = g.clessidra, q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) * Math.abs(v) : 0); if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      R.pad = { rx: q(rx), ry: q(ry), prendi: this.btn(B.RT), versa: this.btn(B.LT), salta: this.btn(B.A), capo: this.hit(B.Y) ? 1 : 0 }; const a = inp.axis; a.x = clamp1(lx); a.y = clamp1(-ly); a.on = Math.hypot(a.x, a.y) > 0.2;
      if (this.hit(B.LB)) this.tap('KeyQ'); if (this.hit(B.RB)) this.tap('KeyR'); if (this.hit(B.A)) this.tap('Space'); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.clessidra?.pad) g.clessidra.pad = null;
    // the baton: left stick is the hand, A brings them in and holds, X beats for those who'd rather
    if (g.bacchetta?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.bacchetta.conta)) {
      const R = g.bacchetta, q = clamp1; if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      const a = this.hit(B.A) || this.hit(B.RB), x = q(Math.hypot(lx, ly) > Math.hypot(rx, ry) ? lx : rx), y = q(Math.hypot(lx, ly) > Math.hypot(rx, ry) ? ly : ry); for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'Space', 'ShiftLeft']) this.hold(k, false); inp.axis.on = false; R.pad = { x, y, fermo: Math.hypot(x, y) < 0.02, a, ta: !!(this.btn(B.A) || this.btn(B.RB) || this.btn(B.X)), b: this.hit(B.X) }; if (this.hit(B.START)) g.pause(); R.padA = 1; return;
    }
    if (g.bacchetta?.padA) { g.bacchetta.padA = 0; g.bacchetta.pad = null; }
    // the needle that doesn't know: left stick runs, A jumps, RT is red, LT is blue, Y asks the way
    if (g.ago?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.ago.conta)) {
      const R = g.ago, q = clamp1; if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'Space', 'ShiftLeft']) this.hold(k, false); inp.axis.on = false; R.pad = { x: q(lx), y: q(-ly), cx: q(rx), cy: q(-ry), s: !!this.btn(B.A), r: !!(this.btn(B.RT) || this.btn(B.RB)), b: !!(this.btn(B.LT) || this.btn(B.LB)) }; if (this.hit(B.Y) || this.hit(B.X)) this.tap('KeyF'); if (this.hit(B.START)) g.pause(); R.padA = 1; return;
    }
    if (g.ago?.padA) { g.ago.padA = 0; g.ago.pad = null; }
    // mother dough: left stick rolls, right stick looks, A squashes and jumps (in the air it puffs), RT or LT sticks, Y shows the way
    if (g.madre?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.madre.conta)) {
      const R = g.madre, q = clamp1; if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'Space', 'ShiftLeft']) this.hold(k, false); inp.axis.on = false; R.pad = { x: q(lx), y: q(-ly), cx: q(rx), cy: q(-ry), s: !!this.btn(B.A), p: !!(this.btn(B.RT) || this.btn(B.LT) || this.btn(B.RB)) }; if (this.hit(B.Y) || this.hit(B.X)) this.tap('KeyF'); if (this.hit(B.START)) g.pause(); R.padA = 1; return;
    }
    if (g.madre?.padA) { g.madre.padA = 0; g.madre.pad = null; }
    // words in soap: left stick flies, right stick says where the fan blows (at rest: towards the bubble), RT or A blows, Y shows the way, LT looks far
    if (g.sapone?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.sapone.conta)) {
      const R = g.sapone, q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) : 0); if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'Space', 'ShiftLeft']) this.hold(k, false); inp.axis.on = false; R.pad = { x: q(lx), y: q(-ly), ax: q(rx), ay: q(-ry), s: this.btn(B.RT) || this.btn(B.A) || this.btn(B.RB) ? 1 : 0, t: this.btn(B.LT) ? 1 : 0 }; if (this.hit(B.Y) || this.hit(B.X)) this.tap('KeyF'); if (this.hit(B.START)) g.pause(); R.padA = 1; return;
    }
    if (g.sapone?.padA) { g.sapone.padA = 0; g.sapone.pad = null; }
    // the house that does not sleep: left stick moves the platform, the bumpers move the noise, A another tool, Y asks the doorkeeper, LT sees it all
    if (g.insonni?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.insonni.conta)) {
      const R = g.insonni, q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) : 0); if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyQ', 'KeyE', 'ShiftLeft']) this.hold(k, false); inp.axis.on = false; R.pad = { x: q(lx), y: q(-ly), q: !!this.btn(B.LB), e: !!this.btn(B.RB), t: this.btn(B.LT) ? 1 : 0 }; if (this.hit(B.A)) this.tap('Space'); if (this.hit(B.Y) || this.hit(B.X)) this.tap('KeyF'); if (this.hit(B.START)) g.pause(); R.padA = 1; return;
    }
    if (g.insonni?.padA) { g.insonni.padA = 0; g.insonni.pad = null; }
    // on tiptoe: left stick says where, A puts the foot down, LT makes it small, Y picks another one, X rings; right stick looks around and from afar
    if (g.punta?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.punta.conta)) {
      const R = g.punta, q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) : 0); if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ShiftLeft']) this.hold(k, false); inp.axis.on = false; R.pad = { x: q(lx), y: q(-ly), rx: q(rx), ry: q(ry), t: !!(this.btn(B.LT) || this.btn(B.LB) || this.btn(B.RT)) }; if (this.hit(B.A)) this.tap('Space'); if (this.hit(B.Y) || this.hit(B.RB)) this.tap('KeyQ'); if (this.hit(B.X)) this.tap('KeyE'); if (this.hit(B.START)) g.pause(); R.padA = 1; return;
    }
    if (g.punta?.padA) { g.punta.padA = 0; g.punta.pad = null; }
    // the house that falls: left stick moves, right stick looks, the triggers go up and down, A takes and leaves, X turns the piece
    if (g.caduta?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.caduta.conta)) {
      const R = g.caduta, q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) : 0); if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'Space', 'ShiftLeft']) this.hold(k, false); inp.axis.on = false; R.pad = { x: q(lx), y: q(-ly), v: (this.btn(B.RT) || this.btn(B.RB) || this.btn(B.UP) ? 1 : 0) - (this.btn(B.LT) || this.btn(B.LB) || this.btn(B.DOWN) ? 1 : 0) }; inp.mouse.dx += rx * Math.abs(rx) * 1000 * dt; inp.mouse.dy += ry * Math.abs(ry) * 760 * dt; if (this.hit(B.A)) this.tap('KeyE'); if (this.hit(B.X) || this.hit(B.Y)) this.tap('KeyQ'); if (this.hit(B.START)) g.pause(); R.padA = 1; return;
    }
    if (g.caduta?.padA) { g.caduta.padA = 0; g.caduta.pad = null; }
    // the last cabin: left stick walks and climbs, X takes and puts down, A (held) listens, the right trigger brakes
    if (g.funivia?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.funivia.conta)) {
      const R = g.funivia; if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      const a = inp.axis; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD']) this.hold(k, false); a.x = (Math.abs(lx) > 0.16 ? clamp1(lx) : 0) || (this.btn(B.RIGHT) ? 1 : this.btn(B.LEFT) ? -1 : 0); a.y = (Math.abs(ly) > 0.5 ? -clamp1(ly) : 0) || (this.btn(B.UP) ? 1 : this.btn(B.DOWN) ? -1 : 0); a.on = !!(a.x || a.y); this.hold('KeyE', this.btn(B.A)); this.hold('Space', this.btn(B.RT) || this.btn(B.LT)); if (this.hit(B.X) || this.hit(B.Y)) this.tap('KeyQ'); if (this.hit(B.START)) g.pause(); R.padA = 1; return;
    }
    if (g.funivia?.padA) { g.funivia.padA = 0; for (const k of ['KeyE', 'Space']) this.hold(k, false); inp.axis.on = false; }
    // without threads: left stick moves the cross, A lifts, B lowers and bows, the triggers raise her hands
    if (g.fili?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.fili.conta)) {
      const R = g.fili; if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      const a = inp.axis; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD']) this.hold(k, false); a.x = (Math.abs(lx) > 0.16 ? clamp1(lx) : 0) || (this.btn(B.RIGHT) ? 1 : this.btn(B.LEFT) ? -1 : 0); a.y = (Math.abs(ly) > 0.16 ? -clamp1(ly) : 0) || (this.btn(B.UP) ? 1 : this.btn(B.DOWN) ? -1 : 0); a.on = !!(a.x || a.y); this.hold('Space', this.btn(B.A) || this.btn(B.Y)); this.hold('ShiftLeft', this.btn(B.B)); this.hold('KeyQ', this.btn(B.LT) || this.btn(B.LB)); this.hold('KeyE', this.btn(B.RT) || this.btn(B.RB)); if (this.hit(B.START)) g.pause(); R.padA = 1; return;
    }
    if (g.fili?.padA) { g.fili.padA = 0; for (const k of ['KeyE', 'KeyQ', 'Space', 'ShiftLeft']) this.hold(k, false); inp.axis.on = false; }
    // twenty rails: left stick walks, A (held) picks up and lays, B takes the last one back, X whistles
    if (g.binari?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.binari.conta)) {
      const R = g.binari; if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      const a = inp.axis, sp = 1400 * dt; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD']) this.hold(k, false); a.x = (Math.abs(lx) > 0.16 ? clamp1(lx) : 0) || (this.btn(B.RIGHT) ? 1 : this.btn(B.LEFT) ? -1 : 0); a.y = (Math.abs(ly) > 0.16 ? -clamp1(ly) : 0) || (this.btn(B.UP) ? 1 : this.btn(B.DOWN) ? -1 : 0); a.on = !!(a.x || a.y); inp.mouse.dx += Math.sign(rx) * rx * rx * sp; this.hold('KeyE', this.btn(B.A) || this.btn(B.RT)); this.hold('KeyQ', this.btn(B.B) || this.btn(B.LB)); this.hold('Space', this.btn(B.X) || this.btn(B.Y)); if (this.hit(B.START)) g.pause(); R.padA = 1; return;
    }
    if (g.binari?.padA) { g.binari.padA = 0; for (const k of ['KeyE', 'KeyQ', 'Space']) this.hold(k, false); inp.axis.on = false; }
    // the ice: left stick steers, RT pushes, LT brakes, A held and let go jumps, X spins
    if (g.lastra?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.lastra.conta)) {
      const R = g.lastra; if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      const a = inp.axis, sp = 1400 * dt; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD']) this.hold(k, false); a.x = (Math.abs(lx) > 0.12 ? clamp1(lx) : 0) || (this.btn(B.RIGHT) ? 1 : this.btn(B.LEFT) ? -1 : 0); a.y = 0; a.on = !!a.x; R.padG = this.btn(B.RT) || this.btn(B.RB) || ly < -0.5; R.padF = this.btn(B.LT) || this.btn(B.LB) || ly > 0.7; inp.mouse.dx += Math.sign(rx) * rx * rx * sp; inp.mouse.dy += Math.sign(ry) * ry * ry * sp * 0.7; this.hold('Space', this.btn(B.A)); this.hold('KeyE', this.btn(B.X) || this.btn(B.Y)); if (this.hit(B.START)) g.pause(); R.padA = 1; return;
    }
    if (g.lastra?.padA) { g.lastra.padA = 0; g.lastra.padG = g.lastra.padF = false; for (const k of ['KeyE', 'Space']) this.hold(k, false); inp.axis.on = false; }
    // the old dog: left stick walks, right stick looks, RT nose down, LT muzzle up, RB runs, A digs or sits
    if (g.naso?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.naso.conta)) {
      const R = g.naso; if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      const a = inp.axis, q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) : 0), sp = 1400 * dt; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyJ', 'KeyK']) this.hold(k, false); a.x = q(lx) || (this.btn(B.RIGHT) ? 1 : this.btn(B.LEFT) ? -1 : 0); a.y = q(-ly) || (this.btn(B.UP) ? 1 : this.btn(B.DOWN) ? -1 : 0); a.on = !!(a.x || a.y); inp.mouse.dx += Math.sign(rx) * rx * rx * sp; inp.mouse.dy += Math.sign(ry) * ry * ry * sp * 0.7; this.hold('KeyE', this.btn(B.RT) || this.btn(B.X)); this.hold('KeyQ', this.btn(B.LT) || this.btn(B.Y)); this.hold('ShiftLeft', this.btn(B.RB) || this.btn(B.L3) || this.btn(B.B)); if (this.hit(B.A)) this.tap('Space'); if (this.hit(B.START)) g.pause(); R.padA = 1; return;
    }
    if (g.naso?.padA) { g.naso.padA = 0; for (const k of ['KeyE', 'KeyQ', 'ShiftLeft']) this.hold(k, false); inp.axis.on = false; }
    if (g.tinta?.on && !g.ui.choiceResolve && !g.ui.dlgResolve && (g.mode === 'play' || g.tinta.conta)) {
      const R = g.tinta; if (R.conta) { if (this.hit(B.A) || this.hit(B.X)) R.padOk = 1; return; }
      if (this.hit(B.RB)) this.tap('KeyR');
    }
    if (g.vaso?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.16 ? clamp1(v) : 0); g.vaso.pad = { x: q(lx), y: q(ly), rx: q(rx), ry: q(ry), gira: (this.btn(B.RB) ? 1 : 0) - (this.btn(B.LB) ? 1 : 0), tempo: this.btn(B.RT), a: this.btn(B.A), uno: this.hit(B.Y), un: this.hit(B.X), ok: this.hit(B.B) }; if (this.hit(B.START)) g.pause(); return;
    }
    if (g.vaso?.pad) g.vaso.pad = null;
    if (g.scarpe?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.16 ? clamp1(v) : 0); g.scarpe.pad = { x: q(lx) || q(rx) || (this.btn(B.RIGHT) ? 1 : this.btn(B.LEFT) ? -1 : 0), y: q(-ly) || q(-ry) || (this.btn(B.UP) ? 1 : this.btn(B.DOWN) ? -1 : 0), a: this.btn(B.A) || this.btn(B.RT) || this.btn(B.X) }; if (this.hit(B.START)) g.pause(); return;
    }
    if (g.scarpe?.pad) g.scarpe.pad = null;
    if (g.onda?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.14 ? clamp1(v) : 0), su = this.btn(B.UP) ? 1 : this.btn(B.DOWN) ? -1 : 0, la = this.btn(B.RIGHT) ? 1 : this.btn(B.LEFT) ? -1 : 0; g.onda.pad = { x: q(lx) || la, y: q(-ly) || su, giu: this.btn(B.RT), fre: this.btn(B.LT), salta: this.hit(B.A), pr: this.btn(B.X) ? 0 : this.btn(B.Y) ? 1 : this.btn(B.B) ? 2 : -1 }; if (this.hit(B.START)) g.pause(); return;
    }
    if (g.onda?.pad) g.onda.pad = null;
    if (g.polvere?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.12 ? clamp1(v) * Math.min(1, Math.abs(v) + 0.15) : 0); g.polvere.pad = { x: q(lx), y: q(-ly), cx: q(rx), cy: q(-ry), acqua: this.btn(B.RT), piu: this.hit(B.RB), meno: this.hit(B.LB), su: this.hit(B.A), giu: this.hit(B.B), gira: this.hit(B.X), ann: this.hit(B.Y), fine: this.hit(B.LT) }; if (this.hit(B.START)) g.pause(); return;
    }
    if (g.polvere?.pad) g.polvere.pad = null;
    if (g.freccia?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const q = (v) => (Math.abs(v) > 0.12 ? clamp1(v) * Math.min(1, Math.abs(v) + 0.15) : 0); g.freccia.pad = { x: q(lx), y: q(-ly), cx: q(rx), cy: q(-ry), lento: this.btn(B.LT) || this.btn(B.LB) || this.btn(B.X), tira: this.hit(B.RT) || this.hit(B.RB) || this.hit(B.A), da: this.hit(B.B) || this.hit(B.Y) }; if (this.hit(B.START)) g.pause(); return;
    }
    if (g.freccia?.pad) g.freccia.pad = null;
    if (g.scacchi?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; a.x = clamp1(lx); a.y = clamp1(-ly); a.on = Math.hypot(a.x, a.y) > 0.3; for (const [q, k] of [['UP', 'KeyW'], ['DOWN', 'KeyS'], ['LEFT', 'KeyA'], ['RIGHT', 'KeyD'], ['A', 'KeyE'], ['X', 'Space'], ['B', 'KeyQ'], ['Y', 'KeyF'], ['RB', 'Tab']]) if (this.hit(B[q])) this.tap(k); if (this.hit(B.LB)) this.tap('Tab'); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.cortile?.pad) { g.cortile.pad = null; inp.axis.on = false; }
    // the long line: the stick walks, A held lays, B takes back, Y gives the push
    if (g.fila?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; a.x = clamp1(lx); a.y = clamp1(-ly); a.on = Math.hypot(a.x, a.y) > 0.16; g.fila.pad = { posa: this.btn(B.A), corri: this.btn(B.RT) || this.btn(B.LT) }; this.hold('KeyQ', this.btn(B.B)); if (this.hit(B.Y)) this.tap('KeyF'); if (this.hit(B.X)) this.tap('KeyR'); if (this.hit(B.START)) g.pause(); return;
    }
    if (g.fila?.pad) g.fila.pad = null;
    // the card table: stick and cross choose, A picks up and lays, X ends the turn, B takes back
    if (g.mazzo?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; a.x = clamp1(lx); a.y = clamp1(-ly); a.on = Math.hypot(a.x, a.y) > 0.3; for (const [q, k] of [['UP', 'ArrowUp'], ['DOWN', 'ArrowDown'], ['LEFT', 'ArrowLeft'], ['RIGHT', 'ArrowRight']]) if (this.hit(B[q])) this.tap(k); if (this.hit(B.A)) this.tap('KeyE'); if (this.hit(B.X)) this.tap('Space'); if (this.hit(B.B)) this.tap('KeyQ'); if (this.hit(B.START)) g.pause(); return;
    }
    // on the back of a crane: the stick flies, A or a trigger pulls the flock together, X calls, B or a shoulder rolls
    if (g.stormo?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyJ', 'KeyK']) this.hold(k, false); a.x = clamp1(lx + (this.btn(B.RIGHT) ? 1 : 0) - (this.btn(B.LEFT) ? 1 : 0)); a.y = clamp1(-ly + (this.btn(B.UP) ? 1 : 0) - (this.btn(B.DOWN) ? 1 : 0)); a.on = Math.hypot(a.x, a.y) > 0.08; this.hold('Space', this.btn(B.A) || this.btn(B.RT) || this.btn(B.LT)); if (this.hit(B.X) || this.hit(B.Y)) this.tap('KeyE'); if (this.hit(B.B) || this.hit(B.RB) || this.hit(B.LB)) this.tap('KeyQ'); if (this.hit(B.START)) g.pause(); return;
    }
    // the five houses: the stick moves the hand, A takes and puts, X or the shoulders turn, Y asks
    if (g.traslochi?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; a.x = clamp1(lx + rx * 0.5 + (this.btn(B.RIGHT) ? 0.4 : 0) - (this.btn(B.LEFT) ? 0.4 : 0)); a.y = clamp1(-ly - ry * 0.5 + (this.btn(B.UP) ? 0.4 : 0) - (this.btn(B.DOWN) ? 0.4 : 0)); a.on = Math.hypot(a.x, a.y) > 0.08; if (this.hit(B.A)) this.tap('KeyE'); if (this.hit(B.X) || this.hit(B.RB) || this.hit(B.LB)) this.tap('KeyR'); if (this.hit(B.Y)) this.tap('KeyH'); if (this.hit(B.START)) g.pause(); return;
    }
    // the pillow ring: the stick and the cross dodge, A jumps, B ducks, X hits, a trigger holds the pillow up, Y spends the golden feathers
    if (g.cuscini?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; for (const k of ['KeyJ', 'KeyW', 'KeyS', 'KeyA', 'KeyD']) this.hold(k, false); a.x = lx + (this.btn(B.RIGHT) ? 1 : 0) - (this.btn(B.LEFT) ? 1 : 0); a.y = -ly + (this.btn(B.UP) ? 1 : 0) - (this.btn(B.DOWN) ? 1 : 0); a.on = Math.hypot(a.x, a.y) > 0.3; this.hold('KeyK', this.btn(B.LT) || this.btn(B.LB)); if (this.hit(B.X) || this.hit(B.RT) || this.hit(B.RB)) this.tap('KeyJ'); if (this.hit(B.A)) this.tap('Space'); if (this.hit(B.B)) this.tap('KeyS'); if (this.hit(B.Y)) this.tap('KeyF'); if (this.hit(B.START)) g.pause(); return;
    }
    // the Silk Road: the stick unrolls, A winds back, Y asks, LB looks from above; in the courtyard one simply walks
    if (g.seta?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; a.x = lx; a.y = -ly; a.on = Math.hypot(lx, ly) > 0.05; const sp = 1400 * dt; if (g.seta.T) { this.hold('Space', this.btn(B.A) || this.btn(B.LT) || this.btn(B.RT)); this.hold('KeyC', this.btn(B.LB) || this.btn(B.RB)); if (this.hit(B.Y)) this.tap('KeyF'); } else { this.hold('ShiftLeft', this.btn(B.L3) || Math.hypot(lx, ly) > 0.97); inp.mouse.dx += Math.sign(rx) * rx * rx * sp; inp.mouse.dy += Math.sign(ry) * ry * ry * sp * 0.7; if (this.hit(B.A)) this.tap('KeyE'); if (this.hit(B.B)) this.tap('Space'); } if (this.hit(B.START)) g.pause(); return;
    }
    // at the inn above the clouds: A talks, X raises the glass, Y opens the notebook; on a sheet the cross or the stick chooses
    if (g.alba?.on && !g.ui.choiceResolve && (g.alba.pan || g.mode === 'play')) {
      const a = inp.axis; for (const k of ['KeyJ', 'KeyK']) this.hold(k, false); if (g.alba.pan) { a.x = a.y = 0; a.on = false; if (navHit) this.tap({ up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[navHit]); if (this.hit(B.A)) this.tap('KeyE'); if (this.hit(B.X)) this.tap('KeyR'); if (this.hit(B.B) || this.hit(B.Y)) this.tap('KeyQ'); return; }
      a.x = lx; a.y = -ly; a.on = Math.hypot(lx, ly) > 0.05; this.hold('ShiftLeft', this.btn(B.L3) || Math.hypot(lx, ly) > 0.97); const sp = 1400 * dt; inp.mouse.dx += Math.sign(rx) * rx * rx * sp; inp.mouse.dy += Math.sign(ry) * ry * ry * sp * 0.7; if (this.hit(B.A)) this.tap('KeyE'); if (this.hit(B.X) || this.hit(B.RT) || this.hit(B.LT) || this.hit(B.R3)) this.tap('KeyC'); if (this.hit(B.B)) this.tap(g.alba.lente ? 'KeyQ' : 'Space'); if (this.hit(B.Y)) this.tap('KeyR'); if (this.hit(B.START)) g.pause(); return;
    }
    // the valley in a pocket: left stick moves the clod, right stick the eye, A lays it, the shoulders turn it, Y back in the sack, X asks for advice
    if (g.tasca?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; for (const k of ['KeyJ', 'KeyK']) this.hold(k, false); a.x = lx + (this.btn(B.RIGHT) ? 0.5 : 0) - (this.btn(B.LEFT) ? 0.5 : 0); a.y = -ly + (this.btn(B.UP) ? 0.5 : 0) - (this.btn(B.DOWN) ? 0.5 : 0); a.on = Math.hypot(a.x, a.y) > 0.05; this.hold('KeyD', rx > 0.4); this.hold('KeyA', rx < -0.4); this.hold('KeyW', ry < -0.4); this.hold('KeyS', ry > 0.4); if (this.hit(B.A)) this.tap('Space'); if (this.hit(B.RB) || this.hit(B.RT)) this.tap('KeyE'); if (this.hit(B.LB) || this.hit(B.LT)) this.tap('KeyQ'); if (this.hit(B.Y)) this.tap('KeyR'); if (this.hit(B.X)) this.tap('KeyF'); if (this.hit(B.START)) g.pause(); return;
    }
    // the nine holes: either stick aims, A or the trigger (held) shoots, B thinks again, Y looks from above, X starts over
    if (g.golf?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; for (const k of ['KeyS', 'KeyA', 'KeyD', 'KeyJ', 'KeyK']) this.hold(k, false); a.x = lx * 0.7 + (this.btn(B.RIGHT) ? 0.35 : 0) - (this.btn(B.LEFT) ? 0.35 : 0); a.y = -ly; a.on = Math.hypot(a.x, a.y) > 0.05; this.hold('KeyW', this.btn(B.Y) || this.btn(B.UP) || this.btn(B.LB)); this.hold('KeyE', this.btn(B.A) || this.btn(B.RT)); if (this.hit(B.B)) this.tap('KeyQ'); if (this.hit(B.X)) this.tap('KeyR'); if (this.hit(B.START)) g.pause(); return;
    }
    // the kitchen: A takes and puts, X (held) chops and washes, B throws, Y dashes
    if (g.cena?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyK']) this.hold(k, false); a.x = lx + (this.btn(B.RIGHT) ? 1 : 0) - (this.btn(B.LEFT) ? 1 : 0); a.y = -ly + (this.btn(B.UP) ? 1 : 0) - (this.btn(B.DOWN) ? 1 : 0); a.on = Math.hypot(a.x, a.y) > 0.05; this.hold('KeyJ', this.btn(B.X) || this.btn(B.RT)); if (this.hit(B.A)) this.tap('KeyE'); if (this.hit(B.B)) this.tap('KeyQ'); if (this.hit(B.Y) || this.hit(B.RB)) this.tap('Space'); if (this.hit(B.START)) g.pause(); return;
    }
    // the dream guard: X the pillow, A rolls, the shoulders choose a toy, B sews it, Y calls the wave (or hurries it)
    if (g.guardia?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis, sp = 1400 * dt; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyK']) this.hold(k, false); a.x = lx; a.y = -ly; a.on = Math.hypot(lx, ly) > 0.05; inp.mouse.dx += Math.sign(rx) * rx * rx * sp; inp.mouse.dy += Math.sign(ry) * ry * ry * sp * 0.7; this.hold('KeyF', this.btn(B.Y)); if (this.hit(B.X) || this.hit(B.RT)) this.tap('KeyJ'); if (this.hit(B.A)) this.tap('Space'); if (this.hit(B.B)) this.tap('KeyE'); if (this.hit(B.LB) || this.hit(B.LEFT)) this.tap('KeyQ'); if (this.hit(B.RB) || this.hit(B.RIGHT)) this.tap('KeyR'); if (this.hit(B.START)) g.pause(); return;
    }
    // the pinball: the triggers are the bats, A pulls the plunger, a flick of the stick shakes the table
    if (g.flipper?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      for (const k of ['KeyW', 'KeyS', 'KeyJ', 'KeyK']) this.hold(k, false); inp.axis.on = false; this.hold('KeyA', this.btn(B.LT) || this.btn(B.LB) || this.btn(B.X)); this.hold('KeyD', this.btn(B.RT) || this.btn(B.RB) || this.btn(B.B)); this.hold('Space', this.btn(B.A)); const f = Math.abs(lx) > 0.75 ? Math.sign(lx) : 0; if (f && !this.flk) this.tap(f < 0 ? 'KeyQ' : 'KeyE'); this.flk = f; if (this.hit(B.START)) g.pause(); return;
    }
    // in the last minute: LT rewinds, RT forward, Y lets it run, B takes and puts down, A jumps
    if (g.minuto?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis, sp = 1400 * dt; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyJ', 'KeyK']) this.hold(k, false); a.x = lx; a.y = -ly; a.on = Math.hypot(lx, ly) > 0.05; inp.mouse.dx += Math.sign(rx) * rx * rx * sp; inp.mouse.dy += Math.sign(ry) * ry * ry * sp * 0.7; this.hold('KeyQ', this.btn(B.LT) || this.btn(B.LB)); this.hold('KeyR', this.btn(B.RT) || this.btn(B.RB)); if (this.hit(B.Y)) this.tap('KeyF'); if (this.hit(B.B) || this.hit(B.X)) this.tap('KeyE'); if (this.hit(B.A)) this.tap('Space'); if (this.hit(B.START)) g.pause(); return;
    }
    // on the river: LT raises the camera, RT shoots, B a crumb, Y the blade of grass, A the oar, the shoulders bring closer
    if (g.timidi?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis, sp = 1300 * dt, X = Math.abs(rx) + Math.abs(ry) > 0.05 ? [rx, ry] : [lx, ly]; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyF', 'KeyQ']) this.hold(k, false); a.x = a.y = 0; a.on = false; inp.mouse.dx += Math.sign(X[0]) * X[0] * X[0] * sp; inp.mouse.dy += Math.sign(X[1]) * X[1] * X[1] * sp * 0.7; this.hold('KeyK', this.btn(B.LT)); this.hold('Space', this.btn(B.A)); if (this.hit(B.RT) || this.hit(B.X)) this.tap('KeyJ'); if (this.hit(B.B)) this.tap('KeyE'); if (this.hit(B.Y)) this.tap('KeyR'); if (this.hit(B.RB)) inp.mouse.wheel -= 1.5; if (this.hit(B.LB)) inp.mouse.wheel += 1.5; if (this.hit(B.START)) g.pause(); return;
    }
    // on the cake: A jumps (and holds), X the spoon (held, it goes on), B the hand, LT cream, Y the nose
    if (g.torta?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis, sp = 1400 * dt; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyF', 'KeyQ']) this.hold(k, false); a.x = lx; a.y = -ly; a.on = Math.hypot(lx, ly) > 0.05; inp.mouse.dx += Math.sign(rx) * rx * rx * sp; inp.mouse.dy += Math.sign(ry) * ry * ry * sp * 0.7; this.hold('Space', this.btn(B.A)); this.hold('KeyJ', this.btn(B.X) || this.btn(B.RT)); if (this.hit(B.B)) this.tap('KeyE'); if (this.hit(B.Y)) this.tap('KeyR'); if (this.hit(B.LT) || this.hit(B.LB)) this.tap('KeyK'); if (this.hit(B.START)) g.pause(); return;
    }
    // in the dark: A jumps, X the fork, B the hand, LT a bell, the right triggers tiptoe, Y asks Olmo
    if (g.grotta?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis, sp = 1400 * dt; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyF', 'KeyQ']) this.hold(k, false); a.x = lx; a.y = -ly; a.on = Math.hypot(lx, ly) > 0.05; inp.mouse.dx += Math.sign(rx) * rx * rx * sp; inp.mouse.dy += Math.sign(ry) * ry * ry * sp * 0.7; if (this.hit(B.A)) this.tap('Space'); if (this.hit(B.X)) this.tap('KeyJ'); if (this.hit(B.B)) this.tap('KeyE'); if (this.hit(B.Y)) this.tap('KeyR'); if (this.hit(B.LT) || this.hit(B.LB)) this.tap('KeyK'); this.hold('ShiftLeft', this.btn(B.RT) || this.btn(B.RB)); if (this.hit(B.START)) g.pause(); return;
    }
    // on four paws: A jumps (and holds), X the paw, B the mouth, Y a word, the triggers creep and sit
    if (g.vicolo?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis, sp = 1400 * dt; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyK', 'KeyQ']) this.hold(k, false); a.x = lx; a.y = -ly; a.on = Math.hypot(lx, ly) > 0.05; inp.mouse.dx += Math.sign(rx) * rx * rx * sp; inp.mouse.dy += Math.sign(ry) * ry * ry * sp * 0.7; this.hold('Space', this.btn(B.A)); if (this.hit(B.X)) this.tap('KeyJ'); if (this.hit(B.B)) this.tap('KeyE'); if (this.hit(B.Y)) this.tap('KeyR'); this.hold('ShiftLeft', this.btn(B.RT) || this.btn(B.RB)); this.hold('KeyF', this.btn(B.LT) || this.btn(B.LB)); if (this.hit(B.START)) g.pause(); return;
    }
    // the palace: the shoulders turn the page, X the wheel, B the runner, Y an idea
    if (g.palazzo?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis, su = this.btn(B.UP) - this.btn(B.DOWN), de = this.btn(B.RIGHT) - this.btn(B.LEFT); for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyJ', 'KeyK', 'ShiftLeft', 'Space']) this.hold(k, false); a.x = de || lx; a.y = su || -ly; a.on = Math.hypot(a.x, a.y) > 0.3; if (this.hit(B.LB) || this.hit(B.LT)) this.tap('KeyQ'); if (this.hit(B.RB) || this.hit(B.RT)) this.tap('KeyE'); if (this.hit(B.X)) this.tap('KeyJ'); if (this.hit(B.B)) this.tap('KeyK'); if (this.hit(B.Y)) this.tap('KeyF'); if (this.hit(B.START)) g.pause(); return;
    }
    // the hanging wood: one button jumps and holds the thread, the right stick looks around
    if (g.sospeso?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis, sp = 1400 * dt; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyK', 'ShiftLeft']) this.hold(k, false); a.x = lx; a.y = -ly; a.on = Math.hypot(lx, ly) > 0.05; inp.mouse.dx += Math.sign(rx) * rx * rx * sp; inp.mouse.dy += Math.sign(ry) * ry * ry * sp * 0.7; this.hold('Space', this.btn(B.A)); this.hold('KeyJ', this.btn(B.RT) || this.btn(B.RB)); if (this.hit(B.X) || this.hit(B.LT) || this.hit(B.LB)) this.tap('KeyE'); if (this.hit(B.Y)) this.tap('KeyR'); if (this.hit(B.START)) g.pause(); return;
    }
    // the great descent: the stick leans, the triggers push and brake
    if (g.discesa?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; this.steer = undefined; for (const k of ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'KeyK']) this.hold(k, false); a.x = lx; a.y = -ly; a.on = Math.hypot(lx, ly) > 0.05; this.hold('Space', this.btn(B.A)); this.hold('KeyJ', this.btn(B.B)); this.hold('ShiftLeft', this.btn(B.RT) || this.btn(B.RB)); this.hold('KeyQ', this.btn(B.LB)); g.discesa.padFr = this.btn(B.LT); if (this.hit(B.X)) this.tap('KeyE'); if (this.hit(B.Y)) this.tap('KeyR'); if (this.hit(B.START)) g.pause(); return;
    }
    // the city without doors: the triggers draw, the right stick looks
    if (g.citta?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis; this.steer = undefined; for (const k of ['KeyJ', 'KeyK', 'KeyW', 'KeyS', 'ShiftLeft', 'KeyQ', 'Space']) this.hold(k, false); a.x = lx; a.y = -ly; a.on = Math.hypot(lx, ly) > 0.05; inp.mouse.dx += rx * Math.abs(rx) * 1100 * dt; inp.mouse.dy += ry * Math.abs(ry) * 800 * dt; if (this.hit(B.LT) || this.hit(B.LB)) this.tap('KeyJ'); if (this.hit(B.RT) || this.hit(B.RB)) this.tap('KeyK'); if (this.hit(B.A)) this.tap('Space'); if (this.hit(B.X) || this.hit(B.B)) this.tap('KeyE'); if (this.hit(B.Y)) this.tap('KeyR'); if (this.hit(B.START)) g.pause(); return;
    }
    // at the bench of the contraptions: the left stick walks round, the right one points; then, on the road, much as in a kart
    if (g.officina?.on && g.mode === 'play' && !g.ui.choiceResolve) {
      const a = inp.axis, O = g.officina, ban = O.st === 'banco'; for (const k of ['KeyJ', 'KeyK']) this.hold(k, false); if (ban) { this.steer = undefined; for (const k of ['KeyW', 'KeyS', 'Space', 'ShiftLeft', 'KeyQ']) this.hold(k, false); a.x = lx; a.y = -ly; a.on = Math.hypot(lx, ly) > 0.05; inp.mouse.dx += rx * Math.abs(rx) * 1100 * dt; inp.mouse.dy += ry * Math.abs(ry) * 1100 * dt; if (this.hit(B.A) || this.hit(B.RT)) this.tap('KeyJ'); if (this.hit(B.B) || this.hit(B.LT)) this.tap('KeyK'); if (this.hit(B.X)) this.tap('KeyR'); if (this.hit(B.Y)) this.tap('Space'); if (this.hit(B.RB) || navHit === 'right' && this.btn(B.RIGHT)) inp.mouse.wheel++; if (this.hit(B.LB) || navHit === 'left' && this.btn(B.LEFT)) inp.mouse.wheel--; if (this.hit(B.UP)) this.tap('KeyG'); if (this.hit(B.DOWN)) this.tap('KeyC'); if (this.hit(B.BACK)) this.tap('KeyQ'); }
      else { a.x = a.y = 0; a.on = false; this.steer = Math.max(-1, Math.min(1, lx + (this.btn(B.RIGHT) ? 1 : 0) - (this.btn(B.LEFT) ? 1 : 0))); inp.mouse.dx += rx * Math.abs(rx) * 900 * dt; inp.mouse.dy += ry * Math.abs(ry) * 700 * dt; this.hold('KeyW', this.btn(B.RT) || ly < -0.6 || this.btn(B.UP)); this.hold('KeyS', this.btn(B.LT) || ly > 0.6 || this.btn(B.DOWN)); this.hold('Space', this.btn(B.A)); this.hold('ShiftLeft', this.btn(B.RB)); this.hold('KeyQ', this.btn(B.LB)); if (this.hit(B.Y)) this.tap('KeyR'); if (this.hit(B.B)) this.tap('KeyE'); if (this.hit(B.X)) this.tap('KeyF'); }
      if (this.hit(B.START)) g.pause(); return;
    }
    if (this.steer !== undefined) { this.steer = undefined; this.hold('KeyW', false); this.hold('KeyS', false); }
    const teaching = !!g.flute?.listening; // a lesson: the player repeats the song during a scene
    const flute = g.mode === 'flute' || teaching;
    const dialog = !teaching && (g.mode === 'dialog' || g.mode === 'cutscene' || g.ui.choiceResolve);
    // left stick → movement
    const a = inp.axis;
    if (!flute && !dialog) {
      a.x = lx; a.y = -ly; a.on = Math.hypot(lx, ly) > 0.05;
      this.hold('ShiftLeft', this.btn(B.L3) || Math.hypot(lx, ly) > 0.97);
    } else { a.x = a.y = 0; a.on = false; this.hold('ShiftLeft', false); }
    // right stick → camera (as mouse delta)
    const sp = 1400 * dt;
    inp.mouse.dx += Math.sign(rx) * rx * rx * sp; inp.mouse.dy += Math.sign(ry) * ry * ry * sp * 0.7;
    if (this.hit(B.R3)) this.tap(!flute && !dialog && g.save?.items?.cipolla ? 'KeyX' : 'KeyQ');

    if (this.hit(B.START)) { if (g.mode === 'play') g.pause(); return; }
    if (this.hit(B.BACK) && g.mode === 'play') { g.pause(); g.ui.openPauseTab && g.ui.openPauseTab('map'); return; }

    if (dialog) {
      this.releaseHolds();
      if (g.ui.choiceResolve) { if (navHit === 'up') this.tap('ArrowUp'); if (navHit === 'down') this.tap('ArrowDown'); }
      if (this.hit(B.A) || this.hit(B.B) || this.hit(B.X)) this.tap('KeyE');
      return;
    }
    if (flute) {
      this.releaseHolds();
      // A ↓, X ←, Y ↑, B →, RB : five notes laid out like the on-screen staff (1..5)
      const notes = [B.A, B.X, B.Y, B.B, B.RB];
      notes.forEach((bi, i) => { if (this.hit(bi)) this.tap('Digit' + (i + 1)); });
      if (!teaching && (this.hit(B.UP) || this.hit(B.LB) || this.hit(B.LT))) this.tap('Escape');
      return;
    }
    // gameplay
    const canTalk = !document.getElementById('prompt')?.classList.contains('hide');
    // on the shadow stage the button is a jump: how long it is held decides how high
    if (g.level?.flat || g.level?.salto) { if (this.hit(B.A) && canTalk) this.tap('KeyE'); else this.hold('Space', this.btn(B.B) || this.btn(B.A) && (this.held.has('Space') || this.hit(B.A))); }
    else { this.hold('Space', false); if (this.hit(B.A)) this.tap(canTalk ? 'KeyE' : 'Space'); if (this.hit(B.B)) this.tap('Space'); }
    const aiming = g.player?.state === 'aim';
    this.hold('KeyJ', this.btn(B.X) || this.btn(B.RT) && !aiming);
    if (aiming && this.hit(B.RT)) this.tap('KeyJ');
    this.hold('KeyK', this.btn(B.RB) || this.btn(B.LT) && !aiming);
    if (this.hit(B.Y)) this.tap('KeyR');
    if (this.hit(B.LB)) this.tap('KeyQ');
    if (this.hit(B.UP)) this.tap('KeyF');
    if (this.hit(B.DOWN)) this.tap('KeyH');
    if (this.hit(B.RIGHT)) this.tap(g.save?.items?.gauntlet ? 'KeyG' : 'Tab');
    if (this.hit(B.LEFT)) this.tap(g.player?.hookAim ? 'KeyT' : g.save?.items?.spyglass && !g.player?.lockTarget ? 'KeyC' : 'LockPrev');
  }
  releaseHolds() { for (const k of ['KeyJ', 'KeyK', 'ShiftLeft', 'Space']) this.hold(k, false); }

  // ------------------------------------------------------------ menus
  focusables(root) {
    return [...root.querySelectorAll('button, input, select')].filter((el) => {
      if (el.disabled || el.tabIndex < -1) return false;
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false;
      return !el.closest('.hide');
    });
  }
  focusIsRange() { return this.focusEl && this.focusEl.type === 'range' && document.body.contains(this.focusEl); }
  clearFocus() { if (this.focusEl) this.focusEl.classList.remove('padfocus'); this.focusEl = null; }
  setFocus(el) {
    if (this.focusEl === el) return; this.clearFocus(); this.focusEl = el;
    if (el) { el.classList.add('padfocus'); el.scrollIntoView({ block: 'nearest' }); this.g.audio?.play?.('menu'); }
  }
  menuNav(id, nav) {
    const root = document.getElementById(id), list = this.focusables(root);
    if (!list.length) return;
    if (!list.includes(this.focusEl)) {
      const panel = id === 'pause' ? [...root.querySelectorAll('[id^="p-"]')].find((e) => !e.classList.contains('hide')) : null;
      const first = id === 'pause' ? list.find((e) => panel && panel.contains(e)) || list.find((e) => e.id === 'b-resume') : list.find((e) => e.classList.contains('btn')) || list[0];
      this.setFocus(first || list[0]); return;
    }
    const el = this.focusEl;
    // shoulder buttons switch pause tabs
    if (id === 'pause' && (this.hit(B.LB) || this.hit(B.RB))) {
      const tabs = [...document.querySelectorAll('#ptabs button')]; const i = tabs.findIndex((t) => t.classList.contains('on'));
      tabs[(i + (this.hit(B.RB) ? 1 : tabs.length - 1)) % tabs.length].click(); this.clearFocus(); return;
    }
    if (nav === 'left' || nav === 'right') {
      if (el.type === 'range') { const st = +el.step || 0.05; el.value = Math.min(+el.max, Math.max(+el.min, +el.value + (nav === 'right' ? st : -st))); el.dispatchEvent(new Event('input', { bubbles: true })); return; }
      if (el.tagName === 'SELECT') { const n = el.options.length; el.selectedIndex = (el.selectedIndex + (nav === 'right' ? 1 : n - 1)) % n; el.dispatchEvent(new Event('change', { bubbles: true })); return; }
    }
    if (nav) this.setFocus(this.spatial(list, el, nav) || el);
    if (this.hit(B.A)) {
      if (el.type === 'checkbox') { el.checked = !el.checked; el.dispatchEvent(new Event('change', { bubbles: true })); }
      else if (el.type !== 'range') el.click();
    }
    if (this.hit(B.B) && id === 'menuModal') this.key('Escape');
  }
  spatial(list, el, dir) {
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let best = null, bd = Infinity;
    for (const o of list) {
      if (o === el) continue;
      const q = o.getBoundingClientRect(), ox = q.left + q.width / 2, oy = q.top + q.height / 2;
      const dx = ox - cx, dy = oy - cy;
      const ok = dir === 'up' ? dy < -4 : dir === 'down' ? dy > 4 : dir === 'left' ? dx < -4 : dx > 4;
      if (!ok) continue;
      const main = dir === 'up' || dir === 'down' ? Math.abs(dy) : Math.abs(dx), side = dir === 'up' || dir === 'down' ? Math.abs(dx) : Math.abs(dy);
      const d = main + side * 2.2;
      if (d < bd) { bd = d; best = o; }
    }
    if (!best && (dir === 'up' || dir === 'down')) { const i = list.indexOf(el); best = list[(i + (dir === 'down' ? 1 : list.length - 1)) % list.length]; }
    return best;
  }
}
