// Orla's scene, leaner and guided: one ceremony for sword and shield, the melody to repeat drawn faintly on the
// staff, after a mistake the right key lights up, achievement popups wait for the scene to end, empty HUD slots
// are hidden until their item is found.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { __game.audio.init(); document.getElementById('b-new').click(); });
  await E(() => autoUntil(() => __game.mode === 'play' && __game.save.objective.startsWith('Parla'), 600));
  const r0 = await E(() => ['s-sword', 's-bow', 's-flute', 's-potion'].map((id) => getComputedStyle(document.getElementById(id)).visibility));
  ok('a inizio partita le caselle degli oggetti non trovati sono nascoste', r0.every((v) => v === 'hidden'), r0);
  // Orla: count the item ceremonies and the achievement popups shown during the scene
  const r1 = await E(async () => { const g = __game; const items = []; const ig = g.itemGetAsync.bind(g); g.itemGetAsync = (t, ...a) => { items.push(t); return ig(t, ...a); };
    // an achievement waiting in the queue during the scene
    tp(-12, 59.2, Math.PI); step(5); g.input.pressed.add('KeyE'); step(1);
    g.ach.queue.push({ id: 'prova', name: 'Prova', desc: 'Traguardo di prova' }); window.__popDuring = 0;
    const pop = document.getElementById('achpop'); const mo = new MutationObserver(() => { if (pop.classList.contains('on') && g.mode !== 'play' && g.mode !== 'fishing') __popDuring++; }); mo.observe(pop, { attributes: true });
    // advance the dialogue until the lesson's turn, without playing
    let k = 0; while (!document.getElementById('flutemsg').textContent.startsWith('Ora tocca') && k++ < 900) { if (g.ui.dlgResolve && k % 2 === 0) g.input.pressed.add('KeyE'); step(1, 1 / 30); await tick(30); }
    const ghosts = document.querySelectorAll('#staff .n.ghost').length;
    // a wrong second note
    step(1, 1 / 30, ['Digit1']); step(2); step(1, 1 / 30, ['Digit1']); step(2);
    k = 0; while (!document.getElementById('flutemsg').textContent.startsWith('Non proprio') && k++ < 200) { step(1, 1 / 30); await tick(30); }
    k = 0; while (!document.getElementById('flutemsg').textContent.startsWith('Ora tocca') && k++ < 900) { step(1, 1 / 30); await tick(30); }
    const next0 = [...document.querySelectorAll('#keys5 div')].findIndex((d) => d.classList.contains('next'));
    step(1, 1 / 30, ['Digit1']); step(2); const next1 = [...document.querySelectorAll('#keys5 div')].findIndex((d) => d.classList.contains('next'));
    for (const n of [2, 3, 4, 3, 1]) { step(1, 1 / 30, ['Digit' + (n + 1)]); step(2); }
    const filled = document.querySelectorAll('#staff .n:not(.ghost)').length;
    await autoUntil(() => g.mode === 'play' && g.save.flags.gotGear, 900);
    let popAfter = false; for (let i = 0; i < 60; i++) { step(1); await tick(30); if (document.getElementById('achpop').classList.contains('on')) { popAfter = true; break; } }
    mo.disconnect(); g.itemGetAsync = ig;
    return [items.join(','), ghosts, next0, next1, filled, !!g.save.songs.awake, !!(g.save.items.sword && g.save.items.shield), __popDuring, popAfter]; });
  ok('una sola cerimonia per spada e scudo', r1[0] === 'gear,flute' && r1[6], r1);
  ok('lezione guidata: melodia in trasparenza, tasto giusto illuminato dopo un errore', r1[1] === 6 && r1[2] === 0 && r1[3] === 2 && r1[4] === 6 && r1[5], r1);
  ok('i traguardi aspettano la fine della scena', r1[7] === 0 && r1[8], r1);
  const r2 = await E(() => ['s-sword', 's-flute', 's-bow'].map((id) => getComputedStyle(document.getElementById(id)).visibility));
  ok('dopo Orla compaiono spada e flauto, l\'arco no', r2[0] === 'visible' && r2[1] === 'visible' && r2[2] === 'hidden', r2);
  const errs = logs.filter((l) => /PAGEERROR/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n')); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
