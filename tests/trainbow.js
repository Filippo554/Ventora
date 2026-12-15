// rainbow: appears after a shower with a low sun, never at noon or at night, never during rain; achievement
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open({ settings: { quality: process.env.Q || 'media', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true }); g.save.songs.awake = true; g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  const r = [];
  // afternoon shower that clears up
  r.push(await E(() => {
    const g = __game, W = g.overworld.weather, sky = g.overworld.sky; sky.speed = 0; sky.time = 0.69; tp(-10, 60); step(5);
    W.set('rain', true); step(30); const during = W.bow.visible;
    W.set('clear'); let seen = 0, peak = 0;
    for (let i = 0; i < 900; i++) { step(1, 1 / 10); peak = Math.max(peak, W.rainbow); if (W.bow.visible) seen++; }
    return ['pomeriggio dopo la pioggia', !during, seen > 0, +peak.toFixed(2), !!g.save.flags.rainbow];
  }));
  // face the rainbow (anti-solar direction) for the picture
  await E(() => { const g = __game, s = g.overworld.sky.sunDir; g.camRig.yaw = Math.atan2(s.x, s.z); g.camRig.pitch = 0.05; step(20, 1 / 30); });
  await E(() => { __norender = false; }); await shot('rainbow'); await E(() => { __norender = true; });
  // it fades away on its own
  r.push(await E(() => { const W = __game.overworld.weather; for (let i = 0; i < 1200; i++) step(1, 1 / 10); return ['svanisce', !W.bow.visible, +W.rainbow.toFixed(3)]; }));
  // at noon: no rainbow (sun too high)
  r.push(await E(() => { const g = __game, W = g.overworld.weather, sky = g.overworld.sky; sky.time = 0.5; W.set('rain', true); step(10); W.set('clear'); let seen = 0; for (let i = 0; i < 600; i++) { step(1, 1 / 10); if (W.bow.visible) seen++; } return ['mezzogiorno', seen === 0]; }));
  // at night: none
  r.push(await E(() => { const g = __game, W = g.overworld.weather, sky = g.overworld.sky; sky.time = 0.9; W.set('rain', true); step(10); W.set('clear'); let seen = 0; for (let i = 0; i < 600; i++) { step(1, 1 / 10); if (W.bow.visible) seen++; } return ['notte', seen === 0]; }));
  // achievement listed
  r.push(await E(() => { const a = __game.ach; const has = (a.list || a.ACH || []).length; return ['traguardo', !!(window.__game.save.flags.rainbow)]; }));
  console.log(r.map((x) => JSON.stringify(x)).join('\n'));
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
