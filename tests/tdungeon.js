// Temple walkthrough with the real puzzle mechanics: sword on the crystal, block pushes onto the plate,
// arena waves, chests, key door, arrows into the stone eyes, the Song of Awakening at the glyph, boss door.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true }); g.save.songs.awake = true; g.save.flags.gotGear = true; g.save.flags.templeOpen = true; g.overworld.openSeal(true); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  await E(() => __game.enterDungeon());
  await E(() => autoUntil(() => __game.level.name === 'dungeon' && __game.mode === 'play', 200));
  await E(() => {
    window.F = () => __game.save.dungeon.flags;
    window.settle = (n = 200) => autoUntil(() => __game.mode === 'play', n);
    // stand next to an interactable and press E (tries the four sides)
    window.useAt = async (x, z, cond) => {
      const g = __game;
      for (const [dx, dz] of [[0, 1.8], [0, -1.8], [1.8, 0], [-1.8, 0]]) {
        tp(x + dx, z + dz, Math.atan2(-dx, -dz)); step(3);
        g.input.pressed.add('KeyE'); step(2); await settle(300);
        if (cond()) return true;
      }
      return false;
    };
  });
  const r = [];
  // R1 crystal switch: hit it with the sword
  r.push(await E(async () => { const g = __game; tp(0, 70.7, Math.PI); step(3); g.input.pressed.add('KeyJ'); step(25); await settle(); return ['crystal', !!F().d1]; }));
  // R2 block: two pushes east, four pushes south
  r.push(await E(async () => {
    const g = __game, B = g.dungeon.block; const log = [];
    const push = async (dx, dz) => { const fx = B.pos.x, fz = B.pos.z; tp(B.pos.x - dx * 2.0, B.pos.z - dz * 2.0, Math.atan2(dx, dz)); step(2); g.input.keys.add('KeyW'); step(40); g.input.keys.delete('KeyW'); step(25); await settle(); log.push(`${fx},${fz}->${B.pos.x.toFixed(1)},${B.pos.z.toFixed(1)}`); };
    for (const e of g.level.entities) if (e.enemy && e.alive && e.pos.z > 18 && e.pos.z < 48 && e.pos.x > -15 && e.pos.x < 15) { e.hp = 0; e.die(); } step(30);
    let tries = 0; while (B.pos.x < 10.4 && tries++ < 6) await push(1, 0);
    tries = 0; while (B.pos.z > 25.6 && !B.locked && tries++ < 10) await push(0, -1);
    step(20); await settle();
    return ['block', !!F().plate, log.join(' ')]; }));
  // R3 arena: walk in, defeat both waves, open the chest
  r.push(await E(async () => {
    const g = __game, D = g.dungeon; tp(27, 33, Math.PI / 2); step(10); await settle();
    const info = []; let n = 0; while (!F().arena && n < 60) { info.push((D.arenaOn ? 'on' : 'off') + D.wave + ':' + (D.arenaEnemies || []).filter((e) => e.alive).length); g.player.iframes = 5; g.save.hp = g.save.maxHp; for (const e of D.arenaEnemies || []) if (e.alive) { e.invuln = 0; e.hurt(2, { dir: { x: 0, z: 1 }, kind: 'spin' }); } step(15); n++; }
    step(30); await settle();
    const got = await useAt(33, 33, () => g.save.dungeon.keys > 0);
    return ['arena', !!F().arena, got, g.save.dungeon.keys, info.slice(0, 8).join(' ')]; }));
  // key door
  r.push(await E(async () => { const g = __game; tp(-12.8, 33, -Math.PI / 2); step(3); g.input.pressed.add('KeyE'); step(2); await settle(); step(60); return ['key door', !!F().keyDoor, g.save.dungeon.keys]; }));
  // R4 bow chest
  r.push(await E(async () => { const g = __game; const got = await useAt(-25.5, 46.5, () => g.save.items.bow); g.save.arrows = Math.max(g.save.arrows, 10); return ['bow', got]; }));
  // stone eyes: real arrows
  r.push(await E(async () => { const g = __game, D = g.dungeon; const THREE_V = g.player.pos.constructor;
    for (const e of g.level.entities) if (e.enemy && e.alive && e.pos.x < -21 && e.pos.z > 15) { e.hp = 0; e.die(); } step(30);
    for (const e of D.eyes) { tp(-40, e.pos.z, -Math.PI / 2); step(2); const o = new THREE_V(-41, 3.4, e.pos.z), d = new THREE_V(-1, 0, 0); g.spawnArrow(o, d, g.player); step(20); }
    step(10); await settle(400); return ['eyes', D.eyes.map((e) => e.open), !!F().bridge]; }));
  // walk across the bridge
  r.push(await E(() => { const g = __game; tp(-29, 33, -Math.PI / 2); step(3); g.input.keys.add('KeyW'); step(90); g.input.keys.delete('KeyW'); step(5); return ['bridge walk', g.player.pos.x.toFixed(1), g.player.state, g.player.pos.y.toFixed(1)]; }));
  // R5 glyph: play the Song of Awakening
  r.push(await E(async () => { const g = __game; for (const e of g.level.entities) if (e.enemy && e.alive && e.pos.z < 12 && e.pos.z > -16) { e.hp = 0; e.die(); } step(30); tp(-45, 0, Math.PI); step(3); g.flute.open(); step(2); for (const k of [0, 2, 3, 4, 3, 1]) step(2, 1 / 30, ['Digit' + (k + 1)]); await autoUntil(() => F().seal && __game.mode === 'play', 600); return ['glyph', !!F().seal]; }));
  // R6 big key
  r.push(await E(async () => { const g = __game; for (const e of g.level.entities) if (e.enemy && e.alive && e.pos.z < -18) { e.hp = 0; e.die(); } step(30); const got = await useAt(-45, -33, () => g.save.dungeon.bigKey); return ['big key', got]; }));
  // boss door
  r.push(await E(async () => { const g = __game; tp(0, 20.2, Math.PI); step(3); g.input.pressed.add('KeyE'); step(2); await settle(); step(60); return ['boss door', !!F().bossDoor, g.mode]; }));
  console.log(r.map((x) => JSON.stringify(x)).join('\n'));
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
