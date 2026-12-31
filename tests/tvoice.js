// Spoken dialogue: index loaded, a known line plays and stops, blips only for lines without a recording
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open(); await auto(p);
  const E = (f, a) => p.evaluate(f, a);
  const r = [], ok = (n, c, x) => r.push([c ? 'OK  ' : 'FAIL', n, x]);
  await E(() => __game.voice.load());
  ok('index', (await E(() => Object.keys(__game.voice.index).length)) >= 40, await E(() => Object.keys(__game.voice.index).length));
  await E(() => { __game.audio.init(); document.getElementById('b-new').click(); });
  // record every line the opening says, and whether it has a recording
  await E(() => { const u = __game.ui, o = u.line.bind(u); window.__said = []; u.line = (n, t, op) => { __said.push([n, t, __game.voice.has(n, t)]); return o(n, t, op); }; });
  await E(() => autoUntil(() => __said.length > 2 && __game.mode === 'play' && !__game.ui.dlgResolve && !__game.ui.choiceResolve, 900));
  await E(() => autoUntil(() => false, 40));
  await E(() => autoUntil(() => __game.mode === 'play' && !__game.ui.dlgResolve, 900));
  const said = await E(() => __said);
  ok('opening voiced', said.length > 0 && said.every((x) => x[2]), said.filter((x) => !x[2]));
  const T = "Eccoti, Arin. Lo senti anche tu? Il vento non canta più tra le foglie dell'Albero Madre.";
  await E(() => { const a = __game.audio, o = a.play.bind(a); window.__blips = 0; a.play = (n, ...x) => { if (n === 'blip') __blips++; return o(n, ...x); }; });
  await E((t) => { __game.say([{ s: 'Maestra Orla', t }, { s: 'Nessuno', t: 'Questa frase non ha una voce registrata, quindi suona il bip.' }]); }, T);
  await p.waitForTimeout(1500);
  await E(() => step(20));
  ok('plays', await E(() => __game.voice.playing));
  ok('no blips while voiced', (await E(() => __blips)) === 0, await E(() => __blips));
  await E(() => { step(200); __game.input.pressed.add('KeyE'); step(1); step(2); });
  ok('stops on advance', !(await E(() => __game.voice.playing)));
  await E(() => step(120));
  ok('blips without voice', (await E(() => __blips)) > 3, await E(() => __blips));
  await E(() => { __game.input.pressed.add('KeyE'); step(1); step(30); });
  // a line of every later pack (assets/voci/<n>.mp3) can be read and decoded
  const pk = await E(async () => { const v = __game.voice, by = {}; for (const k in v.index) (by[v.index[k][3] || 0] ||= []).push(k); const o = []; for (const n in by) { const ks = by[n], e = ks.map((k) => v.index[k]), b = await v.pack(+n), end = Math.max(...e.map((x) => x[0] + x[1])); let d = 0; for (const k of [ks[0], ks[ks.length >> 1], ks[ks.length - 1]]) { const q = await v.buffer(k); if (q && Math.abs(q.duration - v.index[k][2]) < 0.2) d++; } o.push({ n: +n, righe: ks.length, intero: !!b && b.byteLength === end, d }); } return o; });
  ok('packs', pk.length > 1 && pk.every((x) => x.intero && x.d === 3), pk);
  // option off: nothing plays
  await E(() => { __game.settings.voices = false; __game.applySettings(); });
  await E((t) => { __game.say([{ s: 'Maestra Orla', t }]); }, T);
  await p.waitForTimeout(800); await E(() => step(5));
  ok('option off', !(await E(() => __game.voice.playing)));
  await E(() => { __game.input.pressed.add('KeyE'); step(1); step(200); __game.input.pressed.add('KeyE'); step(1); __game.settings.voices = true; __game.applySettings(); localStorage.removeItem('ventora-settings-v1'); });
  console.log(r.map((x) => x.map((y) => (typeof y === 'string' ? y : JSON.stringify(y))).join(' ')).join('\n'));
  console.log(logs.filter((l) => !/GPU stall|log:/.test(l)).slice(0, 20).join('\n'));
  await b.close();
})();
