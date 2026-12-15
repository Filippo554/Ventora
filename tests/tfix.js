// regression checks for the review fixes: exit while landing a fish, title cleanup, new-game slot claim, photo pad exit
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.save.flags.dungeonVisited = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  const r = [];
  // 1) press Esc during the landed pause
  r.push(await E(() => { const g = __game; const m = g.level.entities.find((e) => e.npc && Math.hypot(e.pos.x - 74.6, e.pos.z - 31) < 3); tp(m.pos.x - 6, m.pos.z - 1, Math.PI / 2); step(3); g.fishing.start(m); step(5);
    const F = g.fishing; F.power = 0.5; F.cast(); step(40); const f = F.fish.find((o) => !o.legend); F.hook(f); F.fightD = 2; step(2); const ph = F.phase;
    g.input.pressed.add('Escape'); step(1); g.input.pressed.add('Space'); step(1); return ['landed+esc', ph, g.mode, F.active]; }));
  await new Promise((res) => setTimeout(res, 1500));
  r.push(await E(() => autoUntil(() => __game.mode === 'fishing', 300).then(() => { const g = __game; return ['after dialog', g.mode, g.player.state, g.fishing.active, g.fishing.phase]; })));
  r.push(await E(() => { const g = __game; g.input.pressed.add('Escape'); step(2); return ['exit', g.mode, g.player.state, g.fishing.active]; }));
  // 2) skeletons removed on quit to title
  r.push(await E(() => { const g = __game; g.level.sky.time = 0.92; tp(40, 2, 0); let k = 0; while (!g.level.entities.some((e) => e.nightSkeleton) && k < 900) { g.level.nightT = 0; step(10); k += 10; } const n = g.level.entities.filter((e) => e.nightSkeleton).length; g.quitToTitle(); step(5); return ['title cleanup', n, g.level.entities.filter((e) => e.nightSkeleton).length]; }));
  // 3) new game claims its slot immediately
  r.push(await E(() => { localStorage.removeItem('ventora-save-v1-s2'); const g = __game; g.sessionPlayed = false; g.newGame(2); return autoUntil(() => !!localStorage.getItem('ventora-save-v1-s2'), 300).then(() => ['slot claim', g.slot, !!localStorage.getItem('ventora-save-v1-s2')]); }));
  console.log(r.map((x) => JSON.stringify(x)).join('\n'));
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
