// shallow water: wet footsteps, ripples, splash on landing; screenshots of Arin wading
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open({ settings: { quality: process.env.Q || 'media', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true }); g.save.songs.awake = true; g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  // find a shore spot: shallow water (-0.45..-0.2) with dry land a few metres away
  const spot = await E(() => {
    const g = __game, T = g.overworld.terrain; let best = null;
    let n = 0;
    for (let x = 60; x <= 140 && !best; x += 1) for (let z = -10; z <= 70; z += 1) {
      const h = T.heightAt(x, z); if (h > -0.2 || h < -0.6 || g.overworld.waterAt(x, z)) continue;
      n++;
      for (let a = 0; a < 6.28; a += 0.785) { const x2 = x + Math.cos(a) * 7, z2 = z + Math.sin(a) * 7; if (T.heightAt(x2, z2) > 0.2 && !g.overworld.isBlocked?.(x2, z2)) { best = { x, z, x2, z2, h, n }; break; } }
      if (best) break;
    }
    return best;
  });
  console.log('spot', JSON.stringify(spot));
  const r = [];
  r.push(await E((s) => {
    const g = __game, pl = g.player; tp(s.x2, s.z2); step(20);
    const calls = []; const op = g.audio.play.bind(g.audio); g.audio.play = (n, o) => { calls.push(n); return op(n, o); }; window.__calls = calls;
    // walk toward the water
    const dx = s.x - s.x2, dz = s.z - s.z2, d = Math.hypot(dx, dz);
    const a = g.input.axis; a.on = true; a.x = 0; a.y = 1;
    for (let i = 0; i < 90; i++) { g.camRig.yaw = Math.atan2(-dx / d, -dz / d); step(1); }
    const vis = g.overworld.ripples.pool.filter((q) => q.m.visible).length;
    return ['cammina in acqua', calls.filter((c) => c === 'wade').length, calls.filter((c) => c === 'step').length, vis, +pl.pos.y.toFixed(2), pl.wading()];
  }, spot));
  await E(() => { __norender = false; }); await shot('wade_walk'); await E(() => { __norender = true; });
  // stand still: idle rings keep coming
  r.push(await E(() => { const g = __game, a = g.input.axis; a.on = false; a.x = a.y = 0; step(150); const vis = g.overworld.ripples.pool.filter((q) => q.m.visible).length; return ['fermo in acqua', vis >= 1, vis]; }));
  // jump-landing splash
  r.push(await E(() => { const g = __game, pl = g.player; __calls.length = 0; pl.pos.y += 4; pl.vel.y = -2; pl.onGround = false; step(40); return ['atterraggio', __calls.includes('wade'), __calls.filter((c) => c === 'step').length]; }));
  await E(() => { __norender = false; }); await shot('wade_land'); await E(() => { __norender = true; });
  // back on dry ground: dry footsteps again
  r.push(await E((s) => { const g = __game; tp(s.x2, s.z2); step(10); __calls.length = 0; const a = g.input.axis; a.on = true; a.y = 1; a.x = 0; step(60); a.on = false; a.y = 0; return ['terra asciutta', __calls.filter((c) => c === 'step').length > 0, __calls.filter((c) => c === 'wade').length]; }, spot));
  console.log(r.map((x) => JSON.stringify(x)).join('\n'));
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
