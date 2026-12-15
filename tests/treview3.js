// Third batch of review fixes: a refused mouse capture without a click is temporary and a capture clears the
// failure, resuming with Esc does not ask for the mouse, the pad's A that opens the photo mode takes no photo,
// the title music is not left muted by the pause, ambience asked before the audio existed plays once it starts.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  // ambience before the audio context: remembered and applied when the audio starts
  const r0 = await E(async () => { const g = __game, A = g.audio; const had = !!A.ctx;
    Object.assign(g.save.items, { sword: true, shield: true, flute: true, bow: true }); g.save.flags.gotGear = true; g.startPlaying('home'); await autoUntil(() => g.mode === 'play', 100);
    const kind = A.ambKind; if (!A.ctx) A.init(); await tick(1500); return [had, kind, A.ambGain ? +A.ambGain.gain.value.toFixed(2) : null, A.ctx && A.ctx.state]; });
  ok('ambiente sonoro attivo anche se l\'audio nasce dopo', r0[1] === 'outdoor' && r0[2] > 0.5, r0);
  // mouse capture: refusals without a click are temporary, a capture clears a failure
  const r1 = await E(() => { const g = __game, I = g.input; const out = [];
    I.lockFailed = false; I.lockAsked = false; I.lockRefused(); out.push(I.lockFailed);
    I.lockAsked = true; I.lockRefused(); out.push(I.lockFailed);
    const cv = g.canvas; Object.defineProperty(document, 'pointerLockElement', { get: () => cv, configurable: true }); document.dispatchEvent(new Event('pointerlockchange')); out.push(I.locked, I.lockFailed);
    Object.defineProperty(document, 'pointerLockElement', { get: () => null, configurable: true }); document.dispatchEvent(new Event('pointerlockchange')); out.push(g.mode);
    return out; });
  ok('cattura del mouse: un rifiuto senza clic non blocca, una cattura azzera l\'errore', r1[0] === false && r1[1] === true && r1[2] === true && r1[3] === false && r1[4] === 'pause', r1);
  // resuming with Esc does not ask for the mouse (the click hint shows instead)
  const r2 = await E(async () => { const g = __game, I = g.input; let asked = 0; const req = I.requestLock; I.requestLock = () => { asked++; };
    g.pauseOpenedAt = performance.now() - 1000; dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape' })); const m1 = g.mode, a1 = asked;
    g.pause(); g.pauseOpenedAt = performance.now() - 1000; dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyP', key: 'p' })); const m2 = g.mode, a2 = asked;
    I.requestLock = req; step(2); return [m1, a1, m2, a2, !document.getElementById('clickhint').classList.contains('hide')]; });
  ok('riprendere con Esc non chiede il mouse, con P sì', r2[0] === 'play' && r2[1] === 0 && r2[2] === 'play' && r2[3] === 1, r2);
  // photo mode opened with the pad's A: no photo from the same press
  const r3 = await E(async () => { const g = __game; let shots = 0; const tp0 = g.takePhoto; g.takePhoto = function () { shots++; this.photoShot = false; };
    const pad = { id: 'finto', connected: true, mapping: 'standard', buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0], vibrationActuator: null };
    navigator.getGamepads = () => [pad]; pad.buttons[0].pressed = true; step(1); pad.buttons[0].pressed = false; step(2);
    g.pause(); step(2); g.gamepad.setFocus(document.getElementById('b-photo')); step(1);
    pad.buttons[0].pressed = true; step(1); const m = g.mode; pad.buttons[0].pressed = false; step(30); const s0 = shots;
    pad.buttons[0].pressed = true; step(1); pad.buttons[0].pressed = false; step(2); const s1 = shots;
    pad.buttons[1].pressed = true; step(1); pad.buttons[1].pressed = false; step(2); const m2 = g.mode; g.resume(); step(2);
    navigator.getGamepads = () => []; step(2); g.gamepad.active = false; g.takePhoto = tp0; return [m, s0, s1, m2, g.mode]; });
  ok('modalità foto con A: nessuno scatto alla stessa pressione', r3[0] === 'photo' && r3[1] === 0 && r3[2] === 1 && r3[3] === 'pause', r3);
  // back to the title from the pause: the music is not left muted
  const r4 = await E(async () => { const g = __game, A = g.audio; g.pause(); await tick(800); const muted = A.trackGain ? A.trackGain.gain.value : null;
    document.getElementById('b-quit').click(); await tick(1200); return [g.mode, muted !== null && muted < 0.05, A.trackGain ? +A.trackGain.gain.value.toFixed(2) : null]; });
  ok('al titolo dalla pausa la musica torna', r4[0] === 'title' && r4[1] && r4[2] > 0.9, r4);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
