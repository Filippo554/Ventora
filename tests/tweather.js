// weather: rain by day, storm with lightning at night, clear again
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  const r = [];
  await E(() => { const g = __game; tp(6, 22, Math.PI); g.overworld.sky.time = 0.42; step(10); });
  await shot('w_clear');
  r.push(await E(() => { const g = __game, W = g.overworld.weather; W.set('rain', true); step(30); return ['rain', W.state, +W.w.toFixed(2), W.mesh.visible, +g.overworld.sky.fog.far.toFixed(0)]; }));
  await shot('w_rain');
  r.push(await E(() => { const g = __game, W = g.overworld.weather; W.set('storm', true); g.overworld.sky.time = 0.9; W.nextBolt = 0.1; step(6); return ['storm', W.state, +W.flash.toFixed(2)]; }));
  await shot('w_storm');
  r.push(await E(() => { const g = __game, W = g.overworld.weather; W.set('clear'); for (let i = 0; i < 20; i++) step(30, 1 / 30); return ['clearing', +W.w.toFixed(2), W.mesh.visible]; }));
  // photo mode from pause
  r.push(await E(() => { const g = __game; g.overworld.sky.time = 0.3; g.pause(); document.getElementById('b-photo').click(); step(3); g.input.mouse.buttons = 1; g.input.mouse.dx = 300; g.input.mouse.dy = -60; step(1); g.input.mouse.buttons = 0; step(30); return ['photo', g.mode, document.body.classList.contains('photo')]; }));
  await shot('w_photo');
  r.push(await E(() => { const g = __game; g.input.pressed.add('Escape'); step(2); return ['photo exit', g.mode, document.getElementById('pause').classList.contains('hide')]; }));
  console.log(r.map((x) => JSON.stringify(x)).join('\n'));
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
