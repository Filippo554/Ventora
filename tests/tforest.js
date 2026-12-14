// Camera in the forest: trees between the camera and Arin must dissolve (prints the dark share of each frame)
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open(); await auto(p);
  await p.evaluate(() => document.getElementById('b-new').click());
  await p.evaluate(() => autoUntil(() => __game.mode === 'play' && __game.save.objective, 600));
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const out = [];
  for (let i = 0; i < 12; i++) {
    const x = -60 + rnd() * 120, z = -45 - rnd() * 70, yaw = rnd() * 6.28;
    const r = await p.evaluate(([x, z, yaw]) => { const g = __game; g.save.time = 0.42; tp(x, z, yaw); g.camRig.yaw = yaw; step(30); window.__norender = false; g._render(); window.__norender = true;
      const c = document.createElement('canvas'); c.width = 64; c.height = 36; const cx = c.getContext('2d'); cx.drawImage(g.renderer.domElement, 0, 0, 64, 36); const d = cx.getImageData(0, 0, 64, 36).data;
      let dark = 0; for (let k = 0; k < d.length; k += 4) if (d[k] + d[k + 1] + d[k + 2] < 45) dark++; return [+(dark / (64 * 36)).toFixed(2), g.player.pos.toArray().map((v) => +v.toFixed(0))]; }, [x, z, yaw]);
    out.push([...r, x.toFixed(1), z.toFixed(1), yaw.toFixed(2)]);
  }
  console.log(JSON.stringify(out));
  console.log('dark frames', out.filter((r) => r[0] > 0.5).length);
  await b.close();
})();
