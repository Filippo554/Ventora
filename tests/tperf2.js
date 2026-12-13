const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  const r = await E(() => {
    tp(0, 30, 0); step(20); const g = __game; const groups = {};
    const cam = g.camera; cam.updateMatrixWorld();
    g.level.scene.traverseVisible((o) => {
      if (!o.isMesh && !o.isInstancedMesh) return;
      const geo = o.geometry; const n = geo.index ? geo.index.count / 3 : geo.attributes.position.count / 3;
      const inst = o.isInstancedMesh ? o.count : 1;
      if (o.name) return; const chain = []; let q = o.parent; while (q && chain.length < 3) { chain.push(q.name || q.type); q = q.parent; } const key = chain.join('<') + ' | ' + (o.material?.name || o.material?.type) + ' ' + (o.isInstancedMesh ? 'I' : '') + (o.castShadow ? ' [S]' : '');
      const gp = groups[key] || (groups[key] = { tris: 0, calls: 0 });
      gp.tris += n * inst; gp.calls++;
    });
    const arr = Object.entries(groups).sort((a, b) => b[1].tris - a[1].tris).slice(0, 25);
    const sh = g.overworld.sky.sun?.shadow; 
    return { top: arr.map(([k, v]) => `${k}: ${(v.tris / 1000).toFixed(0)}k tris, ${v.calls} meshes`), total: Object.values(groups).reduce((s, v) => s + v.tris, 0), shadow: sh && sh.mapSize.x, pr: g.renderer.getPixelRatio() };
  });
  console.log(r.top.join('\n')); console.log('total', r.total, 'shadowmap', r.shadow, 'pr', r.pr);
  await b.close();
})();
