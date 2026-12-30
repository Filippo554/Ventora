// Lena's letters: hidden before chapter two; from chapter two Lena has a marker and asks for help; the letter in the
// fields runs off with the wind twice (to dry, open ground) and is caught the third time; an arrow knocks the one in
// the tree down, a gust the one on the ruins' pillar, and they land where Arin can pick them up; the one on the lake
// gives a hint and, hit by a gust, flies back to Arin; the journal follows along; handing them in gives the
// postwoman's bag (+20 arrows), the achievement, and a thank-you line; Bruno's bag now adds to it.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const T0 = Date.now();
  const ok = (name, cond, extra) => { const l = (cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : ''); res.push(l); console.log('[' + Math.round((Date.now() - T0) / 1000) + 's] ' + l); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, bow: true, flute: true }); g.save.arrows = 30; g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  await E(() => { const g = __game; window.settle = (n = 300) => autoUntil(() => __game.mode === 'play', n);
    window.letter = (i) => g.overworld.entities.find((e) => e.letter && e.id === i);
    window.lena = () => g.overworld.entities.find((e) => e.npc && e.name === 'Lena');
    window.talkLena = async () => { const n = lena(); tp(n.pos.x + 1.6, n.pos.z, -Math.PI / 2); step(2); n.interact.do(); for (let i = 0; i < 30 && g.mode === 'play'; i++) { step(1); await tick(10); } await settle(900); };
    window.toast = () => document.getElementById('toast').textContent;
    window.clearFoes = () => { for (const e of g.level.entities) if (e.enemy && e.alive) { e.alive = false; e.remove = true; } step(2); };
    g.overworld.sky.time = 0.36; clearFoes(); }); // in the days of the feast the title is by night, and here nobody pressed New game
  // before chapter two: nothing to see, nothing to lock on to, no marker on Lena
  const r0 = await E(() => { step(2); const g = __game, L = [0, 1, 2, 3].map(letter);
    return [L.length, L.map((e) => e.obj.visible), L.map((e) => !!e.targetable), !!lena().marker(g), g.findLockTargets().some((e) => e.letter)]; });
  ok('prima del secondo capitolo le lettere non ci sono e Lena non ha il segnalino', r0[0] === 4 && r0[1].every((v) => !v) && r0[2].every((v) => !v) && !r0[3] && !r0[4], r0);
  // chapter two: the marker, then Lena asks for help
  const r1 = await E(async () => { const g = __game, F = g.save.flags; F.ch2 = true; F.ending = true; step(2);
    const mk = !!lena().marker(g); await talkLena(); step(2);
    return [mk, !!F.lenaQuest, !!lena().marker(g), [0, 1, 2, 3].map((i) => letter(i).obj.visible), toast()]; });
  ok('nel secondo capitolo Lena ha il segnalino e affida la missione', r1[0] && r1[1] && !r1[2] && r1[3].every(Boolean), r1);
  const j0 = await E(() => __game.ui.journalHTML());
  ok('il diario mostra la missione con i quattro indizi', /Le lettere di Lena/.test(j0) && /0\/4 lettere/.test(j0) && (j0.match(/<li/g) || []).length === 4 && /Missioni secondarie <small>0\/\d+/.test(j0));
  // the letter in the fields: runs off twice, then it is caught
  const r2 = await E(async () => { const g = __game, F = g.save.flags, e = letter(0), T = g.overworld.terrain, out = [];
    for (let k = 0; k < 2; k++) {
      const a = 1.3 + k, x0 = e.pos.x + Math.sin(a) * 2.8, z0 = e.pos.z + Math.cos(a) * 2.8; tp(x0, z0, a + Math.PI); const from = e.pos.clone();
      step(10); const st = e.state; step(70, 1 / 30); out.push([st, e.state, +from.distanceTo(e.pos).toFixed(1), +T.heightAt(e.pos.x, e.pos.z).toFixed(2), g.overworld.isBlocked(e.pos.x, e.pos.z), +Math.hypot(e.pos.x - e.home.x, e.pos.z - e.home.z).toFixed(1)]);
    }
    tp(e.pos.x + 2.5, e.pos.z, -Math.PI / 2); step(3); const stay = e.state;
    for (let i = 0; i < 30 && !F.letter0; i++) { tp(e.pos.x + 0.5, e.pos.z, -Math.PI / 2); step(2); }
    return [out, stay, !!F.letter0, e.obj.visible, toast(), !!F.letterHopSeen]; });
  ok('la lettera nei campi vola via due volte, su terreno asciutto e libero', r2[0].every((h) => h[0] === 'fly' && h[1] === 'ground' && h[2] >= 4 && h[3] > 0.5 && !h[4] && h[5] <= 24) && r2[5], r2[0]);
  ok('alla terza si lascia prendere', r2[1] === 'ground' && r2[2] && !r2[3] && /1\/4/.test(r2[4]), r2.slice(1, 5));
  // the tree: lock on, an arrow knocks it down, it lands at the foot of the tree and is picked up
  const r3 = await E(async () => { const g = __game, F = g.save.flags, e = letter(1), C = g.level.collision;
    tp(e.pos.x, e.pos.z - 7, 0); step(3); clearFoes();
    const locks = g.findLockTargets().includes(e); g.player.setLock(e); step(2);
    const sword = e.hurt(2, { kind: 'sword' }), st0 = e.state;
    const o = g.player.pos.clone(); o.y += 1.4; const d = e.pos.clone().sub(o).normalize(); g.spawnArrow(o, d, 'player'); step(30);
    const hit = e.state, lockGone = g.player.lockTarget !== e; step(150, 1 / 30);
    const landed = [e.state, +(e.pos.y - C.heightAt(e.pos.x, e.pos.z, e.pos.y + 0.5)).toFixed(2), g.overworld.isBlocked(e.pos.x, e.pos.z)];
    for (let i = 0; i < 20 && !F.letter1; i++) { tp(e.pos.x + 0.6, e.pos.z, -Math.PI / 2); step(2); }
    return [locks, sword, st0, hit, lockGone, landed, !!F.letter1]; });
  ok('la lettera sull\'albero si aggancia, la spada non la tocca, una freccia la fa cadere', r3[0] && r3[1] === false && r3[2] === 'stuck' && r3[3] === 'fall' && r3[4], r3.slice(0, 5));
  ok('cade a terra dove si raccoglie', r3[5][0] === 'ground' && Math.abs(r3[5][1]) < 0.05 && !r3[5][2] && r3[6], r3.slice(5));
  // the pillar: a gust (locked on) knocks it down
  const r4 = await E(async () => { const g = __game, F = g.save.flags, e = letter(2), C = g.level.collision; g.save.items.gauntlet = true;
    tp(e.pos.x + 6, e.pos.z, -Math.PI / 2); step(3); clearFoes(); g.player.setLock(e); step(2);
    g.player.startGust(); step(20); const hit = e.state; step(200, 1 / 30);
    const landed = [e.state, +(e.pos.y - C.heightAt(e.pos.x, e.pos.z, e.pos.y + 0.5)).toFixed(2), g.overworld.isBlocked(e.pos.x, e.pos.z), +Math.hypot(e.pos.x - e.home.x, e.pos.z - e.home.z).toFixed(1)];
    for (let i = 0; i < 20 && !F.letter2; i++) { const a = Math.atan2(e.pos.x - e.home.x, e.pos.z - e.home.z) + i * 0.5; tp(e.pos.x + Math.sin(a) * 0.6, e.pos.z + Math.cos(a) * 0.6, a + Math.PI); step(2); } // away from the pillar, not on top of it
    return [hit, landed, !!F.letter2]; });
  ok('la lettera sulla colonna delle Rovine cade con una raffica e si raccoglie', r4[0] === 'fall' && r4[1][0] === 'ground' && Math.abs(r4[1][1]) < 0.05 && !r4[1][2] && r4[2], r4);
  // the lake: an arrow does nothing, a hint shows from the shore, a gust brings it back to Arin
  const r5 = await E(async () => { const g = __game, F = g.save.flags, e = letter(3), ow = g.overworld;
    const deep = [ow.waterAt(e.pos.x, e.pos.z), +ow.terrain.heightAt(e.pos.x, e.pos.z).toFixed(2)];
    // from the end of Marta's pier
    tp(75.6, 30.4, Math.atan2(e.pos.x - 75.6, e.pos.z - 30.4)); step(3); clearFoes(); const hint = toast();
    const o = g.player.pos.clone(); o.y += 1.4; g.spawnArrow(o, e.pos.clone().setY(0.3).sub(o).normalize(), 'player'); step(30); const afterArrow = e.state;
    g.player.setLock(e); step(2); g.player.startGust(); step(30); const st = e.state;
    for (let i = 0; i < 90 && !F.letter3; i++) step(1, 1 / 30);
    return [deep, hint, afterArrow, st, !!F.letter3, +Math.hypot(e.pos.x - g.player.pos.x, e.pos.z - g.player.pos.z).toFixed(1), toast()]; });
  ok('la lettera del lago sta in acqua profonda e dà un consiglio dalla riva', r5[0][0] && /raffica/.test(r5[1]) && r5[2] === 'float', r5.slice(0, 3));
  ok('una raffica la solleva e il vento la riporta ad Arin', r5[3] === 'fly' && r5[4] && /tutte e quattro/.test(r5[6]), r5.slice(3));
  const j1 = await E(() => [__game.ui.journalHTML(), !!lena().marker(__game)]);
  ok('il diario segna le quattro lettere e Lena ha di nuovo il segnalino', /4\/4 lettere/.test(j1[0]) && /riportale a Lena/.test(j1[0]) && j1[1]);
  // hand them in
  const r6 = await E(async () => { const g = __game, S = g.save, F = S.flags; S.arrows = 3; const max0 = S.maxArrows;
    await talkLena(); step(2);
    const got = [!!F.lenaDone, S.maxArrows - max0, S.arrows === S.maxArrows, !!S.items.postBag, !!lena().marker(g)];
    await talkLena(); const thanks = !!F.lenaThanks;
    return [got, thanks, [0, 1, 2, 3].map((i) => letter(i).obj.visible), g.ui.journalHTML()]; });
  ok('Lena riprende le lettere e regala la borsa (+20 frecce, faretra piena)', r6[0][0] && r6[0][1] === 20 && r6[0][2] && r6[0][3] && !r6[0][4], r6[0]);
  ok('poi ringrazia, le lettere spariscono, il diario dice completata', r6[1] && r6[2].every((v) => !v) && /tornate nella borsa/.test(r6[3]) && /Missioni secondarie <small>1\/\d+/.test(r6[3]), [r6[1], r6[2]]);
  const r7 = await E(() => { const g = __game; g.ui.buildInventory(); const inv = document.getElementById('p-inv').innerHTML; return [inv.includes('Borsa della postina'), inv.includes('/50 frecce')]; });
  ok('la borsa compare nell\'inventario', r7[0] && r7[1], r7);
  const r8 = await E(() => { const g = __game; step(40, 1 / 30); return [!!(g.ach.got && g.ach.got.postino)]; });
  ok('traguardo Posta prioritaria', r8[0], r8);
  // Bruno's big bag now adds twenty more instead of setting the quiver to fifty
  const r9 = await E(async () => { const g = __game, S = g.save; S.gems = 500; const m0 = S.maxArrows;
    const bruno = g.overworld.entities.find((e) => e.npc && e.name === 'Bruno'); tp(bruno.pos.x, bruno.pos.z + 1.6, Math.PI); step(2);
    const pr = bruno.interact.do(); let picked = false;
    for (let i = 0; i < 200; i++) { step(1, 1 / 30); if (g.ui.choiceResolve && !picked) { const opts = [...document.querySelectorAll('#choices button, #choices div, .choice')].map((x) => x.textContent); const k = opts.findIndex((t) => /Borsa grande/.test(t)); if (k >= 0) { g.ui.pickChoice(k); picked = true; } else { g.ui.pickChoice(99); break; } } else if (g.ui.choiceResolve && picked) { g.ui.pickChoice(99); break; } else if (g.ui.dlgResolve) g.input.pressed.add('KeyE'); await tick(5); }
    await settle(600); void pr; return [picked, S.maxArrows - m0, S.maxArrows]; });
  ok('la Borsa grande di Bruno aggiunge 20 frecce alla borsa di Lena', r9[0] && r9[1] === 20 && r9[2] === 70, r9);
  ok('nessun errore', !logs.some((l) => /PAGEERROR|error:/.test(l)), logs.filter((l) => /PAGEERROR|error:/.test(l)).slice(0, 5));
  void shot;
  console.log(res.some((l) => l.startsWith('FAIL')) ? 'QUALCOSA NON VA' : 'TUTTO OK');
  await b.close();
})();
