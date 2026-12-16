// Pickups that feel good: gems picked up in a row climb a semitone each and start over after a pause; the
// counter climbs to a new total (a purchase shows at once), the wallet pops, '+20' rises beside it; a heart that
// empties shakes and one that fills pops; a load shows the counter at once; reduced motion stills it all.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  await E(() => { const g = __game; window.__snd = []; const a0 = g.audio.play.bind(g.audio); g.audio.play = (n, o = {}) => { __snd.push([n, o.pitch ?? 1]); return a0(n, o); };
    for (const e of g.level.entities) if (e.enemy && e.alive) e.state = 'idle'; tp(-4, 30, Math.PI); step(10, 1 / 60); });
  const r1 = await E(() => {
    const g = __game, P = g.player; __snd.length = 0;
    for (let i = 0; i < 3; i++) { const q = P.pos.clone(); q.x += Math.cos(i * 2.1) * 0.9; q.z += Math.sin(i * 2.1) * 0.9; q.y += 0.3; const pk = g.spawnPickup('gem', q); pk.vel.set(0, 0, 0); pk.t = 0.36 + i * 0.25; }
    for (let i = 0; i < 90; i++) step(1, 1 / 60);
    const chain = __snd.filter((s) => s[0] === 'gem').map((s) => +s[1].toFixed(3));
    for (let i = 0; i < 130; i++) step(1, 1 / 60);
    __snd.length = 0; const q = P.pos.clone(); q.x += 0.8; q.y += 0.3; const pk = g.spawnPickup('gem', q); pk.vel.set(0, 0, 0); pk.t = 0.4;
    for (let i = 0; i < 60; i++) step(1, 1 / 60);
    const again = __snd.filter((s) => s[0] === 'gem').map((s) => +s[1].toFixed(3));
    return [chain, again];
  });
  ok('gemme di fila: ogni suono un semitono più alto, poi si ricomincia', r1[0].length === 3 && r1[0][0] < r1[0][1] && r1[0][1] < r1[0][2] && r1[1].length === 1 && r1[1][0] === 1, r1);
  const r2 = await E(() => {
    const g = __game, S = g.save; step(60, 1 / 60); const g0 = S.gems;
    S.gems += 20; g.ui.updateHud(); const shown0 = +document.getElementById('gems').textContent;
    const pop = document.getElementById('wallet').classList.contains('pop');
    step(2, 1 / 60); const mid = +document.getElementById('gems').textContent;
    for (let i = 0; i < 72; i++) step(1, 1 / 60); const end = +document.getElementById('gems').textContent;
    S.gems -= 15; g.ui.updateHud(); const buy = +document.getElementById('gems').textContent;
    g.ui.gemPlus(20); const plus = !!document.querySelector('#wallet .gemplus');
    return [g0, shown0, pop, mid, end, S.gems + 15, buy, S.gems, plus];
  });
  ok('il contatore sale fino al nuovo totale, il borsellino pulsa', r2[1] === r2[0] && r2[2] && r2[3] >= r2[0] && r2[4] === r2[5], r2.slice(0, 6));
  ok('un acquisto si vede subito; +20 accanto al contatore', r2[6] === r2[7] && r2[8], r2.slice(6));
  const r3 = await E(() => {
    const g = __game, P = g.player, S = g.save; S.hp = S.maxHp; g.ui.updateHud(); step(5, 1 / 60);
    P.iframes = 0; P.shieldT = 0; const dres = g.damagePlayer(2, { x: P.pos.x + 1, y: P.pos.y, z: P.pos.z }); const hit = document.querySelectorAll('#hearts svg.hit').length; window.__dres = [dres, g.mode, S.hp, JSON.stringify(g.ui.heartQ), g.ui.hudSeen, document.getElementById('hearts').innerHTML.match(/class="[^"]*"/g)];
    for (let i = 0; i < 90; i++) step(1, 1 / 60);
    const q = P.pos.clone(); q.x += 0.8; q.y += 0.3; const pk = g.spawnPickup('heart', q); pk.vel.set(0, 0, 0); pk.t = 0.4;
    for (let i = 0; i < 40; i++) step(1, 1 / 60); const gain = document.querySelectorAll('#hearts svg.gain').length;
    return [hit, gain, S.hp, S.maxHp, window.__dres];
  });
  ok('un cuore che si svuota trema, uno che si riempie pulsa', r3[0] >= 1 && r3[1] >= 1, r3);
  const r4 = await E(async () => {
    const g = __game, S = g.save; S.gems = 7; g.saveGame(); S.gems = 300; g.ui.updateHud(); step(3, 1 / 60);
    g.sessionPlayed = false; await g.continueGame(); await autoUntil(() => g.mode === 'play', 120); g.ui.updateHud();
    return [+document.getElementById('gems').textContent, g.save.gems];
  });
  ok('caricando una partita il contatore mostra subito il totale', r4[0] === r4[1] && r4[1] === 7, r4);
  await p.emulateMedia({ reducedMotion: 'reduce' });
  const r5 = await E(() => { const g = __game; g.save.gems += 5; g.ui.updateHud(); return document.getElementById('wallet').getAnimations({ subtree: true }).length; });
  ok('con movimento ridotto nessuna animazione', r5 === 0, r5);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
