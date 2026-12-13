const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  for (const kind of (process.argv[2]||'Bat,Slime,BrambleKnight').split(',')) {
    const ok = await E((kind) => { const g = __game; const e = g.level.entities.find(e => e.constructor.name.length < 3 ? false : e.constructor.name === kind) || g.level.entities.find(e => (e.obj && e.hp && e.constructor.name)); 
      const cands = g.level.entities.filter(e => e.hp !== undefined && e.obj); const names = cands.map(e => e.constructor.name);
      const t = { Bat: 'Bat', Slime: 'Slime', BrambleKnight: 'BrambleKnight' }[kind]; const en = cands.find(e => (e.kindName || e.constructor.name) === t) || cands.find(e => e.radius && (kind === 'Bat' ? e.flyH : kind === 'Slime' ? e.squash !== undefined : e.guard !== undefined));
      if (!en) return names.join(',');
      tp(en.pos.x + 6, en.pos.z + 6, 0); step(5); en.aggro = 0; step(30); const P = en.pos; const v = P.clone(); g.camRig.setCut(v.clone().set(P.x + 1.6, P.y + 0.9, P.z + 1.6), v.clone().set(P.x, P.y + 0.6, P.z), 100); step(3); return 'ok'; }, kind);
    console.log(kind, ok);
    await shot('e_' + kind);
  }
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
