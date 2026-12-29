// Flute of the Wind: note input, melody detection and teaching.
export const SONGS = {
  awake: { name: 'Canto del Risveglio', notes: [0, 2, 3, 4, 3, 1], color: '#7fe8ff', desc: 'Risveglia ciò che dorme: sigilli antichi e radici sopite.' },
  sun: { name: 'Canto del Sole', notes: [4, 3, 1, 0, 1, 2], color: '#ffd166', desc: 'Fa scorrere il tempo fino all\'alba o al tramonto.' },
  breeze: { name: 'Canto della Brezza', notes: [2, 4, 2, 1, 3, 0], color: '#a8f0c8', desc: 'Chiama il vento buono: apre la Porta dei Venti e rimette in moto ciò che gira.' },
  tide: { name: 'Canto delle Maree', notes: [0, 1, 3, 4, 1, 0], color: '#7ff0ea', desc: 'Il mare lo ascolta: fa salire e scendere la marea.' },
  snow: { name: 'Canto della Neve', notes: [3, 1, 4, 2, 0, 3], color: '#cfe8ff', desc: 'Chiama l\'inverno sulla valle, e lo rimanda a dormire.' },
  leaves: { name: 'Canto delle Foglie', notes: [4, 2, 0, 3, 2, 1], color: '#ff9a50', desc: 'Accende i boschi di rosso e d\'oro, e poi li lascia tornare verdi.' },
  bloom: { name: 'Canto dei Boccioli', notes: [0, 1, 2, 4, 2, 3], color: '#ffa8cc', desc: 'Sveglia i fiori della valle: ciliegi in festa e petali nel vento.' },
  whale: { name: 'Canto del Cielo', notes: [0, 3, 4, 2, 3, 1], color: '#b8d4ff', desc: 'Chiama Zefira, la balena del cielo, ovunque ci sia spazio per lei.' },
  valley: { name: 'Canto della Valle', notes: [0, 2, 4, 3, 1, 2, 3, 4], color: '#fff0c0', desc: 'Quattro strofe, una per ogni Custode. È la voce di tutta la valle.' },
  gallop: { name: 'Canto del Galoppo', notes: [3, 4, 3, 4, 2, 1], color: '#f4e6c8', desc: 'Chiama Nuvola, la cavalla dei prati, ovunque ti trovi all\'aperto.' },
};
export const NOTE_KEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'];
export const NOTE_ALT = ['Numpad1', 'Numpad2', 'Numpad3', 'Numpad4', 'Numpad5'];

export class Flute {
  constructor(game) { this.game = game; this.active = false; this.played = []; this.busy = false; }
  open() {
    const g = this.game;
    if (!g.save.items.flute) { g.ui.toast('Non hai ancora uno strumento.'); return; }
    this.active = true; this.played = []; this.busy = false;
    g.player.state = 'flute'; g.mode = 'flute';
    g.ui.fluteOpen(g.save.songs);
    g.audio.duck(0.15, 9999);
  }
  close() {
    const g = this.game;
    if (!this.active) return;
    this.active = false; g.ui.fluteClose();
    if (g.player.state === 'flute') g.player.state = 'normal';
    if (g.mode === 'flute') g.mode = 'play';
    g.audio.duck(1, 0.01);
  }
  update(dt) {
    const g = this.game, inp = g.input;
    if (!this.active || this.busy) return;
    if (inp.hit('Escape') || inp.hit('KeyF') || inp.mHit(2)) { this.close(); return; }
    for (let i = 0; i < 5; i++) if (inp.hit(NOTE_KEYS[i]) || inp.hit(NOTE_ALT[i])) this.note(i);
  }
  note(i) {
    const g = this.game;
    g.audio.fluteNote(i, 0.55);
    g.ui.fluteNote(i);
    this.played.push(i); if (this.played.length > 8) this.played.shift();
    const p = g.player.pos;
    g.particles.emit({ x: p.x, y: p.y + 1.7, z: p.z, count: 3, spread: 0.2, vy: 1, velSpread: 0.4, color: ['#ff9090', '#ffd070', '#90ff90', '#80d0ff', '#d090ff'][i], size: 0.2, size1: 0, life: 1 });
    for (const [id, s] of Object.entries(SONGS)) {
      if (!g.save.songs[id]) continue;
      const n = s.notes.length;
      if (this.played.length >= n && this.played.slice(-n).every((v, k) => v === s.notes[k])) { this.success(id); break; }
    }
  }
  async success(id) {
    const g = this.game; const s = SONGS[id];
    this.busy = true;
    await wait(400);
    g.ui.fluteSong(s.name, s.color);
    const d = g.audio.melody(s.notes, 0.42);
    g.ui.fluteReplay(s.notes, 420);
    const p = g.player.pos;
    for (let k = 0; k < 8; k++) setTimeout(() => g.particles.ring(p.x, p.y + 0.3, p.z, s.color, 2 + k * 0.3, 30), k * 300);
    await wait(d * 1000 + 600);
    // paused (or put away) during the jingle: the song's effect would play out under the pause menu, so it is dropped
    if (!this.active || g.mode !== 'flute') { this.busy = false; return; }
    this.close();
    g.onSong(id);
  }
  // Teacher plays the song, then the player repeats it until correct.
  async teach(id, teacher) {
    const g = this.game; const s = SONGS[id];
    g.mode = 'cutscene'; g.player.state = 'flute';
    g.ui.fluteOpen(g.save.songs, { teaching: s.name });
    g.audio.duck(0.15, 9999);
    let missed = false;
    for (;;) {
      g.ui.fluteMessage(`${teacher} suona il ${s.name}…`);
      await wait(500);
      const d = g.audio.melody(s.notes, 0.55, false);
      g.ui.fluteReplay(s.notes, 550, true);
      await wait(d * 1000 + 700);
      g.ui.fluteMessage(g.gamepad?.active ? 'Ora tocca a te: ripeti la melodia con il controller.' : 'Ora tocca a te: ripeti la melodia con i tasti 1–5.');
      // the melody stays on the staff, faint, and fills up note by note; after a mistake the right key lights up
      g.ui.fluteGhost(s.notes);
      if (missed) g.ui.fluteNext(s.notes[0]);
      const ok = await this.listen(s.notes, missed);
      g.ui.fluteNext(null);
      if (ok) break;
      missed = true;
      g.audio.play('error');
      g.ui.fluteMessage('Non proprio… ascolta di nuovo: questa volta il tasto giusto si illumina.');
      await wait(1200);
    }
    g.save.songs[id] = true;
    g.ui.fluteMessage('');
    g.ui.fluteSong(s.name, s.color);
    await wait(300);
    const d = g.audio.melody(s.notes, 0.42);
    g.ui.fluteReplay(s.notes, 420);
    await wait(d * 1000 + 200);
    g.audio.play('fanfare');
    await wait(1800);
    g.ui.fluteClose(); g.audio.duck(1, 0.01);
    g.player.state = 'normal'; g.mode = 'play';
    await g.say([{ s: '', t: `Hai imparato il ${s.name}!\n${s.desc}` }]);
  }
  // the player's turn in a lesson: notes come from the keys, the pad (gamepad.js) or the touch buttons (touch.js)
  listen(target, guide) {
    const g = this.game;
    this.listening = true;
    return new Promise((res0) => {
      const res = (v) => { this.listening = false; res0(v); };
      const got = [];
      const tick = () => {
        for (let i = 0; i < 5; i++) if (g.input.pressed.has(NOTE_KEYS[i]) || g.input.pressed.has(NOTE_ALT[i])) {
          g.audio.fluteNote(i, 0.5); g.ui.fluteNote(i, got.length < target.length && target[got.length] === i ? 'ok' : 'bad');
          const p = g.player.pos;
          g.particles.emit({ x: p.x, y: p.y + 1.7, z: p.z, count: 3, spread: 0.2, vy: 1, velSpread: 0.4, color: ['#ff9090', '#ffd070', '#90ff90', '#80d0ff', '#d090ff'][i], size: 0.2, size1: 0, life: 1 });
          if (target[got.length] !== i) { g.removeTicker(tick); res(false); return; }
          got.push(i);
          if (guide) g.ui.fluteNext(got.length < target.length ? target[got.length] : null);
          if (got.length === target.length) { g.removeTicker(tick); setTimeout(() => res(true), 450); return; }
        }
      };
      g.addTicker(tick);
    });
  }
}
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
