// Keyboard + mouse input with pointer lock and fallback.
// Game code reads canonical key codes (KeyJ = sword, Space = roll...). Rebinding maps the
// physical key the player chose onto that canonical code, so gameplay code never changes.
export const ACTIONS = [
  ['KeyW', 'Avanti'], ['KeyS', 'Indietro'], ['KeyA', 'Sinistra'], ['KeyD', 'Destra'], ['ShiftLeft', 'Corri'],
  ['KeyJ', 'Spada'], ['KeyK', 'Scudo'], ['Space', 'Capriola'], ['KeyE', 'Interagisci / parla'], ['KeyQ', 'Aggancia bersaglio'],
  ['Tab', 'Cambia bersaglio'], ['KeyR', 'Arco'], ['KeyG', 'Guanto del Vento'], ['KeyC', 'Cannocchiale'], ['KeyT', 'Rampino'], ['KeyX', 'Cipolla (riavvolgi)'], ['KeyF', 'Flauto'], ['KeyH', 'Pozione'], ['KeyP', 'Pausa / mappa'],
  ['Digit1', 'Nota 1'], ['Digit2', 'Nota 2'], ['Digit3', 'Nota 3'], ['Digit4', 'Nota 4'], ['Digit5', 'Nota 5'],
];
// keys that keep a fixed meaning (menus, system) and cannot be assigned
export const RESERVED = new Set(['Escape', 'Enter', 'NumpadEnter', 'MetaLeft', 'MetaRight', 'ContextMenu', 'F5', 'F11', 'F12', 'PrintScreen']);
const NAMES = { Space: 'Spazio', ShiftLeft: 'Shift', ShiftRight: 'Shift dx', ControlLeft: 'Ctrl', ControlRight: 'Ctrl dx', AltLeft: 'Alt', AltRight: 'Alt Gr',
  Tab: 'Tab', CapsLock: 'Bloc Maiusc', Backspace: '⌫', Escape: 'Esc', Enter: 'Invio', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→',
  Backquote: '\\', Minus: "'", Equal: 'ì', BracketLeft: 'è', BracketRight: '+', Backslash: 'ù', Semicolon: 'ò', Quote: 'à', Comma: ',', Period: '.', Slash: '-',
  IntlBackslash: '<', Insert: 'Ins', Delete: 'Canc', Home: 'Home', End: 'Fine', PageUp: 'Pag ↑', PageDown: 'Pag ↓' };
let layout = null; // the real keyboard layout, when the browser exposes it
try { navigator.keyboard?.getLayoutMap?.().then((m) => { layout = m; dispatchEvent(new Event('ventora-layout')); }).catch(() => {}); } catch (e) {}
export function keyName(code) {
  if (!code) return '—';
  if (/^(Key|Digit)|^(Backquote|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash|IntlBackslash)$/.test(code) && layout && layout.get(code)) return layout.get(code).toUpperCase();
  if (NAMES[code]) return NAMES[code];
  let m = /^Key([A-Z])$/.exec(code); if (m) return m[1];
  m = /^Digit(\d)$/.exec(code); if (m) return m[1];
  m = /^Numpad(.+)$/.exec(code); if (m) return 'Num ' + ({ Add: '+', Subtract: '-', Multiply: '*', Divide: '/', Decimal: '.' }[m[1]] || m[1]);
  return code;
}

const SWAP = { KeyA: 'KeyD', KeyD: 'KeyA', ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft' };
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.pressed = new Set();   // pressed this frame
    this.released = new Set();
    this.mouse = { dx: 0, dy: 0, wheel: 0, buttons: 0, x: 0, y: 0 };
    this.mPressed = new Set();
    this.mReleased = new Set();
    this.locked = false;
    this.wantLock = false;
    this.lockFailed = false;
    this.enabled = true;
    this.onLockChange = null;
    this.lastLockLoss = 0;
    // the world can be shown in a mirror (game/secondo.js): left and right change place for whoever reads the commands
    this.mirror = false; const self = this;
    this.axis = { _x: 0, get x() { return self.mirror ? -this._x : this._x; }, set x(v) { this._x = v; }, y: 0, on: false }; // analog stick (touch)
    this.later = new Set();

    window.addEventListener('keydown', (e) => {
      const k = this.norm(e);
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if (!this.keys.has(k)) this.pressed.add(k);
      this.keys.add(k);
    });
    window.addEventListener('keyup', (e) => { const k = this.norm(e); this.keys.delete(k); this.released.add(k); });
    window.addEventListener('blur', () => { this.keys.clear(); this.mouse.buttons = 0; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('mousedown', (e) => {
      if (e.target !== canvas && !this.locked) return;
      if (this.due) { this.due(e.button); e.preventDefault(); return; } // the mouse is the second player's
      this.mouse.buttons |= 1 << e.button;
      this.mPressed.add(e.button);
      if (e.button === 1) e.preventDefault();
    });
    window.addEventListener('mouseup', (e) => {
      this.mouse.buttons &= ~(1 << e.button);
      this.mReleased.add(e.button);
    });
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX; this.mouse.y = e.clientY;
      if (this.locked) { this.mouse.dx += e.movementX; this.mouse.dy += e.movementY; }
      else if (this.lockFailed && (this.mouse.buttons & 4 || this.mouse.buttons & 2 || this.dragLook)) {
        this.mouse.dx += e.movementX; this.mouse.dy += e.movementY;
      }
    });
    canvas.addEventListener('wheel', (e) => { if (this.due) { this.dueWheel = Math.sign(e.deltaY); e.preventDefault(); return; } this.mouse.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
    document.addEventListener('pointerlockchange', () => {
      const was = this.locked;
      this.locked = document.pointerLockElement === canvas;
      if (was && !this.locked) this.lastLockLoss = performance.now();
      if (this.locked && !this.lockPermanent) this.lockFailed = false; // the mouse is captured again: back to normal
      this.onLockChange && this.onLockChange(this.locked);
    });
    document.addEventListener('pointerlockerror', () => this.lockRefused());
  }
  // binds: { canonicalCode: physicalCode } for the actions the player moved
  setBindings(binds) {
    const map = new Map();
    for (const [canon] of ACTIONS) { const phys = (binds && binds[canon]) || canon; if (phys !== canon) map.set(phys, canon); }
    // a default key whose action moved elsewhere goes dead, unless another action now uses it
    for (const [canon] of ACTIONS) { const phys = (binds && binds[canon]) || canon; if (phys !== canon && !map.has(canon)) map.set(canon, '~' + canon); }
    this.binds = { ...(binds || {}) }; this.remap = map;
    this.keys.clear(); this.pressed.clear(); this.released.clear();
  }
  keyFor(canon) { return (this.binds && this.binds[canon]) || canon; }
  label(canon) { return keyName(this.keyFor(canon)); }
  norm(e) { const r = this.remap && this.remap.get(e.code); return r || e.code; }
  requestLock() {
    if (this.locked || this.lockPermanent || this.due) return;
    this.lockAsked = navigator.userActivation ? navigator.userActivation.isActive : true;
    try {
      const p = this.canvas.requestPointerLock({ unadjustedMovement: false });
      if (p && p.catch) p.catch(() => this.lockRefused());
    } catch (err) { this.lockRefused(); }
  }
  // refused without a click (resuming with Esc, right after a reload) is temporary: 'click to play' stays up;
  // refused right after a click means this page cannot capture the mouse (an embedded frame): drag to look instead
  lockRefused() { if (this.lockAsked) this.lockFailed = true; }
  exitLock() { try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} }
  side(k) { return (this.mirror && SWAP[k]) || k; }
  down(k) { return this.enabled && this.keys.has(this.side(k)); }
  hit(k) { return this.enabled && this.pressed.has(this.side(k)); }
  up(k) { return this.released.has(this.side(k)); }
  any(...ks) { return ks.some((k) => this.down(k)); }
  anyHit(...ks) { return ks.some((k) => this.hit(k)); }
  mDown(b) { return this.enabled && (this.mouse.buttons & (1 << b)) !== 0; }
  mHit(b) { return this.enabled && this.mPressed.has(b); }
  mUp(b) { return this.mReleased.has(b); }
  consumeMouse() { const d = { dx: this.mirror ? -this.mouse.dx : this.mouse.dx, dy: this.mouse.dy, wheel: this.mouse.wheel }; this.mouse.dx = 0; this.mouse.dy = 0; this.mouse.wheel = 0; return d; }
  endFrame() { this.pressed.clear(); this.released.clear(); this.mPressed.clear(); this.mReleased.clear(); for (const k of this.later) { this.keys.delete(k); this.released.add(k); } this.later.clear(); }
  vPress(k) { if (!this.keys.has(k)) this.pressed.add(k); this.keys.add(k); this.later.delete(k); }
  vRelease(k) { if (this.keys.has(k)) { this.keys.delete(k); this.released.add(k); } }
  vReleaseLater(k) { this.later.add(k); }
  clearAll() { this.axis.x = this.axis.y = 0; this.axis.on = false; this.later.clear(); this.keys.clear(); this.mouse.buttons = 0; this.endFrame(); this.consumeMouse(); }
}
