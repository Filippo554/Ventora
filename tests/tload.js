// No shader hitches: the loading bar shows its steps, entering and leaving a temple, a retry, a boss entrance,
// an item ceremony and enemies with their own light compile no new shaders once the screen is visible, the
// scene's light count never changes, a frame-rate cap does not leave the resolution low.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  const logs = []; p.on('pageerror', (e) => logs.push('PAGEERROR: ' + e.message));
  await p.addInitScript(() => {
    localStorage.setItem('ventora-settings-v1', JSON.stringify({ quality: 'bassa', voices: false }));
    // every shader program linked, and every text the loading screen shows
    window.__links = 0; const L = WebGL2RenderingContext.prototype.linkProgram; WebGL2RenderingContext.prototype.linkProgram = function (...a) { window.__links++; return L.apply(this, a); };
    window.__loadTexts = new Set();
    document.addEventListener('DOMContentLoaded', () => { const t = document.getElementById('loadtxt'); if (!t) return; new MutationObserver(() => window.__loadTexts.add(t.textContent)).observe(t, { childList: true, characterData: true, subtree: true }); });
  });
  await p.goto(process.env.VURL || 'http://127.0.0.1:8765/index.html');
  for (let i = 0; i < 240; i++) { await p.waitForTimeout(1000); if (await p.evaluate(() => window.__game && window.__game.mode === 'title')) break; }
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { const l = (cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : ''); res.push(l); console.log(l); };
  await E(() => { const g = window.__game;
    window.step = (n, dt = 1 / 30) => { for (let i = 0; i < n; i++) g.frame(dt); };
    window.tick = (ms) => new Promise((r) => setTimeout(r, ms));
    window.until = async (c, n = 600) => { const nr = g.composer.render; g.composer.render = () => {}; try { for (let i = 0; i < n && !c(); i++) { step(1); if (i % 10 === 0) await tick(1); } } finally { g.composer.render = nr; } return c(); };
    window.lightCount = () => { let n = 0; g.level.scene.traverse((o) => { if (o.isLight) n++; }); return n; };
    // links during n rendered frames
    window.linksDuring = async (n) => { const a = window.__links; for (let i = 0; i < n; i++) { step(1); await tick(5); } return window.__links - a; };
  });
  const texts = await E(() => [...window.__loadTexts]);
  ok('la barra di caricamento mostra le sue fasi', texts.length >= 4, texts);
  // into the game, rendering every frame (the real game does)
  const r1 = await E(async () => { const g = window.__game; Object.assign(g.save.items, { sword: true, shield: true, flute: true, bow: true, gauntlet: true }); g.save.arrows = 30; Object.assign(g.save.flags, { gotGear: true, templeOpen: true });
    await g.startPlaying('home'); await until(() => g.mode === 'play'); g.overworld.sky.time = 0.36; /* a new game starts in the morning; the title, during the feast, is by night */ const warm = await linksDuring(20);
    // enemies carrying a light come and go: same light count, no new shader
    const n0 = lightCount(), l0 = window.__links; const Ctor = g.overworld.entities.find((e) => e.eyeLight)?.constructor;
    let spawned = 0; if (Ctor) { for (let i = 0; i < 3; i++) { const e = new Ctor(g, g.player.pos.x + 3 + i, g.player.pos.z + 3); g.addEntity(e); spawned++; } }
    const during = await linksDuring(20); const n1 = lightCount();
    for (const e of g.level.entities) if (e.enemy) { g.level.scene.remove(e.obj); e.remove = true; } const after = await linksDuring(10);
    return [warm, spawned, n0, n1, lightCount(), during, after, window.__links - l0]; });
  ok('nemici con la luce: numero di luci costante, nessuno shader nuovo', r1[2] === r1[3] && r1[3] === r1[4] && r1[5] === 0 && r1[6] === 0, r1);
  const r2 = await E(async () => { const g = window.__game; g.save.dungeon.flags.bossDoor = true; g.save.dungeon.flags.bossDead = false;
    const a = window.__links; await g.enterDungeon(false, 'dungeon'); const atFadeIn = window.__links - a; const inside = await linksDuring(40);
    const n0 = lightCount(); const b0 = window.__links; g.dungeon.startBoss(); const boss = await linksDuring(30); const n1 = lightCount();
    await until(() => g.mode === 'play', 900); return [atFadeIn, inside, window.__links - b0, boss, n0, n1]; });
  ok('tempio: nessuno shader nuovo dopo la dissolvenza', r2[1] === 0, r2);
  ok('entrata del boss: luci costanti, al massimo un paio di shader nuovi', r2[4] === r2[5] && r2[2] <= 4, r2);
  const r3 = await E(async () => { const g = window.__game; g.player.iframes = 0; g.save.hp = 1; g.damagePlayer(20, g.player.pos.clone().add(new (g.player.pos.constructor)(1, 0, 0)));
    await until(() => g.mode === 'gameover', 600); await g.retry(); const r = await linksDuring(30);
    await g.exitDungeon(); const x = await linksDuring(30); return [r, x]; });
  ok('dopo un game over e uscendo dal tempio: nessuno shader nuovo', r3[0] === 0 && r3[1] === 0, r3);
  const r4 = await E(async () => { const g = window.__game; g.save.items.bow = false; const a = window.__links; const pr = g.itemGetAsync('bow', true);
    // drawn one frame in four (software rendering is slow): the first drawn frame with the model is the one that would compile
    const nr = g.composer.render; let k = 0; while (k++ < 300 && !g.ui.dlgResolve) { g.composer.render = k % 4 === 0 ? nr : () => {}; step(1); g.composer.render = nr; if (k % 4 === 0) await tick(5); } const during = window.__links - a;
    // the first press completes the text, the next one closes it
    let done = false; pr.then(() => { done = true; }); g.composer.render = () => {}; for (let i = 0; i < 60 && !done; i++) { g.input.pressed.add('KeyE'); step(2); await tick(20); } g.composer.render = nr; return [during, done]; });
  ok('prima cerimonia di un oggetto: nessuno shader nuovo', r4[0] === 0 && r4[1], r4);
  // a 30 fps cap: the resolution must not stay low
  const r5 = await E(() => { const g = window.__game; g.perf = null; g.resScale = 1; g.settings.autoRes = true; const lows = [];
    for (let i = 0; i < 600; i++) { g.perfTick(1 / 30); lows.push(g.resScale); } return [Math.min(...lows), g.resScale]; });
  ok('con 30 fps fissi la risoluzione torna piena', r5[1] === 1, r5);
  ok('nessun errore', logs.length === 0, logs.slice(0, 3));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
