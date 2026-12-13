const open = require('./h.js');
(async () => {
  const { b, p } = await open();
  const r = await p.evaluate(() => {
    const out = []; const g = __game;
    g.overworld.scene.traverse((o) => { if (o.isInstancedMesh) { const geo = o.geometry; const n = geo.index ? geo.index.count / 3 : geo.attributes.position.count / 3; out.push(`${o.parent.name || o.parent.type}/${o.material.name || o.material.type}: ${n} tris x ${o.count} = ${(n * o.count / 1000).toFixed(0)}k  r=${o.boundingSphere ? o.boundingSphere.radius.toFixed(0) : '-'} shadow=${o.castShadow}`); } });
    const sky = g.overworld.sky; const L = sky.sun || sky.light || sky.dir;
    return out.join('\n') + '\nshadow cam: ' + JSON.stringify(L && L.shadow && { l: L.shadow.camera.left, r: L.shadow.camera.right, size: L.shadow.mapSize.x }) + ' quality ' + g.settings.quality;
  });
  console.log(r); await b.close();
})();
