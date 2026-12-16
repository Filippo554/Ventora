// The finishing blow: a longer freeze than a normal hit, the body thrown along the blow at full size, then a puff
// where it lands with the drop there; a bat falls out of the air; a stone eye keeps its own death; a blow taken
// by Arin also freezes the game for an instant.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  await E(() => { window.press = (k) => step(1, 1 / 60, [k]); window.until = (f, n = 120) => { for (let i = 0; i < n; i++) { if (f()) return i; step(1, 1 / 60); } return -1; }; });
  const r1 = await E(() => {
    const g = __game, P = g.player;
    const Ctor = g.level.entities.find((e) => e.bestiaryId === 'gelatina')?.constructor; if (!Ctor) return ['nessuna gelatina'];
    window.__Bat = g.level.entities.find((e) => e.bestiaryId === 'pipistrello')?.constructor;
    for (const e of g.level.entities) if (e.enemy && e.alive) { e.alive = false; e.remove = true; }
    tp(-4, 30, Math.PI); step(3, 1 / 60);
    const spawn = (hp) => { const s = new Ctor(g, P.pos.x + Math.sin(P.yaw) * 1.5, P.pos.z + Math.cos(P.yaw) * 1.5); s.hp = s.maxHp = hp; s.aggro = 0; s.dropTable = [['gem', 1]]; s.update = function (dt) { if (this.baseUpdate(dt)) this.obj.position.copy(this.pos); }; g.addEntity(s); return s; };
    // a normal hit first
    const s3 = spawn(3); step(2, 1 / 60); press('KeyJ'); until(() => s3.hp < 3, 30); const stopHit = +g.hitStopT.toFixed(3);
    s3.alive = false; s3.remove = true; until(() => P.state === 'normal', 90); step(30, 1 / 60);
    // the finishing blow
    const picks = []; let s = null; const sp0 = g.spawnPickup; g.spawnPickup = function (t, pos) { if (s && s.popped && !(s.dying > 0)) picks.push([t, pos.x, pos.z]); return sp0.call(this, t, pos); };
    s = spawn(1); step(2, 1 / 60); const at = s.pos.clone(); const dir = [s.pos.x - P.pos.x, s.pos.z - P.pos.z]; const dl = Math.hypot(...dir);
    press('KeyJ'); until(() => !s.alive, 30); const stopKill = +g.hitStopT.toFixed(3), picksAtDeath = picks.length;
    step(20, 1 / 60); const flown = ((s.pos.x - at.x) * dir[0] + (s.pos.z - at.z) * dir[1]) / dl; const scale = +s.obj.scale.x.toFixed(2);
    const n = until(() => s.remove, 120); g.spawnPickup = sp0;
    const dropFar = picks.length ? Math.hypot(picks[0][1] - at.x, picks[0][2] - at.z) : -1;
    return [stopHit, stopKill, picksAtDeath, +flown.toFixed(2), scale, n, picks.length, +dropFar.toFixed(2)];
  });
  ok('colpo di grazia: pausa più lunga di un colpo normale', r1[1] >= 0.1 && r1[0] <= 0.07 && r1[1] > r1[0], r1.slice(0, 2));
  ok('il corpo vola nella direzione del colpo a grandezza piena, poi sparisce', r1[3] >= 0.5 && r1[4] > 0.9 && r1[5] >= 0, r1.slice(3, 6));
  ok('il bottino compare dove cade il corpo, non nel punto del colpo', r1[2] === 0 && r1[6] === 1 && r1[7] >= 0.4, [r1[2], r1[6], r1[7]]);
  const r2 = await E(() => {
    const g = __game, P = g.player;
    const Bat = window.__Bat; if (!Bat) return ['nessun pipistrello'];
    const bt = new Bat(g, P.pos.x + 4, P.pos.z + 4); bt.aggro = 0; g.addEntity(bt); step(30, 1 / 60);
    const y0 = bt.pos.y; bt.hurt(5, { dir: { x: 1, y: 0, z: 0 }, knock: 7 }); let ymin = y0;
    for (let i = 0; i < 90 && !bt.remove; i++) { step(1, 1 / 60); ymin = Math.min(ymin, bt.pos.y); }
    return [+y0.toFixed(2), +ymin.toFixed(2), !!bt.remove];
  });
  ok('il pipistrello colpito a morte cade', Array.isArray(r2) && r2[0] - r2[1] >= 1 && r2[2], r2);
  const r3 = await E(() => {
    const g = __game, P = g.player; P.iframes = 0; g.hitStopT = 0;
    const r = g.damagePlayer(1, { x: P.pos.x + 1, y: P.pos.y, z: P.pos.z }); return [r, +g.hitStopT.toFixed(3)];
  });
  ok('anche il colpo subito da Arin ha una breve pausa', r3[0] === true && r3[1] > 0, r3);
  const r4 = await E(async () => {
    const g = __game; await g.enterDungeon(); for (let i = 0; i < 60 && g.mode !== 'play'; i++) step(2, 1 / 30);
    const t = g.level.entities.find((e) => e.bestiaryId === 'occhio' && e.alive); if (!t) return ['nessun occhio'];
    const at = t.pos.clone(); t.invuln = 0; t.open = 1; t.hurt(99, { dir: { x: 1, y: 0, z: 0 }, knock: 7 }); const popped = !!t.popped; for (let i = 0; i < 30; i++) { t.update(1 / 60); }
    return [+Math.hypot(t.pos.x - at.x, t.pos.z - at.z).toFixed(2), popped && !t.alive];
  });
  ok('l\'occhio di pietra non viene sbalzato', r4[0] < 0.01 && r4[1], r4);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
