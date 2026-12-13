const open = require('./h.js');
(async () => {
  const { b, p, logs } = await open();
  const r = await p.evaluate(async () => {
    const a = __game.audio; a.init(); await a.ctx.resume().catch(() => {});
    const out = {};
    for (const n of ['title', 'field', 'night', 'village', 'forest', 'dungeon', 'boss', 'ending']) {
      a.playMusic(n, 0.1); const tr = a.track; const c = {}; for (const e of tr.events) c[e.L] = (c[e.L] || 0) + 1;
      for (let i = 0; i < 10; i++) { a.update(); await new Promise((r) => setTimeout(r, 50)); }
      tr.loop = 1; tr.evIdx = 0; a.update(); tr.loop = 3; a.update();
      out[n] = c;
    }
    return out;
  });
  console.log(JSON.stringify(r)); console.log(logs.filter((l) => !/log:/.test(l)).slice(0, 10).join('\n'));
  await b.close();
})();
