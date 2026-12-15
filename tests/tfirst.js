// First minutes as a new player sees them: title, opening, first steps, first talk, pause menu (page screenshots, UI included)
const open = require('./h.js'); const auto = require('./auto.js');
const OUT = process.env.SHOTS || '/tmp/claude-0/s/390856239939/scratchpad/first';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const { b, p, logs } = await open({ settings: { quality: process.env.Q || 'media', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  const shot = async (n) => { await E(() => __game._render()); await p.screenshot({ path: `${OUT}/${n}.png`, timeout: 180000 }); };
  await E(() => step(90)); await shot('01-title');
  await E(() => { __game.newGame(1); });
  await E(() => autoUntil(() => __game.mode === 'play' && !__game.ui.dlgResolve, 3)); // let the fade start
  for (let i = 0; i < 4; i++) { await E(() => (async () => { for (let k = 0; k < 120 && !__game.ui.dlgResolve; k++) { step(2); await tick(30); } step(25); })()); await shot('02-intro-' + i); await E(() => step(1, 1 / 30, ['KeyE'])); }
  const r = await E(() => autoUntil(() => __game.mode === 'play' && !__game.ui.dlgResolve && /Orla/.test(__game.save.objective || ''), 600));
  console.log('fine racconto', r, JSON.stringify(await E(() => st())));
  await E(() => step(40)); await shot('03-start');
  const npc = await E(() => { const n = __game.overworld.entities.find((e) => e.name === 'Maestra Orla' || (e.def && e.def.name === 'Maestra Orla')); return n ? [n.pos.x, n.pos.z] : null; });
  if (npc) { await E(([x, z]) => { tp(x + 2.2, z + 0.5, -Math.PI / 2); step(10); step(1, 1 / 30, ['KeyE']); }, npc); await E(() => (async () => { for (let k = 0; k < 60 && !__game.ui.dlgResolve; k++) { step(2); await tick(30); } step(20); })()); await shot('04-orla'); }
  await E(() => autoUntil(() => __game.mode === 'play' && !__game.ui.dlgResolve, 400));
  await E(() => { step(1, 1 / 30, ['Escape']); step(15); }); await shot('05-pause');
  console.log(npc ? 'orla ok' : 'orla non trovata');
  console.log(logs.filter((l) => !/GPU stall|log:/.test(l)).slice(0, 10).join('\n') || 'nessun errore');
  await b.close();
})();
