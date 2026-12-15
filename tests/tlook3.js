// Visual check of the Wind Temple rooms (fresh state): one shot per room
const fs = require('fs');
const open = require('./h.js'); const auto = require('./auto.js');
const OUT = process.env.SHOTS || '/tmp/claude-0/s/390856239939/scratchpad/look';
(async () => {
  const { b, p, logs } = await open({ settings: { quality: process.env.Q || 'media', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  const snap = async (name) => { const d = await E(() => { const g = __game; g._render(); return g.renderer.domElement.toDataURL('image/jpeg', 0.85); }); fs.writeFileSync(`${OUT}/${name}.jpg`, Buffer.from(d.split(',')[1], 'base64')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true, bow: true }); Object.assign(g.save.flags, { gotGear: true, templeOpen: true, bossDead: true, ending: true, ch2: true }); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  await E(() => __game.enterDungeon(false, 'dungeon2'));
  await E(() => autoUntil(() => __game.level.name === 'dungeon2' && __game.mode === 'play', 400));
  const shots = [['r1', 0, 66, 0, 0.3], ['r2', 0, 44, 0, 0.35], ['r3', 26, 33, -1.2, 0.35], ['r4', -24, 46, -2.2, 0.4], ['r4b', -30, 20, -0.6, 0.45], ['r7', 0, 2, 0, 0.3]];
  for (const [n, x, z, yaw, pitch] of shots) {
    await E(([x, z, yaw, pitch]) => { const g = __game; tp(x, z, yaw + Math.PI); g.camRig.yaw = yaw; g.camRig.pitch = pitch; step(30); }, [x, z, yaw, pitch]);
    await snap('t2-' + n);
  }
  console.log(logs.filter((l) => !/GPU stall|log:/.test(l)).slice(0, 10).join('\n') || 'nessun errore');
  await b.close();
})();
