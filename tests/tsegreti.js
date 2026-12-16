// The valley's secrets: an arrow opens the stone eye on the Ruins' column and a chest appears with a heart piece;
// the eye on the cliffs does the same; the Song of the Sun wakes the stone in the Forest (a wrong song does
// not), the Song of the Breeze the one on the Mother Tree's hill; every secret place stands on clear, walkable
// ground; a load keeps what was found and a new game hides it again; twelve pieces in the journal; the
// prospector's map marks the hidden chests; the new achievement.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { const l = (cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : ''); res.push(l); console.log('[' + Math.round((Date.now() - T0) / 1000) + 's] ' + l); };
  const T0 = Date.now();
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, bow: true, flute: true }); g.save.arrows = 30; Object.assign(g.save.songs, { awake: true, sun: true, breeze: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  await E(() => { const g = __game; window.settle = (n = 300) => autoUntil(() => __game.mode === 'play', n);
    window.useAt = async (x, z, cond) => { const g = __game;
      for (const [dx, dz] of [[0, 1.8], [0, -1.8], [1.8, 0], [-1.8, 0]]) { tp(x + dx, z + dz, Math.atan2(-dx, -dz)); step(3); g.input.pressed.add('KeyE'); step(2); await settle(600); if (cond()) return true; }
      return false; };
    window.sec = () => g.overworld.entities.filter((e) => e.secret);
    window.chestOf = (flag) => g.overworld.entities.find((e) => e.lid && e.flag === flag);
    for (const e of g.level.entities) if (e.enemy && e.alive) { e.alive = false; e.remove = true; } step(2); });
  // every secret place: firm ground, no tree or rock in the way, not in water, and Arin can stand right beside it
  const r0 = await E(() => {
    const g = __game, ow = g.overworld, C = ow.collision, out = [];
    for (const e of sec().concat(sec().map((s) => s.chest))) {
      const x = e.pos.x, z = e.pos.z, y = C.heightAt(x, z, 50); let worst = 0;
      for (let a = 0; a < 6.28; a += 0.785) worst = Math.max(worst, Math.abs(C.heightAt(x + Math.cos(a) * 1.5, z + Math.sin(a) * 1.5, 50) - y));
      const water = ow.waterAt(x, z), yaw = e.yaw ?? 0, fx = x + Math.sin(yaw) * 1.6, fz = z + Math.cos(yaw) * 1.6;
      tp(fx, fz, yaw + Math.PI); step(4); const moved = Math.hypot(g.player.pos.x - fx, g.player.pos.z - fz);
      out.push([e.flag || e.song || 'occhio', +worst.toFixed(2), water, +moved.toFixed(2)]);
    }
    return out;
  });
  ok('ogni segreto sta su terreno piano e libero, e ci si arriva davanti', r0.length === 8 && r0.every((q) => q[1] < 1.3 && !q[2] && q[3] < 0.5), r0);
  const r1 = await E(async () => {
    const g = __game, S = g.save, eye = sec().find((e) => e.flag === 'eyeRuins'), chest = eye.chest;
    const hidden = [chest.visible, chest.obj.visible, chest.collider.enabled];
    const ep = eye.obj.position; tp(ep.x + 9, ep.z, -Math.PI / 2); step(3);
    const o = ep.clone().add(new g.THREE.Vector3(1.5, 0, 0)), d = new g.THREE.Vector3(-1, 0, 0); g.spawnArrow(o, d, g.player); step(20);
    const opened = [eye.open, !!S.flags.eyeRuins]; step(60);
    const shown = [chest.visible, chest.obj.visible, chest.collider.enabled, !!S.flags[chest.revealFlag]];
    const hp0 = S.heartPieces || 0; const got = await useAt(chest.pos.x + Math.sin(chest.yaw) * 0.2, chest.pos.z + Math.cos(chest.yaw) * 0.2, () => S.heartPieces > hp0);
    await settle(); return [hidden, opened, shown, got, S.heartPieces - hp0];
  });
  ok('l\'occhio sulla colonna delle Rovine si apre con una freccia e compare il forziere', r1[0].every((v) => v === false) && r1[1].every(Boolean) && r1[2].every(Boolean), r1.slice(0, 3));
  ok('nel forziere c\'è un frammento di cuore', r1[3] && r1[4] === 1, r1.slice(3));
  const r2 = await E(async () => {
    const g = __game, S = g.save, eye = sec().find((e) => e.flag === 'eyeCliffs'), ep = eye.obj.position;
    const fx = Math.sin(eye.obj.rotation.y), fz = Math.cos(eye.obj.rotation.y);
    tp(ep.x + fx * 8, ep.z + fz * 8, Math.atan2(-fx, -fz)); step(3);
    g.spawnArrow(ep.clone().add(new g.THREE.Vector3(fx * 1.5, 0, fz * 1.5)), new g.THREE.Vector3(-fx, 0, -fz), g.player); step(20); step(60);
    return [eye.open, !!S.flags.eyeCliffs, eye.chest.visible];
  });
  ok('l\'occhio sulle Rupi si apre e mostra il suo forziere', r2.every(Boolean), r2);
  const r3 = await E(async () => {
    const g = __game, S = g.save, st = sec().find((e) => e.song === 'sun');
    tp(st.pos.x + Math.sin(st.yaw) * 2.5, st.pos.z + Math.cos(st.yaw) * 2.5, st.yaw + Math.PI); step(3);
    const t0 = g.overworld.sky.time;
    g.flute.open(); step(2); for (const k of [0, 2, 3, 4, 3, 1]) step(2, 1 / 30, ['Digit' + (k + 1)]); await settle(600); step(60);
    const wrong = [!!S.flags.stoneSun, st.chest.visible];
    g.flute.open(); step(2); for (const k of [4, 3, 1, 0, 1, 2]) step(2, 1 / 30, ['Digit' + (k + 1)]); await settle(600); step(90);
    const right = [!!S.flags.stoneSun, st.chest.visible, st.runeMat.emissiveIntensity > 0.5];
    return [wrong, right, Math.abs(g.overworld.sky.goal ?? 0) >= 0, document.getElementById('toast').textContent];
  });
  ok('la pietra della Selva non risponde a un canto sbagliato', r3[0][0] === false && r3[0][1] === false, r3[0]);
  ok('il Canto del Sole risveglia la pietra della Selva e compare il forziere', r3[1].every(Boolean), [r3[1], r3[3]]);
  const r4 = await E(async () => {
    const g = __game, S = g.save, st = sec().find((e) => e.song === 'breeze');
    tp(st.pos.x + Math.sin(st.yaw) * 2.5, st.pos.z + Math.cos(st.yaw) * 2.5, st.yaw + Math.PI); step(3);
    g.flute.open(); step(2); for (const k of [2, 4, 2, 1, 3, 0]) step(2, 1 / 30, ['Digit' + (k + 1)]); await settle(600); step(90);
    return [!!S.flags.stoneBreeze, st.chest.visible];
  });
  ok('il Canto della Brezza risveglia la pietra sulla collina dell\'Albero Madre', r4.every(Boolean), r4);
  const r5 = await E(async () => {
    const g = __game, S = g.save; step(80, 1 / 60);
    const ach = !!(g.ach.got && g.ach.got.segreti);
    g.saveGame(); g.sessionPlayed = false; await g.continueGame(); await autoUntil(() => g.mode === 'play', 160); step(5);
    const after = ['chestEyeRuins', 'chestEyeCliffs', 'chestStoneSun', 'chestStoneBreeze'].map((f) => { const c = chestOf(f); return [c.visible, c.opened]; });
    const eyes = sec().filter((e) => e.flag && e.flag.startsWith('eye')).map((e) => e.open);
    const S2 = g.save; S2.items.map = true; const marks = g.overworld.mapMarkers().filter((m) => m.shape === 'square').length; S2.items.map = false;
    const jour = g.ui.journalHTML ? g.ui.journalHTML() : ''; const twelve = /\/12/.test(jour) || /\/12/.test(g.ui.collectHTML ? g.ui.collectHTML() : '');
    return [after, eyes, marks, twelve, ach];
  });
  ok('dopo un caricamento: forzieri rivelati visibili, quello aperto resta aperto, occhi aperti', r5[0][0][0] && r5[0][0][1] && r5[0][1][0] && !r5[0][1][1] && r5[0][2][0] && r5[0][3][0] && r5[1].every(Boolean), r5.slice(0, 2));
  ok('la mappa del cercatore segna i forzieri ancora chiusi', r5[2] >= 3, r5[2]);
  ok('tutti e quattro i segreti danno il traguardo «Ogni pietra ha un segreto»', r5[4] === true, r5[4]);
  const r6 = await E(async () => {
    const g = __game; let html = ''; for (const k of Object.getOwnPropertyNames(Object.getPrototypeOf(g.ui))) { if (/HTML$/.test(k) && typeof g.ui[k] === 'function') { try { html += g.ui[k](); } catch (e) {} } }
    return [/\/12/.test(html), /Ogni pietra ha un segreto/.test(document.body.innerHTML + html) || null];
  });
  ok('il diario conta 12 frammenti', r6[0], r6);
  const r7 = await E(async () => {
    const g = __game; g.sessionPlayed = false; g.newGame(1); await autoUntil(() => g.save && !g.save.flags.eyeRuins && g.overworld && sec().length === 4 && sec().every((e) => e.chest && !e.chest.visible), 400); step(5);
    return [sec().map((e) => e.chest.visible), sec().filter((e) => e.flag && e.flag.startsWith('eye')).map((e) => e.open).concat(sec().filter((e) => e.song).map((e) => !!g.save.flags[e.flag] || e.runeMat.emissiveIntensity > 0.5))];
  });
  ok('in una nuova partita i segreti sono di nuovo nascosti', r7[0].every((v) => v === false) && r7[1].every((v) => v === false), r7);
  const errs = logs.filter((l) => /error|Error/.test(l) && !/favicon|404/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 5));
  console.log(res.join('\n')); await b.close();
  process.exit(res.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
