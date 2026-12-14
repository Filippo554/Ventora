// Chapter 2 walkthrough: Orla starts the chapter, Gino teaches the Canto della Brezza, the whirlwind opens,
// then the whole Tempio dei Venti with the real mechanics (crystal, sentinel, gauntlet gusts on fans and the
// stone sphere, key door, timed fans and cage, big key, boss door), Strix, the exit and the mill finale.
const fs = require('fs');
const open = require('./h.js'); const auto = require('./auto.js');
const OUT = process.env.SHOTS || '/tmp/claude-0/s/390856239939/scratchpad/ch2';
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const { b, p, logs } = await open({ settings: { quality: process.env.Q || 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  const snap = async (name) => { const d = await E(() => { const g = __game; g._render(); return g.renderer.domElement.toDataURL('image/jpeg', 0.85); }); fs.writeFileSync(`${OUT}/${name}.jpg`, Buffer.from(d.split(',')[1], 'base64')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true, bow: true }); g.save.arrows = 30; g.save.songs.awake = true; g.save.songs.sun = true;
    Object.assign(g.save.flags, { gotGear: true, templeOpen: true, bossDead: true, ending: true }); g.overworld.openSeal(true); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  await E(() => {
    window.settle = (n = 300) => autoUntil(() => __game.mode === 'play', n);
    window.talk = async (id) => { const g = __game; const nm = { orla: 'Maestra Orla', gino: 'Gino' }[id]; const npc = g.level.entities.find((e) => e.npc && e.name === nm); if (!npc) return 'no npc ' + id; tp(npc.pos.x, npc.pos.z + 1.6, Math.PI); step(3); npc.interact.do(); await settle(2000); return 'ok'; };
    window.useAt = async (x, z, cond) => { const g = __game;
      for (const [dx, dz] of [[0, 1.8], [0, -1.8], [1.8, 0], [-1.8, 0]]) { tp(x + dx, z + dz, Math.atan2(-dx, -dz)); step(3); g.input.pressed.add('KeyE'); step(2); await settle(600); if (cond()) return true; }
      return false; };
    window.gustFrom = async (x, z, yaw) => { const g = __game; tp(x, z, yaw); g.player.lockTarget = null; step(2); g.time += 1; g.input.pressed.add('KeyG'); step(30); await settle(); };
    window.killNear = (x0, x1, z0, z1) => { for (const e of __game.level.entities) if (e.enemy && e.alive && !e.boss && e.pos.x > x0 && e.pos.x < x1 && e.pos.z > z0 && e.pos.z < z1) { e.hp = 0; e.die(); } step(30); };
  });
  const r = [];
  // Orla starts chapter 2, Gino teaches the song
  r.push(await E(async () => { const g = __game; const a = await talk('orla'); return ['orla', a, !!g.save.flags.ch2, g.save.objective]; }));
  r.push(await E(async () => { const g = __game; const a = await talk('gino'); return ['gino', a, !!g.save.songs.breeze, g.save.objective, g.overworld.millSpin.toFixed(2)]; }));
  // the whirlwind at the wind temple
  r.push(await E(async () => { const g = __game, d = g.overworld.windDoor; tp(d.x, d.z + 9, 0); step(20); await settle(); return ['at door', st()]; }));
  await E(() => { const g = __game; g.camRig.yaw = Math.PI - 0.5; g.camRig.pitch = 0.18; step(10); });
  await snap('01-esterno');
  r.push(await E(async () => { const g = __game; g.flute.open(); step(2); for (const k of [2, 4, 2, 1, 3, 0]) step(2, 1 / 30, ['Digit' + (k + 1)]); await autoUntil(() => g.save.flags.windOpen && g.mode === 'play', 900); step(60); return ['breeze', !!g.save.flags.windOpen, g.overworld.windTemple.userData.whirl.visible]; }));
  r.push(await E(async () => { const g = __game, d = g.overworld.windDoor; tp(d.x, d.z + 4, Math.PI); step(2); g.input.keys.add('KeyW'); step(40); g.input.keys.delete('KeyW'); await autoUntil(() => g.level.name === 'dungeon2' && g.mode === 'play', 400); return ['enter', g.level.name, st()]; }));
  await E(() => { step(30); }); await snap('02-vestibolo');
  // R1 crystal
  r.push(await E(async () => { const g = __game, F = g.save.dungeon2.flags; killNear(-12, 12, 60, 84); tp(0, 70.7, Math.PI); step(3); g.input.pressed.add('KeyJ'); step(25); await settle(); step(40); return ['crystal', !!F.d1]; }));
  // R2 sentinel wakes, gets beaten, the gauntlet chest appears
  r.push(await E(async () => { const g = __game, D = g.dungeon; tp(0, 52, Math.PI); step(5); g.input.keys.add('KeyW'); step(40); g.input.keys.delete('KeyW'); step(20); await settle(); return ['sentinel on', !!D.sentinelOn, D.sentinel && D.sentinel.state, D.doors.d1.open]; }));
  await E(() => { const g = __game; step(60); g.camRig.yaw = Math.PI; }); await snap('03-sentinella');
  r.push(await E(async () => { const g = __game, D = g.dungeon, s = D.sentinel; let n = 0;
    while (s.alive && n++ < 80) { g.player.iframes = 5; g.save.hp = g.save.maxHp; if (s.state !== 'stuck') s.setState('stuck'); s.invuln = 0; s.hurt(2, { kind: 'sword', dir: { x: 0, z: -1 } }); step(12); }
    step(120); await settle(); return ['sentinel dead', !s.alive, !!g.save.dungeon2.flags.sentinel, D.gauntletChest.visible, D.doors.d1.open]; }));
  r.push(await E(async () => { const g = __game; const got = await useAt(0, 24, () => g.save.items.gauntlet); return ['gauntlet', got]; }));
  // west fan by gust
  r.push(await E(async () => { const g = __game; await gustFrom(-6, 40, -Math.PI / 2); step(40); await settle(); step(60); return ['west fan', !!g.save.dungeon2.flags.fanW, g.dungeon.doors.d3.open]; }));
  // R4 sphere: S E S W S
  r.push(await E(async () => { const g = __game, D = g.dungeon, B = D.ball, log = [];
    killNear(-51, -21, 15, 51);
    const push = async (dx, dz) => { const fx = B.pos.x, fz = B.pos.z; await gustFrom(B.pos.x - dx * 3.4, B.pos.z - dz * 3.4, Math.atan2(dx, dz)); step(60); await settle(); log.push(`${fx},${fz}->${B.pos.x.toFixed(1)},${B.pos.z.toFixed(1)}`); };
    await push(0, -1); await push(1, 0); await push(0, -1); await push(-1, 0); await push(0, -1);
    step(90); await settle(); return ['sphere', !!g.save.dungeon2.flags.ball, D.bridgeOut, log.join(' ')]; }));
  await E(() => { const g = __game; tp(-26, 40, -Math.PI / 2 - 0.4); g.camRig.yaw = Math.PI / 2 + 0.6; g.camRig.pitch = 0.45; step(20); }); await snap('04-sfera');
  r.push(await E(async () => { const g = __game; tp(-33, 33, -Math.PI / 2); step(3); g.input.keys.add('KeyW'); step(70); g.input.keys.delete('KeyW'); step(5); const across = g.player.pos.x < -44; const got = await useAt(-48, 45, () => g.save.dungeon2.keys > 0); return ['bridge+key', across, g.player.pos.y.toFixed(1), got, g.save.dungeon2.keys]; }));
  // key door east
  r.push(await E(async () => { const g = __game; tp(12.8, 33, Math.PI / 2); step(3); g.input.pressed.add('KeyE'); step(2); await settle(); step(60); return ['key door', !!g.save.dungeon2.flags.keyDoor, g.save.dungeon2.keys]; }));
  // R3 timed fans
  r.push(await E(async () => { const g = __game, D = g.dungeon; killNear(21, 45, 21, 45);
    await gustFrom(36, 39, Math.PI / 2); const a = D.fansR3[0].spinning;
    await gustFrom(27, 30, Math.PI); step(30); await settle(); step(60);
    return ['fans', a, !!g.save.dungeon2.flags.cage, D.cage.open]; }));
  await E(() => { const g = __game; tp(33, 40, Math.PI); g.camRig.yaw = 0.3; g.camRig.pitch = 0.35; step(30); }); await snap('05-pale');
  r.push(await E(async () => { const g = __game; const got = await useAt(33, 33, () => g.save.dungeon2.bigKey); return ['big key', got]; }));
  // boss door
  r.push(await E(async () => { const g = __game; tp(0, 20.2, Math.PI); step(3); g.input.pressed.add('KeyE'); step(2); await settle(); step(60); return ['boss door', !!g.save.dungeon2.flags.bossDoor]; }));
  // Strix
  r.push(await E(async () => { const g = __game, D = g.dungeon; tp(0, 2, Math.PI); step(3); g.input.keys.add('KeyW'); step(30); g.input.keys.delete('KeyW'); await autoUntil(() => D.bossOn && g.mode === 'play', 900); return ['boss on', !!D.boss, D.boss && D.boss.state]; }));
  await E(() => { const g = __game; step(90); }); await snap('06-strix');
  r.push(await E(async () => { const g = __game, D = g.dungeon, s = D.boss; const states = new Set(); let n = 0;
    while (s.alive && n++ < 900) { g.player.iframes = 5; g.save.hp = g.save.maxHp; states.add(s.state);
      if (s.state === 'circle' && n % 40 === 0) s.setState('hover');
      if (s.state === 'hover' && s.st > 0.3) { const o = s.pos.clone(); o.y = s.pos.y + (s.aimY || 1); const dir = new (o.constructor)(0, 0, 1); g.spawnGust(o.clone().addScaledVector(dir, -4), dir); }
      if (s.state === 'stunned') { s.invuln = 0; s.hurt(2, { kind: 'sword', dir: { x: 0, z: -1 } }); }
      step(4); }
    await autoUntil(() => g.save.dungeon2.flags.bossDead && g.mode === 'play', 900); step(60);
    return ['strix', !s.alive, !!g.save.dungeon2.flags.bossDead, [...states].join(','), n]; }));
  r.push(await E(async () => { const g = __game; await autoUntil(() => g.level.entities.some((e) => e.pickup && e.type === 'windHeart'), 400); for (const e of [...g.level.entities]) if (e.pickup && (e.type === 'windHeart' || e.type === 'heartContainer')) { tp(e.pos.x, e.pos.z + 0.2, Math.PI); step(10); await settle(800); }
    return ['loot', !!g.save.items.windHeart, g.save.maxHp]; }));
  r.push(await E(async () => { const g = __game; tp(0, -14, Math.PI); step(10); await autoUntil(() => g.level.name === 'overworld' && g.mode === 'play', 600); return ['exit', g.level.name, st()]; }));
  // the finale at the mill
  r.push(await E(async () => { const g = __game; await talk('gino'); await autoUntil(() => g.mode === 'credits', 3000); return ['finale', !!g.save.flags.windDone, g.mode, document.getElementById('cr-ch').textContent, g.overworld.millSpin.toFixed(2)]; }));
  console.log(r.map((x) => JSON.stringify(x)).join('\n'));
  console.log(logs.filter((l) => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
