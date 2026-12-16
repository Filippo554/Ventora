// The charged spin: holding the attack after a swing charges the blade, it sparkles when ready (no error, the
// game keeps running), letting go spins and cuts all around; letting go early just ends the charge.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  const r1 = await E(() => {
    const g = __game, P = g.player; for (const e of g.level.entities) if (e.enemy && e.alive) { e.alive = false; e.remove = true; }
    tp(-4, 30, Math.PI); step(10, 1 / 60);
    let err = null, states = new Set(), ready = false, sparks = 0; const pe = g.particles.emit.bind(g.particles);
    g.particles.emit = (o) => { if (o && o.color === '#a0e0ff') sparks++; return pe(o); };
    try { for (let i = 0; i < 90; i++) { step(1, 1 / 60, i === 0 ? ['KeyJ', '+KeyJ'] : ['+KeyJ']); states.add(P.state); ready = ready || P.chargeReady; } } catch (e) { err = String(e); }
    g.input.keys.delete('KeyJ'); let spun = false; const t0 = g.time;
    try { for (let i = 0; i < 30; i++) { step(1, 1 / 60); if (P.state === 'spin') spun = true; } } catch (e) { err = err || String(e); }
    const runs = g.time > t0;
    // an early release ends the charge without a spin
    for (let i = 0; i < 60; i++) step(1, 1 / 60);
    let early = null; try { for (let i = 0; i < 30; i++) step(1, 1 / 60, i === 0 ? ['KeyJ', '+KeyJ'] : ['+KeyJ']); g.input.keys.delete('KeyJ'); step(1, 1 / 60); early = P.state; step(30, 1 / 60); } catch (e) { err = err || String(e); }
    g.particles.emit = pe;
    return [err, [...states], ready, sparks, spun, runs, early];
  });
  ok('tenendo premuto l\'attacco la lama si carica e brilla senza errori', r1[0] === null && r1[1].includes('charge') && r1[2] && r1[3] > 0, r1.slice(0, 4));
  ok('lasciando il tasto parte il fendente rotante e il gioco continua', r1[4] && r1[5], r1.slice(4, 6));
  ok('lasciando presto la carica finisce senza giro', r1[6] !== 'spin', r1[6]);
  const errs = logs.filter((l) => /error|Error/.test(l) && !/favicon|404/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 5));
  console.log(res.join('\n')); await b.close();
  process.exit(res.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
