const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true, bow: true }); g.save.arrows = 20; g.save.songs.awake = true; g.save.songs.sun = true; g.save.flags.templeOpen = true; g.overworld.openSeal(true);
    Object.assign(g.save.dungeon, { bigKey: true, flags: { d1: true, plate: true, arena: true, keyDoor: true, bridge: true, seal: true, bossDoor: true } }); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  await E(() => __game.enterDungeon());
  await E(() => autoUntil(() => __game.level.name === 'dungeon' && __game.mode === 'play', 200));
  await E(() => { tp(0, 8, Math.PI); step(5); tp(0, 3, Math.PI); step(3); tp(0, -2, Math.PI); step(3); });
  await E(() => autoUntil(() => __game.mode === 'play' && __game.dungeon.boss && __game.dungeon.boss.state !== 'intro', 300));
  console.log('boss', await E(() => [st(), __game.dungeon.boss.state, __game.dungeon.boss.hp]));
  await E(() => step(40));
  await shot('boss');
  // simulate fight: stun & hit
  for (let round = 0; round < 10; round++) {
    const r = await E(() => { const g = __game, bo = g.dungeon.boss; if (!bo || !bo.alive) return 'dead';
      g.save.hp = g.save.maxHp; g.player.iframes = 10;
      for (let i = 0; i < 900 && bo.eyeOpen <= 0.5; i++) { g.player.iframes = 10; g.save.hp = g.save.maxHp; step(1, 1/30); }
      const a = bo.hurt(1, { kind: 'arrow' });
      step(10);
      for (let i = 0; i < 6 && bo.alive; i++) { bo.invuln = 0; bo.hurt(1, { kind: 'sword' }); step(2); }
      return [a, bo.state, bo.hp, bo.phase]; });
    console.log('round', round, r);
    if (r === 'dead') break;
  }
  await E(() => autoUntil(() => __game.save.flags.bossDead && __game.mode === 'play', 400));
  console.log('after', await E(() => [st(), __game.level.entities.filter(e => e.pickup || e.onEnter).map(e => e.type || 'portal')]));
  await E(() => step(30)); await shot('bossdead');
  await E(() => { tp(-5, -12, Math.PI); step(5); });
  await E(() => autoUntil(() => __game.save.maxHp === 16 && __game.mode === 'play', 300));
  await E(() => { tp(5, -12, Math.PI); step(5); });
  await E(() => autoUntil(() => __game.save.items.seed && __game.mode === 'play', 300));
  console.log('items', await E(() => [__game.save.maxHp, __game.save.items.seed, __game.save.objective]));
  await E(() => { tp(0, -16, Math.PI); step(40); });
  await E(() => autoUntil(() => __game.level.name === 'overworld' && __game.mode === 'play', 300));
  console.log('out', await E(() => st()));
  // ending
  await E(() => { tp(0, 80, Math.PI); step(10); __game.flute.open(); step(2); for (const k of [0,2,3,4,3,1]) step(2, 1/30, ['Digit' + (k + 1)]); });
  await E(() => autoUntil(() => __game.save.flags.ending === true, 600));
  await E(() => autoUntil(() => false, 40));
  await shot('ending');
  await E(() => autoUntil(() => __game.mode === 'credits', 600));
  console.log('end', await E(() => st()));
  await shot('credits');
  console.log(logs.slice(0, 40).join('\n'));
  await b.close();
})();
