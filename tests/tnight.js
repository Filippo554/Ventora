const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying("home"); });
  await E(() => autoUntil(() => __game.mode === 'play', 100)); await E(() => { __game.overworld.sky.time = 0.93; __game.overworld.sky.speed = 0; step(5); });
  const views = JSON.parse(process.argv[2]);
  for (const [name, px, pz, cx, cy, cz, lx, ly, lz] of views) {
    await E(([px, pz, cx, cy, cz, lx, ly, lz]) => { const g = __game; tp(px, pz, 0); step(3); const h = g.level.terrain.heightAt.bind(g.level.terrain); const v = g.player.pos.clone(); g.camRig.setCut(v.clone().set(cx, h(cx, cz) + cy, cz), v.clone().set(lx, h(lx, lz) + ly, lz), 100); step(25); }, [px, pz, cx, cy, cz, lx, ly, lz]);
    await shot(name);
  }
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
