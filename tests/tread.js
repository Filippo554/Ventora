// Reading a fight: health pips under the lock-on reticle, a gold reticle and a shield glint while a knight's
// guard is open; the straw dummies by the crossroads can be locked on, wobble and count the combo, never die and
// never count as kills; two slimes wait on the path north once Arin is armed; Tomas points at the dummies once.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  const r0 = await E(() => { const g = __game; const near = (x, z) => g.level.entities.some((e) => e.bestiaryId === 'gelatina' && e.alive && Math.hypot(e.pos.x - x, e.pos.z - z) < 6); return [near(3, -18), near(-4, -31)]; });
  ok('due gelatine sul sentiero a nord', r0[0] && r0[1], r0);
  // the dummies
  const r1 = await E(() => {
    const g = __game, P = g.player, d = g.level.entities.find((e) => e.wob && e.targetable);
    if (!d) return ['nessun fantoccio'];
    for (const e of g.level.entities) if (e.enemy && e.alive) e.state = 'idle';
    tp(d.pos.x, d.pos.z - 2, 0); P.yaw = Math.atan2(d.pos.x - P.pos.x, d.pos.z - P.pos.z); g.camRig.snapBehind(P); step(4, 1 / 60);
    step(1, 1 / 60, ['KeyQ']); const locked = P.lockTarget === d;
    const kills0 = g.save.flags.kills || 0; let tilt = 0; const labels = [];
    for (let i = 0; i < 3; i++) {
      step(1, 1 / 60, ['KeyJ']);
      for (let f = 0; f < 22; f++) { step(1, 1 / 60); tilt = Math.max(tilt, Math.abs(d.obj.rotation.x) + Math.abs(d.obj.rotation.z)); }
      const el = document.getElementById('dummyhit'); labels.push(el ? el.textContent : '');
    }
    for (let f = 0; f < 300; f++) step(1, 1 / 60);
    const rest = Math.abs(d.obj.rotation.x) + Math.abs(d.obj.rotation.z);
    step(1, 1 / 60, ['KeyQ']);
    return [locked, labels, +tilt.toFixed(3), +rest.toFixed(3), d.alive, (g.save.flags.kills || 0) - kills0, P.lockTarget === null];
  });
  ok('fantoccio: si aggancia, oscilla e conta i colpi', r1[0] === true && r1[1][2] === '3 colpi!' && r1[2] > 0.05 && r1[3] < 0.01, r1);
  ok('fantoccio: non si rompe e non conta come nemico', r1[4] === true && r1[5] === 0 && r1[6], r1);
  // health pips
  const r2 = await E(() => {
    const g = __game, P = g.player, s = g.level.entities.find((e) => e.bestiaryId === 'gelatina' && e.alive);
    tp(s.pos.x, s.pos.z - 4, 0); s.state = 'idle'; P.yaw = Math.atan2(s.pos.x - P.pos.x, s.pos.z - P.pos.z); g.camRig.snapBehind(P); P.iframes = 99; step(2, 1 / 60);
    P.setLock(s); step(2, 1 / 60);
    const pips = () => [...document.querySelectorAll('#rpips i')].map((i) => (i.classList.contains('off') ? 0 : 1)).join('');
    const a = pips(); s.invuln = 0; s.hurt(1, { dir: new g.THREE.Vector3(0, 0, 1), kind: 'slash' }); P.iframes = 99; step(2, 1 / 60); const b2 = pips();
    P.setLock(null); step(1, 1 / 60);
    return [a, b2, s.maxHp, pips()];
  });
  ok('pallini della salute sotto il mirino', r2[0] === '1'.repeat(r2[2]) && r2[1] === '1'.repeat(r2[2] - 1) + '0', r2);
  // a knight's open guard
  const r3 = await E(() => {
    const g = __game, P = g.player, k = g.level.entities.find((e) => e.bestiaryId === 'cavaliere' && e.alive);
    if (!k) return ['nessun cavaliere'];
    tp(k.pos.x + Math.sin(k.yaw) * 4, k.pos.z + Math.cos(k.yaw) * 4, k.yaw + Math.PI); P.iframes = 99; g.camRig.snapBehind(P); step(2, 1 / 60);
    P.setLock(k); k.state = 'idle'; step(3, 1 / 60);
    const r = document.getElementById('reticle'); const glow = () => { let v = 0; k.shield.traverse((c) => { if (c.isMesh && c.material && c.material.emissive) v = Math.max(v, c.material.emissiveIntensity); }); return +v.toFixed(2); };
    const closed = [r.classList.contains('open'), k.guardOpen, glow()];
    k.state = 'stagger'; step(3, 1 / 60); const open = [r.classList.contains('open'), k.guardOpen, glow()];
    for (let i = 0; i < 40; i++) { k.state = 'idle'; P.iframes = 99; step(1, 1 / 60); }
    let restored = true; k.shield.traverse((c) => { const m = c.isMesh && c.material; if (m && m.userData.e0 && (!m.emissive.equals(m.userData.e0) || m.emissiveIntensity !== m.userData.ei0)) restored = false; });
    const after = [r.classList.contains('open'), glow()];
    P.setLock(null);
    return [closed, open, after, restored];
  });
  ok('cavaliere: mirino dorato e scudo che brilla quando la guardia è aperta', r3[0][0] === false && r3[0][1] === false && r3[1][0] && r3[1][1] && r3[1][2] > r3[0][2] + 0.3 && r3[2][0] === false && r3[3], r3);
  // Tomas, once
  const r4 = await E(async () => {
    const g = __game, said = []; const s0 = g.say; g.say = async (lines) => { for (const l of lines) said.push(l.s + ': ' + l.t); };
    await g.story.tomas(null); await g.story.tomas(null); g.say = s0; return said;
  });
  ok('Tomas indica i fantocci una volta sola', /fantocci/.test(r4[0] || '') && !/fantocci/.test(r4[1] || ''), r4);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
