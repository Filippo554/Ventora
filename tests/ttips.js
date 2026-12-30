// Tips at the right moment instead of by the clock: the first chase explains the lock-on (with the right key),
// a creature seen for the first time gets the bestiary's advice, a knight's block explains how to get past it,
// the first hits taken teach roll and shield, every tip once per game (it survives a reload), none during a cutscene,
// none for a move the player already used.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  // record every tip shown
  // (checked after every frame: a MutationObserver would only report once the whole evaluate is over)
  await E(() => { window.__tips = []; const el = document.getElementById('tipcard'), s0 = window.step;
    const rec = () => { if (el.classList.contains('on')) { const t = el.textContent; if (__tips[__tips.length - 1] !== t) __tips.push(t); } };
    window.step = (n, dt = 1 / 30, keys = []) => { for (let i = 0; i < n; i++) { s0(1, dt, i === 0 ? keys : keys.filter((k) => k.startsWith('+'))); rec(); } }; });
  // the slime in the field: first sight, then the chase
  const r1 = await E(() => {
    const g = __game, slime = g.level.entities.find((e) => e.bestiaryId === 'gelatina' && e.alive);
    if (!slime) return ['nessuna gelatina'];
    tp(slime.pos.x - 10, slime.pos.z, Math.PI / 2); g.player.iframes = 999;
    let chase = -1;
    for (let i = 0; i < 700; i++) { step(1, 1 / 30); g.player.iframes = 999; if (chase < 0 && slime.state !== 'idle' && slime.pos.distanceTo(g.player.pos) < 8) chase = i; if (__tips.length >= 2) break; }
    const el = document.getElementById('tipcard');
    return [chase, __tips.slice(), el.querySelector('kbd') ? el.querySelector('kbd').textContent : '', !!g.save.flags.tips.lock, !!g.save.flags.tips['beast:gelatina']];
  });
  ok('prima vista della gelatina: il consiglio del bestiario', /Nuova creatura/.test((r1[1] || [])[0] || '') && /Gelatina/.test(r1[1][0]) && r1[4], r1);
  ok('primo inseguimento: come agganciare, col tasto giusto', /agganciare/.test((r1[1] || [])[1] || '') && r1[2] === 'Q' && r1[3], r1);
  // once per game: the same tips never come back, even after saving and loading the slot
  const r2 = await E(async () => {
    const g = __game; g.saveGame(); const n0 = __tips.length;
    // the same path a fresh page takes after 'Continua' (the reload itself is skipped)
    g.sessionPlayed = false; await g.continueGame(); await autoUntil(() => g.mode === 'play', 120);
    const slime = g.level.entities.find((e) => e.bestiaryId === 'gelatina' && e.alive);
    if (slime) tp(slime.pos.x - 6, slime.pos.z, Math.PI / 2);
    for (let i = 0; i < 300; i++) { step(1, 1 / 30); g.player.iframes = 999; }
    return [__tips.length - n0, __tips.slice(n0), Object.keys(g.save.flags.tips || {})];
  });
  ok('dopo il ricaricamento gli stessi consigli non tornano', r2[0] === 0 && r2[2].includes('lock'), r2);
  // a move already known is never explained
  const r3 = await E(() => {
    const g = __game, F = g.save.flags; delete F.tips.lock; F.did = Object.assign(F.did || {}, { lock: 1 });
    for (let i = 0; i < 200; i++) { step(1, 1 / 30); g.player.iframes = 999; }
    return [!!F.tips.lock];
  });
  ok('chi ha già agganciato non riceve il consiglio', r3[0] === false, r3);
  // the bramble knight blocks a frontal hit: one tip, once
  const r4 = await E(() => {
    const g = __game, F = g.save.flags, k = g.level.entities.find((e) => e.bestiaryId === 'cavaliere' && e.alive);
    if (!k) return ['nessun cavaliere'];
    F.tips['beast:cavaliere'] = 1; if (F.did) delete F.did.spin;
    const n0 = __tips.length;
    tp(k.pos.x + Math.sin(k.yaw) * 2, k.pos.z + Math.cos(k.yaw) * 2, k.yaw + Math.PI);
    k.state = 'idle'; k.invuln = 0;
    const dir = new g.THREE.Vector3(-Math.sin(k.yaw), 0, -Math.cos(k.yaw));
    const r = k.hurt(1, { dir, kind: 'slash' }); k.state = 'idle'; const r2 = k.hurt(1, { dir, kind: 'slash' });
    const q = (g.ui.tipQ || []).length;
    for (let i = 0; i < 300; i++) { step(1, 1 / 30); g.player.iframes = 999; if (__tips.length > n0) break; }
    return [r, r2, __tips.slice(n0), q, !!F.tips.blocked];
  });
  ok('il cavaliere para: un consiglio, una volta sola', r4[0] === 'blocked' && r4[1] === 'blocked' && /Parato/.test((r4[2] || [])[0] || '') && r4[3] <= 1 && r4[4], r4);
  // the first hits taken: a fireball teaches the shield, a blow teaches the roll
  const r5 = await E(() => {
    const g = __game, T = g.save.flags.tips;
    for (const e of g.level.entities) if (e.enemy && e.alive) e.state = 'idle';
    // a creature met for the first time has its own card: not what this check is about
    const tip0 = g.ui.tip; g.ui.tip = function (k, h) { return /^beast:/.test(k) ? null : tip0.call(this, k, h); };
    tp(-4, 44, 0); for (let i = 0; i < 400 && g.ui.tipLeft > 0; i++) step(1, 1 / 30);
    const n0 = __tips.length; // counted only now: a card already in the queue is not an answer to the blow
    g.player.iframes = 0; g.damagePlayer(1, g.player.pos.clone().add(new g.THREE.Vector3(1, 0, 0)), { projectile: true });
    for (let i = 0; i < 120 && __tips.length === n0; i++) step(1, 1 / 30);
    const shield = __tips.slice(n0);
    for (let i = 0; i < 400 && g.ui.tipLeft > 0; i++) step(1, 1 / 30);
    g.player.iframes = 0; g.damagePlayer(1, g.player.pos.clone().add(new g.THREE.Vector3(1, 0, 0)));
    for (let i = 0; i < 120 && __tips.length === n0 + 1; i++) step(1, 1 / 30);
    g.ui.tip = tip0;
    return [shield, __tips.slice(n0 + 1), !!T.shield, !!T.roll];
  });
  ok('primi colpi subiti: scudo e capriola', /scudo/.test(r5[0][0] || '') && /capriola/.test(r5[1][0] || '') && r5[2] && r5[3], r5);
  // during a cutscene the card stays hidden, and a tip waits for the scene to end
  const r6 = await E(async () => {
    const g = __game; for (let i = 0; i < 400 && g.ui.tipLeft > 0; i++) step(1, 1 / 30);
    g.ui.cinematic(true); g.mode = 'cutscene';
    g.ui.tip('prova', 'Un consiglio di prova.'); for (let i = 0; i < 60; i++) step(1, 1 / 30);
    for (let k = 0; k < 30 && +getComputedStyle(document.getElementById('tipcard')).opacity > 0; k++) await new Promise((r) => setTimeout(r, 100)); // the fade runs on the clock, not on our steps
    const during = [getComputedStyle(document.getElementById('tipcard')).opacity, document.getElementById('tipcard').classList.contains('on')];
    g.ui.cinematic(false); g.mode = 'play'; for (let i = 0; i < 40; i++) step(1, 1 / 30);
    const el = document.getElementById('tipcard');
    for (let k = 0; k < 30 && +getComputedStyle(el).opacity < 0.95; k++) await new Promise((r) => setTimeout(r, 100));
    return [during, el.classList.contains('on'), getComputedStyle(el).opacity];
  });
  ok('in una scena il riquadro resta nascosto e il consiglio aspetta', r6[0][0] === '0' && r6[0][1] === false && r6[1] === true && +r6[2] > 0.9, r6);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n'));
  await b.close();
})();
