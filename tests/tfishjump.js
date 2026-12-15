// ambient fish leaping out of the lake near Arin: arc, splash on both ends, rings, no jumps at night
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open({ settings: { quality: process.env.Q || 'media', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, flute: true }); g.save.songs.awake = true; g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 100));
  const r = [];
  r.push(await E(() => {
    const g = __game, F = g.overworld.fishJumps; tp(76, 30); step(10);
    // face the lake
    g.camRig.yaw = Math.atan2(-(100 - 76), -(30 - 30)) + 0.0; step(20);
    F.next = 0; let started = null, peak = -9, ended = false;
    for (let i = 0; i < 400 && !ended; i++) { step(1); if (F.j && !started) started = { x: F.j.x, z: F.j.z }; if (F.j) peak = Math.max(peak, F.fish.position.y); if (started && !F.j) ended = true; if (started && F.j && F.j.t > F.j.dur * 0.45 && !window.__shotT) { window.__shotT = 1; break; } }
    // look at the fish for the picture
    if (F.j) {
      // a close, frozen jump right in front of the camera for the picture
      const cam = g.camera, d = new cam.position.constructor(); cam.getWorldDirection(d); d.y = 0; d.normalize();
      let x = cam.position.x + d.x * 11 + d.z * 3.5, z = cam.position.z + d.z * 11 - d.x * 3.5;
      for (let k = 0; k < 30 && !F.okSpot(x, z); k++) { x += d.x; z += d.z; }
      Object.assign(F.j, { x, z, dx: -d.z, dz: d.x, t: F.j.dur * 0.42 });
      for (let i = 0; i < 2; i++) { const t = F.j.t; g.frame(1 / 30); F.j.t = t; }
    }
    return ['salto', !!started, +peak.toFixed(2), started && g.overworld.waterAt(started.x, started.z)];
  }));
  await E(() => { __norender = false; }); await shot('fish_jump'); await E(() => { __norender = true; });
  r.push(await E(() => { const F = __game.overworld.fishJumps; let n = 0; while (F.j && n < 200) { step(1); n++; } const vis = __game.overworld.ripples.pool.filter((q) => q.m.visible).length; return ['rientra in acqua', !F.j && !F.fish.visible, vis > 0]; }));
  // at night nothing jumps
  r.push(await E(() => { const F = __game.overworld.fishJumps; F.next = 0; F.update(0.1, true); return ['notte', !F.j]; }));
  // far from water: no jump starts (and no endless retries)
  r.push(await E(() => {
    const g = __game, F = g.overworld.fishJumps, O = g.overworld; let spot = null;
    for (let x = -150; x <= 150 && !spot; x += 10) for (let z = -150; z <= 150 && !spot; z += 10) { let dry = O.terrain.heightAt(x, z) > 1; for (let a = 0; a < 6.28 && dry; a += 0.4) for (let r = 4; r <= 32 && dry; r += 4) if (O.waterAt(x + Math.cos(a) * r, z + Math.sin(a) * r)) dry = false; if (dry) spot = [x, z]; }
    tp(spot[0], spot[1]); F.j = null; F.fish.visible = false; F.next = 0; F.update(0.1, false); return ['lontano dall acqua', !F.j, F.next > 0, spot];
  }));
  console.log(r.map((x) => JSON.stringify(x)).join('\n'));
  console.log(logs.filter(l => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
