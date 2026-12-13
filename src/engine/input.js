// Keyboard + mouse input with pointer lock and fallback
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
    this.axis = { x: 0, y: 0, on: false }; // analog stick (touch)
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
    canvas.addEventListener('wheel', (e) => { this.mouse.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
    document.addEventListener('pointerlockchange', () => {
      const was = this.locked;
      this.locked = document.pointerLockElement === canvas;
      if (was && !this.locked) this.lastLockLoss = performance.now();
      this.onLockChange && this.onLockChange(this.locked);
    });
    document.addEventListener('pointerlockerror', () => { this.lockFailed = true; });
  }
  norm(e) { return e.code; }
  requestLock() {
    if (this.locked) return;
    try {
      const p = this.canvas.requestPointerLock({ unadjustedMovement: false });
      if (p && p.catch) p.catch(() => { this.lockFailed = true; });
    } catch (err) { this.lockFailed = true; }
  }
  exitLock() { try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} }
  down(k) { return this.enabled && this.keys.has(k); }
  hit(k) { return this.enabled && this.pressed.has(k); }
  up(k) { return this.released.has(k); }
  any(...ks) { return ks.some((k) => this.down(k)); }
  anyHit(...ks) { return ks.some((k) => this.hit(k)); }
  mDown(b) { return this.enabled && (this.mouse.buttons & (1 << b)) !== 0; }
  mHit(b) { return this.enabled && this.mPressed.has(b); }
  mUp(b) { return this.mReleased.has(b); }
  consumeMouse() { const d = { dx: this.mouse.dx, dy: this.mouse.dy, wheel: this.mouse.wheel }; this.mouse.dx = 0; this.mouse.dy = 0; this.mouse.wheel = 0; return d; }
  endFrame() { this.pressed.clear(); this.released.clear(); this.mPressed.clear(); this.mReleased.clear(); for (const k of this.later) { this.keys.delete(k); this.released.add(k); } this.later.clear(); }
  vPress(k) { if (!this.keys.has(k)) this.pressed.add(k); this.keys.add(k); this.later.delete(k); }
  vRelease(k) { if (this.keys.has(k)) { this.keys.delete(k); this.released.add(k); } }
  vReleaseLater(k) { this.later.add(k); }
  clearAll() { this.axis.x = this.axis.y = 0; this.axis.on = false; this.later.clear(); this.keys.clear(); this.mouse.buttons = 0; this.endFrame(); this.consumeMouse(); }
}
