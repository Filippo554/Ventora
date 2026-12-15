// Visual check of chapter 2 places: the wind temple outside, Strix in flight and on the ground
const fs = require('fs');
const open = require('./h.js'); const auto = require('./auto.js');
const OUT = process.env.SHOTS || '/tmp/claude-0/s/390856239939/scratchpad/look';
(async () => {
  const { b, p, logs } = await open({ settings: { quality: process.env.Q || 'media', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  const snap = async (name) => { const d = await E(() => { const g = __game; g._render(); return g.renderer.domElement.toDataURL('image/jpeg', 0.88); }); fs.writeFileSync(`${OUT}/${name}.jpg`, Buffer.from(d.split(',')[1], 'base64')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true, bow: true, gauntlet: true }); Object.assign(g.save.flags, { gotGear: true, templeOpen: true, bossDead: true, ending: true, ch2: true }); g.save.songs.breeze = true; g.overworld.openSeal(true); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  // outside, late afternoon
  await E(() => { const g = __game, d = g.overworld.windDoor; g.overworld.sky.time = 0.62; tp(d.x + 3, d.z + 26, Math.PI); g.camRig.yaw = 0.15; g.camRig.pitch = 0.05; step(60); });
  await snap('ext-1');
  await E(() => { const g = __game, d = g.overworld.windDoor; tp(d.x - 2, d.z + 8, Math.PI); g.camRig.yaw = -0.35; g.camRig.pitch = 0.0; step(40); });
  await snap('ext-2');
  // camera looking up from below the round platform: must stay out of the stone
  await E(() => { const g = __game, d = g.overworld.windDoor; tp(d.x - 2, d.z + 8, Math.PI); g.camRig.yaw = Math.PI - 0.35; g.camRig.pitch = -0.5; step(40); });
  await snap('ext-3');
  // Strix
  await E(() => { const g = __game; g.save.dungeon2.flags = { d1: true, sentinel: true, fanW: true, ball: true, keyDoor: true, cage: true, bossDoor: true }; g.save.dungeon2.bigKey = true; g.enterDungeon(false, 'dungeon2'); });
  await E(() => autoUntil(() => __game.level.name === 'dungeon2' && __game.mode === 'play', 300));
  await E(async () => { const g = __game, D = g.dungeon; tp(0, -2, Math.PI); step(5); D.startBoss(); await autoUntil(() => g.mode === 'play' && D.boss, 900); g.player.iframes = 999; });
  await E(() => { const g = __game, s = g.dungeon.boss; s.setState('hover'); step(25); g.camRig.yaw = Math.atan2(g.player.pos.x - s.pos.x, g.player.pos.z - s.pos.z); g.camRig.pitch = 0.05; step(5); });
  await snap('strix-hover');
  await E(() => { const g = __game, s = g.dungeon.boss; s.knockDown ? s.knockDown() : s.setState('stunned'); step(60); tp(s.pos.x + 2, s.pos.z + 6, Math.PI); g.camRig.yaw = Math.atan2(g.player.pos.x - s.pos.x, g.player.pos.z - s.pos.z); g.camRig.pitch = 0.15; step(5); });
  await snap('strix-ground');
  console.log(logs.filter((l) => !/GPU stall|log:/.test(l)).slice(0, 10).join('\n') || 'nessun errore');
  await b.close();
})();
