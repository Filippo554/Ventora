// controller rumble: hits, damage, boss-size jolts, the option switch, and no rumble without a pad in use
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => {
    const calls = []; window.__rum = calls;
    const pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
      vibrationActuator: { type: 'dual-rumble', playEffect: (t, o) => { calls.push([t, +o.strongMagnitude.toFixed(2), +o.weakMagnitude.toFixed(2), o.duration]); return Promise.resolve('complete'); } } };
    window.__pad = pad; navigator.getGamepads = () => [pad];
    window.press = (i, n = 1) => { pad.buttons[i].pressed = true; pad.buttons[i].value = 1; step(n); pad.buttons[i].pressed = false; pad.buttons[i].value = 0; step(2); };
  });
  const r = [];
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true }); g.save.songs.awake = true; g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  // keyboard player: no rumble
  r.push(await E(() => { __rum.length = 0; __game.gamepad.setActive(false); __game.camRig.shake(0.3, 0.25); return ['tastiera, nessuna vibrazione', __rum.length === 0]; }));
  // pad in use: a jolt rumbles, scaled by strength
  r.push(await E(() => { press(0); step(60); __rum.length = 0; const pl = __game.player; pl.iframes = 0; const d = pl.damage(1, pl.pos.clone().add({ x: 1, y: 0, z: 0 }), { force: true, blockable: false }); step(2); return ['danno', __rum.length === 1 && __rum[0][0] === 'dual-rumble' && __rum[0][1] > 0.3, JSON.stringify(__rum[0]), d, __game.gamepad.active, pl.state]; }));
  // a light tick right after does not cut the strong one
  r.push(await E(() => { __rum.length = 0; __game.camRig.shake(0.08, 0.1); return ['colpo leggero ignorato durante una forte', __rum.length === 0]; }));
  // long boss-size jolt is capped
  r.push(await E(() => { step(40); __game.gamepad.rumbleUntil = 0; __rum.length = 0; __game.camRig.shake(0.6, 2.5); const c = __rum[0]; return ['boss', !!c && c[3] <= 2500 && c[1] <= 1 && c[2] <= 1, JSON.stringify(c)]; }));
  // option off: silent; camera shake off: rumble still works
  r.push(await E(() => { step(200); __game.gamepad.rumbleUntil = 0; __rum.length = 0; __game.settings.rumble = false; __game.camRig.shake(0.3, 0.25); const off = __rum.length; __game.settings.rumble = true; __game.settings.shake = false; __game.applySettings(); __game.camRig.shake(0.3, 0.25); const on = __rum.length; __game.settings.shake = true; __game.applySettings(); return ['opzione', off === 0 && on === 1]; }));
  // the options checkbox exists and toggles the setting
  r.push(await E(() => { __game.pause(); __game.ui.openPauseTab && __game.ui.openPauseTab('opt'); step(2); const el = document.getElementById('o-rumble'); if (!el) return ['checkbox', false]; el.checked = false; el.dispatchEvent(new Event('change', { bubbles: true })); const v = __game.settings.rumble; el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); return ['checkbox', v === false && __game.settings.rumble === true]; }));
  // a pad without vibrationActuator does not throw
  r.push(await E(() => { __game.resume(); step(2); delete __pad.vibrationActuator; try { __game.camRig.shake(0.5, 0.5); step(2); return ['senza motori', true]; } catch (e) { return ['senza motori', false, e.message]; } }));
  console.log(r.map((x) => JSON.stringify(x)).join('\n'));
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
