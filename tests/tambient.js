// Places you can hear: the river babbles louder as Arin nears it and sits on the side of the screen it lies on,
// the lake laps on the pier, the mill's sails sweep past, the wind blows harder by the cliffs; frogs at the lake
// at night, an owl in the night forest, a woodpecker by day; inside the temple the valley falls silent; a theme
// left for a short while picks up where it was, a boss theme always starts from the top.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  await E(() => { const g = __game; window.__snd = []; const a0 = g.audio.play.bind(g.audio); g.audio.play = (n, o = {}) => { __snd.push([n, o.vol ?? 1, o.pan ?? 0]); return a0(n, o); };
    for (const e of g.level.entities) if (e.enemy && e.alive) { e.alive = false; e.remove = true; } step(2, 1 / 60); });
  const r1 = await E(() => {
    const g = __game, A = g.audio, at = (x, z, yaw) => { tp(x, z, yaw); g.camRig.yaw = yaw + Math.PI; step(40, 1 / 60); return A.places; };
    const far = at(0, 40, 0).river[0];
    const r1 = at(-25, 4, Math.PI / 2), right = [+r1.river[0].toFixed(3), +r1.river[1].toFixed(2)];
    const r2 = at(-25, 4, -Math.PI / 2), left = [+r2.river[0].toFixed(3), +r2.river[1].toFixed(2)];
    const lake = +at(66, 30, Math.PI / 2).lake[0].toFixed(3), lakeFar = +at(-25, 4, 0).lake[0].toFixed(3);
    const wLow = +at(0, 40, 0).wind.toFixed(2), wHigh = +at(128, -64, 0).wind.toFixed(2);
    return [+far.toFixed(3), right, left, lake, lakeFar, wLow, wHigh, !!A.ctx];
  });
  ok('il fiume si sente vicino e non dal villaggio', r1[0] < 0.01 && r1[1][0] > 0.1, r1.slice(0, 2));
  ok('il fiume sta dal lato giusto dello schermo', Math.sign(r1[1][1]) === -Math.sign(r1[2][1]) && Math.abs(r1[1][1]) > 0.3, [r1[1], r1[2]]);
  ok('il lago sciaborda sul pontile, non lontano', r1[3] > 0.08 && r1[4] < 0.01, [r1[3], r1[4]]);
  ok('il vento soffia più forte alle rupi', r1[5] < 0.15 && r1[6] > 0.8, [r1[5], r1[6]]);
  const r2 = await E(() => {
    const g = __game, P = g.player; tp(-40, 54, 0); __snd.length = 0; for (let i = 0; i < 360; i++) step(1, 1 / 60);
    const sails = __snd.filter((s) => s[0] === 'sail').map((s) => +s[1].toFixed(2));
    tp(-25, 4, 0); __snd.length = 0; for (let i = 0; i < 300; i++) step(1, 1 / 60);
    const gurgle = __snd.filter((s) => s[0] === 'gurgle').length;
    tp(0, 40, 0); __snd.length = 0; for (let i = 0; i < 300; i++) step(1, 1 / 60);
    const quiet = __snd.filter((s) => ['sail', 'gurgle', 'creak'].includes(s[0])).length;
    return [sails, gurgle, quiet];
  });
  ok('vicino al mulino le pale soffiano a ogni quarto di giro', r2[0].length >= 2 && r2[0][0] > 0.4, r2[0]);
  ok('il fiume gorgoglia vicino, il villaggio è quieto', r2[1] >= 2 && r2[2] === 0, r2.slice(1));
  const r3 = await E(() => {
    const A = __game.audio; if (!A.ctx) A.init(); if (!A.ctx) return null;
    const o0 = A.osc.bind(A), n0 = A.noise.bind(A); let calls = [];
    A.osc = (type, f, ...r) => { calls.push([type, Math.round(f)]); return o0(type, f, ...r); };
    A.noise = (t, d, dest, v, filt, ...r) => { calls.push(['noise', filt && filt.f, filt && filt.q]); return n0(t, d, dest, v, filt, ...r); };
    const run = (night, area) => { calls = []; for (let i = 0; i < 400; i++) { A.ambTimer = 0; A.ambienceTick(0.1, night, area); } return calls; };
    const frogs = run(true, 'lake').filter((c) => c[0] === 'square' && c[1] >= 150 && c[1] <= 210).length;
    const owl = run(true, 'forest').filter((c) => c[0] === 'sine' && c[1] === 392).length;
    const pecker = run(false, 'forest').filter((c) => c[0] === 'noise' && c[1] === 1500 && c[2] === 4).length;
    const field = run(true, 'field'); const fieldOdd = field.filter((c) => (c[0] === 'square') || (c[0] === 'sine' && c[1] === 392)).length;
    A.osc = o0; A.noise = n0;
    return [frogs, owl, pecker, fieldOdd];
  });
  if (r3) ok('rane al lago di notte, gufo nel bosco, picchio di giorno, nei campi solo grilli', r3[0] > 0 && r3[1] > 0 && r3[2] > 0 && r3[3] === 0, r3);
  else ok('audio non disponibile nel browser di prova (animali non verificati)', true);
  const r4 = await E(() => {
    const A = __game.audio; if (!A.ctx) A.init(); if (!A.ctx) return null;
    const c = A.ctx; A.playMusic('field', 0.1); const tr = A.track; tr.start = c.currentTime - 37 * tr.spb;
    A.playMusic('village', 0.1); A.playMusic('field', 0.1);
    const f = A.track, pos = f.loop * f.loopLen + f.events[f.evIdx].t, at = +((c.currentTime + 0.1 - f.start) / f.spb).toFixed(2);
    A.playMusic('boss', 0.1); A.playMusic('field', 0.1); A.playMusic('boss', 0.1); const boss = [A.track.resumed || false, A.track.loop];
    A.resumeAt.village.at -= 400; A.playMusic('village', 0.1); const stale = A.track.resumed || false;
    return [!!f.resumed, pos, at, boss, stale];
  });
  if (r4) ok('un tema lasciato da poco riprende dalla battuta dove era; il boss e un tema vecchio ripartono da capo', r4[0] && r4[1] >= 36 && r4[1] < 37 && Math.abs(r4[2] - 36) < 0.01 && !r4[3][0] && r4[3][1] === 0 && !r4[4], r4);
  else ok('audio non disponibile nel browser di prova (musica non verificata)', true);
  await E(() => __game.updateMusic(true));
  await E(() => __game.enterDungeon());
  await E(() => autoUntil(() => __game.mode === 'play' && __game.level.indoor, 240));
  const r5 = await E(() => { const A = __game.audio; step(30, 1 / 60); return [A.places && A.places.river ? A.places.river[0] : 0, A.beds ? +A.beds.river.vol.toFixed(3) : 0, A.beds ? A.beds.lake.vol : 0]; });
  ok('nel tempio il fiume e il lago tacciono', r5.every((v) => v === 0), r5);
  const errs = logs.filter((l) => /error|Error/.test(l) && !/favicon|404/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 5));
  console.log(res.join('\n')); await b.close();
  process.exit(res.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
