const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true, bow: true }); g.save.songs.awake = true; g.save.flags.templeOpen = true; g.overworld.openSeal(true); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  await E(() => __game.enterDungeon());
  await E(() => autoUntil(() => __game.level.name === 'dungeon' && __game.mode === 'play', 200));
  for (const [n, x, z, yaw] of [['c1', 0, 70, Math.PI], ['c2', -8, 40, Math.PI * 0.75], ['c3', 33, 38, Math.PI]]) {
    await E(([x, z, yaw]) => { tp(x, z, yaw); step(60); }, [x, z, yaw]);
    await shot(n);
  }
  await b.close();
})();
