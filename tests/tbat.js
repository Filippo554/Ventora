const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  for (const [i, ph] of [[0, 0.4], [1, 2.2], [2, 4.0]]) {
    await E(([i, ph]) => { const g = __game; tp(6, 30, 0); step(3);
      const en = g.level.entities.find(e => e.wings && e.batBody); en.home.set(0, 0, 40); en.pos.set(0, g.level.terrain.heightAt(0, 40) + 3, 40); en.aggro = 0; en.setState('idle'); step(2);
      en.flapPh = ph; en.update(0.0001); const P = en.obj.position; const v = P.clone();
      g.camRig.setCut(v.clone().set(P.x + 1.3 * Math.cos(i), P.y + 0.5 - i * 0.3, P.z + 1.6), v.clone().set(P.x, P.y, P.z), 100); g.paused = true; }, [i, ph]);
    await shot('bat' + i);
  }
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
