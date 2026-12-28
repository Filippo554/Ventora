// The dark lighthouse: Corrado's errand, the crabs of the beach, the Re Granchio, the lens, the song, the spyglass
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); let bad = 0; const ok = (n, v, x = '') => { console.log((v ? 'ok   ' : 'FAIL ') + n, x); if (!v) bad++; };
  const S = process.env.SHOTS; const foto = async (n) => { if (S) await shot(S + '/' + n); };
  await E(() => { __game.newGame(1); });
  await E(() => autoUntil(() => __game.mode === 'play' && !__game.ui.dlgResolve && /Orla/.test(__game.save.objective || ''), 600));
  await E(() => { const g = __game, s = g.save; s.items.sword = s.items.shield = s.items.flute = true; s.songs.sun = true; s.flags.gotGear = true; s.flags.usedSun = true; s.hp = s.maxHp = 40; g.overworld.respawnEnemies(); });
  // the place can be reached on foot, along the path
  const way = await E(() => { const o = __game.overworld, P = o.terrain, C = o.collision, L = [[-30, 56], [-46, 46], [-70, 44], [-100, 48], [-124, 54], [-143, 57.5]]; let worst = 0, block = null;
    for (let i = 0; i < L.length - 1; i++) for (let k = 0; k <= 60; k++) { const x = L[i][0] + (L[i + 1][0] - L[i][0]) * k / 60, z = L[i][1] + (L[i + 1][1] - L[i][1]) * k / 60, x2 = x - 0.6, h = P.heightAt(x, z); worst = Math.max(worst, Math.abs(P.heightAt(x2, z) - h) / 0.6); if (h < 0.3 || o.isBlocked(x, z) || C.resolve(x, z, 0.4, h, 1.7).hit) block = [x.toFixed(1), z.toFixed(1), h.toFixed(1)]; } return { worst, block }; });
  ok('sentiero libero e dolce', !way.block && way.worst < 0.9, JSON.stringify(way));
  // from the headland down to the beach on foot
  const walk = await E(() => { tp(-143, 50, Math.PI); const pl = __game.player; __game.overworld.entities.filter((e) => e.crab).forEach((e) => { e.aggro = 0; }); let n = 0; while (pl.pos.z > 34 && n++ < 900) { pl.yaw = Math.PI; __game.camRig.yaw = 0; step(1, 1 / 30, ['+KeyW']); } __game.input.keys.clear(); return [pl.pos.x, pl.pos.y, pl.pos.z, n].map((v) => +v.toFixed(1)); });
  ok('dal promontorio alla spiaggia', walk[2] <= 34, JSON.stringify(walk));
  const dove = await E(() => { const o = __game.overworld, K = o.entities.find((e) => e.name === 'Corrado'); return { c: !!K, area: o.areaAt(-150, 57), y: K && +K.pos.y.toFixed(1), m: K && K.marker(__game), hit: K && o.collision.resolve(K.pos.x + 1.2, K.pos.z, 0.4, K.pos.y, 1.7).hit, granchi: o.entities.filter((e) => e.crab).map((e) => [e.pos.x, e.pos.z, +e.pos.y.toFixed(1)]) }; });
  ok('Corrado al faro', dove.c && dove.area === 'coast' && dove.m && dove.y > 5, JSON.stringify(dove));
  // a small crab: blocks from the front, tips over on the shield, dies on its back
  const cr = await E(() => { const g = __game, c = g.overworld.entities.find((e) => e.crab), pl = g.player; c.aggro = 7; tp(c.pos.x, c.pos.z + 3, Math.PI); step(40); const st1 = c.state; c.yaw = 0; c.setState('circle'); const r1 = c.hurt(1, { dir: { x: 0, z: -1 }, kind: 'sword' });
    c.setState('snap'); c.yaw = 0; c.pos.set(pl.pos.x, pl.pos.y, pl.pos.z - 1.1); c.hit = false; pl.yaw = Math.PI; pl.shieldT = 1; const dm = g.damagePlayer; g.damagePlayer = () => 'blocked'; step(1); g.damagePlayer = dm; const st2 = c.state; const r2 = c.hurt(2, { dir: { x: 0, z: -1 }, kind: 'sword' }); return { st1, r1, st2, r2, vivo: c.alive, kills: g.save.bestiary }; });
  ok('granchio piccolo', cr.st1 !== 'buried' && cr.r1 === 'blocked' && cr.st2 === 'flipped' && cr.r2 === true && !cr.vivo, JSON.stringify(cr));
  await foto('granchio');
  // Corrado's request
  await E(() => { const g = __game; g.overworld.entities.filter((e) => e.crab).forEach((e) => { e.aggro = 0; }); const n = g.overworld.entities.find((e) => e.name === 'Corrado'); tp(n.pos.x + 1.6, n.pos.z + 0.4, -1.5); step(5); n.interact.do(); });
  await E(async () => { for (let i = 0; i < 100 && __game.mode === 'play'; i++) { await tick(20); step(1); } }); await foto('corrado');
  await E(() => autoUntil(() => __game.mode === 'play' && !__game.ui.dlgResolve && __game.save.flags.lightQuest, 300));
  const q = await E(() => ({ q: __game.save.flags.lightQuest, re: __game.overworld.entities.filter((e) => e.king).length, diario: /Il faro spento/.test(__game.ui.journalHTML()) }));
  ok('missione avviata', q.q && q.re === 1 && q.diario, JSON.stringify(q));
  // the king wakes, fights without leaving the beach, and falls
  const k = await E(() => { const g = __game, K = g.overworld.entities.find((e) => e.king), pl = g.player; g.save.hp = 40; tp(K.pos.x + 2, K.pos.z + 5, Math.PI); const seen = new Set(); let low = 9, out = 0, hurt = 0; const dm = g.damagePlayer.bind(g); g.damagePlayer = (a) => { hurt += a; return false; };
    for (let i = 0; i < 1500; i++) { step(1); seen.add(K.state); low = Math.min(low, K.pos.y); out = Math.max(out, Math.hypot(K.pos.x - K.home.x, K.pos.z - K.home.z)); if (i === 700) K.hp = 8; } g.damagePlayer = dm; return { stati: [...seen], low, out, hurt, boss: g.overworld.kingFight, barra: !document.getElementById('boss').classList.contains('hide') }; });
  ok('il Re combatte', ['burst', 'circle', 'wind', 'snap', 'slamUp', 'stuck', 'dig'].every((s) => k.stati.includes(s)) && k.hurt > 0 && k.barra && k.boss && k.low > -0.8, JSON.stringify(k));
  await E(() => { const K = __game.overworld.entities.find((e) => e.king); K.setState('circle'); K.dug = 0; K.wait = 9; step(6); __game.player.yaw = Math.atan2(K.pos.x - __game.player.pos.x, K.pos.z - __game.player.pos.z); __game.camRig.snapBehind(__game.player); step(4); }); await foto('re');
  const chiuso = await E(() => { const K = __game.overworld.entities.find((e) => e.king); K.setState('circle'); const f = { x: -Math.sin(K.yaw), z: -Math.cos(K.yaw) }; const a = K.hurt(1, { dir: f, kind: 'sword' }); K.setState('stuck'); K.stuckFor = 9; K.invuln = 0; const b2 = K.hurt(1, { dir: f, kind: 'sword' }); K.invuln = 0; K.hurt(99, { dir: f, kind: 'sword' }); return { a, b2, vivo: K.alive }; });
  ok('guardia e punto debole', chiuso.a === 'blocked' && chiuso.b2 === true && !chiuso.vivo, JSON.stringify(chiuso));
  await E(() => autoUntil(() => __game.save.items.lens && __game.mode === 'play' && !__game.ui.dlgResolve, 500));
  ok('lente recuperata', await E(() => __game.save.items.lens && __game.save.flags.kingCrab && !__game.overworld.kingFight));
  // back to Corrado, then the song
  await E(() => { const n = __game.overworld.entities.find((e) => e.name === 'Corrado'); tp(n.pos.x + 1.6, n.pos.z + 0.4, -1.5); step(5); n.interact.do(); });
  await E(async () => { for (let i = 0; i < 100 && __game.mode === 'play'; i++) { await tick(20); step(1); } });
  await E(() => autoUntil(() => __game.mode === 'play' && !__game.ui.dlgResolve && __game.save.flags.lensSet, 300));
  ok('lente al suo posto', await E(() => __game.save.flags.lensSet && !__game.save.items.lens));
  await E(() => { __game.onSong('sun'); });
  await E(() => autoUntil(() => __game.save.items.spyglass && __game.mode === 'play' && !__game.ui.dlgResolve, 1500));
  const fine = await E(() => ({ l: __game.save.flags.lightDone, s: __game.save.items.spyglass, notte: __game.overworld.sky.isNight, k: +__game.overworld.light.userData.k.toFixed(2) }));
  ok('faro acceso e cannocchiale', fine.l && fine.s && fine.notte, JSON.stringify(fine));
  await E(() => { tp(-143, 50, -1.9); step(60); }); await foto('acceso');
  // the spyglass
  const spy = await E(() => { const g = __game; step(20); step(1, 1 / 30, ['KeyC']); step(20); const a = [g.player.state, +g.camera.fov.toFixed(0), document.getElementById('spyglass').classList.contains('on')]; return a; });
  await foto('cannocchiale');
  const spy2 = await E(() => { const g = __game; step(1, 1 / 30, ['KeyC']); step(40); return [g.player.state, +g.camera.fov.toFixed(0), document.getElementById('spyglass').classList.contains('on')]; });
  ok('cannocchiale', spy[0] === 'spy' && spy[1] < 24 && spy[2] && spy2[0] === 'normal' && spy2[1] > 55 && !spy2[2], JSON.stringify([spy, spy2]));
  const err = logs.filter((l) => /PAGEERROR|TypeError|error:/.test(l)); ok('nessun errore', !err.length, err.slice(0, 3).join('\n'));
  await b.close(); process.exit(bad ? 1 : 0);
})();
