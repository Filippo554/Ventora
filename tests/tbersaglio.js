// Tomas's shooting range: Tomas offers a round once Arin has a bow (an intro the first time); without ten gems there is
// no round; a round costs ten gems, puts Arin on the shooting line, sets nearby enemies aside and raises targets
// across the river on dry ground in sight of the line; arrows come from the challenge, not the quiver; the centre
// scores 3, the ring 2, the edge 1, the golden target 5; leaving the line ends the round; at the end targets go,
// enemies come back, the record is kept; 15 points pay 30 gems once, 30 points give Tomas's bowstring once (faster
// arrows that drop less) and the achievement; the crosshair aim makes up for the drop.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const T0 = Date.now();
  const ok = (name, cond, extra) => { const l = (cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : ''); res.push(l); console.log('[' + Math.round((Date.now() - T0) / 1000) + 's] ' + l); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, bow: true, flute: true }); g.save.arrows = 30; g.save.flags.gotGear = true; g.save.flags.tomasDummy = true; g.save.gems = 5; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  await E(() => { const g = __game; window.settle = (n = 300) => autoUntil(() => __game.mode === 'play', n);
    window.tomas = () => g.overworld.entities.find((e) => e.npc && e.name === 'Tomas');
    // talks to Tomas and answers his question with choice k (-1: just read)
    window.talkTomas = async (k) => { const n = tomas(); tp(n.pos.x, n.pos.z - 1.6, 0); step(2); n.interact.do(); let picked = false;
      for (let i = 0; i < 400; i++) { step(1, 1 / 30); if (g.ui.choiceResolve && !picked) { picked = true; g.ui.pickChoice(k); } else if (g.ui.dlgResolve) g.input.pressed.add('KeyE'); else if (g.mode === 'play' && i > 5) break; await tick(5); } };
    // a real shot: the camera's crosshair on a point of the target's face, then the game's own shoot()
    // (on the sliding target it leads the shot, like a good archer)
    window.shootAt = (t, dx = 0, dy = 0, dz = 0) => { const pl = g.player, cam = g.camera, c = t.pos.clone(); c.x += dx; c.y += dy; c.z += dz; // sideways along the face, which is turned towards the line
      if (t.rail) { const [[ax, az], [bx, bz]] = t.rail, d = Math.hypot(c.x - pl.pos.x, c.z - pl.pos.z), u = 0.5 - 0.5 * Math.cos((t.t + d / (g.save.items.bowString ? 56 : 44)) * t.speed); c.x = ax + (bx - ax) * u + dx; c.z = az + (bz - az) * u; }
      cam.position.set(pl.pos.x + 0.5, pl.pos.y + 1.9, pl.pos.z + 1.6); cam.lookAt(c); cam.updateMatrixWorld(); pl.aimCooldown = 0; pl.shoot(); pl.aimCooldown = 0; };
    window.targets = () => g.level.entities.filter((e) => e.rangeTarget && !e.remove); });
  // no gems: no round
  const r0 = await E(async () => { const g = __game; await talkTomas(0); return [!!g.save.flags.rangeIntro, g.archery.active, g.save.gems]; });
  ok('Tomas presenta la gara, ma senza dieci gemme non si gioca', r0[0] && !r0[1] && r0[2] === 5, r0);
  // a round
  const r1 = await E(async () => { const g = __game, S = g.save; S.gems = 40;
    // an enemy close to the range, to be set aside
    const sl = g.level.entities.find((e) => e.enemy && e.alive && Math.hypot(e.pos.x - 6, e.pos.z + 15) < 40);
    await talkTomas(0); step(2);
    const C = g.level.collision, T = g.overworld.terrain, P = g.player, [sx, sz] = [6, 3];
    const ts = targets(), dry = ts.every((t) => T.heightAt(t.base.x, t.base.z) > 0.3 && !g.overworld.waterAt(t.base.x, t.base.z));
    const sight = ts.every((t) => C.raycast(sx, P.pos.y + 1.5, sz, t.pos.x, t.pos.y + 1.5, t.pos.z, (o) => o.cam || o.wall || o.tree || o.rock) >= 0.98);
    return [g.archery.active, S.gems, Math.hypot(P.pos.x - sx, P.pos.z - sz) < 0.5, ts.length, dry, sight, !!sl, sl ? !g.level.entities.includes(sl) : null, !!document.querySelector('#rangehud.on')];
  });
  ok('la gara costa dieci gemme e mette Arin sulla linea di tiro', r1[0] && r1[1] === 30 && r1[2] && r1[8], r1);
  ok('i bersagli si alzano oltre il fiume, su terreno asciutto e in vista', r1[3] >= 2 && r1[4] && r1[5], r1.slice(3, 6));
  ok('i nemici vicini vengono messi da parte', r1[6] === false || r1[7] === true, r1.slice(6, 8));
  // scoring: centre, ring, edge; quiver untouched
  const r2 = await E(async () => { const g = __game, S = g.save, A = g.archery; const q0 = S.arrows, a0 = A.arrows;
    step(15, 1 / 30); let ts = targets().filter((t) => t.state === 'up' && !t.gold);
    const out = [];
    for (const [dx, dy] of [[0, 0], [0.5, 0], [0.86, 0]]) { ts = targets().filter((t) => t.state === 'up' && !t.gold); if (!ts.length) { step(30, 1 / 30); ts = targets().filter((t) => t.state === 'up' && !t.gold); } const t = ts.sort((a, b) => b.life - a.life)[0]; const p0 = A.points; shootAt(t, dx * t.r * Math.cos(t.obj.rotation.y), dy, -dx * t.r * Math.sin(t.obj.rotation.y)); step(25, 1 / 30); out.push(A.points - p0); }
    return [out, S.arrows === q0, a0 - A.arrows]; });
  ok('il centro vale 3, l\'anello 2, il bordo 1', JSON.stringify(r2[0]) === '[3,2,1]', r2[0]);
  ok('le frecce della gara non toccano la faretra', r2[1] && r2[2] === 3, r2.slice(1));
  // the golden target
  const r3 = await E(async () => { const g = __game, A = g.archery; for (let i = 0; i < 400 && !targets().some((t) => t.gold && t.state === 'up'); i++) step(1, 1 / 30);
    const t = targets().find((x) => x.gold); if (!t) return [false]; const p0 = A.points; shootAt(t); step(20, 1 / 30); return [true, A.points - p0, A.t > 15]; });
  ok('il bersaglio d\'oro scivola via e vale 5', r3[0] && r3[1] === 5 && r3[2], r3);
  // stepping off the line ends the round; the record stays, targets go, enemies come back
  const r4 = await E(async () => { const g = __game, S = g.save, A = g.archery, pts = A.points; const n0 = g.level.entities.filter((e) => e.enemy).length;
    tp(6, 10, 0); step(3); for (let i = 0; i < 200 && g.mode !== 'play'; i++) { step(1, 1 / 30); if (g.ui.dlgResolve) g.input.pressed.add('KeyE'); await tick(5); } await settle(400);
    return [A.active, S.flags.rangeBest, pts, targets().length, g.level.entities.filter((e) => e.enemy).length >= n0, !!document.querySelector('#rangehud.on'), !!S.flags.range15]; });
  ok('uscire dalla linea chiude la gara: niente bersagli, record salvato, nemici di nuovo al loro posto', !r4[0] && r4[1] === r4[2] && r4[3] === 0 && r4[4] && !r4[5], r4);
  // a perfect round: 30 points give the bowstring (and 15 the gems), once
  const r5 = await E(async () => { const g = __game, S = g.save, A = g.archery, F = S.flags; const gems0 = S.gems;
    await talkTomas(0); step(2);
    const fresh = () => targets().filter((t) => t.state === 'up' && !t.shot && (t.gold || t.life > 1));
    for (let k = 0; k < 18 && A.active; k++) { let ts = fresh(); for (let i = 0; i < 90 && !ts.length; i++) { step(1, 1 / 30); ts = fresh(); } if (!ts.length) break; ts[0].shot = true; shootAt(ts[0]); step(8, 1 / 30); }
    const pts = A.points;
    for (let i = 0; i < 900 && (A.active || g.mode !== 'play'); i++) { step(1, 1 / 30); if (g.ui.dlgResolve) g.input.pressed.add('KeyE'); if (i % 4 === 0) await tick(5); }
    await settle(600);
    return [pts, !!F.range15, !!F.range30, !!S.items.bowString, S.gems - gems0, F.rangeBest]; });
  ok('una gara da 30 punti dà la Corda di Tomas e il premio in gemme', r5[0] >= 30 && r5[1] && r5[2] && r5[3] && r5[4] === 20 && r5[5] >= r5[0], r5);
  // with the bowstring arrows fly faster; the crosshair aim lands on target at range
  const r6 = await E(() => { const g = __game; const a = g.spawnArrow(new g.THREE.Vector3(0, 5, 0), new g.THREE.Vector3(1, 0, 0), 'player'); const sp = a.vel.length(); a.remove = true;
    const ach = !!(g.ach.got && g.ach.got.arciere); step(40, 1 / 30); return [Math.round(sp), ach || !!(g.ach.got && g.ach.got.arciere)]; });
  ok('con la corda le frecce volano più veloci', r6[0] === 56, r6);
  ok('traguardo del tiro al bersaglio', r6[1], r6);
  ok('nessun errore', !logs.some((l) => /PAGEERROR|error:/.test(l)), logs.filter((l) => /PAGEERROR|error:/.test(l)).slice(0, 5));
  console.log(res.some((l) => l.startsWith('FAIL')) ? 'QUALCOSA NON VA' : 'TUTTO OK');
  await b.close();
})();
