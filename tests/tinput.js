// Presses that are not lost: the next hit of the combo pressed early, a roll pressed during a swing, an attack
// pressed at the end of a roll; with three foes in front, lock-on and Tab visit all three from left to right,
// the pad's ◀ goes back to the left.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  await E(() => { window.press = (k) => step(1, 1 / 60, [k]); window.until = (f, n = 120) => { for (let i = 0; i < n; i++) { if (f()) return i; step(1, 1 / 60); } return -1; }; });
  // combo: the second press comes at u = 0.2 of the first swing
  const r1 = await E(() => {
    const g = __game, P = g.player; tp(-4, 44, 0); P.state = 'normal'; step(5, 1 / 60);
    press('KeyJ'); const s0 = [P.state, P.attackIdx];
    until(() => P.t2 / 0.34 >= 0.2); press('KeyJ');
    const n = until(() => P.state === 'attack' && P.attackIdx === 1, 60);
    return [s0, n, P.state, P.attackIdx];
  });
  ok('il secondo colpo premuto presto parte', r1[0][0] === 'attack' && r1[1] >= 0 && r1[3] === 1, r1);
  // roll pressed during a swing
  const r2 = await E(() => {
    const g = __game, P = g.player; until(() => P.state === 'normal', 120); step(5, 1 / 60);
    press('KeyJ'); until(() => P.t2 / 0.34 >= 0.4); press('Space');
    const n = until(() => P.state === 'roll', 60); return [n, P.state];
  });
  ok('la capriola premuta durante il fendente parte appena la lama è passata', r2[0] >= 0 && r2[0] <= 15 && r2[1] === 'roll', r2);
  // attack pressed just before a roll ends
  const r3 = await E(() => {
    const g = __game, P = g.player; until(() => P.state === 'normal', 120); step(5, 1 / 60);
    press('Space'); until(() => P.t2 / 0.48 >= 0.75); press('KeyJ');
    const n = until(() => P.state === 'attack', 40); return [n, P.state];
  });
  ok('l\'attacco premuto a fine capriola parte', r3[0] >= 0 && r3[1] === 'attack', r3);
  // three slimes in a row in front of Arin: Tab visits all three, ◀ goes back
  const r4 = await E(() => {
    const g = __game, P = g.player;
    until(() => P.state === 'normal', 120);
    const Ctor = g.level.entities.find((e) => e.bestiaryId === 'gelatina')?.constructor; if (!Ctor) return ['nessuna gelatina'];
    for (const e of g.level.entities) if (e.enemy && e.alive) { e.remove = true; e.alive = false; }
    step(2, 1 / 60);
    tp(-4, 30, Math.PI); g.camRig.snapBehind(P); step(10, 1 / 60);
    const f = g.camRig.forward(), r = g.camRig.right();
    const slimes = [-1, 0, 1].map((k) => { const e = new Ctor(g, P.pos.x + f.x * 7 + r.x * k * 3, P.pos.z + f.z * 7 + r.z * k * 3); e.aggro = 0; g.addEntity(e); return e; });
    step(2, 1 / 60);
    press('KeyQ'); const first = slimes.indexOf(P.lockTarget);
    const seen = [first]; for (let i = 0; i < 3; i++) { press('Tab'); seen.push(slimes.indexOf(P.lockTarget)); }
    press('LockPrev'); const back = slimes.indexOf(P.lockTarget);
    press('KeyQ'); const after = P.lockTarget;
    for (const e of slimes) e.remove = true;
    return [seen, back, after === null];
  });
  const vis = r4[0] && new Set(r4[0].slice(0, 3)).size === 3;
  const order = r4[0] && ((r4[0][1] - r4[0][0] + 3) % 3 === 1) && ((r4[0][2] - r4[0][1] + 3) % 3 === 1) && r4[0][3] === r4[0][0];
  ok('Tab visita i tre bersagli da sinistra a destra e ricomincia', vis && order, r4);
  ok('◀ torna al bersaglio a sinistra', r4[1] === (r4[0][3] + 2) % 3 && r4[2], r4);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n'));
  await b.close();
})();
