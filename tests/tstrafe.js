// Lock-on that looks right: with a foe locked, stepping aside plays the strafe clip and backing off the
// backpedal (slower), a roll back is a back-dodge and a roll aside turns the body for its length, then Arin
// faces the foe again; without lock-on a run is still a run; a knight circling Arin strafes too.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  await E(() => { window.press = (k) => step(1, 1 / 60, [k]); window.until = (f, n = 120) => { for (let i = 0; i < n; i++) { if (f()) return i; step(1, 1 / 60); } return -1; };
    window.release = () => { for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) __game.input.keys.delete(k); };
    window.off = (P, e) => { let d = Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z) - P.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d); };
  });
  const r1 = await E(() => {
    const g = __game, P = g.player;
    const Ctor = g.level.entities.find((e) => e.bestiaryId === 'gelatina')?.constructor; if (!Ctor) return ['nessuna gelatina'];
    for (const e of g.level.entities) if (e.enemy && e.alive && e.bestiaryId !== 'cavaliere') { e.alive = false; e.remove = true; }
    tp(-4, 30, Math.PI); step(3, 1 / 60);
    const s = new Ctor(g, P.pos.x + Math.sin(P.yaw) * 7, P.pos.z + Math.cos(P.yaw) * 7); s.aggro = 0; s.update = function (dt) { this.baseUpdate(dt); this.obj.position.copy(this.pos); }; g.addEntity(s); window.__s = s;
    step(2, 1 / 60); press('KeyQ'); const locked = P.lockTarget === s;
    step(40, 1 / 60, ['+KeyD']); const side = [P.model.base, +off(P, s).toFixed(2)]; release(); step(20, 1 / 60);
    step(40, 1 / 60, ['+KeyS']); const back = [P.model.base, +Math.hypot(P.vel.x, P.vel.z).toFixed(2)];
    press('Space'); step(2, 1 / 60, ['+KeyS']); const backRoll = P.model.oneShotName; release(); until(() => P.state === 'normal', 90); step(20, 1 / 60);
    g.input.keys.add('KeyD'); press('Space'); step(8, 1 / 60, ['+KeyD']); const midRoll = [P.model.oneShotName, P.state, +Math.abs(Math.atan2(Math.sin(P.obj.rotation.y - P.yaw), Math.cos(P.obj.rotation.y - P.yaw))).toFixed(2)];
    release(); until(() => P.state === 'normal', 90); step(40, 1 / 60); const after = +off(P, s).toFixed(2);
    return [locked, side, back, backRoll, midRoll, after];
  });
  ok('passo laterale con l\'aggancio: clip di lato, Arin guarda ancora il bersaglio', r1[0] && r1[1][0] === 'Running_Strafe_Right' && r1[1][1] < 0.3, r1);
  ok('indietro: passo all\'indietro e più lento', r1[2][0] === 'Walking_Backwards' && r1[2][1] <= 3.2, r1[2]);
  ok('capriola indietro: schivata all\'indietro', r1[3] === 'Dodge_Backward', r1[3]);
  ok('capriola di lato: il corpo gira per la capriola e poi torna sul bersaglio', r1[4][0] === 'Dodge_Forward' && r1[4][1] === 'roll' && Math.abs(r1[4][2] - Math.PI / 2) < 0.45 && r1[5] < 0.3, [r1[4], r1[5]]);
  const r2 = await E(() => {
    const g = __game, P = g.player; press('KeyQ'); step(5, 1 / 60); const free = P.lockTarget === null;
    step(40, 1 / 60, ['+KeyW']); const run = P.model.base; release(); step(20, 1 / 60);
    return [free, run];
  });
  ok('senza aggancio la corsa resta una corsa', r2[0] && r2[1] === 'Running_A', r2);
  const r3 = await E(() => {
    const g = __game, P = g.player; const k = g.level.entities.find((e) => e.bestiaryId === 'cavaliere' && e.alive && e.R);
    if (!k) return ['nessun cavaliere con scheletro'];
    tp(k.pos.x + Math.sin(k.yaw) * 2.2, k.pos.z + Math.cos(k.yaw) * 2.2, k.yaw + Math.PI); P.iframes = 99; step(2, 1 / 60);
    const seen = new Set(); for (let i = 0; i < 120; i++) { if (k.state === 'wind' || k.state === 'swing') k.setState('approach'); P.iframes = 99; step(1, 1 / 60); seen.add(k.R.base); }
    return [...seen];
  });
  ok('il cavaliere che gira attorno ad Arin si muove di lato o all\'indietro', Array.isArray(r3) && r3.some((n) => /Strafe|Backwards/.test(n || '')), r3);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
