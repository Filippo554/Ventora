const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f) => p.evaluate(f);
  await E(() => { window.__game.newGame(); });
  await E(() => autoUntil(() => __game.mode === 'play' && __game.save.objective.startsWith('Parla'), 300));
  console.log('A', await E(() => st()));
  // go to Orla
  await E(() => { tp(-12, 59, Math.PI); step(10); });
  console.log('interact', await E(() => { const e = __game.findInteractable(); return e && e.interact.label; }));
  await E(() => { __game.tryInteract(); });
  await E(() => autoUntil(() => false, 25)); await shot('orla');
  const n = await E(() => autoUntil(() => __game.save.flags.gotGear && __game.mode === 'play' && !__game.ui.dlgResolve, 800));
  console.log('B', n, await E(() => st()), await E(() => JSON.stringify([__game.save.items, __game.save.songs])));
  // go to temple door and play awake
  await E(() => { const d = __game.overworld.templeDoor; tp(d.x, d.z + 8, Math.PI); step(30); });
  await shot('temple');
  await E(() => { __game.flute.open(); step(2); for (const k of [0,2,3,4,3,1]) step(2, 1/30, ['Digit' + (k + 1)]); });
  await E(() => autoUntil(() => __game.save.flags.templeOpen && __game.mode === 'play', 400));
  console.log('C', await E(() => st()), await E(() => __game.save.flags.templeOpen));
  await E(() => { const d = __game.overworld.templeDoor; tp(d.x, d.z + 1.5, Math.PI); step(3); });
  await E(() => autoUntil(() => __game.level.name === 'dungeon' && __game.mode === 'play', 300));
  await E(() => step(40));
  console.log('D', await E(() => st()));
  await shot('dungeon');
  console.log(logs.slice(0, 40).join('\n'));
  await b.close();
})();
