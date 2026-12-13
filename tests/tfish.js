// fishing minigame: start at Marta, cast, bite, fight with a simple tension policy, land, legend reward
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  const r = [];
  r.push(await E(() => { const g = __game; tp(50, 30, Math.PI / 2); step(3); g.input.keys.add('KeyW'); step(150); g.input.keys.delete('KeyW'); step(10); return ['walk pier', g.player.state, g.player.pos.toArray().map((v) => +v.toFixed(2))]; }));
  await shot('fish_pier');
  r.push(await E(() => { const g = __game; const m = g.level.entities.find((e) => e.npc && Math.hypot(e.pos.x - 74.6, e.pos.z - 31) < 3); tp(m.pos.x - 6, m.pos.z - 1, Math.PI / 2); step(3); window.__marta = m; g.fishing.start(m); step(40); return ['start', g.mode, g.player.state, g.fishing.fish.length, g.player.pos.toArray().map((v) => +v.toFixed(1))]; }));
  await shot('fish_ready');
  // charge + cast
  r.push(await E(() => { const g = __game; g.input.keys.add('KeyJ'); g.input.pressed.add('KeyJ'); step(1); step(18); const pw = g.fishing.power; g.input.keys.delete('KeyJ'); step(2); step(40); return ['cast', +pw.toFixed(2), g.fishing.phase, g.fishing.bobPos && g.fishing.bobPos.toArray().map((v) => +v.toFixed(1))]; }));
  await shot('fish_wait');
  // wait for a natural bite (up to 40s sim), otherwise force one
  r.push(await E(() => { const g = __game, F = g.fishing; let t = 0; while (!F.biteFish && t < 40) { step(10); t += 10 / 30; } if (!F.biteFish) { const f = F.fish.find((o) => !o.legend); f.state = 'bite'; f.nt = 0.7; F.biteFish = f; } return ['bite', +t.toFixed(1), F.biteFish.sp.name, F.biteFish.cm]; }));
  r.push(await E(() => { const g = __game; g.input.pressed.add('KeyJ'); step(1); return ['hook', g.fishing.phase, +g.fishing.fightD.toFixed(1)]; }));
  // fight policy
  const fight = () => E(() => { const g = __game, F = g.fishing; let n = 0; let maxT = 0;
    while (F.phase === 'fight' && n < 30 * 90) { const reel = F.tension < 0.62 && !(F.burst > 0 && F.tension > 0.35); if (reel) g.input.keys.add('KeyJ'); else g.input.keys.delete('KeyJ'); step(1); n++; maxT = Math.max(maxT, F.tension || 0); if (n === 60) window.__fightShot = true; }
    g.input.keys.delete('KeyJ'); return ['fight', F.phase, +(n / 30).toFixed(1), +maxT.toFixed(2), F.message]; });
  r.push(await fight());
  await new Promise((res) => setTimeout(res, 1200));
  await shot('fish_landed');
  r.push(await E(() => autoUntil(() => __game.mode === 'fishing' && __game.fishing.phase === 'ready', 200).then((i) => ['after land', i, __game.mode, __game.save.gems, JSON.stringify(__game.save.fish)])));
  // legend
  r.push(await E(() => { const g = __game, F = g.fishing; const f = F.fish.find((o) => o.legend) || F.fish[0]; return ['legend present', !!F.fish.find((o) => o.legend), f.cm]; }));
  r.push(await E(() => { const g = __game, F = g.fishing; F.phase = 'wait'; F.bobPos = new (g.player.pos.constructor)(F.origin.x + 18, 0, F.origin.z); const f = F.fish.find((o) => o.legend); f.state = 'bite'; f.nt = 1; F.biteFish = f; g.input.pressed.add('KeyJ'); step(1); return ['legend hook', F.phase]; }));
  await E(() => { window.__mid = null; });
  // screenshot mid-fight
  await E(() => { const g = __game, F = g.fishing; for (let i = 0; i < 45; i++) { if (F.tension < 0.6) g.input.keys.add('KeyJ'); else g.input.keys.delete('KeyJ'); step(1); } });
  await shot('fish_fight');
  r.push(await fight());
  r.push(await E(() => autoUntil(() => __game.mode === 'fishing' && __game.fishing.phase === 'ready', 300).then((i) => ['after legend', i, __game.save.flags.hp7, __game.save.heartPieces])));
  // exit
  r.push(await E(() => { const g = __game; g.input.pressed.add('Escape'); step(2); return ['exit', g.mode, g.player.state, !!g.fishing.rod.parent]; }));
  console.log(r.map((x) => JSON.stringify(x)).join('\n'));
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
