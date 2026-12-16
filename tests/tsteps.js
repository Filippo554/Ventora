// Footsteps that know the ground: the pier and the bridge sound of wood, the path of dirt, the shore of sand,
// the meadow of grass, the temple of stone; a fall from high lands with a louder thud, a short crouch and a
// landing clip, a hop does not.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const ok = (name, cond, extra) => { res.push((cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : '')); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true }); g.save.flags.gotGear = true; g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  await E(() => { const g = __game; window.__snd = []; const a0 = g.audio.play.bind(g.audio); g.audio.play = (n, o = {}) => { __snd.push([n, o.s, o.vol ?? 1]); return a0(n, o); };
    for (const e of g.level.entities) if (e.enemy && e.alive) { e.alive = false; e.remove = true; } step(2, 1 / 60); });
  const r1 = await E(() => {
    const g = __game, L = g.level, T = L.terrain;
    const at = (x, z) => { const y = L.collision.groundHeight ? L.collision.groundHeight(x, z, 50) : 0; return L.surfaceAt(x, z, y + 0.05); };
    const pier = L.surfaceAt(60, 30, 0.45); tp(0, -9.5, 0); step(20, 1 / 60); const P = g.player, bridge = L.surfaceAt(P.pos.x, P.pos.z, P.pos.y);
    // a point well inside the world whose neighbourhood (8 m ahead along +z too) is all the same ground
    const found = {}; const same = (x, z, s) => { for (let dx = -2; dx <= 2; dx += 2) for (let dz = -2; dz <= 10; dz += 2) if (T.surfaceAt(x + dx, z + dz) !== s) return false; return true; };
    for (let x = -100; x <= 100; x += 4) for (let z = -100; z <= 100; z += 4) { const s = T.surfaceAt(x, z); if (!found[s] && same(x, z, s) && !L.waterAt(x, z) && !L.waterAt(x, z + 8) && !L.isBlocked(x, z) && !L.collision.onPlatform(x, z, T.heightAt(x, z))) found[s] = [x, z]; }
    return [pier, bridge, T.surfaceAt(0, 20), found];
  });
  ok('pontile e ponte di legno', r1[0] === 'wood' && r1[1] === 'wood', r1.slice(0, 2));
  ok('il terreno ha almeno quattro superfici diverse (sabbia ed erba comprese)', Object.keys(r1[3]).length >= 4 && r1[3].sand && r1[3].grass, r1[3]);
  // walk on each and check the step sound names the ground
  const r2 = await E((found) => {
    const g = __game, P = g.player; const out = {};
    for (const [s, [x, z]] of Object.entries(found)) {
      tp(x, z, 0); step(20, 1 / 60); __snd.length = 0; step(70, 1 / 60, ['+KeyW']); for (const k of ['KeyW']) g.input.keys.delete(k);
      out[s] = [...new Set(__snd.filter((q) => q[0] === 'step').map((q) => q[1]))];
    }
    tp(60, 30, Math.PI / 2); step(20, 1 / 60); __snd.length = 0; step(40, 1 / 60, ['+KeyW']); g.input.keys.delete('KeyW');
    out.pontile = [...new Set(__snd.filter((q) => q[0] === 'step').map((q) => q[1]))];
    return out;
  }, r1[3]);
  ok('i passi suonano come la superficie che calpesti', Object.entries(r1[3]).every(([s]) => r2[s].length && r2[s].includes(s)) && r2.pontile.includes('wood'), r2);
  const r3 = await E(() => {
    const g = __game, P = g.player; tp(-4, 30, 0); step(30, 1 / 60); __snd.length = 0;
    window.__shots = []; const sh0 = P.model.shot.bind(P.model); P.model.shot = (n, o) => { __shots.push(n); return sh0(n, o); };
    P.pos.y += 6; P.onGround = false; P.vel.set(0, 0, 0); let landT = 0, clip = null, dip = 0;
    for (let i = 0; i < 120; i++) { step(1, 1 / 60); landT = Math.max(landT, P.landT || 0); dip = Math.max(dip, g.camRig.dip || 0); if (__shots.includes('Jump_Land')) clip = 'Jump_Land'; if (P.onGround && i > 70) break; }
    const land = __snd.filter((q) => q[0] === 'land').map((q) => +q[2].toFixed(2));
    step(40, 1 / 60); __snd.length = 0; let clip2 = null, landT2 = 0;
    P.pos.y += 0.5; P.onGround = false; P.vel.set(0, 0, 0); __shots.length = 0;
    for (let i = 0; i < 60; i++) { step(1, 1 / 60); landT2 = Math.max(landT2, P.landT || 0); if (__shots.includes('Jump_Land')) clip2 = 'Jump_Land'; }
    return [land, landT > 0, clip, +dip.toFixed(3), clip2, landT2];
  });
  ok('una caduta alta: tonfo forte, piccolo piegamento e atterraggio', r3[0].length >= 1 && r3[0][0] > 0.5 && r3[1] && r3[2] === 'Jump_Land' && r3[3] > 0, r3);
  ok('un saltello non fa piegare', r3[4] === null && r3[5] === 0, r3.slice(4));
  await E(() => __game.enterDungeon());
  await E(() => autoUntil(() => __game.mode === 'play' && __game.level.indoor, 240));
  const r4 = await E(() => { const g = __game, P = g.player; step(10, 1 / 60); __snd.length = 0; step(70, 1 / 60, ['+KeyW']); g.input.keys.delete('KeyW');
    return [...new Set(__snd.filter((q) => q[0] === 'step').map((q) => q[1]))]; });
  ok('nel tempio si cammina sulla pietra', r4.length >= 1 && r4.includes('stone'), r4);
  const errs = logs.filter((l) => /error|Error/.test(l) && !/favicon|404/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 5));
  console.log(res.join('\n')); await b.close();
  process.exit(res.some((r) => r.startsWith('FAIL')) ? 1 : 0);
})();
