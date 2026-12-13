const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  for (const [x, z, yaw] of [[0, 30, 0], [0, -60, Math.PI], [-60, 0, 1]]) {
    const r = await E(([x, z, yaw]) => { tp(x, z, yaw); step(20); const g = __game; g.renderer.info.reset(); g.renderer.info.autoReset = false; g._render(); const i = g.renderer.info.render; const o = { calls: i.calls, tris: i.triangles }; g.renderer.info.autoReset = true; const t0 = performance.now(); for (let k = 0; k < 3; k++) g._render(); o.ms = ((performance.now() - t0) / 3) | 0; o.decor = g.level.decorCounts; return o; }, [x, z, yaw]);
    console.log(x, z, JSON.stringify(r));
  }
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
