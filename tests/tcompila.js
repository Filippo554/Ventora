// A material thrown away while its shaders are still being prepared must not break the wait (a race inside three's compileAsync).
const open = require('./h.js'), auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open(); await auto(p); let bad = 0; const ok = (n, v, x = '') => { console.log((v ? 'ok   ' : 'FAIL ') + n + '  ' + x); if (!v) bad++; };
  const r = await p.evaluate(async () => {
    const g = __game; await g.startPlaying('village'); await autoUntil(() => g.mode === 'play', 200);
    const src = g.player.obj; let mesh = null; src.traverse((o) => { if (!mesh && o.isMesh && !o.isSkinnedMesh && o.material.isMaterial) mesh = o; });
    const S = g.level.scene, made = []; for (let i = 0; i < 6; i++) { const m = new mesh.constructor(mesh.geometry, mesh.material.clone()); m.material.defines = { ...m.material.defines, ['PROVA' + i]: '' }; S.add(m); made.push(m); }
    let done = false; const w = g.renderer.compileAsync(S, g.camera).then(() => { done = true; }); made.forEach((m) => { m.material.dispose(); S.remove(m); });
    await Promise.race([w, new Promise((f) => setTimeout(f, 20000))]); return done;
  });
  ok('l\'attesa finisce anche se il materiale sparisce', r); const er = logs.filter((l) => /PAGEERROR|TypeError/i.test(l)); ok('nessun errore', er.length === 0, er.slice(0, 1).join('').slice(0, 200)); console.log('errori', er.length);
  await b.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('FAIL ' + e.message); process.exit(1); });
