// heart pieces: visit each spot, check visibility + collection + container award
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  const pts = await E(() => __game.level.entities.filter((e) => e.heartPiece).map((e) => [e.pos.x, e.pos.y, e.pos.z]));
  console.log('pieces', JSON.stringify(pts));
  for (let i = 0; i < pts.length; i++) {
    const [x, y, z] = pts[i];
    // stand 4m south, look at it
    await E(([x, y, z]) => { const g = __game; tp(x, z + 4, Math.PI); step(4); const v = g.player.pos.clone(); g.camRig.setCut(v.clone().set(x + 3, y + 1.6, z + 7.5), v.clone().set(x, y - 0.3, z), 100); step(20); }, [x, y, z]);
    await shot('hp' + i);
    await E(() => __game.camRig.clearCut());
  }
  // collect all: walk onto each
  const res = [];
  for (let i = 0; i < pts.length; i++) {
    const [x, , z] = pts[i];
    await E(([x, z]) => { tp(x, z + 0.3, Math.PI); step(6); }, [x, z]);
    await E(() => autoUntil(() => __game.mode === 'play', 150));
    res.push(await E(() => [__game.save.heartPieces, __game.save.maxHp]));
  }
  console.log('collect', JSON.stringify(res));
  await E(() => __game.ui.openPause && __game.ui.openPause());
  console.log(await E(() => document.getElementById('p-inv')?.innerText.slice(-200)));
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
