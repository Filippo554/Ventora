// Gino's hens: quest start, chase + catch all five, pen, reward
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  const r = [];
  r.push(await E(() => { const g = __game; const gino = g.level.entities.find((e) => e.npc && Math.hypot(e.pos.x + 38, e.pos.z - 56) < 2); window.__gino = gino; tp(-36.5, 56, -Math.PI / 2); step(2); g.story.gino(gino); return autoUntil(() => g.mode === 'play', 200).then(() => ['quest', g.save.flags.ginoQuest, g.level.entities.filter((e) => e.chicken && e.obj.visible).length]); }));
  // look at a chicken on the hill
  await E(() => { const g = __game; const c = g.level.entities.find((e) => e.chicken); tp(c.pos.x - 6, c.pos.z, Math.PI / 2); step(20); });
  await shot('chick_hill');
  // chase: approach (they flee), wait until tired, then step onto them
  for (let i = 0; i < 5; i++) {
    r.push(await E((i) => { const g = __game; const c = g.level.entities.filter((e) => e.chicken)[i]; tp(c.pos.x - 2.5, c.pos.z, Math.PI / 2); step(3); const st1 = c.state; let n = 0;
      while (!g.save.flags['chick' + i] && n < 400) { if (c.state === 'tired' || n > 300) { tp(c.pos.x - 0.3, c.pos.z, Math.PI / 2); } else { const dx = c.pos.x - g.player.pos.x, dz = c.pos.z - g.player.pos.z; if (Math.hypot(dx, dz) > 3.5) tp(c.pos.x - dx * 0.5, c.pos.z - dz * 0.5, 0); } step(1); n++; }
      return ['chick' + i, st1, !!g.save.flags['chick' + i], n]; }, i));
  }
  r.push(await E(() => { const g = __game; step(70); return ['pen', g.level.entities.filter((e) => e.chicken).map((c) => c.state + '@' + c.pos.x.toFixed(1) + ',' + c.pos.z.toFixed(1)).join(' ')]; }));
  await E(() => { const g = __game; tp(-29.5, 56.5, 0); step(2); g.camRig.setCut(g.player.pos.clone().set(-25.5, g.player.pos.y + 3.5, 56.5), g.player.pos.clone().set(-29.5, g.player.pos.y, 61.5), 100); step(20); });
  await shot('chick_pen');
  r.push(await E(() => { const g = __game; g.camRig.clearCut(); tp(-36.5, 56, -Math.PI / 2); step(2); const gems = g.save.gems; g.story.gino(__gino); return autoUntil(() => g.mode === 'play', 200).then(() => ['reward', g.save.flags.ginoDone, g.save.gems - gems]); }));
  console.log(r.map((x) => JSON.stringify(x)).join('\n'));
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
