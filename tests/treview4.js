// Fixes from the review of packs 1-4: a tip is marked seen only when shown (one lost to a reload comes back, one
// that no longer fits is dropped); 'Lampi attenuati' slows the boss whiteout too; a load does not make every
// item slot glow; a boss gets no health pips; Bruno marks new goods until bought; Tomas sends to the dummies only
// before the temple; talking to a villager drops a dummy lock; a long choice list scrolls instead of overflowing.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, bow: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  await E(() => { const g = __game; window.press = (k) => step(1, 1 / 60, [k]); for (const e of g.level.entities) if (e.enemy && e.alive) { e.alive = false; e.remove = true; } tp(-4, 30, Math.PI); step(10, 1 / 60); });
  const r1 = await E(() => {
    const g = __game, U = g.ui, T = g.save.flags.tips || (g.save.flags.tips = {}); delete T.t1; delete T.t2; delete T.t3;
    U.clearTips(); step(60, 1 / 60);
    U.tip('t1', 'uno'); U.tip('t2', 'due'); const dup = U.tip('t2', 'due');
    const queued = [!!T.t1, !!T.t2, U.tipQ.length]; step(2, 1 / 60); const shown1 = !!T.t1;
    U.clearTips(); const again = U.tip('t2', 'due');
    let ok3 = false; U.tip('t3', 'tre', 7, () => ok3);
    for (let i = 0; i < 700; i++) step(1, 1 / 60);
    return [dup, queued, shown1, again, !!T.t2, !!T.t3];
  });
  ok('un consiglio conta come visto solo quando compare; uno perso torna; uno non più utile salta', r1[0] === false && !r1[1][0] && !r1[1][1] && r1[1][2] === 2 && r1[2] && r1[3] && r1[4] && !r1[5], r1);
  const r2 = await E(async () => {
    const g = __game, f = document.getElementById('flash'); g.settings.flashes = 'soft'; g.ui.whiteout(true, 300); const soft = f.style.transition;
    g.settings.flashes = 'normal'; g.ui.whiteout(true, 300); const norm = f.style.transition; g.ui.whiteout(false, 10); await new Promise((r) => setTimeout(r, 30));
    return [soft, norm];
  });
  ok('con i lampi attenuati anche il bianco del boss sale piano', /1000ms/.test(r2[0]) && /300ms/.test(r2[1]), r2);
  const r3 = await E(async () => {
    const g = __game; g.saveGame(); g.ui.resetHudAnim(); g.ui.updateHud();
    const glow = ['s-sword', 's-bow'].filter((id) => document.getElementById(id).classList.contains('new')).length;
    g.save.items.flute = true; g.ui.updateHud(); const fresh = document.getElementById('s-flute').classList.contains('new'); g.save.items.flute = false; g.ui.updateHud();
    return [glow, fresh];
  });
  ok('caricando, gli oggetti già posseduti non si illuminano; uno nuovo sì', r3[0] === 0 && r3[1], r3);
  const r4 = await E(() => {
    const g = __game, U = g.ui; const fake = { pos: g.player.pos.clone(), hp: 14, maxHp: 14, alive: true };
    U.reticleTarget = fake; U.pipKey = null; U.updateReticle(g.camera); const boss = document.getElementById('rpips').children.length;
    const small = { pos: g.player.pos.clone(), hp: 3, maxHp: 4, alive: true }; U.reticleTarget = small; U.updateReticle(g.camera); const pips = document.getElementById('rpips').children.length;
    U.reticleTarget = null; return [boss, pips];
  });
  ok('un nemico con tanta vita (boss) non ha pallini, uno piccolo sì', r4[0] === 0 && r4[1] === 4, r4);
  const r5 = await E(async () => {
    const g = __game, S = g.save, F = S.flags; F.bossDead = true; F.shopSeen = { belt: 1 }; S.items.belt = false; S.gems = 0;
    const npc = g.level.entities.find((e) => e.npc && /bruno/i.test(e.id || e.name || '')) || { pos: g.player.pos.clone() };
    let opts = null; const ch0 = g.choose.bind(g); g.choose = (o, who) => { opts = o.slice(); return Promise.resolve(o.length - 1); };
    const say0 = g.say.bind(g); g.say = () => Promise.resolve();
    await g.story.shop(npc); g.choose = ch0; g.say = say0;
    return opts;
  });
  ok('la cintura resta segnata come novità finché non la compri', (r5 || []).some((o) => /^Novità! Cintura/.test(o)), r5);
  const r6 = await E(async () => {
    const g = __game, F = g.save.flags; let said = []; const say0 = g.say.bind(g); g.say = (l) => { said.push(l.map((x) => x.t).join(' ')); return Promise.resolve(); };
    const npc = { pos: g.player.pos.clone() };
    F.bossDead = false; F.templeOpen = true; F.tomasDummy = false; await g.story.tomas(npc); const after = said.pop();
    F.templeOpen = false; F.tomasDummy = false; await g.story.tomas(npc); const before = said.pop();
    g.say = say0; F.tomasDummy = true; return [/fantocci/.test(after), /fantocci/.test(before)];
  });
  ok('Tomas manda ai fantocci solo prima del tempio', r6[0] === false && r6[1] === true, r6);
  const r7 = await E(async () => {
    const g = __game, P = g.player; const all = [...g.level.entities, ...(g.level.staticEntities || [])]; const d = all.find((e) => e.targetable && !e.enemy && e.aimY === 1.4 && e.height === 2.1);
    if (!d) return ['nessun fantoccio'];
    tp(d.pos.x + 2, d.pos.z, -Math.PI / 2); step(5, 1 / 60); P.setLock(d); const locked = P.lockTarget === d;
    const npc = all.find((e) => e.npc) || { pos: P.pos.clone().add(new g.THREE.Vector3(0, 0, 2)) };
    const pr = g.say([{ s: 'Tomas', t: 'Prova.' }], { npc }); step(3, 1 / 60);
    const mode = g.camRig.mode, still = P.lockTarget === d; g.ui.skipAll && g.ui.skipAll();
    for (let i = 0; i < 200 && g.mode !== 'play'; i++) { press('KeyE'); step(5, 1 / 60); }
    return [locked, mode, still];
  });
  ok('parlando con qualcuno il fantoccio agganciato si sgancia', r7[0] === true && r7[1] === 'talk' && r7[2] === false, r7);
  const r8 = await E(async () => {
    const g = __game; document.body.style.height = '360px'; const opts = Array.from({ length: 9 }, (_, i) => 'Voce ' + (i + 1));
    const pr = g.ui.choose ? g.ui.choose(opts, 'Bruno') : g.choose(opts, 'Bruno'); await new Promise((r) => setTimeout(r, 50));
    const c = document.getElementById('choices'), cs = getComputedStyle(c);
    const res = [cs.overflowY, c.scrollHeight >= c.clientHeight];
    g.ui.pickChoice(8); await pr; document.body.style.height = ''; return res;
  });
  ok('una lista lunga di scelte scorre invece di uscire dallo schermo', r8[0] === 'auto', r8);
  const r9 = await E(async () => {
    const g = __game; g.buildDungeon('dungeon'); const n1 = g.vlights.size; g.buildDungeon('dungeon'); g.buildDungeon('dungeon'); g.buildDungeon('dungeon'); const n4 = g.vlights.size;
    return [n1, n4];
  });
  ok('un tempio ricostruito non lascia le sue luci (e il vecchio tempio) in memoria', r9[1] <= r9[0], r9);
  const errs = logs.filter((l) => /error|Error/.test(l) && !/favicon|404/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 5));
  console.log(res.join('\n')); await b.close();
  process.exit(res.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
