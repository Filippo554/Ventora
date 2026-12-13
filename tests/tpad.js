// gamepad: fake standard pad drives title, dialog, movement, pause menu + map
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => {
    const pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    window.__pad = pad; navigator.getGamepads = () => [pad];
    window.press = (i, n = 1) => { pad.buttons[i].pressed = true; pad.buttons[i].value = 1; step(n); pad.buttons[i].pressed = false; pad.buttons[i].value = 0; step(2); };
  });
  const r = [];
  r.push(await E(() => { press(0); return ['press→', __game.title.stage, document.body.classList.contains('pad')]; }));
  r.push(await E(() => { press(13, 1); return ['down→sel', __game.title.sel]; }));
  r.push(await E(() => { press(12, 1); return ['up→sel', __game.title.sel, document.querySelector('.t-item.on,.t-item.sel')?.id]; }));
  // start a fresh game with sword so we can test combat mapping, via code (title buttons covered above)
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true }); g.save.songs.awake = true; g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  r.push(await E(() => ['hud labels', document.querySelector('#s-sword b').textContent, document.querySelector('#s-flute b').textContent]));
  // move with left stick
  r.push(await E(() => { const g = __game, a = g.player.pos.clone(); __pad.axes[1] = -1; step(30); __pad.axes[1] = 0; step(5); return ['moved', +a.distanceTo(g.player.pos).toFixed(2), g.player.state]; }));
  // camera with right stick
  r.push(await E(() => { const g = __game, y = g.camRig.yaw; __pad.axes[2] = 1; step(15); __pad.axes[2] = 0; step(2); return ['camYaw', +(g.camRig.yaw - y).toFixed(2)]; }));
  // attack (X)
  r.push(await E(() => { __pad.buttons[2].pressed = true; step(2); const s = __game.player.state; __pad.buttons[2].pressed = false; step(20); return ['attack', s]; }));
  // flute (dpad up) then note A then close
  r.push(await E(() => { press(12); const m = __game.mode; const txt = document.getElementById('flutemsg').textContent; press(0); const st = document.getElementById('staff').children.length; press(12); return ['flute', m, txt, st, __game.mode]; }));
  // pause (start), focus, tab switch to map
  r.push(await E(() => { press(9); return ['pause', __game.mode, document.querySelector('.padfocus')?.id]; }));
  r.push(await E(() => { press(5); return ['tab', document.querySelector('#ptabs .on')?.dataset.t]; }));
  await E(() => { __norender = false; }); await shot('pad_map'); await E(() => { __norender = true; });
  r.push(await E(() => { press(5); press(5); return ['tab2', document.querySelector('#ptabs .on')?.dataset.t]; }));
  await E(() => { press(13); press(13); }); await shot('pad_opt');
  r.push(await E(() => ['focus in opt', document.querySelector('.padfocus')?.id || document.querySelector('.padfocus')?.tagName]));
  r.push(await E(() => { press(1); return ['resume', __game.mode]; }));
  // view button opens map
  r.push(await E(() => { press(8); return ['view', __game.mode, document.querySelector('#ptabs .on')?.dataset.t]; }));
  r.push(await E(() => { press(9); return ['start resumes', __game.mode]; }));
  // keyboard switches style back
  await p.keyboard.press('KeyW');
  r.push(await E(() => { step(2); return ['kb', document.body.classList.contains('pad'), document.querySelector('#s-sword b').textContent]; }));
  console.log(r.map((x) => JSON.stringify(x)).join('\n'));
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
