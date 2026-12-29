// in-page helpers appended to h.js usage
module.exports = async (p) => p.evaluate(() => {
  const g = window.__game;
  const SONG = { 'Canto del Risveglio': [0, 2, 3, 4, 3, 1], 'Canto del Sole': [4, 3, 1, 0, 1, 2], 'Canto della Brezza': [2, 4, 2, 1, 3, 0], 'Canto del Galoppo': [3, 4, 3, 4, 2, 1], 'Canto delle Maree': [0, 1, 3, 4, 1, 0], 'Canto della Valle': [0, 2, 4, 3, 1, 2, 3, 4] };
  window.autoUntil = async (cond, maxIter = 400) => {
    let noteI = 0;
    for (let i = 0; i < maxIter; i++) {
      if (cond()) return i;
      const msg = document.getElementById('flutemsg').textContent;
      const title = document.getElementById('flutetitle').textContent;
      const keys = [];
      if (msg.startsWith('Ora tocca') && SONG[title]) { keys.push('Digit' + (SONG[title][noteI % SONG[title].length] + 1)); noteI++; }
      else { noteI = 0; if (i % 2 === 0 && (g.mode === 'dialog' || g.ui.dlgResolve || g.ui.choiceResolve)) keys.push('KeyE'); }
      step(2, 1 / 20); step(1, 1 / 30, keys);
      await tick(40);
    }
    return -1;
  };
  if (g.giornata) g.giornata.off = true; // the villagers stay where the older tests look for them (tgiornata turns this off)
  window.tp = (x, z, yaw = 0) => { const y = g.level.collision.heightAt(x, z, 50); g.player.setPos(x, y, z, yaw); g.camRig.snapBehind(g.player); g.camRig.pivot.set(x, y + 1.5, z); };
  window.st = () => [g.mode, g.player.state, g.level.name, g.player.pos.toArray().map((v) => +v.toFixed(1)), g.save.hp, g.save.objective];
});
