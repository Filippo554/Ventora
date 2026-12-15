// Night skeletons: spawn in the fields after dark, attack, die, crumble at dawn; never in the village
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.save.flags.dungeonVisited = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  const r = [];
  const sk = () => __game.level.entities.filter((e) => e.nightSkeleton && !e.remove);
  await E((s) => { window.__sk = eval(s); }, sk.toString());
  // village at night: none
  r.push(await E(() => { const g = __game; g.level.sky.time = 0.92; g.level.weather && g.level.weather.set('clear', true); tp(-20, 38.5, 1.5); step(300); return ['village', __sk().length]; }));
  // field at night
  r.push(await E(() => { const g = __game; tp(40, 2, 0); step(400); const s = __sk(); return ['field', s.length, s.map((e) => e.state + ':' + Math.hypot(e.pos.x - g.player.pos.x, e.pos.z - g.player.pos.z).toFixed(1)).join(' ')]; }));
  await E(() => { const g = __game; const e = __sk()[0]; if (e) { const a = Math.atan2(e.pos.x - g.player.pos.x, e.pos.z - g.player.pos.z); g.player.yaw = a; g.camRig.yaw = a + Math.PI; } step(10); });
  await shot('night_sk');
  // let them hit the player
  r.push(await E(() => { const g = __game; const hp = g.save.hp; step(240); return ['attack', hp, g.save.hp, __sk().map((e) => e.state).join(' ')]; }));
  // kill one
  r.push(await E(() => { const g = __game; g.save.hp = g.save.maxHp; const e = __sk().find((e) => e.targetable); if (!e) return ['kill', 'none']; for (let i = 0; i < 4; i++) { e.invuln = 0; e.hurt(1, { dir: { x: 0, z: 1 }, kind: 'sword' }); step(15); } step(80); return ['kill', e.alive, g.save.flags.bones, !!e.remove]; }));
  // dawn
  r.push(await E(() => { const g = __game; g.level.sky.time = 0.4; step(200); return ['dawn', __sk().length]; }));
  console.log(r.map((x) => JSON.stringify(x)).join('\n'));
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
