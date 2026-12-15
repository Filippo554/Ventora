// Second batch of review fixes: Strix comes down within reach of a real gust (locked or not), the boss arenas
// never leave Arin without arrows, the crosshair follows the aim, area changes do not pile up markers or
// leave ghost drops, flyers over a chasm keep their height.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true, bow: true, gauntlet: true }); Object.assign(g.save.flags, { gotGear: true, templeOpen: true, bossDead: true, ending: true, ch2: true, windOpen: true }); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  await E(() => { window.safe = (n) => { const g = __game; for (let i = 0; i < n; i++) { g.player.iframes = 5; g.save.hp = g.save.maxHp; step(1); } }; });

  // Strix: a real gust from the gauntlet knocks her down while she gathers the storm
  const r1 = await E(async () => { const g = __game; await g.enterDungeon(false, 'dungeon2'); await autoUntil(() => g.mode === 'play', 300);
    const D = g.dungeon; D.startBoss(); await autoUntil(() => D.bossOn && g.mode === 'play', 900); const s = D.boss, P = g.player, out = [];
    for (const locked of [true, false]) {
      s.setState('circle'); safe(20); s.setState('hover'); let k = 0; while (s.pos.y > 2.7 && k++ < 200) safe(1);
      const yaw = Math.atan2(-Math.sin(0.6), -Math.cos(0.6)); tp(s.pos.x + Math.sin(0.6) * 7, s.pos.z + Math.cos(0.6) * 7, yaw); P.yaw = Math.atan2(s.pos.x - P.pos.x, s.pos.z - P.pos.z);
      P.setLock(locked ? s : null); g.input.pressed.add('KeyG'); safe(1); let j = 0; while (s.state === 'hover' && j++ < 60) safe(1);
      out.push([locked, +s.pos.y.toFixed(2), s.state]); P.setLock(null);
    }
    return out; });
  ok('Strix cade con una vera raffica, agganciata e non', r1.every((x) => x[2] === 'stunned'), r1);
  const r1b = await E(async () => { const g = __game; await g.exitDungeon(); await autoUntil(() => g.mode === 'play', 600); return g.level.name; });

  // Morvath: an empty quiver brings a bundle of arrows; the arena pots give arrows when the quiver is low
  const r2 = await E(async () => { const g = __game, S = g.save; S.dungeon.flags.bossDead = false; await g.enterDungeon(false, 'dungeon'); await autoUntil(() => g.mode === 'play', 300);
    const D = g.dungeon; tp(0, 2, Math.PI); D.startBoss(); await autoUntil(() => D.bossOn && g.mode === 'play', 900);
    S.arrows = 0; safe(200); const pk = g.level.entities.find((e) => e.pickup && e.type === 'arrows' && !e.remove);
    const toast = document.getElementById('toast')?.textContent || '';
    let got = S.arrows; if (pk) { tp(pk.pos.x, pk.pos.z + 0.3, Math.PI); safe(40); got = S.arrows; }
    const pots = g.level.entities.filter((e) => typeof e.drop === 'function' && e.alive);
    S.arrows = 3; const n0 = g.level.entities.length; pots[0].hurt(1); const d1 = g.level.entities.slice(n0).find((e) => e.pickup)?.type;
    S.arrows = 30; const n1 = g.level.entities.length; pots[1].hurt(1); const d2 = g.level.entities.slice(n1).find((e) => e.pickup)?.type;
    return [!!pk, pk && +pk.pos.x.toFixed(1), got, pots.length, d1, d2, /frecce/i.test(toast)]; });
  ok('Morvath: con la faretra vuota compare un fascio di frecce', r2[0] && r2[2] === 5 && r2[6], r2);
  ok('anfore dell\'arena: frecce se ne hai poche, cuore se ne hai', r2[3] === 2 && r2[4] === 'arrows' && r2[5] === 'heart', r2);

  // a flyer over the chasm keeps its height
  const r3 = await E(() => { const g = __game, D = g.dungeon; const bat = g.level.entities.find((e) => e.flying && e.alive && !e.boss);
    if (!bat) return ['nessun pipistrello']; bat.flyGround = undefined; bat.pos.set(-36, 3.4, 30); bat.setState && bat.setState('idle'); let lo = 99;
    for (let i = 0; i < 120; i++) { g.player.iframes = 5; step(1); lo = Math.min(lo, bat.pos.y); } return [+lo.toFixed(2), D.inPit(bat.pos.x, bat.pos.z)]; });
  ok('pipistrello sopra il baratro non sprofonda', r3[0] > 1, r3);

  // the crosshair goes away when the aim ends without endAim
  const r4 = await E(async () => { const g = __game; await g.exitDungeon(); await autoUntil(() => g.mode === 'play', 600); g.save.arrows = 20; g.player.setLock(null);
    g.player.startAim(); step(2); const on = !document.getElementById('crosshair').classList.contains('hide');
    g.player.state = 'normal'; step(2); const off = document.getElementById('crosshair').classList.contains('hide'); return [on, off, g.camRig.mode]; });
  ok('il mirino sparisce quando la mira finisce in altro modo', r4[0] && r4[1] && r4[2] !== 'aim', r4);

  // markers are freed, drops do not linger after a respawn
  const r5 = await E(() => { const g = __game, sc = g.level.scene; const count = () => sc.children.filter((c) => c.geometry && c.geometry.type === 'OctahedronGeometry').length;
    g.attachMarkers(); const a = count(); g.attachMarkers(); g.attachMarkers(); const b2 = count();
    const pk = g.spawnPickup('gem', g.player.pos.clone().add(new (g.player.pos.constructor)(3, 1, 0))); const inScene = !!pk.obj.parent;
    g.overworld.respawnEnemies(); step(2); return [a, b2, inScene, !!pk.obj.parent, g.level.entities.includes(pk)]; });
  ok('i marcatori non si accumulano', r5[0] === r5[1], r5);
  ok('nessun oggetto fantasma dopo la ricomparsa dei nemici', r5[2] && !r5[3] && !r5[4], r5);

  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); console.log('uscita tempio 2:', r1b); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
