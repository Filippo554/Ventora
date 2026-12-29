// Scheletro Stregone: rises at night from the second chapter on, keeps its distance, backs off when Arin closes in,
// gathers a violet orb on its staff and throws it; the orb hurts, a raised shield sends it back, and the orb that
// kills it unlocks "Rispedito al mittente". Bestiary entry, Tomas's warning, crumbles at dawn.
const open = require('./h.js'); const auto = require('./auto.js');
(async () => {
  const { b, p, logs, shot } = await open({ settings: { quality: 'bassa', voices: false } }); await auto(p);
  const E = (f, a) => p.evaluate(f, a); const res = [];
  const T0 = Date.now(); const ok = (name, cond, extra) => { const l = (cond ? 'OK   ' : 'FAIL ') + name + (extra !== undefined ? ' ' + JSON.stringify(extra) : ''); res.push(l); console.log('[' + Math.round((Date.now() - T0) / 1000) + 's] ' + l); };
  await E(() => { const g = __game; Object.assign(g.save.items, { sword: true, shield: true, bow: true }); Object.assign(g.save.flags, { gotGear: true, dungeonVisited: true, templeOpen: true, bossDead: true, ch2: true }); g.startPlaying('home'); });
  await E(() => autoUntil(() => __game.mode === 'play', 120));
  await E(() => {
    const g = __game;
    window.until = (f, n = 120) => { for (let i = 0; i < n; i++) { if (f()) return i; step(1, 1 / 60); } return -1; };
    window.mages = () => g.level.entities.filter((e) => e.mage && !e.remove);
    window.orbs = () => g.level.entities.filter((e) => e.projectile && e.owner && e.owner.mage && !e.remove);
    window.face = (e) => { const P = g.player, a = Math.atan2(e.pos.x - P.pos.x, e.pos.z - P.pos.z); P.yaw = a; g.camRig.yaw = a + Math.PI; };
    // a dry, flat, free spot at distance r from Arin
    window.spot = (r) => {
      const L = g.level, P = g.player, T = L.terrain;
      for (let i = 0; i < 48; i++) {
        const a = i / 48 * Math.PI * 2, x = P.pos.x + Math.sin(a) * r, z = P.pos.z + Math.cos(a) * r, h = T.heightAt(x, z);
        if (L.waterAt(x, z) || L.isBlocked(x, z) || Math.abs(h - P.pos.y) > 0.6) continue;
        if (Math.abs(T.heightAt(x + 1, z) - h) + Math.abs(T.heightAt(x, z + 1) - h) > 0.5) continue;
        if (L.collision.resolve(x, z, 0.7, h, 1.7).hit) continue;
        return [x, z];
      }
      return null;
    };
    g.level.sky.time = 0.92; g.level.weather && g.level.weather.set('clear', true);
    for (const e of g.level.entities) if (e.enemy && e.alive) { e.alive = false; e.remove = true; }
    g.settings.nightFoes = false; tp(40, 2, 0); step(5, 1 / 60);
  });

  // 1. it rises with its staff and orb, then keeps away
  const r1 = await E(() => {
    const g = __game, P = g.player, s = spot(10); if (!s) return ['nessun punto'];
    const m = g.level.spawnNightFoe(s[0], s[1], true); window.__m = m;
    const rise = m.state, targ0 = m.targetable;
    until(() => m.state !== 'rise', 200);
    return [rise, targ0, m.state, m.targetable, !!m.axe, m.orb.parent === m.axe, m.bestiaryId, m.R && m.R.model ? 'rig' : 'no'];
  });
  ok('compare dal terreno con bastone e sfera, poi diventa bersagliabile', r1[0] === 'rise' && !r1[1] && r1[3] && r1[4] && r1[5] && r1[6] === 'stregone', r1);

  // 2. Arin walks up to it: it backs off
  const r2 = await E(() => {
    const g = __game, P = g.player, m = __m;
    m.castCd = 99;
    const a = Math.atan2(P.pos.x - m.pos.x, P.pos.z - m.pos.z);
    tp(m.pos.x + Math.sin(a) * 4.5, m.pos.z + Math.cos(a) * 4.5, a + Math.PI); P.yaw = a + Math.PI;
    const d0 = m.distToPlayer();
    step(60, 1 / 60);
    const d1 = m.distToPlayer();
    return [+d0.toFixed(2), +d1.toFixed(2), m.R.base];
  });
  ok('se Arin si avvicina, lo stregone arretra', r2[1] > r2[0] + 1.2, r2);

  // 3. it casts: the orb grows on the staff, then a violet orb flies at Arin and hurts on a hit
  const r3 = await E(() => {
    const g = __game, P = g.player, m = __m;
    const s = spot(10); if (s) { m.pos.x = s[0]; m.pos.z = s[1]; m.pos.y = g.level.collision.heightAt(s[0], s[1], P.pos.y + 2); }
    m.setState('keep'); m.castCd = 0; P.iframes = 0; g.save.hp = g.save.maxHp; const hp0 = g.save.hp;
    const nCast = until(() => m.state === 'cast', 120);
    step(40, 1 / 60); const orbScale = +m.orb.scale.x.toFixed(2), orbVis = m.orb.visible, light = +m.orbLight.intensity.toFixed(2);
    const nOrb = until(() => orbs().length > 0, 90); const o = orbs()[0];
    const info = o ? [+o.vel.length().toFixed(1), o.dmg, o.core.material.color.b > o.core.material.color.r] : null;
    face(m); until(() => g.save.hp < hp0 || !o || o.remove, 150);
    return [nCast, orbVis, orbScale, light, nOrb, info, hp0, g.save.hp, m.state];
  });
  ok('prepara l\'incantesimo: la sfera cresce e si illumina sul bastone', r3[0] >= 0 && r3[1] && r3[2] > 0.6 && r3[3] > 0.5, r3.slice(0, 4));
  ok('lancia una sfera viola più lenta della palla di fuoco (danno 2)', r3[4] >= 0 && r3[5] && r3[5][0] === 9 && r3[5][1] === 2 && r3[5][2], r3[5]);
  ok('la sfera colpisce Arin se non para', r3[7] === r3[6] - 2, [r3[6], r3[7]]);
  // shot() draws its own single frame: with continuous drawing on, frames pile up in the software renderer of the test browser
  await E(() => { const g = __game, m = __m; m.setState('cast'); face(m); step(45, 1 / 60); }); await shot('mage_cast');

  // 4. shield up: the orb goes back and hurts it; a second one finishes it -> achievement
  const r4 = await E(() => {
    const g = __game, P = g.player, m = __m; window.__orbs = [];
    const out = [];
    for (let k = 0; k < 2 && m.alive; k++) {
      for (const o of orbs()) o.remove = true;
      P.iframes = 0; g.save.hp = g.save.maxHp; m.setState('keep'); m.castCd = 0;
      const s = spot(9); if (s) { m.pos.x = s[0]; m.pos.z = s[1]; }
      face(m);
      let o = null, refl = false;
      for (let i = 0; i < 420 && m.alive; i++) {
        face(m); step(1, 1 / 60, ['+KeyK']);
        if (!o) o = orbs()[0] || null;
        if (o && o.reflected) refl = true;
        if (o && o.remove) break;
      }
      out.push([!!o, refl, m.hp, g.save.hp === g.save.maxHp]);
      step(30, 1 / 60);
    }
    step(120, 1 / 60);
    return [out, m.alive, !!g.save.flags.mageReflect, (g.save.bestiary || {}).stregone || 0, g.save.flags.bones || 0];
  });
  const refl = Array.isArray(r4[0]) ? r4[0] : [];
  ok('con lo scudo alzato la sfera torna indietro e lo ferisce', refl.length >= 1 && refl[0][0] && refl[0][1] && refl[0][2] === 1 && refl[0][3], refl);
  ok('la seconda sfera respinta lo sconfigge', r4[1] === false && refl.length === 2 && refl[1][1], [r4[1], refl.length]);
  ok('vittoria registrata nel bestiario e tra gli scheletri', r4[3] >= 1 && r4[4] >= 1, r4.slice(3));
  const r5 = await E(() => { const g = __game; step(30, 1 / 60); return [!!g.save.flags.mageReflect, !!(g.ach && g.ach.got && (g.ach.got.mittente || (g.ach.got.has && g.ach.got.has('mittente'))))]; });
  ok('obiettivo "Rispedito al mittente"', r5[0] && r5[1], r5);

  // 5. a sword kill is not a reflect kill
  const r6 = await E(() => {
    const g = __game, P = g.player; g.save.flags.mageReflect = false;
    const s = spot(6); const m = g.level.spawnNightFoe(s[0], s[1], true); until(() => m.state !== 'rise', 200);
    for (let i = 0; i < 4 && m.alive; i++) { m.invuln = 0; m.hurt(1, { dir: { x: 0, z: 1 }, kind: 'sword' }); step(15, 1 / 60); }
    return [m.alive, !!g.save.flags.mageReflect];
  });
  ok('ucciso con la spada non sblocca l\'obiettivo', r6[0] === false && r6[1] === false, r6);

  // 6. it melee-bashes when cornered at close range
  const r7 = await E(() => {
    const g = __game, P = g.player;
    const s = spot(6); const m = g.level.spawnNightFoe(s[0], s[1], true); until(() => m.state !== 'rise', 200);
    m.castCd = 99; const seen = new Set();
    for (let i = 0; i < 240; i++) { const a = Math.atan2(P.pos.x - m.pos.x, P.pos.z - m.pos.z); P.pos.x = m.pos.x + Math.sin(a) * 1.8; P.pos.z = m.pos.z + Math.cos(a) * 1.8; step(1, 1 / 60); seen.add(m.state); }
    m.alive = false; m.remove = true; step(2, 1 / 60);
    return [...seen];
  });
  ok('da vicinissimo colpisce con il bastone', r7.includes('wind') && r7.includes('swing'), r7);

  // 7. spawning rules: only from chapter 2, never more than one, farther away; crumbles at dawn
  const r8 = await E(() => {
    const g = __game, L = g.level, F = g.save.flags; g.settings.nightFoes = true;
    for (const e of L.entities) if (e.enemy) { e.alive = false; e.remove = true; } step(2, 1 / 60);
    tp(40, 2, 0); step(2, 1 / 60);
    const R0 = Math.random; Math.random = () => 0.1;
    const count = () => [L.entities.filter((e) => e.nightSkeleton && e.alive && !e.mage).length, L.entities.filter((e) => e.mage && e.alive).length];
    F.ch2 = false; for (let i = 0; i < 4; i++) { L.nightT = 0; L.updateNightFoes(1 / 60, 1); }
    const before = count();
    for (const e of L.entities) if (e.enemy) { e.alive = false; e.remove = true; } step(2, 1 / 60);
    F.ch2 = true; for (let i = 0; i < 4; i++) { L.nightT = 0; L.updateNightFoes(1 / 60, 1); }
    Math.random = R0;
    const after = count(), m = L.entities.find((e) => e.mage && e.alive);
    const dist = m ? +Math.hypot(m.pos.x - g.player.pos.x, m.pos.z - g.player.pos.z).toFixed(1) : -1;
    L.sky.time = 0.4; step(200, 1 / 60);
    return [before, after, dist, m ? m.state : null, m ? !!m.remove : null];
  });
  ok('prima del capitolo 2 nessuno stregone', r8[0][1] === 0 && r8[0][0] >= 1, r8[0]);
  ok('dal capitolo 2 al massimo uno, e più lontano', r8[1][1] === 1 && r8[2] >= 11, [r8[1], r8[2]]);
  ok('all\'alba sprofonda come gli altri scheletri', r8[3] === 'sink' || r8[4] === true, r8.slice(3));

  // 8. bestiary and Tomas
  const r9 = await E(async () => {
    const g = __game, F = g.save.flags; const said = [];
    const say0 = g.say, ch0 = g.choose; g.choose = async () => 1; g.say = async (lines) => { for (const l of lines) said.push(l.s + ': ' + l.t); };
    F.tomasMage = false; await g.story.tomas(null); const first = said.slice(); said.length = 0; await g.story.tomas(null); const second = said.slice();
    g.say = say0; g.choose = ch0;
    g.pause(); g.ui.openPauseTab('beast'); step(2, 1 / 60); const el = document.getElementById('p-beast'); const html = el.innerHTML; g.resume(); step(2, 1 / 60);
    const img = await new Promise((res) => { const i = new Image(); i.onload = () => res(i.naturalWidth); i.onerror = () => res(0); i.src = 'assets/beasts/stregone.webp'; });
    return [first, second, /Scheletro Stregone/.test(html), /su \d\d/.test(html), img];
  });
  ok('Tomas avverte una volta dello stregone', r9[0].length === 2 && /bastone/.test(r9[0][0]) && !/bastone/.test(r9[1].join(' ')), [r9[0], r9[1]]);
  ok('scheda nel bestiario con ritratto', r9[2] && r9[3] && r9[4] > 0, r9.slice(2));

  const errs = logs.filter((l) => /error|Error/.test(l) && !/GPU stall|favicon/.test(l));
  ok('nessun errore', errs.length === 0, errs.slice(0, 3));
  console.log(res.join('\n'));
  const fails = res.filter((l) => l.startsWith('FAIL')).length; console.log(fails ? `FALLITI ${fails}` : 'TUTTO OK');
  await b.close(); process.exit(fails ? 1 : 0);
})();
