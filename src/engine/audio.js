// Procedural audio: synthesized SFX + sequenced music with reverb.
const NOTE_IDX = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export function midi(name) {
  if (typeof name === 'number') return name;
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(name);
  if (!m) return 60;
  let n = NOTE_IDX[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return n + (parseInt(m[3]) + 1) * 12;
}
export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// "D5:1 E5:.5 r:1" -> [{t, n, d}]
export function seq(str) {
  const out = [];
  let t = 0;
  for (const tok of str.trim().split(/\s+/)) {
    const [n, d] = tok.split(':');
    const dur = parseFloat(d);
    if (n !== 'r') out.push({ t, n: n.split('+').map(midi), d: dur });
    t += dur;
  }
  return { ev: out, len: t };
}
const CHORD_Q = { '': [0, 4, 7], m: [0, 3, 7], sus2: [0, 2, 7], sus4: [0, 5, 7], '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], dim: [0, 3, 6], add9: [0, 4, 7, 14] };
function chord(name) {
  const m = /^([A-G][#b]?)(.*)$/.exec(name);
  let root = NOTE_IDX[m[1][0]] + (m[1][1] === '#' ? 1 : m[1][1] === 'b' ? -1 : 0);
  const q = CHORD_Q[m[2]] || CHORD_Q[''];
  const r = 48 + ((root + 12) % 12);
  return { root: r, notes: q.map((i) => r + i) };
}
function chords(str) {
  const out = []; let t = 0;
  for (const tok of str.trim().split(/\s+/)) {
    const [n, d] = tok.split(':'); const dur = parseFloat(d);
    out.push({ t, c: chord(n), d: dur }); t += dur;
  }
  return { ev: out, len: t };
}

export const TRACKS = {
  title: {
    bpm: 72, bar: 4,
    chords: 'Bm:4 G:4 D:4 A:4 Bm:4 G:4 Em:4 A:4',
    lead: 'F#5:2 D5:1 E5:1 F#5:1.5 G5:.5 A5:2 F#5:1 E5:1 D5:1 A4:1 B4:1 C#5:1 E5:2 F#5:2 B5:1 A5:1 G5:1.5 F#5:.5 E5:2 D5:1 E5:1 G5:1 F#5:1 E5:2 C#5:2',
    leadInst: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: null,
  },
  field: {
    bpm: 100, bar: 4,
    chords: 'G:4 C:4 Em:4 D:4 G:4 C:4 Am:4 D:4 Em:4 C:4 G:4 D:4 Em:4 C:4 D:4 D:4',
    lead: 'D5:1 G5:1 B5:1.5 A5:.5 G5:1 E5:1 C5:2 B4:1 E5:1 G5:1.5 F#5:.5 A5:3 r:1 B5:1 A5:.5 G5:.5 D5:1 G5:1 E5:1.5 F#5:.5 G5:1 C6:1 B5:1 A5:1 G5:1 E5:1 F#5:2 D5:2 G5:2 F#5:1 E5:1 E5:1 G5:1 C6:2 B5:1.5 A5:.5 G5:1 D5:1 F#5:1 A5:1 D6:2 E6:1 D6:1 B5:2 C6:1 B5:1 G5:2 A5:1 B5:1 A5:1 F#5:1 A5:2 r:2',
    leadInst: 'flute', pad: 'pad', arp: [0, 1, 2, 3, 2, 1, 0, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  night: {
    bpm: 76, bar: 4,
    chords: 'Em:4 C:4 G:4 D:4 Em:4 C:4 Am:4 B:4',
    lead: 'B5:2 G5:1 E5:1 E5:2 G5:1 C6:1 B5:3 A5:1 F#5:4 G5:1 A5:1 B5:2 E6:2 C6:1 B5:1 A5:2 C6:1 A5:1 D#5:4',
    leadInst: 'bell', pad: 'pad', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long', drums: null,
  },
  village: {
    bpm: 132, bar: 3,
    chords: 'F:3 C:3 Dm:3 Bb:3 F:3 C:3 Bb:3 C:3 Dm:3 Bb:3 F:3 C:3 Dm:3 Bb:3 C:3 F:3',
    lead: 'A5:2 C6:1 G5:2 E5:1 F5:1 A5:1 D6:1 C6:2 Bb5:1 A5:1 G5:1 F5:1 E5:1 G5:1 C6:1 D6:1.5 C6:.5 A5:1 G5:3 F5:1 E5:1 D5:1 F5:2 D5:1 C5:1 F5:1 A5:1 G5:3 A5:1 Bb5:1 A5:1 F5:2 D6:1 C6:1 Bb5:1 G5:1 F5:3',
    leadInst: 'flute', pad: null, arp: null, waltz: true, bass: 'waltz', drums: 'waltz',
  },
  forest: {
    bpm: 84, bar: 4,
    chords: 'Dm:4 G:4 Dm:4 C:4 Bbmaj7:4 C:4 Dm:4 Dm:4',
    lead: 'D5:1.5 E5:.5 F5:1 A5:1 B5:2 A5:2 F5:1 E5:1 D5:2 E5:1 G5:1 C5:2 D5:2 F5:1 A5:1 G5:3 E5:1 F5:1 D5:1 A4:2 r:4',
    leadInst: 'bell', pad: 'pad', arp: [0, 2, 1, 2, 0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'long', drums: 'tribal',
  },
  dungeon: {
    bpm: 66, bar: 4,
    chords: 'Dm:4 Dm:4 Bb:4 A:4 Dm:4 Dm:4 Bb:4 A:4',
    lead: 'A5:3 F5:1 E5:2 D5:2 F5:3 D5:1 C#5:4 D6:2 A5:2 Bb5:2 A5:2 G5:2 F5:2 E5:2 C#5:2',
    leadInst: 'bell', pad: 'dark', arp: [0, 2, 1, 0], arpInst: 'harp', arpRate: 1, bass: 'drone', drums: 'pulse',
  },
  // chapter 2: the Wind Temple (airy, mysterious, in three) and the Cliffs of Wind (open, climbing)
  wind: {
    bpm: 96, bar: 3,
    chords: 'Am:3 Bm:3 C:3 D:3 Am:3 Bm:3 Em:3 Em:3 F:3 G:3 Am:3 Em:3 F:3 G:3 Esus4:3 E:3',
    lead: 'E5:1.5 A5:.5 B5:1 D6:2 B5:1 C6:1.5 B5:.5 G5:1 A5:3 E5:1 A5:1 C6:1 B5:1.5 A5:.5 F#5:1 G5:3 r:3 A5:1.5 C6:.5 F6:1 E6:1.5 D6:.5 B5:1 C6:1 B5:1 A5:1 G5:2 E5:1 F5:1 A5:1 C6:1 B5:1.5 D6:.5 G6:1 E6:3 G#5:3',
    leadInst: 'bell', pad: 'pad', arp: [0, 1, 2, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'pulse',
  },
  cliffs: {
    bpm: 108, bar: 4,
    chords: 'D:4 C:4 G:4 D:4 D:4 C:4 Em:4 A:4 Bm:4 G:4 D:4 A:4 Bm:4 G:4 Asus4:2 A:2 D:4',
    lead: 'A5:1 D6:1 F#6:1.5 E6:.5 E6:1 C6:1 G5:2 B5:1.5 A5:.5 G5:1 D6:1 A5:4 F#5:1 A5:1 D6:1 E6:1 G6:2 E6:1 C6:1 B5:1.5 G5:.5 E5:2 C#6:2 A5:2 D6:1.5 C#6:.5 B5:1 F#5:1 G5:1 B5:1 D6:2 F#6:1.5 E6:.5 D6:1 A5:1 E6:3 r:1 B5:1 D6:1 F#6:2 G6:1.5 F#6:.5 E6:1 D6:1 E6:2 C#6:2 D6:4',
    leadInst: 'flute', pad: 'strings', arp: [0, 2, 1, 3], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  boss: {
    bpm: 152, bar: 4,
    chords: 'Em:4 C:4 D:4 B:4 Em:4 C:4 D:4 B:4',
    lead: 'E5:1 G5:1 B5:1 A5:.5 G5:.5 E5:2 C5:2 D5:1 F#5:1 A5:1 G5:.5 F#5:.5 D#5:2 B4:2 G5:1 B5:1 E6:2 D6:1 C6:1 B5:1 A5:1 A5:1 D6:1 C6:.5 B5:.5 A5:1 B5:2 D#5:2',
    leadInst: 'brass', pad: 'strings', arp: null, bass: 'ostinato', drums: 'battle',
  },
  // the race of the meadows
  // slow swells in 6/8: a harp that comes and goes like the sea, a low pad and a bell far away
  tide: {
    bpm: 84, bar: 3,
    chords: 'Dm:3 Dm:3 A#:3 C:3 Dm:3 F:3 Gm:3 A:3 A#:3 F:3 C:3 Dm:3 Gm:3 Dm:3 A:3 A:3',
    lead: 'D5:2 F5:1 A5:3 G5:1.5 F5:.5 D5:1 E5:3 F5:2 A5:1 C6:2 A5:1 A#5:1.5 A5:.5 G5:1 E5:3 D6:2 A#5:1 C6:1.5 A5:.5 F5:1 G5:2 E5:1 F5:3 r:1 G5:1 A#5:1 A5:2 F5:1 E5:1.5 F5:.5 G5:1 C#5:3',
    leadInst: 'bell', pad: 'strings', arp: [0, 1, 2, 3, 4, 3], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'none',
  },
  // the Song of the Valley: every verse that comes home adds its instruments (see valleyK in layerOn)
  valley: {
    bpm: 88, bar: 4,
    chords: 'D:4 G:4 Bm:4 A:4 D:4 G:4 Em:4 A:4 G:4 D:4 Bm:4 F#m:4 G:4 Em:4 Asus4:4 D:4',
    lead: 'D5:1 G5:1 C6:1.5 A5:.5 B5:1 G5:1 D5:2 F#5:1 B5:1 D6:1.5 C#6:.5 A5:3 r:1 D5:1 G5:1 C6:1.5 A5:.5 B5:1 D6:1 G6:2 E6:1.5 D6:.5 B5:1 G5:1 E6:3 r:1 B5:1 D6:1 G6:1.5 F#6:.5 F#6:1 D6:1 A5:2 D6:1 C#6:1 B5:1 F#5:1 A5:3 r:1 G5:1 B5:1 D6:1 E6:1 G6:1.5 F#6:.5 E6:1 B5:1 D6:1 E6:1 C#6:1 A5:1 D6:3 r:1',
    leadInst: 'flute', pad: 'strings', arp: [0, 1, 2, 3, 4, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'soft', counter: 'bell',
  },
  // the hall between two notes: one low chord, one drop at a time
  // the lullaby of Marena, slow and wide, as heard through water
  marena: { bpm: 60, bar: 4, chords: 'C:4 G:4 Am:4 F:4 C:4 Em:4 F:4 G:4 Am:4 Em:4 F:4 C:4 Dm:4 Am:4 F:4 G:4', lead: 'E5:1 A5:1 G5:1 D5:1 C5:3 r:1 E5:1 A5:1 G5:1 D5:1 E5:3 r:1 E5:1 A5:1 G5:1 D5:1 C5:2 D5:2 F5:1 E5:1 D5:1 C5:1 D5:3 r:1 C6:2 A5:2 G5:3 r:1 A5:1 G5:1 F5:1 E5:1 E5:3 r:1 F5:1 A5:1 G5:1 F5:1 E5:2 C5:2 A5:1 G5:1 E5:1 C5:1 D5:3 r:1', leadInst: 'bell', pad: 'pad', arp: [0, 2, 1, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: null },
  hush: { bpm: 50, bar: 4, chords: 'Dm:8 Bb:8 Gm:8 A:8', lead: 'A5:1 r:7 F5:1 r:7 D5:1 r:7 E5:1 r:7', leadInst: 'bell', pad: 'dark', arp: null, bass: 'drone', drums: null },
  // the fight with it: a march that keeps losing its melody
  silence: {
    bpm: 138, bar: 4,
    chords: 'Dm:4 Dm:4 Bb:4 A:4 Dm:4 F:4 Gm:4 A:4 Bb:4 C:4 Dm:4 Dm:4 Gm:4 Bb:4 A:4 A:4',
    lead: 'D5:1.5 F5:.5 A5:2 r:4 A#5:1.5 A5:.5 F5:2 E5:1 C#5:1 r:2 D5:1 E5:1 F5:1 A5:1 C6:2 A5:2 A#5:1 G5:1 D6:2 C#6:4 D6:1.5 A#5:.5 F5:2 E6:1.5 C6:.5 G5:2 F6:3 E6:1 D6:4 A#5:1 D6:1 G6:2 F6:1 D6:1 A#5:2 E6:2 C#6:2 A5:4',
    leadInst: 'strings', altInst: 'brass', pad: 'dark', arp: [0, 2, 4, 2], arpInst: 'harp', arpRate: 0.5, bass: 'ostinato', drums: 'battle',
  },
  // the mountain that sleeps: a slow low walk, a bell like a drop on iron, hope that comes up at the end
  ember: {
    bpm: 76, bar: 4,
    chords: 'Am:4 F:4 Dm:4 E:4 Am:4 F:4 G:4 E:4 C:4 G:4 F:4 Am:4 Dm:4 F:4 E:4 Am:4',
    lead: 'A4:1.5 C5:.5 E5:2 F5:1.5 E5:.5 C5:2 D5:1.5 E5:.5 F5:1 A5:1 G#5:3 r:1 A5:1.5 G5:.5 E5:1 C5:1 F5:2 A5:1 C6:1 B5:1.5 A5:.5 G5:1 D5:1 E5:3 r:1 E5:1 G5:1 C6:2 B5:1.5 G5:.5 D5:2 A5:1 C6:1 F5:1 A5:1 E5:3 r:1 D5:1 F5:1 A5:1 G5:1 F5:1.5 E5:.5 C5:1 D5:1 E5:2 G#5:2 A5:3 r:1',
    leadInst: 'bell', pad: 'strings', arp: [0, 2, 1, 3, 2, 4, 3, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'none',
  },
  race: {
    bpm: 166, bar: 4,
    chords: 'A:4 G:4 D:4 A:4 A:4 G:4 D:4 E:4 F#m:4 D:4 A:4 E:4 F#m:4 D:4 E:4 E:4',
    lead: 'E5:1 A5:.5 B5:.5 C#6:1 A5:1 B5:1 D6:.5 B5:.5 G5:2 A5:1 F#5:.5 A5:.5 D6:1 C#6:.5 B5:.5 C#6:3 E5:1 A5:.5 B5:.5 C#6:.5 D6:.5 E6:2 D6:1 B5:.5 G5:.5 B5:2 A5:.5 B5:.5 A5:.5 F#5:.5 D5:1 F#5:1 G#5:2 B5:2 C#6:1.5 A5:.5 F#5:1 A5:1 B5:1 A5:.5 F#5:.5 D6:2 C#6:1 E6:1 C#6:.5 B5:.5 A5:1 B5:3 r:1 F#6:1.5 E6:.5 C#6:1 A5:1 D6:1 F#6:.5 E6:.5 D6:1 B5:1 E6:1 D6:.5 C#6:.5 B5:1 G#5:1 B5:2 E6:2',
    leadInst: 'flute', pad: 'strings', arp: [0, 2, 1, 2, 3, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'ostinato', drums: 'battle',
  },
  // the Festival of Lanterns: a reel for flute, plucked strings and drums (the dance follows its melody)
  festa: {
    bpm: 116, bar: 4,
    chords: 'D:4 G:4 D:4 A:4 D:4 G:4 A:4 D:4 Bm:4 F#m:4 G:4 D:4 Bm:4 G:4 A:4 D:4',
    lead: 'A5:.5 F#5:.5 A5:1 D6:1 A5:1 B5:1 G5:.5 B5:.5 D6:1 B5:1 A5:1 F#5:1 A5:.5 G5:.5 F#5:1 E5:1 A5:1 C#6:2 D6:1 A5:1 F#5:1 A5:1 G5:.5 A5:.5 B5:1 D6:1 G6:1 F#6:1 E6:1 C#6:1 A5:1 D6:2 r:1 A5:1 B5:1 D6:1 F#6:1 D6:1 C#6:1 A5:1 F#5:2 G5:1 B5:1 D6:.5 C#6:.5 B5:1 A5:1 D6:1 A5:2 F#6:1 E6:.5 D6:.5 B5:1 D6:1 E6:1 D6:1 B5:1 G5:1 A5:1 C#6:1 E6:1 C#6:1 D6:2 D6:1 r:1',
    leadInst: 'flute', pad: null, arp: [0, 2, 1, 2, 3, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'festa',
  },
  // flying: long lines over a running harp
  sky: {
    bpm: 126, bar: 4,
    chords: 'D:4 A:4 Bm:4 G:4 D:4 A:4 G:4 A:4 Bm:4 G:4 D:4 A:4 Em:4 G:4 A:4 A:4',
    lead: 'F#5:2 A5:1 D6:1 C#6:3 A5:1 B5:2 D6:1 F#6:1 G6:4 F#6:2 D6:1 A5:1 C#6:2 E6:2 D6:1.5 B5:.5 G5:1 B5:1 A5:4 B5:1 D6:1 F#6:2 G6:1.5 F#6:.5 D6:2 A5:1 D6:1 F#6:1 A6:1 E6:4 G6:1 F#6:1 E6:1 B5:1 D6:1.5 C#6:.5 B5:1 G5:1 A5:2 C#6:1 E6:1 A6:3 r:1',
    leadInst: 'strings', pad: 'pad', arp: [0, 1, 2, 3, 4, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'none',
  },
  // the Tower of Echoes: a chase on low strings, that every phrase answers one step higher
  torre: {
    bpm: 140, bar: 4,
    chords: 'Em:4 Em:4 C:4 D:4 Em:4 G:4 Am:4 B:4 C:4 D:4 G:4 Em:4 Am:4 C:4 B:4 B:4',
    lead: 'E5:1.5 G5:.5 B5:1 E5:1 r:2 F#5:1 G5:1 C6:1.5 B5:.5 G5:2 A5:1 F#5:1 D5:2 E5:1.5 G5:.5 B5:1 D6:1 E6:2 D6:1 B5:1 C6:1.5 A5:.5 E5:1 A5:1 F#5:3 r:1 G5:1 C6:1 E6:2 F#6:1.5 E6:.5 D6:1 A5:1 B5:1 D6:1 G6:2 E6:3 r:1 C6:1 E6:1 A6:1.5 G6:.5 E6:1 G6:1 C6:2 D#6:1.5 F#6:.5 B5:2 B5:1 D#6:1 F#6:2',
    leadInst: 'strings', altInst: 'brass', pad: 'dark', arp: [0, 2, 4, 2, 3, 2, 4, 2], arpInst: 'harp', arpRate: 0.5, bass: 'ostinato', drums: 'battle',
  },
  // the mine: iron wheels, a tune that runs and never looks back
  miniera: {
    bpm: 166, bar: 4,
    chords: 'Am:4 Am:4 F:4 G:4 Am:4 Am:4 F:4 E:4 C:4 G:4 Am:4 F:4 Dm:4 Am:4 E:4 E:4',
    lead: 'A4:.5 C5:.5 E5:1 D5:.5 C5:.5 A4:1 A4:.5 C5:.5 E5:1 G5:1 E5:1 F5:1.5 E5:.5 D5:1 C5:1 B4:1 D5:1 G5:1 B4:1 A4:.5 C5:.5 E5:1 D5:.5 C5:.5 A4:1 E5:.5 A5:.5 C6:1 B5:1 A5:1 F5:1.5 A5:.5 G5:1 F5:1 E5:3 r:1 G5:1 E5:.5 G5:.5 C6:2 B5:1 G5:.5 B5:.5 D6:2 C6:1 B5:.5 A5:.5 E5:1 A5:1 A5:1.5 G5:.5 F5:1 A5:1 D5:.5 F5:.5 A5:1 D6:1 C6:1 B5:.5 C6:.5 A5:1 E5:2 G#5:1 B5:1 E6:1 D6:1 E5:3 r:1',
    leadInst: 'strings', altInst: 'brass', pad: 'dark', arp: [0, 2, 1, 2, 3, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'ostinato', drums: 'festa',
  },
  // the open sea: a jig in six, with the wind behind it
  mare: {
    bpm: 138, bar: 3,
    chords: 'D:3 D:3 G:3 D:3 Bm:3 G:3 A:3 A:3 D:3 D:3 G:3 D:3 Em:3 G:3 A:3 D:3 G:3 G:3 D:3 Bm:3 Em:3 G:3 A:3 A:3 Bm:3 G:3 D:3 A:3 G:3 A:3 D:3 D:3',
    lead: 'D5:1 F#5:.5 A5:1 F#5:.5 D6:2 A5:1 B5:1 D6:.5 B5:1 G5:.5 A5:3 B5:1 A5:.5 F#5:1 D5:.5 G5:1.5 B5:1.5 A5:3 r:1 A5:1 B5:1 D6:1 C#6:.5 D6:1 A5:.5 F#5:2 A5:1 B5:1 D6:.5 G6:1 D6:.5 F#6:3 G6:1 F#6:.5 E6:1 D6:.5 B5:1.5 D6:1.5 C#6:1 B5:.5 A5:1 C#6:.5 D6:3 G6:2 F#6:1 G6:1 D6:.5 B5:1 G5:.5 A5:2 D6:1 F#6:3 E6:1.5 G6:1.5 D6:1 B5:.5 G5:1 B5:.5 A5:2 B5:.5 C#6:.5 E6:3 F#6:1 D6:.5 B5:1 F#5:.5 G5:1.5 B5:1.5 A5:1 D6:.5 F#6:1 A6:.5 E6:3 D6:1 B5:.5 G5:1 D6:.5 C#6:1 A5:.5 E5:1 A5:.5 D6:3 r:3',
    leadInst: 'flute', pad: 'strings', arp: [0, 2, 1, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'none',
  },
  // winter over the valley: a slow waltz of bells
  snow: {
    bpm: 92, bar: 3,
    chords: 'G:3 Em:3 C:3 D:3 G:3 Bm:3 C:3 D:3 Em:3 Bm:3 C:3 G:3 Am:3 C:3 D:3 G:3',
    lead: 'B5:1 D6:1 G6:1 F#6:2 E6:1 E6:1 C6:1 G5:1 A5:3 B5:1 D6:1 G6:1 F#6:1.5 E6:.5 D6:1 E6:2 C6:1 D6:3 G6:1 F#6:1 E6:1 D6:2 B5:1 C6:1 E6:1 G6:1 D6:3 E6:1 C6:1 A5:1 G5:1 C6:1 E6:1 D6:1.5 C6:.5 A5:1 G5:3',
    leadInst: 'bell', pad: 'strings', arp: [0, 1, 2, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'none',
  },
  // red woods: a slow turn in the minor, as leaves come down
  autumn: {
    bpm: 84, bar: 3,
    chords: 'Em:3 C:3 G:3 D:3 Em:3 C:3 Am:3 B:3 C:3 D:3 G:3 Em:3 Am:3 B:3 Em:3 Em:3',
    lead: 'B5:1.5 A5:.5 G5:1 E5:2 G5:1 D5:1 G5:1 B5:1 A5:3 G5:1.5 F#5:.5 E5:1 G5:2 C6:1 B5:1 A5:1 E5:1 F#5:3 G5:1 C6:1 E6:1 D6:1.5 C6:.5 A5:1 B5:2 G5:1 E5:3 C6:1 B5:1 A5:1 F#5:1 A5:1 D#5:1 E5:3 r:3',
    leadInst: 'flute', pad: 'strings', arp: [0, 2, 1, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'none',
  },
  // everything in flower: a light skip, high and clear
  spring: {
    bpm: 112, bar: 3,
    chords: 'D:3 G:3 D:3 A:3 Bm:3 G:3 Em:3 A:3 D:3 F#m:3 G:3 D:3 Em:3 A:3 D:3 D:3',
    lead: 'F#5:1 A5:1 D6:1 B5:1.5 A5:.5 G5:1 F#5:1 A5:1 D6:1 E6:3 D6:1 C#6:1 B5:1 D6:1.5 B5:.5 G5:1 E5:1 G5:1 B5:1 A5:3 D6:1 F#6:1 A6:1 F#6:1.5 E6:.5 C#6:1 D6:1 B5:1 G5:1 A5:3 G5:1 B5:1 E6:1 C#6:1 E6:1 A5:1 D6:3 r:3',
    leadInst: 'flute', pad: 'strings', arp: [0, 1, 2, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'none',
  },
  // the Sea of Sand: a long, winding tune over a drone, with hands on a drum
  deserto: {
    bpm: 92, bar: 4,
    chords: 'D:4 D:4 D#:4 D:4 D:4 Cm:4 D#:4 D:4 Gm:4 Gm:4 D#:4 D:4 Cm:4 D#:4 D:4 D:4',
    lead: 'D5:1.5 D#5:.5 F#5:1 G5:1 A5:2 G5:.5 F#5:.5 D#5:1 G5:1 F#5:.5 D#5:.5 D5:1 D#5:1 D5:3 r:1 A5:1 A#5:.5 A5:.5 G5:1 F#5:1 G5:1.5 F#5:.5 D#5:1 C5:1 D#5:1 F#5:.5 G5:.5 F#5:.5 D#5:.5 D5:1 D5:3 r:1 D6:1.5 C6:.5 A#5:1 A5:1 A#5:1 A5:.5 G5:.5 A5:1 D5:1 G5:1.5 A5:.5 A#5:.5 A5:.5 G5:1 F#5:1.5 G5:.5 A5:2 C6:1 A#5:.5 A5:.5 G5:1 D#5:1 G5:1 F#5:.5 D#5:.5 F#5:1 D#5:1 D5:4 r:4',
    leadInst: 'flute', pad: 'dark', arp: [0, 2, 1, 2, 3, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'long', drums: 'soft',
  },
  // the Kingdom in the Grass: a small march on plucked strings, for very small feet
  erba: {
    bpm: 118, bar: 4,
    chords: 'G:4 C:4 G:4 D:4 Em:4 C:4 Am:4 D:4 G:4 Bm:4 C:4 G:4 Am:4 D:4 G:4 G:4',
    lead: 'D5:.5 r:.5 G5:.5 B5:.5 D6:1 B5:1 C6:.5 B5:.5 A5:.5 G5:.5 E5:2 D5:.5 r:.5 G5:.5 B5:.5 D6:1 G6:1 F#6:.5 E6:.5 D6:.5 C#6:.5 D6:2 E6:.5 r:.5 E6:.5 D6:.5 B5:1 G5:1 C6:.5 r:.5 C6:.5 B5:.5 G5:1 E5:1 A5:.5 B5:.5 C6:.5 E6:.5 D6:1 C6:1 B5:.5 A5:.5 G5:.5 F#5:.5 A5:2 B5:1.5 C6:.5 D6:1 G5:1 F#5:1.5 G5:.5 B5:2 E6:1 D6:.5 C6:.5 G5:1 C6:1 B5:1 A5:.5 G5:.5 D5:2 C6:.5 r:.5 A5:.5 r:.5 E6:1 C6:1 B5:.5 r:.5 A5:.5 r:.5 F#5:1 A5:1 G5:.5 B5:.5 D6:.5 B5:.5 G5:2 G5:1 r:3',
    leadInst: 'flute', pad: 'strings', arp: [0, 2, 1, 2, 3, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // the Shadow Theatre: a barrel organ on tiptoe, with a bass that sneaks
  // almost nothing, on a white page; and the one who takes even that away
  tela: {
    bpm: 84, bar: 4,
    chords: 'D:4 A:4 Bm:4 G:4 D:4 F#m:4 G:4 A:4 G:4 D:4 Em:4 A:4 Bm:4 G:4 D:2 A:2 D:4',
    lead: 'F#5:2 r:1 A5:1 E5:3 r:1 D5:1 F#5:1 B5:2 A5:3 r:1 F#5:1.5 G5:.5 A5:2 C#6:2 A5:2 B5:1.5 A5:.5 G5:1 D5:1 E5:3 r:1 B5:2 D6:2 A5:3 F#5:1 G5:1 E5:1 B4:1 G5:1 E5:3 r:1 D5:1 F#5:1 B5:1 C#6:1 D6:2 B5:2 A5:1 F#5:1 E5:1 C#5:1 D5:4',
    leadInst: 'pluck', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long',
  },
  dubbio: {
    bpm: 132, bar: 4,
    chords: 'Bm:4 Bm:4 G:4 F#:4 Bm:4 Em:4 G:4 F#:4 Em:4 Bm:4 C#m:4 F#:4 G:4 A:4 Bm:4 F#:4',
    lead: 'B4:1 r:1 D5:.5 C#5:.5 B4:1 F#5:2 r:2 G5:1 F#5:.5 E5:.5 D5:1 B4:1 C#5:3 r:1 B4:1 r:1 D5:.5 C#5:.5 B4:1 G5:2 E5:2 B5:1 A5:.5 G5:.5 F#5:1 D5:1 A#4:3 r:1 E5:1 G5:1 B5:1 G5:1 F#5:2 D5:2 E5:1 C#5:1 G#5:1 E5:1 F#5:3 r:1 G5:1 B5:1 D6:1 B5:1 C#6:2 A5:2 B5:1 F#5:1 D5:1 B4:1 A#4:3 r:1',
    leadInst: 'strings', pad: 'dark', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'ostinato',
  },
  // the Great Organ, in time: a march for pipes that wakes up one voice after the other; the one who is always half a beat late;
  // and the same march once somebody has let him play
  organo: {
    bpm: 116, bar: 4,
    chords: 'Dm:4 Bb:4 F:4 C:4 Dm:4 Gm:4 Bb:2 C:2 A:4 F:4 C:4 Dm:4 Bb:4 Gm:4 Dm:4 Gm:2 A:2 Dm:4',
    lead: 'D5:1 F5:1 A5:1.5 G5:.5 F5:1 D5:1 Bb4:2 C5:1 F5:1 A5:1 C6:1 G5:3 r:1 A5:1 F5:1 D5:1 F5:1 G5:1 Bb5:1 D6:2 D6:1 Bb5:1 C6:1 G5:1 A5:3 r:1 C6:1 A5:1 F5:1 C6:1 Bb5:1 G5:1 E5:2 F5:1 A5:1 D6:1 A5:1 Bb5:1 F5:1 D5:2 Bb5:1 A5:1 G5:1 D5:1 F5:1 E5:1 D5:1 A4:1 G5:1 Bb5:1 A5:1 C#5:1 D5:3 r:1',
    leadInst: 'organ', pad: 'organ', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'ostinato', drums: 'passo',
  },
  contrattempo: {
    bpm: 116, bar: 4,
    chords: 'Dm:4 Dm:4 Gm:4 A:4 Dm:4 Bb:4 Gm:4 A:4 Bb:4 F:4 Gm:4 Dm:4 Eb:4 Bb:4 A:4 A:4',
    lead: 'r:.5 D5:1 D5:1 F5:1 E5:.5 r:.5 D5:1 A4:1 D5:1 r:.5 r:.5 G5:1 G5:1 Bb5:1 A5:.5 r:.5 A5:1 E5:1 C#5:1 r:.5 r:.5 D5:1 F5:1 A5:1 D6:.5 r:.5 D6:1 Bb5:1 F5:1 r:.5 r:.5 G5:1 Bb5:1 D6:1 C6:.5 r:.5 A5:1 C#6:1 E6:1 r:.5 r:.5 D6:1 Bb5:1 F5:1 Bb5:.5 r:.5 C6:1 A5:1 F5:1 r:.5 r:.5 Bb5:1 G5:1 D5:1 G5:.5 r:.5 A5:1 F5:1 D5:1 r:.5 r:.5 G5:1 Bb5:1 Eb6:1 D6:.5 r:.5 Bb5:1 F5:1 D5:1 r:.5 r:.5 A5:1 E5:1 C#5:1 E5:.5 A5:3 r:1',
    leadInst: 'brass', counter: 'organ', pad: 'dark', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'levare', drums: 'levare',
  },
  // the fairground: a music box that has lost its last note; the same waltz with all its lights on; and the one in the box
  giostre: {
    bpm: 96, bar: 3,
    chords: 'Dm:3 Dm:3 A:3 A:3 A:3 A:3 Dm:3 Dm:3 Dm:3 Dm:3 Gm:3 Gm:3 Gm:3 Dm:3 A:3 Dm:3',
    lead: 'A4:1 D5:1 F5:1 A5:2 F5:1 G5:1 E5:1 C#5:1 E5:2 r:1 A4:1 C#5:1 E5:1 G5:2 E5:1 F5:1 D5:1 A4:1 D5:2 r:1 F5:1 A5:1 D6:1 D6:2 A5:1 Bb5:1 G5:1 D5:1 Bb5:2 r:1 G5:1 Bb5:1 D6:1 A5:1 F5:1 D5:1 E5:1 C#5:1 E5:1 r:3',
    leadInst: 'bell', pad: 'dark', arp: [0, 1, 2], arpInst: 'bell', arpRate: 1, bass: 'waltz',
  },
  giostrefesta: {
    bpm: 168, bar: 3,
    chords: 'F:3 F:3 C:3 C:3 C:3 C:3 F:3 F:3 F:3 F:3 Bb:3 Bb:3 Gm:3 F:3 C:3 F:3 Dm:3 Dm:3 Am:3 Am:3 Bb:3 Bb:3 F:3 F:3 Gm:3 Gm:3 F:3 Dm:3 Bb:3 C:3 F:3 F:3',
    lead: 'C5:1 F5:1 A5:1 C6:2 A5:1 Bb5:1 G5:1 E5:1 G5:2 r:1 C5:1 E5:1 G5:1 Bb5:2 G5:1 A5:1 F5:1 C5:1 F5:2 r:1 A5:1 C6:1 F6:1 F6:2 C6:1 D6:1 Bb5:1 F5:1 D6:2 r:1 Bb5:1 D6:1 G5:1 C6:1 A5:1 F5:1 G5:1 E5:1 G5:1 F5:2 r:1 A5:1 F5:1 A5:1 D6:3 C6:1 A5:1 E5:1 C6:3 Bb5:1 F5:1 Bb5:1 D6:3 C6:1 A5:1 F5:1 A5:3 Bb5:1 G5:1 Bb5:1 D6:2 Bb5:1 C6:1 A5:1 F5:1 A5:1 F5:1 D5:1 F5:1 Bb5:1 D6:1 C6:1 G5:1 E5:1 F5:1 A5:1 C6:1 F6:2 r:1',
    leadInst: 'organ', counter: 'flute', pad: 'organ', arp: [0, 1, 2, 3], arpInst: 'bell', arpRate: 0.5, bass: 'waltz', drums: 'waltz',
  },
  // the pumpkin race: a village band that lost its brakes; the kitchen at midnight, on tiptoe and then not; the road of comets
  granpremio: {
    bpm: 172, bar: 4,
    chords: 'G:4 G:4 C:4 G:4 G:4 Em:4 A:4 D:4 G:4 G:4 C:4 Cm:4 G:4 D:4 G:4 G:4 C:4 C:4 G:4 G:4 A:4 A:4 D:4 D:4',
    lead: 'D5:.5 E5:.5 G5:.5 A5:.5 B5:1 G5:1 D5:.5 E5:.5 G5:.5 E5:.5 D5:2 E5:.5 G5:.5 C6:.5 B5:.5 A5:1 G5:1 B5:1.5 A5:.5 G5:2 D5:.5 E5:.5 G5:.5 A5:.5 B5:1 D6:1 E6:1 D6:.5 B5:.5 G5:2 A5:.5 B5:.5 C#6:.5 A5:.5 E5:1 A5:1 D6:3 r:1 D5:.5 E5:.5 G5:.5 A5:.5 B5:1 G5:1 D6:.5 B5:.5 G5:.5 B5:.5 D6:2 E6:.5 D6:.5 C6:.5 A5:.5 G5:1 E5:1 Eb5:1 G5:1 C6:2 B5:1 G5:.5 B5:.5 D6:1 B5:1 A5:1 F#5:1 D5:1 F#5:1 G5:1 B5:.5 G5:.5 D5:1 G5:1 G5:2 r:2 E6:1 C6:1 G5:1 C6:1 E6:.5 D6:.5 C6:.5 D6:.5 E6:2 D6:1 B5:1 G5:1 B5:1 D6:.5 C6:.5 B5:.5 A5:.5 G5:2 C#6:1 A5:1 E5:1 A5:1 C#6:.5 D6:.5 E6:1 C#6:2 D6:1 A5:1 F#5:1 A5:1 D6:1 C6:1 A5:2',
    leadInst: 'pluck', counter: 'brass', pad: 'organ', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'levare', drums: 'levare',
  },
  cucina: {
    bpm: 160, bar: 4,
    chords: 'Am:4 Am:4 Dm:4 Am:4 F:4 Dm:4 E:4 E:4 Am:4 Am:4 Dm:4 Am:4 F:4 E:4 Am:4 Am:4 C:4 G:4 Dm:4 Am:4 F:4 C:4 E:4 E:4',
    lead: 'A4:.5 r:.5 C5:.5 r:.5 E5:.5 D#5:.5 E5:1 A5:.5 r:.5 G#5:.5 r:.5 A5:2 F5:.5 r:.5 D5:.5 r:.5 A5:.5 G5:.5 F5:1 E5:1.5 C5:.5 A4:2 F5:1 A5:1 C6:1 A5:1 D6:.5 C6:.5 A5:.5 F5:.5 D5:2 E5:1 G#5:1 B5:1 D6:1 C6:.5 B5:.5 G#5:1 E5:2 A4:.5 r:.5 C5:.5 r:.5 E5:.5 D#5:.5 E5:1 A5:.5 B5:.5 C6:.5 B5:.5 A5:2 D6:1 A5:1 F5:1 A5:1 C6:1.5 B5:.5 A5:2 A5:.5 C6:.5 F6:1 E6:1 C6:1 B5:1 G#5:1 E5:1 G#5:1 A5:1 E5:1 C5:1 E5:1 A5:2 r:2 G5:1 C6:1 E6:1.5 D6:.5 D6:1 B5:1 G5:2 F5:1 A5:1 D6:1.5 C6:.5 C6:1 A5:1 E5:2 A5:1 C6:1 F6:1 E6:1 E6:1 C6:1 G5:1 C6:1 B5:.5 C6:.5 B5:.5 A5:.5 G#5:1 B5:1 E6:3 r:1',
    leadInst: 'bell', counter: 'pluck', pad: 'dark', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'levare',
  },
  comete: {
    bpm: 148, bar: 4,
    chords: 'D:4 D:4 Bm:4 Bm:4 G:4 G:4 A:4 A:4 D:4 D:4 F#m:4 F#m:4 G:4 Gm:4 D:4 D:4 Bb:4 Bb:4 C:4 C:4 D:4 D:4 A:4 A:4',
    lead: 'D5:1 A5:1.5 F#5:.5 D5:1 E5:.5 F#5:.5 A5:3 B5:1 F#5:1.5 D5:.5 B4:1 C#5:.5 D5:.5 F#5:3 G5:1 B5:1 D6:1.5 B5:.5 A5:1 G5:1 B5:2 C#6:1 A5:1 E5:1 A5:1 C#6:1 D6:1 E6:2 D6:1 A5:1.5 F#5:.5 D5:1 F#5:.5 A5:.5 D6:3 C#6:1 A5:1 F#5:1 A5:1 E6:1.5 D6:.5 C#6:2 D6:1 B5:1 G5:1 B5:1 D6:1 Bb5:1 G5:1 Bb5:1 A5:2 F#5:1 A5:1 D6:3 r:1 F6:1.5 D6:.5 Bb5:1 D6:1 F6:1 G6:1 F6:2 E6:1.5 C6:.5 G5:1 C6:1 E6:1 F6:1 G6:2 F#6:2 D6:1 A5:1 F#5:1 A5:1 D6:2 E6:2 C#6:1 A5:1 E6:2 r:2',
    leadInst: 'flute', counter: 'bell', pad: 'organ', arp: [0, 1, 2, 3, 2, 1], arpInst: 'bell', arpRate: 0.25, bass: 'ostinato', drums: 'festa',
  },
  // the same road, slowly
  giropiano: {
    bpm: 74, bar: 4,
    chords: 'D:4 Bm:4 G:4 A:4 D:4 F#m:4 G:4 Gm:4 D:4 Bb:4 C:4 D:4',
    lead: 'D5:1 A5:1.5 F#5:.5 A5:1 B5:1 F#5:1.5 D5:.5 F#5:1 G5:1 B5:1 D6:2 C#6:2 A5:2 D6:1 A5:1.5 F#5:.5 A5:1 C#6:1.5 B5:.5 A5:2 B5:1 G5:1 D6:2 Bb5:2 G5:2 A5:3 r:1 F6:1.5 D6:.5 Bb5:2 E6:1.5 C6:.5 G5:2 F#5:4',
    leadInst: 'flute', counter: 'harp', pad: 'organ', arp: [0, 1, 2, 3], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'none',
  },
  // the hotel: a waltz for a ballroom with nobody in it; the chase through the corridors; the bill; and the morning after
  penombra: {
    bpm: 122, bar: 3,
    chords: 'Dm:3 Dm:3 Gm:3 Dm:3 Bb:3 Gm:3 A:3 A:3 Dm:3 Dm:3 Gm:3 Dm:3 Bb:3 A:3 Dm:3 Dm:3 F:3 C:3 Gm:3 Dm:3 Bb:3 F:3 A:3 A:3',
    lead: 'A4:1 D5:1 F5:1 A5:1.5 G#5:.5 A5:1 Bb5:1 A5:1 G5:1 F5:2 D5:1 F5:1 Bb5:1 D6:1 D6:1.5 C#6:.5 Bb5:1 A5:1 C#5:1 E5:1 G5:2 r:1 A4:1 D5:1 F5:1 A5:1.5 G#5:.5 A5:1 D6:1 Bb5:1 G5:1 A5:2 F5:1 G5:1 F5:1 D5:1 E5:1 C#5:1 A4:1 D5:2 A5:1 D5:2 r:1 C6:1.5 A5:.5 F5:1 G5:1 E5:1 C5:1 Bb5:1.5 G5:.5 D5:1 F5:1 A5:1 D5:1 Bb5:1 D6:1 F6:1 E6:1 C6:1 A5:1 C#6:1.5 Bb5:.5 A5:1 E5:2 r:1',
    leadInst: 'bell', counter: 'flute', pad: 'dark', arp: [0, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'waltz', drums: 'none',
  },
  spettri: {
    bpm: 144, bar: 4,
    chords: 'Dm:4 Dm:4 Gm:4 A:4 Dm:4 Bb:4 Gm:4 A:4 F:4 C:4 Gm:4 Dm:4 Bb:4 Gm:4 A:4 A:4',
    lead: 'D5:.5 r:.5 F5:.5 r:.5 A5:.5 G#5:.5 A5:1 D6:.5 r:.5 C#6:.5 r:.5 D6:2 Bb5:.5 A5:.5 G5:.5 r:.5 D5:.5 r:.5 G5:1 A5:.5 G5:.5 E5:.5 C#5:.5 A4:2 D5:.5 r:.5 F5:.5 r:.5 A5:.5 G#5:.5 A5:1 F6:1 D6:1 Bb5:1 F5:1 G5:.5 Bb5:.5 D6:.5 Bb5:.5 G5:1 D6:1 C#6:1 E6:1 A5:2 C6:1.5 A5:.5 F5:1 A5:1 G5:1 E5:.5 G5:.5 C6:2 Bb5:1.5 G5:.5 D5:1 G5:1 A5:1 F5:1 D5:2 D6:.5 r:.5 Bb5:.5 r:.5 F5:1 Bb5:1 G5:.5 A5:.5 Bb5:.5 C6:.5 D6:2 E6:.5 C#6:.5 A5:.5 G5:.5 E5:1 C#5:1 A4:.5 C#5:.5 E5:.5 G5:.5 A5:2',
    leadInst: 'pluck', counter: 'flute', pad: 'organ', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'levare',
  },
  ilconto: {
    bpm: 152, bar: 4,
    chords: 'Dm:4 Dm:4 Bb:4 A:4 Dm:4 Dm:4 Gm:4 A:4 F:4 C:4 Bb:4 F:4 Gm:4 Dm:4 A:4 A:4 Dm:4 Eb:4 Dm:4 Eb:4 Bb:4 Gm:4 A:4 A:4',
    lead: 'D5:.5 D5:.5 r:.5 D5:.5 F5:1 E5:.5 D5:.5 A5:1.5 G5:.5 F5:1 E5:1 D5:.5 F5:.5 Bb5:1 D6:1 Bb5:1 A5:1 C#6:1 E6:2 D5:.5 D5:.5 r:.5 D5:.5 F5:1 E5:.5 D5:.5 D6:1.5 C6:.5 A5:1 F5:1 G5:1 Bb5:1 D6:1 G6:1 E6:1.5 D6:.5 C#6:2 F6:2 C6:1 A5:1 E6:1.5 D6:.5 C6:2 D6:1 Bb5:1 F5:1 Bb5:1 A5:2 C6:2 Bb5:1 G5:1 D6:1 Bb5:1 A5:1.5 F5:.5 D5:2 C#5:1 E5:1 A5:1 C#6:1 E6:3 r:1 D6:.5 D6:.5 A5:.5 F5:.5 D5:2 Eb6:.5 Eb6:.5 Bb5:.5 G5:.5 Eb5:2 F6:.5 D6:.5 A5:.5 F5:.5 D6:2 G6:.5 Eb6:.5 Bb5:.5 G5:.5 Eb6:2 D6:1 F6:1 Bb5:2 Bb5:1 D6:1 G5:2 A5:.5 C#6:.5 E6:.5 G6:.5 A6:2 A5:1 G5:1 E5:1 C#5:1',
    leadInst: 'brass', counter: 'organ', pad: 'strings', arp: [0, 1, 2, 3], arpInst: 'pluck', arpRate: 0.25, bass: 'ostinato', drums: 'battle',
  },
  buonanotte: {
    bpm: 96, bar: 3,
    chords: 'D:3 D:3 G:3 D:3 Bm:3 G:3 A:3 A:3 D:3 F#m:3 G:3 D:3 G:3 A:3 D:3 D:3',
    lead: 'A4:1 D5:1 F#5:1 A5:2 A5:1 B5:1 A5:1 G5:1 F#5:2 D5:1 F#5:1 B5:1 D6:1 D6:1.5 C#6:.5 B5:1 A5:1 C#5:1 E5:1 A5:2 r:1 F#5:1 A5:1 D6:1 C#6:2 A5:1 B5:1 D6:1 G5:1 A5:2 F#5:1 G5:1 F#5:1 D5:1 E5:1 C#5:1 A4:1 D5:3 D5:2 r:1',
    leadInst: 'harp', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'waltz', drums: 'none',
  },
  // the acorns: a march for very short legs; the boar; and what comes up in spring
  ghiande: {
    bpm: 108, bar: 4,
    chords: 'G:4 Em:4 C:4 D:4 G:4 Em:4 Am:4 D:4 Em:4 Bm:4 C:4 G:4 Am:4 C:4 D:4 D:4',
    lead: 'D5:.5 G5:.5 B5:1 A5:.5 G5:.5 D5:1 E5:.5 G5:.5 B5:1 D6:1 B5:1 C6:.5 B5:.5 A5:.5 G5:.5 E5:1 G5:1 A5:1.5 F#5:.5 D5:1 r:1 D5:.5 G5:.5 B5:1 A5:.5 G5:.5 D6:1 E6:1 D6:.5 B5:.5 G5:1 B5:1 C6:.5 A5:.5 E5:1 C6:1 B5:.5 A5:.5 A5:1 F#5:.5 A5:.5 D5:1 r:1 G5:1.5 F#5:.5 E5:1 B5:1 D6:1.5 C6:.5 B5:1 F#5:1 E5:.5 G5:.5 C6:1 E6:1 D6:.5 C6:.5 B5:1.5 A5:.5 G5:2 A5:.5 B5:.5 C6:1 E6:1 C6:1 G5:.5 A5:.5 B5:.5 C6:.5 E6:1 G5:1 F#5:.5 G5:.5 A5:1 D6:1.5 C6:.5 B5:.5 A5:.5 F#5:1 D5:1 r:1',
    leadInst: 'flute', counter: 'pluck', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'levare',
  },
  grufolone: {
    bpm: 138, bar: 4,
    chords: 'Cm:4 Cm:4 Ab:4 G:4 Cm:4 Cm:4 Fm:4 G:4 Eb:4 Bb:4 Ab:4 Eb:4 Fm:4 Cm:4 G:4 G:4',
    lead: 'C5:1 C5:.5 Eb5:.5 G5:1 F5:.5 Eb5:.5 C5:.5 r:.5 C5:.5 Eb5:.5 Ab5:1 G5:1 Ab5:1 C6:1 Eb6:1 C6:1 B5:1 D6:1 G5:2 C5:1 C5:.5 Eb5:.5 G5:1 C6:1 D6:.5 C6:.5 G5:1 Eb5:1 G5:1 F5:1 Ab5:1 C6:1 F6:1 D6:1 B5:1 G5:2 Eb6:2 Bb5:1 G5:1 D6:1.5 C6:.5 Bb5:2 C6:1 Ab5:1 Eb5:1 Ab5:1 G5:2 Bb5:2 F5:1 Ab5:1 C6:1 Ab5:1 G5:1 Eb5:1 C5:2 B4:.5 D5:.5 G5:1 B5:1 D6:1 F6:1 D6:1 B5:1 G5:1',
    leadInst: 'brass', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.25, bass: 'ostinato', drums: 'battle',
  },
  germoglio: {
    bpm: 84, bar: 3,
    chords: 'F:3 C:3 Dm:3 Bb:3 F:3 C:3 Bb:3 C:3 Dm:3 Am:3 Bb:3 F:3 Gm:3 C:3 F:3 F:3',
    lead: 'A4:1 C5:1 F5:1 E5:1.5 G5:.5 C5:1 F5:1 A5:1 D6:1 D6:1.5 C6:.5 Bb5:1 A5:2 C5:1 G5:1.5 E5:.5 C5:1 D5:1 F5:1 Bb5:1 G5:2 r:1 A5:1 D6:1 F6:1 E6:1.5 C6:.5 A5:1 D6:1 Bb5:1 F5:1 A5:2 C6:1 Bb5:1 G5:1 D5:1 E5:1 G5:1 C6:1 A5:3 F5:2 r:1',
    leadInst: 'harp', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'waltz', drums: 'none',
  },
  // the Land of Wool: a polka for something that rolls; the kitten, on tiptoe and then not; and a lullaby for a moon
  gomitolo: {
    bpm: 122, bar: 4,
    chords: 'C:4 C:4 F:4 G:4 C:4 Am:4 D:4 G:4 F:4 C:4 F:4 C:4 Dm:4 G:4 C:4 C:4',
    lead: 'G5:.5 E5:.5 C5:.5 E5:.5 G5:1 G5:.5 A5:.5 G5:.5 E5:.5 C5:.5 D5:.5 E5:1 r:1 A5:.5 C6:.5 A5:.5 F5:.5 A5:1 C6:1 B5:.5 G5:.5 A5:.5 B5:.5 D6:1 r:1 E6:.5 C6:.5 G5:.5 C6:.5 E6:1 D6:.5 C6:.5 C6:.5 A5:.5 E5:.5 A5:.5 C6:1 B5:.5 A5:.5 F#5:.5 A5:.5 D6:.5 A5:.5 F#6:1 E6:.5 D6:.5 D6:1 B5:1 G5:1 r:1 A5:1.5 F5:.5 C6:1 A5:1 G5:1.5 E5:.5 C6:1 G5:1 A5:.5 Bb5:.5 A5:.5 F5:.5 C6:1 F6:1 E6:.5 D6:.5 C6:.5 G5:.5 E5:1 r:1 F5:.5 A5:.5 D6:.5 A5:.5 F6:1 D6:1 B5:.5 D6:.5 G6:.5 F6:.5 D6:.5 B5:.5 G5:1 C6:.5 r:.5 G5:.5 r:.5 E5:.5 G5:.5 C6:1 E6:.5 r:.5 D6:.5 r:.5 C6:1 r:1',
    leadInst: 'pluck', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'levare',
  },
  polpetta: {
    bpm: 132, bar: 4,
    chords: 'Am:4 Am:4 Dm:4 E:4 Am:4 F:4 Dm:4 E:4 C:4 G:4 F:4 C:4 Dm:4 Am:4 E:4 E:4',
    lead: 'A4:.5 r:.5 C5:.5 r:.5 E5:.5 r:.5 D#5:.5 E5:.5 A5:1 r:1 E5:.5 D5:.5 C5:.5 B4:.5 D5:.5 r:.5 F5:.5 r:.5 A5:.5 r:.5 G#5:.5 A5:.5 B5:1 G#5:1 E5:1 r:1 A5:.5 r:.5 C6:.5 r:.5 E6:.5 r:.5 D#6:.5 E6:.5 F6:1.5 E6:.5 C6:1 A5:1 D6:.5 C6:.5 A5:.5 F5:.5 D5:1 F5:1 E5:.5 G#5:.5 B5:.5 E6:.5 D6:.5 B5:.5 G#5:1 C6:1 G5:.5 E5:.5 G5:1 C6:1 B5:1 D6:.5 B5:.5 G5:2 A5:.5 C6:.5 F6:1 E6:.5 C6:.5 A5:1 G5:1 E5:1 C5:1 r:1 F5:.5 A5:.5 D6:1 A5:.5 F5:.5 D5:1 E5:.5 A5:.5 C6:1 A5:.5 E5:.5 C5:1 B4:.5 D5:.5 E5:.5 G#5:.5 B5:.5 D6:.5 E6:1 G#5:.5 r:.5 E5:.5 r:.5 E5:2',
    leadInst: 'pluck', counter: 'flute', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'ostinato', drums: 'levare',
  },
  ninnaluna: {
    bpm: 72, bar: 3,
    chords: 'C:3 Am:3 F:3 G:3 C:3 Em:3 F:3 G:3 Am:3 Em:3 F:3 C:3 Dm:3 G:3 C:3 C:3',
    lead: 'E5:2 G5:1 C6:2 B5:1 A5:1.5 G5:.5 F5:1 G5:3 E5:1 G5:1 C6:1 E6:2 D6:1 C6:1 A5:1 F5:1 D5:2 r:1 C6:2 B5:.5 A5:.5 G5:2 E5:1 F5:1 A5:1 C6:1 G5:2 E5:1 F5:1.5 E5:.5 D5:1 B4:1 D5:1 G5:1 C5:3 C5:2 r:1',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'waltz', drums: 'none',
  },
  // the Hill of Scraps: a march for things that rattle; and the same tune, small, out of a tin
  baracca: {
    bpm: 126, bar: 4,
    chords: 'F:4 F:4 Bb:4 C:4 F:4 Dm:4 G:4 C:4 Bb:4 F:4 Bb:4 F:4 Gm:4 C:4 F:4 F:4',
    lead: 'F5:.5 r:.5 A5:.5 F5:.5 C5:1 r:1 A4:.5 C5:.5 F5:.5 A5:.5 G5:.5 F5:.5 C5:1 D5:.5 r:.5 F5:.5 D5:.5 Bb4:1 D5:1 E5:.5 G5:.5 Bb5:.5 G5:.5 C6:1 r:1 A5:.5 r:.5 C6:.5 A5:.5 F5:1 A5:1 D6:.5 C6:.5 A5:.5 F5:.5 D5:1 F5:1 G5:.5 B5:.5 D6:.5 B5:.5 G5:.5 F5:.5 D5:1 E5:1 G5:1 C5:1 r:1 D6:1.5 Bb5:.5 F5:1 Bb5:1 C6:1.5 A5:.5 F5:1 A5:1 Bb5:.5 C6:.5 D6:.5 Bb5:.5 F6:1 D6:1 C6:1 A5:.5 F5:.5 C5:1 r:1 G5:.5 Bb5:.5 D6:.5 Bb5:.5 G5:1 Bb5:1 C6:.5 Bb5:.5 G5:.5 E5:.5 C5:.5 D5:.5 E5:1 F5:.5 r:.5 A5:.5 r:.5 C6:.5 A5:.5 F6:1 C6:.5 r:.5 A5:.5 r:.5 F5:1 r:1',
    leadInst: 'brass', counter: 'pluck', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'levare',
  },
  latta: {
    bpm: 84, bar: 3,
    chords: 'F:3 C:3 Dm:3 Bb:3 F:3 Gm:3 C:3 C:3 Bb:3 F:3 Gm:3 Dm:3 Bb:3 C:3 F:3 F:3',
    lead: 'F5:1 A5:1 C6:1 E5:2 G5:1 F5:1 A5:1 D6:1 D6:2 Bb5:1 C6:1 A5:1 F5:1 G5:1.5 A5:.5 Bb5:1 A5:1 G5:1 E5:1 C5:2 r:1 D5:1 F5:1 Bb5:1 A5:2 F5:1 G5:1 Bb5:1 D6:1 F6:2 D6:1 C6:1 Bb5:1 G5:1 E5:1 F5:1 G5:1 F5:3 F5:2 r:1',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'waltz', drums: 'none',
  },
  saltamolla: {
    bpm: 152, bar: 4,
    chords: 'Dm:4 Dm:4 A:4 Dm:4 Dm:4 Gm:4 A:4 Dm:4 Bb:4 F:4 Gm:4 A:4 Bb:4 Gm:4 A:4 A:4',
    lead: 'D5:.5 F5:.5 A5:1 r:.5 A5:.5 F5:1 D5:.5 F5:.5 A5:1 D6:1 r:1 C#6:.5 A5:.5 E5:1 r:.5 E5:.5 G5:1 F5:1 D5:1 D5:1 r:1 D5:.5 F5:.5 A5:1 r:.5 A5:.5 F5:1 G5:.5 Bb5:.5 D6:1 Bb5:1 r:1 C#6:1 E6:1 C#6:1 A5:1 D6:2 r:2 D6:.5 Bb5:.5 F5:1 Bb5:.5 D6:.5 F6:1 C6:.5 A5:.5 F5:1 A5:.5 C6:.5 F6:1 Bb5:.5 G5:.5 D5:1 G5:.5 Bb5:.5 D6:1 C#6:1 A5:1 E5:2 F6:1 D6:.5 Bb5:.5 F5:2 D6:1 Bb5:.5 G5:.5 D5:2 E5:.5 A5:.5 C#6:.5 E6:.5 G6:1 E6:1 C#6:1 A5:1 r:2',
    leadInst: 'organ', counter: 'brass', pad: 'dark', arp: [0, 2, 1, 2], arpInst: 'bell', arpRate: 0.5, bass: 'levare', drums: 'levare',
  },
  // the museum at night: steps on marble, and something small being very sure of itself
  // the night of fireworks: twelve bars, twenty-four squares of Miccia's notebook, two beats each
  fuochi: {
    bpm: 100, bar: 4,
    chords: 'D:4 A:4 Bm:4 G:4 D:4 F#m:4 G:4 A:4 Bm:4 G:4 A:4 D:4',
    lead: 'F#5:1 A5:1 D6:2 C#6:1 B5:1 A5:2 B5:1 D6:1 F#6:2 E6:1 D6:1 B5:2 A5:1 D6:1 F#6:1 A6:1 A6:1 F#6:1 C#6:2 D6:1 E6:1 F#6:1 G6:1 E6:3 r:1 F#6:1.5 F#6:.5 D6:1 B5:1 G6:1.5 G6:.5 D6:1 B5:1 A6:1 G6:1 E6:1 C#6:1 D6:3 r:1',
    leadInst: 'brass', counter: 'harp', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'festa',
  },
  // the city without doors: long shadows, one bell, a clarinet that has all the time in the world
  citta: {
    bpm: 66, bar: 4,
    chords: 'Am:4 Fmaj7:4 Dm:4 E:4 Am:4 C:4 Dm:4 E:4 F:4 G:4 Em:4 Am:4 Dm:4 Bb:4 E:4 Am:4',
    lead: 'E5:2.5 D5:.5 C5:1 A4:3 r:1 F4:1 A4:1 D5:1.5 C5:.5 B4:3 r:1 E5:2.5 F5:.5 E5:1 G5:3 r:1 F5:1 E5:1 D5:1 C5:1 B4:3 r:1 A5:2 G5:1 F5:1 G5:2 D5:2 B4:1 E5:1 G5:1.5 F#5:.5 E5:3 r:1 F5:1.5 E5:.5 D5:1 A4:1 Bb4:2 D5:2 C5:1 B4:1 G#4:1 B4:1 A4:3 r:1',
    leadInst: 'flute', counter: 'bell', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'walk',
  },
  distanza: {
    bpm: 104, bar: 4,
    chords: 'Am:4 Am:4 F:4 E:4 Am:4 C:4 Bb:4 E:4 Dm:4 Am:4 F:4 C:4 Dm:4 Bb:4 E:4 E:4',
    lead: 'A4:1 E5:2 D5:1 E5:3 r:1 A4:1 F5:2 E5:1 B4:3 r:1 A4:1 E5:2 G5:1 E5:3 r:1 D5:1 F5:1 Bb5:1 A5:1 G#5:3 r:1 A5:1.5 F5:.5 D5:2 C5:1.5 E5:.5 A5:2 C6:1.5 A5:.5 F5:2 G5:3 r:1 F5:1 E5:1 D5:2 Bb5:1.5 A5:.5 G5:1 F5:1 E5:2 G#5:2 B5:3 r:1',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk',
  },
  cittafesta: {
    bpm: 112, bar: 4,
    chords: 'A:4 D:4 E:4 A:4 F#m:4 D:4 Bm:4 E:4 D:4 A:4 E:4 F#m:4 D:4 Bm:4 E:4 A:4',
    lead: 'E5:1 A5:.5 B5:.5 C#6:1 A5:1 F#5:1 A5:1 D6:2 B5:1 G#5:.5 A5:.5 B5:1 E5:1 A5:3 r:1 A5:.5 G#5:.5 F#5:1 C#6:1 A5:1 F#5:1 D5:1 A5:2 D5:1 F#5:1 B5:1 A5:1 G#5:3 r:1 D6:1.5 C#6:.5 B5:1 A5:1 C#6:2 E5:2 B5:1.5 A5:.5 G#5:1 B5:1 A5:2 F#5:2 A5:1 F#5:1 D5:1 F#5:1 B5:1 A5:1 F#5:1 D5:1 E5:1 G#5:1 B5:1 D6:1 A5:3 r:1',
    leadInst: 'flute', counter: 'harp', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk',
  },
  // the great descent: a fast bright tune with a post-horn in it; what runs behind; and the snow that has learned to come down slowly
  discesa: {
    bpm: 148, bar: 4,
    chords: 'D:4 A:4 Bm:4 G:4 D:4 A:4 G:4 A:4 Bm:4 F#m:4 G:4 D:4 Em:4 G:4 A:4 A:4 G:4 A:4 F#m:4 Bm:4 G:4 A:4 D:4 D:4',
    lead: 'F#5:1 A5:1 D6:2 C#6:1 B5:.5 A5:.5 E5:2 D5:1 F#5:1 B5:1.5 A5:.5 G5:1 F#5:1 D5:2 F#5:1 A5:1 D6:1 F#6:1 E6:2 C#6:1 A5:1 B5:1.5 C#6:.5 D6:1 B5:1 A5:3 r:1 B5:1 F#5:.5 G5:.5 A5:1 B5:1 C#6:2 A5:2 B5:1 D6:1 G5:1 B5:1 A5:3 r:1 G5:1 E5:1 G5:1 B5:1 D6:1.5 C#6:.5 B5:1 G5:1 A5:1 C#6:1 E6:1 C#6:1 A5:2 r:2 D6:1.5 B5:.5 G5:1 D6:1 E6:1.5 C#6:.5 A5:1 E6:1 F#6:2 C#6:2 D6:1.5 C#6:.5 B5:2 B5:1 D6:1 G6:1.5 F#6:.5 E6:1 C#6:1 A5:1 C#6:1 D6:3 r:1 A5:.5 A5:.5 D6:1 r:2',
    leadInst: 'flute', counter: 'strings', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk',
  },
  valanga: {
    bpm: 160, bar: 4,
    chords: 'Dm:4 Dm:4 Bb:4 A:4 Dm:4 F:4 Gm:4 A:4 Bb:4 C:4 Dm:4 Dm:4 Gm:4 Bb:4 A:4 A:4',
    lead: 'D5:1 A5:2 G5:1 F5:1 E5:1 D5:2 D5:1 Bb5:2 A5:1 C#5:1 E5:1 A5:2 D5:1 A5:2 Bb5:1 C6:1 A5:1 F5:2 G5:1 Bb5:1 D6:1 Bb5:1 A5:2 C#6:2 D6:1.5 C6:.5 Bb5:1 F5:1 E5:1 G5:1 C6:2 A5:1.5 G5:.5 F5:1 A5:1 D6:3 r:1 Bb5:1 G5:1 D5:1 G5:1 F5:1 Bb5:1 D6:2 C#6:1 A5:1 E5:1 A5:1 C#6:1 E6:1 A5:2',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk',
  },
  discesaquiete: {
    bpm: 62, bar: 3,
    chords: 'D:3 G:3 D:3 A:3 Bm:3 F#m:3 G:3 A:3 G:3 D:3 Em:3 Bm:3 G:3 A:3 D:3 D:3',
    lead: 'F#5:1 A5:1 D6:1 B5:2 D5:1 F#5:1.5 E5:.5 D5:1 E5:3 D5:1 F#5:1 B5:1 A5:2 C#5:1 D5:1 G5:1 B5:1 A5:3 B5:1.5 A5:.5 G5:1 F#5:2 A5:1 G5:1 E5:1 B4:1 D5:3 D6:1.5 B5:.5 G5:1 E5:1 C#5:1 E5:1 D5:3 r:3',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long',
  },
  // the dovecote: a waltz in slippers; pillows; the one who buzzes; the goose, whose battle march is her own lullaby; and the lullaby
  // the river: a brook in the morning, the same in the afternoon, and the evening it goes out to sea
  // the flock of clouds: a shepherd's waltz, the lullaby that never works, and the evening when it does
  // above the clouds, on something that remembers how to fly
  // drops that wait
  // A Hundred Years in a Pot: one tune of six notes that somebody hums to a seed, and which grows up, marries, is snowed on, grows old and blooms
  // the junk shop: a tune that asks and waits; nobody answers until the last night (riga4b)
  riga1: {
    bpm: 108, chords: 'Am:4 Am:4 Dm:4 Am:4 F:4 C:4 E:4 E:4 Am:4 Am:4 Dm:4 Am:4 F:4 E:4 Am:4 Am:4',
    lead: 'A4:.5 r:.5 C5:.5 r:.5 E5:1 D5:.5 C5:.5 r:4 D5:.5 r:.5 F5:.5 r:.5 A5:1 G5:.5 F5:.5 E5:1 r:3 F5:.5 r:.5 A5:.5 r:.5 C6:1 A5:1 G5:1 E5:1 r:2 G#4:.5 B4:.5 E5:1 D5:.5 C5:.5 B4:1 r:4 A4:.5 r:.5 C5:.5 r:.5 E5:1 D5:.5 C5:.5 r:4 D5:.5 r:.5 F5:.5 r:.5 A5:1 B5:.5 A5:.5 C6:1 A5:1 r:2 F5:.5 A5:.5 C6:1 B5:.5 A5:.5 G5:.5 F5:.5 E5:1 G#5:1 B5:1 G#5:1 A5:1 r:3 r:4',
    leadInst: 'pluck', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'walk', drums: 'soft',
  },
  riga2: {
    bpm: 74, chords: 'Em:4 C:4 Am:4 B:4 Em:4 G:4 C:4 B:4 Am:4 Em:4 C:4 D:4 Am:4 B:4 Em:4 Em:4',
    lead: 'B4:1 E5:1 F#5:.5 G5:1.5 E5:2 r:2 A4:1 C5:1 E5:.5 D5:1.5 B4:2 r:2 B4:1 E5:1 F#5:.5 G5:1.5 B5:2 r:2 G5:1 E5:1 C5:1 E5:1 D#5:2 r:2 C5:1 E5:1 A5:1.5 G5:.5 G5:2 r:2 E5:1 G5:1 C6:1.5 B5:.5 A5:2 F#5:1 D5:1 C5:1 E5:1 A5:1 F#5:1 B4:1 D#5:1 F#5:2 E5:2 r:2 r:4',
    leadInst: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 1, bass: 'drone',
  },
  // one, two, and the third beat comes down
  riga3: {
    bpm: 168, bar: 3, chords: 'Am:3 Am:3 E:3 E:3 Am:3 Am:3 Dm:3 E:3 F:3 C:3 Dm:3 Am:3 B:3 E:3 Am:3 Am:3 C:3 G:3 Am:3 E:3 F:3 Dm:3 E:3 E:3',
    lead: 'A4:1 A4:1 E5:1 A4:1 A4:1 C5:1 G#4:1 G#4:1 D5:1 B4:3 A4:1 A4:1 E5:1 A4:1 C5:1 A5:1 F5:1 D5:1 A4:1 G#4:3 C5:1 C5:1 A5:1 G5:1 E5:1 C5:1 F5:1 F5:1 D5:1 E5:3 D#5:1 F#5:1 A5:1 G#5:1 B5:1 E5:1 A5:1 E5:1 C5:1 A4:3 E5:1 E5:1 C6:1 B5:1 G5:1 D5:1 C5:1 C5:1 A5:1 G#5:1 E5:1 B4:1 A4:1 C5:1 F5:1 A5:1 F5:1 D5:1 E5:1 G#5:1 B5:1 E5:3',
    leadInst: 'brass', counter: 'pluck', pad: 'strings', arp: [0, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'waltz', drums: 'waltz',
  },
  riga4: {
    bpm: 84, chords: 'C:4 G:4 Am:4 Em:4 F:4 C:4 Dm:4 G:4 C:4 G:4 Am:4 F:4 C:4 G:4 C:4 C:4',
    lead: 'C5:.5 r:.5 E5:.5 r:.5 G5:1 F5:.5 E5:.5 D5:2 r:2 A4:.5 r:.5 C5:.5 r:.5 E5:1 D5:.5 C5:.5 B4:2 r:2 A4:1 C5:1 F5:1 A5:1 G5:2 E5:2 D5:1 F5:1 A5:1 F5:1 D5:2 r:2 C5:.5 r:.5 E5:.5 r:.5 G5:1 A5:.5 G5:.5 B5:2 r:2 C6:1 B5:1 A5:1 E5:1 F5:2 A5:2 G5:1 E5:1 C5:1 E5:1 D5:2 B4:2 C5:2 r:2 r:4',
    leadInst: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'passo',
  },
  riga4b: {
    bpm: 92, chords: 'C:4 G:4 Am:4 Em:4 F:4 C:4 Dm:4 G:4 C:4 E:4 Am:4 F:4 C:4 G:4 C:4 C:4',
    lead: 'C5:.5 r:.5 E5:.5 r:.5 G5:1 F5:.5 E5:.5 G5:.5 r:.5 B5:.5 r:.5 D6:1 C6:.5 B5:.5 A5:.5 r:.5 C6:.5 r:.5 E6:1 D6:.5 C6:.5 B5:.5 r:.5 G5:.5 r:.5 E5:1 G5:1 F5:1 A5:1 C6:1 A5:1 G5:1 C6:1 E6:2 D6:1 A5:1 F5:1 A5:1 G5:1 B5:1 D6:2 C5:.5 r:.5 E5:.5 r:.5 G5:1 F5:.5 E5:.5 G#5:.5 r:.5 B5:.5 r:.5 E6:1 D6:.5 B5:.5 C6:1 E6:1 A5:2 A5:1 C6:1 F6:2 E6:1 C6:1 G5:1 E5:1 F5:1 D5:1 B4:1 D5:1 C5:1 E5:1 G5:1 C6:1 C6:2 r:2',
    leadInst: 'pluck', counter: 'bell', pad: 'strings', arp: [0, 1, 2, 3], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // the three stations of Ovidio's wireless: the same sixteen bars, so that whoever stops in between can hear that they are one song
  rad1: {
    bpm: 102, chords: 'F:4 Dm:4 Bb:4 C:4 F:4 Am:4 Bb:4 C:4 Dm:4 Am:4 Bb:4 F:4 Gm:4 C:4 F:4 F:4',
    lead: 'C5:.5 F5:.5 A5:1 G5:.5 F5:.5 A5:1 D5:.5 F5:.5 A5:1 G5:.5 F5:.5 D5:1 A#4:.5 D5:.5 F5:1 E5:.5 D5:.5 F5:1 E5:1 G5:1 C6:1 r:1 A5:.5 C6:.5 A5:1 G5:.5 F5:.5 C5:1 E5:.5 A5:.5 C6:1 A5:.5 G5:.5 E5:1 D5:.5 F5:.5 A#5:1 A5:.5 G5:.5 F5:1 G5:1.5 E5:.5 C5:1 r:1 D5:1 A5:1 F5:.5 E5:.5 D5:1 C5:1 E5:1 A5:1 G5:1 F5:1 D5:.5 F5:.5 A#5:1 A5:1 A5:.5 G5:.5 F5:1 C5:1 r:1 G5:1 A#5:1 A5:.5 G5:.5 D5:1 E5:1 G5:1 A#5:.5 A5:.5 G5:1 F5:1.5 A5:.5 C6:1 A5:1 F5:2 r:2',
    leadInst: 'brass', counter: 'pluck', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'levare',
  },
  rad2: {
    bpm: 102, chords: 'F:4 Dm:4 Bb:4 C:4 F:4 Am:4 Bb:4 C:4 Dm:4 Am:4 Bb:4 F:4 Gm:4 C:4 F:4 F:4',
    lead: 'A4:2 C5:2 A4:2 F4:2 D5:2 F5:2 E5:3 r:1 C5:2 F5:2 E5:2 C5:2 F5:2 D5:2 G4:3 r:1 F5:2 A5:2 E5:2 C5:2 D5:2 F5:2 C5:3 r:1 D5:2 G5:2 E5:2 C5:2 A4:2 C5:2 F5:2 r:2',
    leadInst: 'bell', pad: 'strings', arp: [0, 1, 2, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'soft',
  },
  // the Hourglass: somebody who is late, and does not mind any more
  clessidra: {
    bpm: 76, chords: 'C:4 Am:4 F:4 G:4 Em:4 Am:4 Dm:4 G:4 F:4 C:4 Dm:4 Am:4 F:4 G:4 C:4 C:4',
    lead: 'r:1 E5:1 G5:1 C6:1 B5:1.5 A5:.5 E5:2 A5:1 C6:1 A5:1 F5:1 G5:3 r:1 r:1 G5:1 B5:1 E6:1 D6:1.5 C6:.5 A5:2 F5:1 A5:1 D6:1 C6:1 B5:3 r:1 C6:1 A5:.5 C6:.5 F6:1 E6:1 E6:1 D6:.5 C6:.5 G5:2 A5:1 F5:.5 A5:.5 D6:1 C6:1 B5:.5 C6:.5 A5:3 F5:1 A5:1 C6:1 A5:1 B5:1 D6:1 G5:2 E5:1 G5:1 C6:2 r:4',
    leadInst: 'bell', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'soft',
  },
  // Tinta Unita: tiptoe on a parquet that creaks, and then everybody stock still
  tinta: {
    bpm: 104, bar: 3, chords: 'Am:3 E:3 Am:3 Dm:3 G:3 C:3 F:3 E:3 Am:3 E:3 F:3 C:3 Dm:3 Am:3 E:3 Am:3',
    lead: 'A4:.5 r:.5 C5:.5 r:.5 E5:1 G#4:.5 r:.5 B4:.5 r:.5 E5:1 C5:.5 B4:.5 A4:1 r:1 F5:1 E5:.5 D5:.5 A4:1 B4:.5 r:.5 D5:.5 r:.5 G5:1 E5:1.5 D5:.5 C5:1 A5:1 G5:.5 F5:.5 C5:1 B4:1 G#4:1 r:1 A4:.5 r:.5 C5:.5 r:.5 E5:1 G#4:.5 r:.5 B4:.5 r:.5 D5:1 C5:1 A4:1 F5:1 E5:1.5 G5:.5 E5:1 F5:.5 E5:.5 D5:1 A4:1 C5:.5 B4:.5 A4:1 E5:1 D5:.5 C5:.5 B4:1 G#4:1 A4:2 r:1',
    leadInst: 'pluck', pad: 'strings', arp: [0, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'soft',
  },
  // A Naso: an old dog's walking pace, in three; a tune that looks ahead and never thinks of turning round
  naso: {
    bpm: 84, bar: 3, chords: 'F:3 C:3 Dm:3 Bb:3 F:3 Am:3 Bb:3 C:3 Dm:3 Am:3 Bb:3 F:3 Gm:3 C:3 F:3 F:3',
    lead: 'A4:1.5 C5:.5 F5:1 E5:2 C5:1 D5:1.5 E5:.5 F5:1 D5:3 C5:1.5 A4:.5 C5:1 E5:2 A4:1 Bb4:1 D5:1 F5:1 E5:2 r:1 F5:1.5 G5:.5 A5:1 E5:2 C5:1 D5:1.5 Bb4:.5 D5:1 C5:3 Bb4:1 D5:1 G5:1 E5:1.5 D5:.5 C5:1 A4:1 C5:1 F5:1 F5:2 r:1',
    leadInst: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'soft',
  },
  // Two Halves of Ice: a waltz somebody has been humming by heart for thirty years; it stops on the dominant, and waits for the other half
  lastra: {
    bpm: 126, bar: 3, chords: 'Am:3 E:3 Am:3 C:3 F:3 C:3 Dm:3 E:3 Am:3 G:3 F:3 C:3 Dm:3 Am:3 E:3 Am:3',
    lead: 'E5:2 C5:1 B4:2 G#4:1 A4:1.5 B4:.5 C5:1 E5:3 F5:1 A5:1 F5:1 E5:2 C5:1 D5:1.5 F5:.5 A5:1 G#5:2 r:1 A5:2 E5:1 G5:2 D5:1 F5:1 E5:1 C5:1 E5:3 D5:1 F5:1 A5:1 C6:2 A5:1 B5:1 G#5:1 E5:1 A5:2 r:1',
    leadInst: 'bell', pad: 'strings', arp: [0, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'soft',
  },
  // The Baton: a foyer before the bell, coats on hooks, somebody trying a scale behind a door
  bacchettasala: {
    bpm: 92, bar: 3, chords: 'G:3 D:3 Em:3 C:3 G:3 Am:3 D:3 G:3 C:3 G:3 Bm:3 Em:3 Am:3 D:3 G:3 G:3',
    lead: 'B5:2 D6:1 A5:2 F#5:1 G5:1 B5:1 E5:1 G5:3 D5:1 G5:1 B5:1 C6:2 A5:1 F#5:1 A5:1 D6:1 B5:2 r:1 E6:1.5 D6:.5 C6:1 B5:2 G5:1 F#5:1 B5:1 D6:1 E6:2 B5:1 C6:1 B5:1 A5:1 F#5:1.5 E5:.5 D5:1 G5:3 r:3',
    leadInst: 'flute', counter: 'harp', pad: 'strings', arp: [0, 2, 1], arpInst: 'pluck', arpRate: 1, bass: 'waltz', drums: null,
  },
  // The Needle that Doesn't Know: a compass rose humming to itself, a storm with the lid on, and a place with no wind at all
  agovento: {
    bpm: 112, bar: 4, chords: 'D:4 A:4 Bm:4 G:4 D:4 Em:4 G:4 A:4 Bm:4 F#m:4 G:4 D:4 Em:4 A:4 D:4 D:4',
    lead: 'F#5:1.5 E5:.5 D5:1 A5:1 C#6:1.5 B5:.5 A5:2 B5:1 D6:1 F#6:1 D6:1 B5:2 G5:1 r:1 A5:1.5 F#5:.5 D5:1 F#5:1 G5:1 B5:1 E5:2 D6:1 B5:1 G5:1 B5:1 C#6:3 r:1 D6:1.5 C#6:.5 B5:1 F#5:1 A5:1 C#6:1 F#5:2 B5:1 D6:1 G5:1 B5:1 A5:2 F#5:1 r:1 G5:1 E5:1 B5:1 G5:1 E5:1 A5:1 C#6:1 E6:1 D6:3 A5:1 F#5:1 D5:2 r:1',
    leadInst: 'flute', counter: 'harp', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 2, bass: 'walk', drums: 'soft',
  },
  agotempesta: {
    bpm: 126, bar: 3, chords: 'Em:3 C:3 D:3 Em:3 Am:3 Em:3 C:3 B:3 Em:3 G:3 D:3 Am:3 C:3 D:3 B:3 Em:3',
    lead: 'B4:1 E5:1 G5:1 E5:1 G5:1 C6:1 A5:1.5 F#5:.5 D5:1 E5:2 r:1 C6:1 A5:1 E5:1 G5:1 B5:1 E6:1 E6:1 C6:1 G5:1 F#5:2 D#5:1 E5:1 G5:1 B5:1 D6:1 B5:1 G5:1 A5:1 D6:1 F#6:1 E6:1.5 C6:.5 A5:1 G5:1 C6:1 E6:1 D6:1 A5:1 F#5:1 B5:1 F#5:1 D#5:1 E5:2 r:1',
    leadInst: 'pluck', counter: 'flute', pad: 'dark', arp: [0, 2, 1], arpInst: 'harp', arpRate: 2, bass: 'ostinato', drums: 'waltz',
  },
  agonord: {
    bpm: 60, bar: 3, chords: 'A:3 D:3 A:3 E:3 F#m:3 D:3 Bm:3 E:3 A:3 C#m:3 D:3 A:3 Bm:3 E:3 A:3 A:3',
    lead: 'E5:2 A5:1 F#5:2 D5:1 C#5:1 E5:1 A5:1 G#5:3 A5:1 C#6:1 F#5:1 D6:2 A5:1 B5:1 D6:1 F#5:1 E5:2 r:1 A5:1 C#6:1 E6:1 E6:1.5 C#6:.5 G#5:1 F#5:1 A5:1 D6:1 C#6:2 A5:1 B5:1 D6:1 F#6:1 E6:1.5 D6:.5 B5:1 A5:2 E5:1 A5:3',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long', drums: null,
  },
  // Mother Dough: a kitchen after midnight, a cold draught, and a tune that somebody has been humming for a hundred and twelve years
  madnotte: {
    bpm: 104, bar: 3, chords: 'Dm:3 Gm:3 A:3 Dm:3 Bb:3 F:3 Gm:3 A:3 Dm:3 F:3 C:3 Gm:3 Bb:3 Gm:3 A:3 Dm:3',
    lead: 'D5:1 F5:1 A5:1 Bb5:1.5 A5:.5 G5:1 E5:1 C#5:1 E5:1 D5:2 r:1 D5:1 F5:1 Bb5:1 A5:1.5 G5:.5 F5:1 G5:1 Bb5:1 D6:1 C#6:2 r:1 A5:1 D6:1 F6:1 E6:1.5 D6:.5 C6:1 E5:1 G5:1 C6:1 Bb5:1 A5:1 G5:1 F5:1 G5:1 Bb5:1 D6:1 Bb5:1 G5:1 E5:1.5 F5:.5 C#5:1 D5:2 r:1',
    leadInst: 'pluck', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'waltz', drums: 'waltz',
  },
  madcorrente: {
    bpm: 84, bar: 4, chords: 'Gm:4 Eb:4 Bb:4 F:4 Gm:4 Cm:4 Eb:4 D:4 Gm:4 Bb:4 Cm:4 Gm:4 Eb:4 F:4 D:4 Gm:4',
    lead: 'G4:1 Bb4:1 D5:1.5 C5:.5 Bb4:2 G4:1 Bb4:1 D5:1 F5:1 Bb5:1.5 A5:.5 F5:3 r:1 D5:1 G5:1 Bb5:1 G5:1 Eb5:1.5 D5:.5 C5:2 G5:1 Bb5:1 Eb5:1 G5:1 F#5:3 r:1 G5:1 Bb5:1 D6:1.5 C6:.5 Bb5:1 F5:1 D5:2 Eb5:1 G5:1 C6:1 G5:1 Bb5:2 G5:1 D5:1 Eb5:1 G5:1 Bb5:1 G5:1 A5:1.5 G5:.5 F5:2 F#5:1 A5:1 C6:1 A5:1 G5:3 r:1',
    leadInst: 'flute', counter: 'pluck', pad: 'dark', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 2, bass: 'walk', drums: 'soft',
  },
  madmani: {
    bpm: 66, bar: 3, chords: 'F:3 C:3 Dm:3 Bb:3 F:3 Gm:3 Bb:3 C:3 Dm:3 Am:3 Bb:3 F:3 Gm:3 C:3 F:3 F:3',
    lead: 'C5:1 F5:1 A5:1 G5:2 E5:1 F5:1 A5:1 D6:1 D6:1.5 C6:.5 Bb5:1 A5:1 C6:1 F5:1 G5:1 Bb5:1 D6:1 D6:1 C6:1 Bb5:1 C6:2 r:1 A5:1 D6:1 F6:1 E6:1.5 D6:.5 C6:1 Bb5:1 D6:1 F5:1 A5:2 C5:1 Bb5:1 A5:1 G5:1 E5:1 G5:1 C6:1 A5:2 G5:1 F5:3',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long', drums: null,
  },
  // Words in Soap: a street that wakes up, a street that holds its breath, and a dinner that has been warm for thirty years
  sapborgo: {
    bpm: 92, bar: 3, chords: 'G:3 Em:3 C:3 D:3 G:3 Bm:3 C:3 D:3 Em:3 C:3 G:3 D:3 C:3 D:3 G:3 G:3',
    lead: 'D5:1 G5:1 B5:1 B5:1.5 A5:.5 G5:1 E5:1 G5:1 C6:1 A5:2 r:1 B5:1 D6:1 B5:1 F#5:1.5 G5:.5 A5:1 G5:1 E5:1 C5:1 D5:2 r:1 E5:1 G5:1 B5:1 C6:1.5 B5:.5 G5:1 B5:1 G5:1 D5:1 F#5:1 A5:1 D5:1 E5:1 G5:1 C6:1 B5:1 A5:1 F#5:1 G5:2 r:1 G5:1 r:2',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'waltz', drums: null,
  },
  sapvicoli: {
    bpm: 76, bar: 4, chords: 'Em:4 C:4 G:4 D:4 Em:4 Am:4 C:4 D:4 G:4 Bm:4 C:4 G:4 Am:4 C:4 Em:4 Em:4',
    lead: 'B4:1 E5:1 G5:1.5 F#5:.5 E5:2 C5:1 E5:1 D5:1 G5:1 B5:1.5 A5:.5 F#5:3 r:1 G5:1 B5:1 E5:1 G5:1 A5:2 E5:1 C5:1 E5:1.5 G5:.5 C6:1 B5:1 A5:3 r:1 B5:1 D6:1 B5:1 G5:1 F#5:1.5 D5:.5 B4:2 C5:1 E5:1 G5:1 E5:1 D5:3 r:1 C5:1 E5:1 A5:1 C6:1 B5:1 G5:1 E5:1 G5:1 F#5:1 E5:3 E5:1 r:3',
    leadInst: 'pluck', counter: 'bell', pad: 'dark', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'walk', drums: 'soft',
  },
  sapcena: {
    bpm: 64, bar: 4, chords: 'C:4 G:4 Am:4 F:4 C:4 Em:4 F:4 G:4 Am:4 Em:4 F:4 C:4 Dm:4 G:4 C:4 C:4',
    lead: 'G4:1 C5:1 E5:1.5 D5:.5 D5:3 B4:1 C5:1 E5:1 A5:1.5 G5:.5 F5:3 r:1 E5:1 G5:1 C6:1.5 B5:.5 B5:2 G5:1 E5:1 A5:1 F5:1 C5:1 F5:1 D5:3 r:1 C6:1.5 B5:.5 A5:1 E5:1 G5:2 E5:1 B4:1 A4:1 C5:1 F5:1.5 A5:.5 G5:3 E5:1 F5:1 A5:1 D5:1 F5:1 D5:1 B4:1 G4:1 D5:1 C5:4 C5:1 r:3',
    leadInst: 'flute', counter: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 2, bass: 'long', drums: null,
  },
  // The House that does not Sleep: somebody awake with good manners; the hour when one listens; and the lullaby, which was under the noises all along
  insveglia: {
    bpm: 84, bar: 3, chords: 'C:3 Am:3 F:3 G:3 C:3 Em:3 F:3 G:3 Am:3 F:3 C:3 D:3 F:3 G:3 C:3 C:3',
    lead: 'E5:1 G5:1 r:1 C5:1 E5:1 r:1 A4:1 C5:1 F5:1 D5:2 r:1 E5:1 G5:1 C6:1 B5:2 G5:1 A5:1 F5:1 C5:1 D5:2 r:1 C5:1 E5:1 A5:1 G5:1 F5:1 C5:1 E5:2 C5:1 F#5:1 D5:1 A4:1 C5:1 F5:1 A5:1 G5:1 D5:1 B4:1 C5:2 r:1 C5:1 r:2',
    leadInst: 'pluck', counter: 'bell', pad: 'dark', arp: [0, 2, 1], arpInst: 'harp', arpRate: 1, bass: 'waltz', drums: null,
  },
  insattesa: {
    bpm: 58, bar: 4, chords: 'Am:4 Am:4 F:4 C:4 Dm:4 Am:4 F:4 E:4 Am:4 C:4 F:4 C:4 Dm:4 F:4 Am:4 Am:4',
    lead: 'E5:3 r:1 C5:2 B4:1 A4:1 C5:3 r:1 G4:4 F5:2 E5:1 D5:1 C5:3 r:1 A4:2 C5:2 B4:3 r:1 E5:2 A5:2 G5:3 E5:1 F5:2 C5:2 E5:4 D5:2 F5:1 A5:1 C5:2 A4:2 A4:4 r:4',
    leadInst: 'flute', counter: 'harp', pad: 'dark', arp: [0, 1, 2, 1], arpInst: 'bell', arpRate: 1, bass: 'long', drums: null,
  },
  insninna: {
    bpm: 66, bar: 3, chords: 'C:3 G:3 Am:3 F:3 C:3 F:3 Dm:3 G:3 C:3 G:3 Am:3 F:3 C:3 G:3 C:3 C:3',
    lead: 'C5:1 E5:1 G5:1 D5:2 B4:1 C5:1 E5:1 A5:1 F5:2 r:1 G5:1 E5:1 C5:1 A5:1.5 G5:.5 F5:1 F5:1 D5:1 A4:1 B4:2 r:1 C5:1 E5:1 G5:1 B5:2 G5:1 C6:1.5 B5:.5 A5:1 F5:2 A5:1 G5:1 E5:1 C5:1 D5:1 F5:1 B4:1 C5:2 r:1 C5:1 r:2',
    leadInst: 'flute', counter: 'bell', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long', drums: null,
  },
  // On Tiptoe: four very large feet trying to make no noise; a dance one could fall into; rain on a roof that walks; a dry place; and the same tune with the whole foot down
  punpasso: {
    bpm: 112, bar: 4, chords: 'G:4 G:4 C:4 D:4 Em:4 C:4 Am:4 D:4 G:4 Bm:4 C:4 G:4 Am:4 D:4 G:4 G:4',
    lead: 'G4:.5 r:.5 B4:.5 r:.5 D5:1 B4:1 G4:.5 r:.5 B4:.5 r:.5 D5:2 E5:1 C5:.5 r:.5 G5:1 E5:1 D5:1 F#5:.5 r:.5 A5:2 G5:1 E5:.5 r:.5 B4:1 E5:1 C5:1 E5:1 G5:2 A5:.5 r:.5 E5:.5 r:.5 C5:1 E5:1 D5:3 r:1 G5:1 D5:.5 r:.5 B4:1 D5:1 F#5:1 D5:.5 r:.5 B5:2 C6:1 B5:.5 A5:.5 G5:1 E5:1 D5:1 G5:1 B5:2 A5:1 C6:1 E5:2 F#5:1 A5:1 D5:2 B5:1 A5:.5 r:.5 G5:2 G5:.5 r:.5 D5:.5 r:.5 G4:1 r:1',
    leadInst: 'pluck', counter: 'flute', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'levare', drums: 'soft',
  },
  punballo: {
    bpm: 150, bar: 3, chords: 'D:3 D:3 G:3 D:3 Em:3 A:3 D:3 A:3 Bm:3 F#m:3 G:3 D:3 Em:3 A:3 D:3 D:3',
    lead: 'F#5:1 A5:1 D6:1 C#6:1 A5:2 B5:1 D6:1 G5:1 A5:1 F#5:2 G5:1 B5:1 E5:1 A5:1 C#6:1 E6:1 D6:1 A5:1 F#5:1 E5:2 r:1 D5:1 F#5:1 B5:1 A5:1 C#6:1 A5:1 B5:1 G5:1 D5:1 F#5:2 A5:1 G5:1 E5:1 B5:1 A5:1 G5:1 C#5:1 D5:1 F#5:1 A5:1 D6:2 r:1',
    leadInst: 'flute', counter: 'pluck', pad: 'strings', arp: [0, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'waltz', drums: 'waltz',
  },
  punpioggia: {
    bpm: 88, bar: 4, chords: 'Cm:4 Ab:4 Fm:4 G:4 Cm:4 Eb:4 Fm:4 G:4 Ab:4 Eb:4 Fm:4 Cm:4 Ab:4 G:4 Cm:4 Cm:4',
    lead: 'G5:2 Eb5:1 D5:1 C5:2 Eb5:2 F5:1.5 Ab5:.5 C6:2 B5:2 G5:1 D5:1 Eb5:1 G5:1 C6:2 Bb5:2 G5:1 Eb5:1 F5:1 Ab5:1 G5:1 F5:1 D5:3 r:1 C5:1 Eb5:1 Ab5:2 G5:2 Bb5:2 Ab5:1.5 F5:.5 C5:2 Eb5:1 D5:1 C5:2 Ab5:1 G5:1 Eb5:1 C5:1 D5:2 B4:2 C5:4 r:4',
    leadInst: 'flute', counter: 'harp', pad: 'dark', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'ostinato', drums: null,
  },
  punsecco: {
    bpm: 66, bar: 4, chords: 'Am:4 Am:4 F:4 C:4 Dm:4 Am:4 E:4 E:4 Am:4 G:4 F:4 C:4 Dm:4 E:4 Am:4 Am:4',
    lead: 'A4:2 r:1 E5:1 C5:4 A4:1 C5:1 F5:2 E5:3 r:1 D5:2 F5:1 A5:1 E5:2 C5:2 B4:2 G#4:2 E5:2 r:2 A5:2 E5:1 C5:1 D5:2 B4:2 C5:1 F5:1 A5:2 G5:2 E5:2 F5:1 D5:1 A4:2 B4:2 E5:2 A4:4 r:4',
    leadInst: 'bell', counter: 'pluck', pad: 'dark', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'long', drums: null,
  },
  puntorna: {
    bpm: 74, bar: 4, chords: 'G:4 Bm:4 C:4 D:4 Em:4 C:4 G:4 D:4 C:4 G:4 Am:4 Em:4 C:4 D:4 G:4 G:4',
    lead: 'G4:1 B4:1 D5:2 F#5:2 D5:2 E5:1 G5:1 C6:2 A5:3 r:1 B5:1.5 G5:.5 E5:2 G5:1 E5:1 C5:2 D5:1 G5:1 B5:2 A5:4 C6:1 B5:1 G5:2 B5:1 A5:1 D5:2 E5:1 A5:1 C6:2 B5:2 G5:2 E5:1 G5:1 C6:1 E6:1 D6:2 A5:1 F#5:1 G5:4 r:4',
    leadInst: 'flute', counter: 'harp', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: null,
  },
  // The House that Falls: wide open and always a little late; the cloud, with everything calling; gliding, a waltz with nothing under it; and home, which comes back
  cadvolo: {
    bpm: 132, bar: 4, chords: 'F:4 C:4 Dm:4 Bb:4 F:4 C:4 Bb:4 C:4 Dm:4 Am:4 Bb:4 F:4 Gm:4 C:4 F:4 C:4',
    lead: 'C5:1 F5:1 A5:1.5 G5:.5 G5:1 E5:1 C6:2 A5:1.5 F5:.5 D5:1 A5:1 Bb5:2 F5:1 D6:1 C6:1.5 A5:.5 F5:1 A5:1 G5:3 E5:1 F5:1 D5:1 Bb5:1 D6:1 C6:2 G5:2 D6:1.5 A5:.5 F5:1 D5:1 E5:1 A5:1 C6:2 Bb5:1 D6:1 F6:1.5 D6:.5 C6:2 A5:2 Bb5:1 G5:1 D6:1 Bb5:1 C6:1 E5:1 G5:1 Bb5:1 A5:3 F5:1 G5:2 r:2',
    leadInst: 'flute', counter: 'harp', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  cadnube: {
    bpm: 104, bar: 4, chords: 'Dm:4 Dm:4 Bb:4 Am:4 Gm:4 Dm:4 Eb:4 A:4 Dm:4 F:4 Gm:4 Bb:4 Gm:4 A:4 Dm:4 Dm:4',
    lead: 'D5:2 r:1 A5:1 F5:2 r:2 D5:1 Bb5:1 F5:2 E5:1 C5:1 A4:2 G5:1.5 Bb5:.5 D6:2 A5:1 F5:1 D5:2 Eb5:1 G5:1 Bb5:2 A5:1 C#5:1 E5:2 F5:1 A5:1 D6:2 C6:1.5 A5:.5 F5:2 G5:1 Bb5:1 D6:1 G6:1 F6:1.5 D6:.5 Bb5:2 G5:1 Bb5:1 D6:2 C#6:1 A5:1 E5:1 G5:1 F5:2 D5:2 D5:2 r:2',
    leadInst: 'bell', counter: 'flute', pad: 'dark', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'ostinato', drums: 'soft',
  },
  cadvela: {
    bpm: 96, bar: 3, chords: 'Bb:3 F:3 Gm:3 Eb:3 Bb:3 F:3 Eb:3 F:3 Gm:3 Dm:3 Eb:3 Bb:3 Cm:3 F:3 Bb:3 F:3',
    lead: 'F5:1 Bb5:1 D6:1 C6:2 A5:1 Bb5:1 G5:1 D5:1 G5:3 F5:1 D5:1 Bb5:1 A5:2 C6:1 Eb6:1 D6:1 Bb5:1 C6:3 D6:1 Bb5:1 G5:1 A5:2 F5:1 G5:1 Bb5:1 Eb6:1 D6:3 C6:1 Eb5:1 G5:1 F5:1 A5:1 C6:1 Bb5:3 r:3',
    leadInst: 'flute', counter: 'harp', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'waltz', drums: null,
  },
  cadfine: {
    bpm: 76, bar: 4, chords: 'F:4 C:4 Dm:4 Bb:4 F:4 Am:4 Bb:4 C:4 Dm:4 Am:4 Bb:4 F:4 Gm:4 C:4 F:4 F:4',
    lead: 'C5:1 F5:1 A5:2 G5:2 E5:2 F5:1 A5:1 D6:2 D6:1 Bb5:1 F5:2 C5:1 F5:1 A5:2 E5:1 A5:1 C6:2 D6:1.5 C6:.5 Bb5:1 A5:1 G5:4 A5:1 D6:1 F6:2 E6:1 C6:1 A5:2 D6:1 Bb5:1 F5:2 A5:3 r:1 Bb5:1 G5:1 D5:1 Bb5:1 A5:1 G5:1 E5:2 F5:4 r:4',
    leadInst: 'harp', counter: 'flute', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'long', drums: null,
  },
  // The Last Cabin: a mountain waltz that rocks; three players out of eleven; snow at the window; everybody running; and the waltz again, slower, sitting down
  funivia: {
    bpm: 116, bar: 3, chords: 'D:3 D:3 G:3 D:3 Em:3 A:3 D:3 A:3 D:3 F#m:3 G:3 D:3 G:3 A:3 D:3 D:3',
    lead: 'D5:1 F#5:1 A5:1 D6:2 A5:1 B5:2 G5:1 A5:3 G5:1 B5:1 G5:1 E5:2 C#5:1 D5:1 F#5:1 A5:1 E5:2 r:1 D5:1 F#5:1 A5:1 C#6:2 A5:1 B5:1 D6:1 B5:1 A5:2 F#5:1 G5:1 B5:1 D6:1 C#6:1 A5:1 E5:1 D5:3 r:3',
    leadInst: 'flute', counter: 'harp', pad: 'strings', arp: [0, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'waltz', drums: 'waltz',
  },
  funorc: {
    bpm: 108, bar: 4, chords: 'Gm:4 Cm:4 D:4 Gm:4 Eb:4 Bb:4 Cm:2 D:2 Gm:4 G:4 C:4 D:4 G:4 Em:4 C:4 D:4 G:4',
    lead: 'D5:1 G5:1 Bb5:1.5 A5:.5 G5:1 Eb5:1 C5:2 F#5:1 A5:1 D6:1.5 C6:.5 Bb5:2 G5:1 r:1 G5:1 Bb5:1 Eb6:1.5 D6:.5 D6:1 Bb5:1 F5:2 Eb5:1 G5:1 F#5:1 A5:1 G5:3 r:1 B5:1.5 A5:.5 G5:1 D5:1 E5:1 G5:1 C6:2 A5:1.5 F#5:.5 D5:1 A5:1 B5:3 r:1 G5:1 B5:1 E6:1.5 D6:.5 C6:1 G5:1 E5:2 F#5:1 A5:1 D6:1 C6:1 B5:3 r:1',
    leadInst: 'flute', counter: 'harp', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  funnotte: {
    bpm: 72, bar: 3, chords: 'Bm:3 Bm:3 G:3 D:3 Em:3 Bm:3 F#:3 F#:3 G:3 D:3 Em:3 Bm:3 G:3 F#:3 Bm:3 Bm:3',
    lead: 'F#5:2 D5:1 B4:3 D5:1 G5:1 B5:1 A5:3 G5:2 E5:1 F#5:2 D5:1 C#5:3 r:3 B5:2 G5:1 A5:2 F#5:1 G5:1 E5:1 B4:1 D5:3 B4:1 D5:1 G5:1 F#5:2 C#5:1 B4:3 r:3',
    leadInst: 'harp', pad: 'strings', arp: [0, 1, 2], arpInst: 'bell', arpRate: 1, bass: 'long', drums: null,
  },
  funcorsa: {
    bpm: 138, bar: 4, chords: 'Em:4 Em:4 C:4 D:4 Em:4 G:4 Am:2 B:2 Em:4',
    lead: 'E5:.5 G5:.5 B5:1 E5:.5 G5:.5 B5:1 E6:1 D6:.5 B5:.5 G5:1 E5:1 C6:.5 G5:.5 E5:1 C6:.5 G5:.5 E5:1 D6:1 A5:1 F#5:1 A5:1 B5:.5 G5:.5 E5:1 B5:.5 G5:.5 E5:1 G5:1 B5:1 D6:1 B5:1 C6:1 A5:1 B5:.5 F#5:.5 D#5:1 E5:2 r:2',
    leadInst: 'flute', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  funfine: {
    bpm: 84, bar: 3, chords: 'D:3 D:3 G:3 D:3 Em:3 A:3 Bm:3 F#m:3 G:3 D:3 Em:3 A:3 G:3 A:3 D:3 D:3',
    lead: 'D5:1 F#5:1 A5:1 D6:2 A5:1 B5:2 G5:1 A5:3 G5:1 B5:1 E6:1 C#6:2 A5:1 D6:1 B5:1 F#5:1 A5:3 B5:1 D6:1 G5:1 F#5:2 A5:1 G5:1 E5:1 B5:1 A5:2 C#6:1 D6:1 B5:1 G5:1 E5:1 A5:1 C#6:1 D6:3 r:3',
    leadInst: 'harp', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long', drums: null,
  },
  // Without Threads: a small wooden walk, tiptoe; a waltz for a comb and paper; a lamp carried through the dark; and the hall, all hands
  fili: {
    bpm: 104, bar: 4, chords: 'F:4 Dm:4 Gm:4 C:4 F:4 Bb:4 C:4 F:4 Dm:4 Am:4 Bb:4 F:4 Gm:4 Bb:2 Bbm:2 F:2 C:2 F:4',
    lead: 'C5:.5 r:.5 F5:.5 r:.5 A5:.5 G5:.5 F5:1 D5:.5 r:.5 F5:.5 r:.5 A5:1 r:1 Bb5:.5 A5:.5 G5:.5 r:.5 D5:1 G5:1 E5:.5 F5:.5 G5:1 r:2 C5:.5 r:.5 F5:.5 r:.5 A5:.5 Bb5:.5 C6:1 D6:1 C6:.5 Bb5:.5 F5:1 r:1 E5:.5 G5:.5 Bb5:.5 A5:.5 G5:1 E5:1 F5:2 r:2 A5:1 D6:1 C6:.5 A5:.5 F5:1 E5:1 A5:1 C6:1 r:1 D6:.5 C6:.5 Bb5:.5 A5:.5 Bb5:1 F5:1 A5:1.5 G5:.5 F5:1 r:1 G5:.5 A5:.5 Bb5:1 D6:1 Bb5:1 D6:1 F5:1 Db6:1 F5:1 C6:1 A5:1 Bb5:.5 G5:.5 E5:1 F5:2 r:2',
    leadInst: 'flute', pad: null, arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'levare', drums: 'soft',
  },
  filvalzer: {
    bpm: 126, bar: 3, chords: 'G:3 G:3 D:3 D:3 D:3 D:3 G:3 G:3 G:3 G:3 C:3 C:3 Am:3 D:3 G:3 G:3 Em:3 Em:3 Bm:3 Bm:3 C:3 C:3 G:3 D:3 G:3 G:3 C:3 Cm:3 G:3 D:3 G:3 G:3',
    lead: 'B5:2 A5:1 G5:1 D5:1 B4:1 A5:2 G5:1 F#5:3 C6:2 B5:1 A5:1 F#5:1 D5:1 B5:2 A5:1 G5:2 r:1 B5:2 A5:1 G5:1 B5:1 D6:1 E6:2 D6:1 C6:3 A5:1 B5:1 C6:1 B5:1 A5:1 F#5:1 G5:3 r:3 E5:2 G5:1 B5:2 E6:1 D6:2 B5:1 F#5:3 E5:2 G5:1 C6:2 B5:1 B5:2 G5:1 A5:3 B5:2 A5:1 G5:1 B5:1 D6:1 E6:2 C6:1 Eb6:2 C6:1 D6:2 B5:1 A5:1 B5:1 F#5:1 G5:3 r:3',
    leadInst: 'harp', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'waltz', drums: 'waltz',
  },
  filnotte: {
    bpm: 76, bar: 4, chords: 'Dm:4 Dm:4 Bb:4 F:4 Gm:4 Dm:4 A:4 A:4 Dm:4 C:4 Bb:4 F:4 Gm:2 A:2 Dm:4',
    lead: 'A5:2 F5:1 D5:1 E5:1 F5:1 A5:2 D5:1 F5:1 Bb5:1.5 A5:.5 A5:1 G5:.5 F5:.5 C5:2 Bb4:1 D5:1 G5:1.5 F5:.5 F5:1 E5:.5 D5:.5 A4:2 C#5:1 E5:1 A5:2 G5:1 E5:1 C#5:1 r:1 D5:1 F5:1 A5:1 D6:1 C6:1.5 G5:.5 E5:2 D5:1 F5:1 Bb5:2 A5:3 r:1 G5:1 Bb5:1 A5:1 C#5:1 D5:3 r:1',
    leadInst: 'bell', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: null,
  },
  filsala: {
    bpm: 96, bar: 4, chords: 'F:4 C:4 Dm:4 Bb:4 F:4 C:4 Bb:4 C:4 Dm:4 Am:4 Bb:4 F:4 Gm:4 Bb:4 C:4 C:4',
    lead: 'A5:1.5 G5:.5 F5:1 C6:1 C6:1.5 Bb5:.5 G5:2 F5:1 A5:1 D6:1.5 C6:.5 D6:1 C6:.5 Bb5:.5 F5:2 A5:1.5 G5:.5 F5:1 C6:1 E6:1.5 D6:.5 C6:2 D6:1 C6:1 Bb5:1 A5:1 G5:3 r:1 F6:1.5 E6:.5 D6:1 A5:1 C6:1.5 B5:.5 A5:2 Bb5:1 D6:1 F6:1.5 D6:.5 C6:2 A5:1 F5:1 G5:1 Bb5:1 D6:1 G6:1 F6:1.5 D6:.5 Bb5:2 C6:1 D6:1 E6:1 F6:1 G6:2 E6:1 r:1',
    leadInst: 'flute', counter: 'harp', pad: 'strings', arp: [0, 1, 2, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  filfine: {
    bpm: 66, bar: 4, chords: 'F:4 Dm:4 Bb:4 C:4 F:4 Am:4 Bb:2 C:2 F:4',
    lead: 'C5:1 F5:1 A5:2 F5:1 A5:1 D6:2 D6:1 C6:.5 Bb5:.5 F5:2 G5:1 A5:.5 Bb5:.5 G5:2 C5:1 F5:1 A5:1 C6:1 E6:1.5 D6:.5 C6:2 D6:1 Bb5:1 G5:1 E5:1 F5:3 r:1',
    leadInst: 'harp', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'bell', arpRate: 1, bass: 'long', drums: null,
  },
  // Twenty Rails: an engine's own tune, oom-pah on the wheels; by night it is hummed; at the sea it is played slowly, by somebody who is not going anywhere
  binari: {
    bpm: 144, bar: 4, chords: 'C:4 C:4 F:4 C:4 Am:4 D:4 G:4 G:4 C:4 C:4 F:4 Fm:4 C:4 G:4 C:2 F:2 G:4',
    lead: 'E5:.5 G5:.5 G5:1 E5:.5 G5:.5 C6:1 B5:.5 A5:.5 G5:1 E5:1 r:1 F5:.5 A5:.5 A5:1 F5:.5 A5:.5 C6:1 A5:.5 G5:.5 E5:2 r:1 C5:.5 E5:.5 A5:1 G5:.5 E5:.5 A5:1 F#5:1 A5:.5 F#5:.5 D5:1.5 r:.5 G5:.5 F5:.5 D5:1 B4:.5 D5:.5 F5:1 E5:.5 D5:.5 B4:1 G4:1 r:1 E5:.5 G5:.5 G5:1 E5:.5 G5:.5 C6:1 D6:.5 C6:.5 G5:1 E5:1 r:1 A5:1 C6:.5 A5:.5 F5:1 A5:1 G#5:1 C6:.5 G#5:.5 F5:2 G5:.5 E5:.5 G5:1 C6:1 G5:1 A5:.5 G5:.5 F5:.5 D5:.5 B4:1 D5:1 E5:.5 G5:.5 C6:1 A5:.5 F5:.5 A5:1 B5:.5 A5:.5 G5:.5 F5:.5 D5:1 r:1',
    leadInst: 'flute', pad: null, arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'levare', drums: 'soft',
  },
  binotte: {
    bpm: 84, bar: 4, chords: 'Am:4 F:4 C:4 G:4 Am:4 F:4 Dm:4 E:4',
    lead: 'E5:2 A5:1 G5:1 F5:2 C5:2 E5:1.5 D5:.5 C5:1 G4:1 B4:3 r:1 C5:1 E5:1 A5:1 B5:1 C6:2 A5:1 F5:1 D5:1 F5:1 A5:1 F5:1 G#5:2 E5:1 r:1',
    leadInst: 'bell', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: null,
  },
  binmare: {
    bpm: 72, bar: 4, chords: 'C:4 C:4 F:4 C:4 Am:4 F:4 G:4 C:4',
    lead: 'E5:1 G5:1 C6:2 B5:.5 A5:.5 G5:1 E5:2 F5:1 A5:1 C6:2 A5:.5 G5:.5 E5:3 C5:1 E5:1 A5:2 G5:1 F5:1 A5:2 G5:1 F5:1 D5:1 B4:1 C5:3 r:1',
    leadInst: 'flute', pad: 'strings', arp: [0, 1, 2, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: null,
  },
  rad3: {
    bpm: 102, chords: 'F:4 Dm:4 Bb:4 C:4 F:4 Am:4 Bb:4 C:4 Dm:4 Am:4 Bb:4 F:4 Gm:4 C:4 F:4 F:4',
    lead: 'r:2 C6:1 A5:1 r:2 A5:1 F5:1 F5:3 D5:1 C5:4 r:2 A5:1 C6:1 E6:2 C6:2 D6:3 A#5:1 G5:4 F5:2 A5:2 A5:2 E5:2 D5:2 A#5:2 A5:4 A#5:2 D6:2 C6:2 G5:2 A5:3 C6:1 F5:4',
    leadInst: 'flute', counter: 'harp', pad: 'pad', bass: 'long',
  },
  // the Endless Model: measuring with a pencil behind the ear; the afternoons; out on the big table; and the last half a millimetre (mod1, slower, and it opens)
  mod1: {
    bpm: 96, chords: 'G:4 Em:4 C:4 D:4 G:4 Bm:4 C:4 D:4 Em:4 Bm:4 C:4 G:4 Am:4 D:4 G:4 G:4',
    lead: 'D5:.5 r:.5 G5:.5 r:.5 B5:1 A5:.5 G5:.5 E5:.5 r:.5 G5:.5 r:.5 B5:2 C6:1 B5:.5 A5:.5 G5:1 E5:1 F#5:1.5 E5:.5 D5:2 D5:.5 r:.5 G5:.5 r:.5 B5:1 A5:.5 G5:.5 F#5:.5 r:.5 B5:.5 r:.5 D6:2 C6:1 B5:.5 A5:.5 G5:1 A5:1 F#5:3 r:1 E5:1 G5:.5 B5:.5 E6:1 D6:1 B5:1 F#5:1 D5:2 E5:1 G5:.5 C6:.5 B5:1 A5:1 B5:2 G5:1 r:1 A5:1 C6:.5 B5:.5 A5:1 E5:1 F#5:1 A5:1 D6:1 C6:.5 A5:.5 G5:3 r:1 r:4',
    leadInst: 'pluck', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 1, bass: 'soft', drums: 'passo',
  },
  mod2: {
    bpm: 84, bar: 3, chords: 'C:3 F:3 C:3 G:3 Am:3 F:3 Dm:3 G:3 C:3 F:3 Em:3 Am:3 F:3 G:3 C:3 C:3',
    lead: 'G4:1 C5:1 E5:1 F5:2 A5:1 G5:2 E5:1 D5:3 C5:1 E5:1 A5:1 G5:2 F5:1 D5:1 F5:1 A5:1 G5:3 E5:1 G5:1 C6:1 A5:2 F5:1 G5:2 B4:1 C5:2 E5:1 F5:1 A5:1 C6:1 B5:2 G5:1 C6:3 r:3',
    leadInst: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'waltz',
  },
  mod3: {
    bpm: 72, chords: 'Em:4 C:4 G:4 D:4 Em:4 C:4 Am:4 B:4 C:4 D:4 Bm:4 Em:4 C:4 D:4 G:4 G:4',
    lead: 'B4:1 E5:1 G5:2 E5:1 D5:1 C5:2 B4:1 D5:1 G5:2 F#5:2 A5:2 B5:1 G5:1 E5:2 C5:1 E5:1 G5:2 A5:1 E5:1 C5:2 B4:2 D#5:2 E5:1 G5:1 C6:2 A5:1 F#5:1 D5:2 D5:1 F#5:1 B5:2 G5:2 E5:2 E5:1 G5:1 C6:1 B5:1 A5:2 F#5:1 D5:1 G5:3 r:1 r:4',
    leadInst: 'bell', counter: 'strings', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'long',
  },
  mod4: {
    bpm: 66, chords: 'G:4 Em:4 C:4 D:4 G:4 Bm:4 C:4 D:4 Em:4 Bm:4 C:4 G:4 Am:4 D:4 G:4 C:4 G:4 D:4 G:4 G:4',
    lead: 'D5:1 G5:1 B5:1 A5:.5 G5:.5 E5:1 G5:1 B5:2 C6:1 B5:.5 A5:.5 G5:1 E5:1 F#5:1.5 E5:.5 D5:2 D5:1 G5:1 B5:1 A5:.5 G5:.5 F#5:1 B5:1 D6:2 C6:1 B5:.5 A5:.5 G5:1 A5:1 F#5:3 r:1 E5:1 G5:.5 B5:.5 E6:1 D6:1 B5:1 F#5:1 D5:2 E5:1 G5:.5 C6:.5 B5:1 A5:1 B5:2 G5:2 A5:1 C6:.5 B5:.5 A5:1 E5:1 F#5:1 A5:1 D6:2 B5:2 G5:2 E6:1 D6:1 C6:1 E6:1 D6:2 B5:2 A5:1 B5:1 F#5:2 G5:4 r:4',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long',
  },
  // the Dream Customs: the night shift on tiptoe, the nights with a lamp, the lullaby (dog1 slowed down until it is one), and breakfast
  dog1: {
    bpm: 100, chords: 'Dm:4 Dm:4 Gm:4 Dm:4 A#:4 F:4 Gm:4 A:4 Dm:4 Dm:4 Gm:4 Dm:4 A#:4 A:4 Dm:4 Dm:4',
    lead: 'D5:.5 r:.5 F5:.5 r:.5 E5:.5 D5:.5 A4:1 D5:.5 E5:.5 F5:.5 r:.5 A5:1 r:1 G5:.5 r:.5 A#5:.5 r:.5 A5:.5 G5:.5 D5:1 F5:1 E5:.5 D5:.5 A4:1 r:1 D5:.5 F5:.5 A#5:1 A5:.5 G5:.5 F5:1 A5:1 F5:.5 C5:.5 F5:1 r:1 G5:.5 F5:.5 E5:.5 D5:.5 A#4:1 D5:1 C#5:1 E5:1 A5:1 r:1 D5:.5 r:.5 F5:.5 r:.5 E5:.5 D5:.5 A4:1 D5:.5 E5:.5 F5:.5 r:.5 A5:1 r:1 G5:.5 r:.5 A#5:.5 r:.5 A5:.5 G5:.5 D5:1 A5:1 F5:.5 D5:.5 F5:1 r:1 A#5:1 A5:.5 G5:.5 F5:1 D5:1 E5:.5 G5:.5 F5:.5 E5:.5 C#5:1 A4:1 D5:1 A4:.5 F4:.5 D4:1 r:1 r:4',
    leadInst: 'pluck', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'walk', drums: 'soft',
  },
  dog2: {
    bpm: 80, chords: 'Gm:4 D#:4 Cm:4 D:4 Gm:4 A#:4 Cm:4 D:4 D#:4 A#:4 Cm:4 Gm:4 Cm:4 D:4 Gm:4 Gm:4',
    lead: 'G4:.5 r:.5 A#4:.5 r:.5 A4:.5 G4:.5 D5:1 G5:1.5 F5:.5 D#5:2 C5:.5 D#5:.5 G5:1 F5:.5 D#5:.5 C5:1 D5:2 r:2 A#4:.5 r:.5 D5:.5 r:.5 G5:1 F#5:.5 G5:.5 F5:2 D5:1 r:1 D#5:1 C5:1 G5:1.5 D#5:.5 D5:1 F#5:1 A5:1 r:1 G5:1 A#5:1 A5:.5 G5:1.5 F5:1 D5:1 A#4:1 r:1 C5:.5 D#5:.5 G5:1 D#5:1 C5:1 D5:2 A#4:1 r:1 D#5:1 F5:.5 D#5:.5 C5:1 D#5:1 D5:.5 C5:.5 A4:1 F#4:1 A4:1 G4:3 r:1 r:4',
    leadInst: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 1, bass: 'ostinato', drums: 'passo',
  },
  dog3: {
    bpm: 76, bar: 3, chords: 'F:3 A#:3 F:3 C:3 Dm:3 A#:3 Gm:3 C:3 F:3 A#:3 F:3 A:3 Dm:3 Gm:3 C:3 F:3',
    lead: 'F4:1 A4:1 C5:1 D5:2 C5:1 A4:2 F4:1 G4:3 F4:1 A4:1 D5:1 F5:2 D5:1 A#4:2 D5:1 C5:3 F4:1 A4:1 C5:1 D5:2 F5:1 C5:2 A4:1 C#5:3 D5:1 F5:1 A5:1 G5:2 D5:1 E5:1 D5:1 C5:1 F4:3',
    leadInst: 'bell', pad: 'pad', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long',
  },
  dog4: {
    bpm: 104, chords: 'D:4 D:4 G:4 D:4 Bm:4 F#m:4 G:4 A:4 D:4 D:4 G:4 D:4 G:4 A:4 D:4 D:4',
    lead: 'D5:.5 r:.5 F#5:.5 r:.5 E5:.5 D5:.5 A4:1 D5:.5 E5:.5 F#5:.5 r:.5 A5:1 r:1 G5:.5 r:.5 B5:.5 r:.5 A5:.5 G5:.5 D5:1 F#5:1 E5:.5 D5:.5 A4:1 r:1 B4:.5 D5:.5 F#5:1 B5:.5 A5:.5 F#5:1 A5:1 F#5:.5 C#5:.5 F#5:1 r:1 G5:.5 F#5:.5 E5:.5 D5:.5 B4:1 D5:1 C#5:1 E5:1 A5:1 r:1 D5:.5 r:.5 F#5:.5 r:.5 E5:.5 D5:.5 A4:1 D5:.5 E5:.5 F#5:.5 r:.5 A5:1 D6:1 B5:.5 r:.5 D6:.5 r:.5 B5:.5 A5:.5 G5:1 A5:1 F#5:.5 D5:.5 F#5:1 r:1 B5:1 A5:.5 G5:.5 F#5:1 E5:1 C#5:.5 E5:.5 A5:.5 G5:.5 E5:1 C#5:1 D5:1 F#5:.5 A5:.5 D6:1 r:1 r:4',
    leadInst: 'flute', counter: 'pluck', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  vaso1: {
    bpm: 92, bar: 3, chords: 'G:3 C:3 G:3 D:3 Em:3 C:3 Am:3 D:3 G:3 C:3 G:3 B:3 Em:3 C:3 D:3 G:3',
    lead: 'B4:1 D5:1 G5:1 E5:2 D5:1 B4:3 A4:3 B4:1 E5:1 G5:1 A5:2 G5:1 E5:1.5 C5:.5 E5:1 D5:3 B4:1 D5:1 G5:1 E5:2 G5:1 B5:2 A5:1 F#5:3 G5:1 F#5:1 E5:1 E5:1 D5:1 C5:1 B4:1 A4:2 G4:3',
    leadInst: 'bell', arp: [0, 2, 1], arpInst: 'harp', arpRate: 1, bass: 'long',
  },
  vaso2: {
    bpm: 112, bar: 3, chords: 'G:3 G:3 C:3 G:3 Em:3 C:3 Am:3 D:3 G:3 G:3 C:3 B:3 Em:3 C:3 D:3 G:3 C:3 D:3 G:3 Em:3 Am:3 D:3 G:3 G:3',
    lead: 'B4:1 D5:1 G5:1 B5:2 A5:1 G5:1 E5:1 C5:1 D5:3 B4:1 E5:1 G5:1 A5:1 G5:1 E5:1 C5:1 E5:1 A5:1 F#5:3 B4:1 D5:1 G5:1 B5:1 C6:1 D6:1 C6:2 G5:1 F#5:2 B5:1 G5:1 B5:1 E6:1 C6:1 A5:1 G5:1 F#5:1 A5:1 D5:1 G5:3 E5:1 G5:1 C6:1 B5:1 A5:1 F#5:1 D5:1 G5:1 B5:1 G5:3 C5:1 E5:1 A5:1 C6:1 A5:1 F#5:1 G5:3 r:3',
    leadInst: 'flute', counter: 'bell', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'waltz',
  },
  vaso3: {
    bpm: 148, bar: 3, chords: 'C:3 C:3 F:3 C:3 Am:3 Dm:3 G:3 G:3 C:3 C:3 F:3 E:3 Am:3 F:3 G:3 C:3 F:3 G:3 Em:3 Am:3 Dm:3 G:3 C:3 C:3',
    lead: 'E5:1 G5:1 C6:1 E6:2 D6:1 C6:1 A5:1 F5:1 G5:3 C6:1 B5:1 A5:1 F5:1 A5:1 D6:1 B5:1.5 C6:.5 D6:1 G5:2 G5:1 E5:1 G5:1 C6:1 E6:1 F6:1 G6:1 F6:2 C6:1 B5:1 G#5:1 B5:1 C6:1 E6:1 A5:1 A5:1 C6:1 F6:1 E6:1 D6:1 B5:1 C6:3 A5:.5 C6:.5 F6:1 C6:1 B5:.5 D6:.5 G6:1 D6:1 B5:1 G5:1 B5:1 C6:2 A5:1 F5:1 A5:1 D6:1 B5:1 A5:1 G5:1 C6:3 r:3',
    leadInst: 'pluck', counter: 'flute', pad: 'strings', arp: [0, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'waltz', drums: 'waltz',
  },
  vaso4: {
    bpm: 84, bar: 3, chords: 'Em:3 C:3 G:3 D:3 Em:3 Am:3 B:3 B:3 C:3 G:3 Am:3 Em:3 C:3 D:3 Em:3 Em:3',
    lead: 'B4:1 E5:1 G5:1 E5:2 D5:1 B4:3 A4:2 D5:1 G5:1 F#5:1 E5:1 C5:1 E5:1 A5:1 F#5:3 D#5:2 B4:1 E5:1 G5:1 C6:1 B5:2 D5:1 C5:1 E5:1 A5:1 G5:3 E5:1 D5:1 C5:1 D5:1 E5:1 F#5:1 E5:3 r:3',
    leadInst: 'bell', pad: 'strings', arp: [0, 1, 2, 3, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'drone',
  },
  vaso5: {
    bpm: 76, bar: 3, chords: 'Am:3 F:3 C:3 G:3 Am:3 Dm:3 E:3 E:3 F:3 C:3 Dm:3 Am:3 F:3 E:3 Am:3 Am:3',
    lead: 'C5:1 E5:1 A5:1 F5:2 E5:1 C5:3 B4:2 D5:1 C5:1 E5:1 A5:1 D6:2 C6:1 B5:3 G#5:2 E5:1 A5:1 G5:1 F5:1 G5:1 E5:1 C5:1 F5:1 E5:1 D5:1 E5:3 C5:1 F5:1 A5:1 G#5:2 B5:1 A5:3 r:3',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 2, 3], arpInst: 'harp', arpRate: 1, bass: 'long',
  },
  vaso6: {
    bpm: 80, bar: 3, chords: 'G:3 C:3 G:3 D:3 Em:3 C:3 Am:3 D:3 G:3 B:3 Em:3 C:3 G:3 D:3 G:3 G:3',
    lead: 'B4:1 D5:1 G5:1 E5:2 D5:1 B4:2 G4:1 A4:3 B4:1 E5:1 G5:1 A5:2 G5:1 E5:3 D5:2 r:1 G5:1 B5:1 D6:1 D#6:2 B5:1 G5:1 E5:1 B4:1 C5:1 E5:1 G5:1 D5:2 B4:1 A4:1 C5:1 F#4:1 G4:3 r:3',
    leadInst: 'harp', counter: 'bell', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long',
  },
  vaso7: {
    bpm: 84, bar: 3, chords: 'G:3 C:3 G:3 D:3 Em:3 C:3 Am:3 D:3 G:3 C:3 G:3 B:3 Em:3 C:3 D:3 G:3 C:3 D:3 B:3 Em:3 C:3 Am:3 D:3 D:3 G:3 C:3 Em:3 C:3 G:3 D:3 G:3 G:3',
    lead: 'B5:1 D6:1 G6:1 E6:2 D6:1 B5:3 A5:3 B5:1 E6:1 G6:1 A6:2 G6:1 E6:1.5 C6:.5 E6:1 D6:3 B5:1 D6:1 G6:1 E6:2 G6:1 B6:2 A6:1 F#6:3 G6:1 F#6:1 E6:1 E6:1 D6:1 C6:1 B5:1 A5:2 G5:3 E5:1 G5:1 C6:1 F#5:1 A5:1 D6:1 D#6:2 B5:1 E6:3 G6:1 E6:1 C6:1 A5:1 C6:1 E6:1 D6:3 F#6:3 B5:1 D6:1 G6:1 E6:2 D6:1 B5:1 G5:1 E5:1 C5:1 E5:1 G5:1 B5:2 D6:1 A5:2 F#5:1 G5:3 r:3',
    leadInst: 'strings', counter: 'bell', pad: 'strings', arp: [0, 1, 2, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'waltz',
  },
  // a shop that taps its feet, five tunes for a hundred boxes, and the dance. All in C: whatever a game plays on top fits
  scarpe1: {
    bpm: 104, chords: 'C:4 Am:4 Dm:4 G:4 C:4 F:4 G:4 C:4 Am:4 Em:4 F:4 C:4 Dm:4 G:4 C:8',
    lead: 'E5:.5 G5:.5 E5:.5 C5:.5 D5:1 r:1 C5:.5 E5:.5 A5:1 G5:2 F5:.5 A5:.5 F5:.5 D5:.5 E5:1 r:1 D5:.5 B4:.5 G4:1 r:2 E5:.5 G5:.5 C6:1 B5:.5 A5:.5 G5:1 A5:.5 F5:.5 C5:1 F5:2 G5:1 F5:.5 D5:.5 B4:1 D5:1 C5:2 r:2 A5:1.5 B5:.5 C6:1 A5:1 G5:1.5 E5:.5 B4:2 A5:.5 G5:.5 F5:1 A5:1 C6:1 G5:2 E5:2 D5:.5 E5:.5 F5:1 A5:1 F5:1 G5:1 D5:1 B4:1 G4:1 C5:3 r:5',
    leadInst: 'pluck', counter: 'bell', pad: 'organ', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'levare', drums: 'soft',
  },
  scarpe2: {
    bpm: 138, chords: 'C:4 G:4 C:4 G:4 F:4 C:4 D:4 G:4 C:4 E:4 Am:4 F:4 C:4 G:4 C:8',
    lead: 'C5:.5 C5:.5 E5:.5 G5:.5 E5:1 C5:1 D5:.5 D5:.5 F5:.5 B5:.5 G5:1 D5:1 C5:.5 C5:.5 E5:.5 G5:.5 C6:1 G5:1 B5:.5 A5:.5 G5:.5 F5:.5 D5:2 A5:1 C6:.5 A5:.5 F5:1 C5:1 G5:1 C6:.5 G5:.5 E5:2 F#5:1 A5:.5 F#5:.5 D5:1 A5:1 G5:1 B4:1 D5:1 G5:1 E5:.5 G5:.5 C6:1 G5:.5 E5:.5 C5:1 E5:.5 G#5:.5 B5:1 G#5:.5 E5:.5 B4:1 A5:1 C6:1 E6:1 C6:1 A5:.5 F5:.5 A5:1 C6:2 G5:.5 E5:.5 C5:1 E5:1 G5:1 F5:.5 D5:.5 B4:1 D5:1 G4:1 C5:1 G4:1 C5:2 r:4',
    leadInst: 'pluck', counter: 'flute', pad: 'organ', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'levare', drums: 'levare',
  },
  scarpe3: {
    bpm: 146, chords: 'C:4 F:4 C:4 G:4 Am:4 F:4 G:4 C:4 F:4 G:4 Em:4 Am:4 Dm:4 G:4 C:8',
    lead: 'G5:1 E5:.5 G5:.5 C6:1 G5:1 A5:1 F5:.5 A5:.5 C6:2 G5:1 E5:.5 G5:.5 E6:1 C6:1 D6:1 B5:1 G5:2 C6:.5 B5:.5 A5:1 E5:1 A5:1 F5:.5 G5:.5 A5:1 C6:2 B5:.5 C6:.5 D6:1 B5:1 G5:1 C6:3 r:1 A5:1 C6:1 F6:1 C6:1 B5:1 D6:1 G5:2 G5:.5 B5:.5 E6:1 B5:1 G5:1 A5:1 C6:1 E5:2 F5:.5 A5:.5 D6:1 A5:1 F5:1 G5:.5 B5:.5 D6:1 F6:1 D6:1 E6:1 D6:.5 C6:.5 C6:2 r:4',
    leadInst: 'flute', counter: 'bell', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'festa',
  },
  scarpe4: {
    bpm: 158, chords: 'Am:4 Am:4 E:4 E:4 Am:4 Dm:4 E:4 Am:4 C:4 G:4 F:4 C:4 Dm:4 Am:4 E:4 Am:4',
    lead: 'A4:.5 C5:.5 E5:.5 C5:.5 A4:.5 C5:.5 E5:1 A5:.5 G#5:.5 A5:.5 B5:.5 C6:1 A5:1 B5:.5 G#5:.5 E5:.5 G#5:.5 B5:1 E5:1 D5:.5 C5:.5 B4:.5 C5:.5 D5:1 E5:1 A4:.5 C5:.5 E5:.5 C5:.5 A5:1 E5:1 F5:.5 D5:.5 F5:.5 A5:.5 D6:1 A5:1 G#5:.5 B5:.5 G#5:.5 E5:.5 D5:1 B4:1 A4:1 E5:1 A5:2 C6:1 G5:.5 E5:.5 C5:1 G5:1 B5:1 G5:.5 D5:.5 B4:1 G5:1 A5:1 F5:.5 C5:.5 A4:1 F5:1 G5:1 E5:1 C5:2 D5:.5 F5:.5 A5:1 D6:1 A5:1 C6:1 A5:1 E5:2 G#5:.5 B5:.5 E5:1 G#5:1 B5:1 A5:1 E5:1 A4:2',
    leadInst: 'brass', counter: 'pluck', pad: 'organ', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'levare', drums: 'levare',
  },
  scarpe5: {
    bpm: 126, chords: 'Am:4 F:4 C:4 G:4 Am:4 Em:4 F:4 G:4 F:4 C:4 Dm:4 Am:4 F:4 G:4 C:8',
    lead: 'E5:1 A5:.5 B5:.5 C6:1 A5:1 A5:1 F5:.5 G5:.5 A5:2 G5:1 E5:.5 G5:.5 C6:1 G5:1 D5:1 G5:1 B5:2 C6:1 A5:.5 C6:.5 E6:1 C6:1 B5:1 G5:1 E5:2 F5:.5 A5:.5 C6:1 A5:1 F5:1 G5:1 B5:1 D6:2 C6:1.5 A5:.5 F5:1 A5:1 G5:1.5 E5:.5 C5:1 E5:1 F5:1 D5:1 A5:2 C6:1 B5:1 A5:2 A5:.5 C6:.5 F5:1 A5:1 C6:1 B5:1 G5:1 D5:1 G5:1 C6:4 r:4',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  scarpe6: {
    bpm: 150, chords: 'C:4 A:4 D:4 G:4 C:4 A:4 D:4 G:4 F:4 C:4 E:4 Am:4 D:4 G:4 C:8',
    lead: 'E5:1.5 G5:.5 C6:1 G5:1 C#6:1.5 A5:.5 E5:2 D5:.5 F#5:.5 A5:1 C6:1 A5:1 B5:1 G5:1 D5:1 r:1 E5:.5 G5:.5 C6:1 E6:1 C6:1 C#6:.5 E6:.5 A5:1 G5:1 E5:1 F#5:1 A5:.5 F#5:.5 D5:1 C5:1 B4:1 D5:1 G5:2 A5:1.5 C6:.5 F6:1 C6:1 E6:1.5 C6:.5 G5:2 G#5:.5 B5:.5 E6:1 D6:1 B5:1 C6:1 A5:1 E5:2 F#5:.5 A5:.5 C6:1 D6:1 A5:1 B5:.5 A5:.5 G5:1 F5:1 D5:1 C5:1 G5:1 C6:2 r:4',
    leadInst: 'brass', counter: 'flute', pad: 'organ', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'festa',
  },
  // one foot, two, ten, a hundred
  scarpe7: {
    bpm: 116, chords: 'C:8 C:4 C:4 C:4 Am:4 F:4 G:4 C:4 G:4 C:4 Em:4 F:4 C:4 Am:4 D:4 F:4 G:4 C:4 F:4 C:8',
    lead: 'r:8 r:8 C5:1 E5:1 G5:2 E5:1 C5:1 A4:2 A4:.5 C5:.5 F5:1 A5:1 F5:1 G5:1 D5:1 B4:1 D5:1 E5:1 G5:1 C6:2 B5:1 G5:1 D5:2 E5:.5 G5:.5 C6:1 G5:1 E5:1 G5:.5 B5:.5 E6:1 B5:1 G5:1 A5:.5 C6:.5 F6:1 C6:1 A5:1 G5:1 C6:1 E6:2 C6:1 E6:1 A5:1 C6:1 F#5:1 A5:1 D6:2 C6:1 A5:1 F5:1 A5:1 B5:1 D6:1 G6:2 E6:1 C6:1 G5:1 C6:1 F6:1 A5:1 C6:2 C6:1 G5:1 C6:2 r:4',
    leadInst: 'flute', counter: 'brass', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  onda1: {
    bpm: 118, chords: 'C:4 Am:4 F:4 G:4 C:4 Em:4 F:4 G:4 Am:4 F:4 C:4 G:4 F:4 G:4 C:8',
    lead: 'C5:.5 E5:.5 G5:1 A5:1 G5:1 E5:1.5 D5:.5 C5:2 F5:.5 A5:.5 C6:1 A5:1 F5:1 G5:3 r:1 C5:.5 E5:.5 G5:1 C6:1 B5:1 G5:1.5 E5:.5 B4:2 A5:1 F5:1 D5:1 F5:1 D5:3 r:1 E5:.5 A5:.5 C6:1 B5:1 A5:1 F5:1.5 A5:.5 C6:2 G5:1 E5:1 C5:1 E5:1 D5:1 G5:1 B5:2 A5:1 C6:1 F5:1 A5:1 B5:1 A5:1 G5:1 F5:1 E5:1 G5:1 C5:4 r:2',
    leadInst: 'flute', counter: 'pluck', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  onda2: {
    bpm: 76, chords: 'Am:4 F:4 C:4 G:4 Am:4 Dm:4 E:4 E:4 F:4 C:4 Dm:4 Am:4 F:4 E:4 Am:8',
    lead: 'A4:1 C5:1 E5:2 F5:1 E5:1 C5:2 G5:1.5 E5:.5 C5:2 D5:3 r:1 E5:1 A5:1 C6:2 A5:1 F5:1 D5:2 E5:1 G#5:1 B5:2 E5:3 r:1 C6:1 A5:1 F5:2 G5:1 E5:1 C5:2 D5:1 F5:1 A5:2 E5:2 C5:2 A4:1 C5:1 F5:2 E5:1 D5:1 B4:2 A4:6 r:2',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long',
  },
  onda3: {
    bpm: 128, chords: 'D:4 G:4 A:4 D:4 Bm:4 G:4 A:4 A:4 G:4 D:4 Em:4 A:4 D:4 A:4 D:8',
    lead: 'D5:.5 F#5:.5 A5:.5 F#5:.5 B5:1 A5:1 G5:.5 B5:.5 D6:1 B5:1 G5:1 E5:.5 A5:.5 C#6:1 A5:2 F#5:3 r:1 D5:.5 F#5:.5 B5:1 A5:1 F#5:1 G5:1 B5:1 D6:2 C#6:1 B5:1 A5:1 G5:1 E5:3 r:1 B5:1 G5:1 D5:1 G5:1 A5:1 F#5:1 D5:2 G5:1 E5:1 B4:1 E5:1 C#5:1 E5:1 A5:2 F#5:.5 A5:.5 D6:1 A5:1 F#5:1 G5:1 E5:1 C#5:2 D5:1 F#5:1 D5:4 r:2',
    leadInst: 'flute', counter: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'festa',
  },
  onda4: {
    bpm: 92, chords: 'Em:4 C:4 G:4 D:4 Em:4 Am:4 B:4 B:4 C:4 G:4 Am:4 Em:4 C:4 B:4 Em:8',
    lead: 'B5:2 G5:1 E5:1 E5:1 G5:1 C6:2 B5:1.5 A5:.5 G5:2 F#5:3 r:1 G5:1 B5:1 E6:2 C6:1 A5:1 E5:2 D#5:1 F#5:1 B5:2 A5:1 F#5:2 r:1 E5:1 G5:1 C6:2 D6:1 B5:1 G5:2 A5:1 C6:1 E5:2 G5:2 E5:2 C5:1 E5:1 G5:2 F#5:1 D#5:1 B4:2 E5:6 r:2',
    leadInst: 'bell', counter: 'harp', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'ostinato', drums: 'soft',
  },
  onda5: {
    bpm: 140, chords: 'Dm:4 Dm:4 Bb:4 C:4 Dm:4 Gm:4 A:4 A:4 Bb:4 F:4 Gm:4 Dm:4 Bb:4 A:4 Dm:8',
    lead: 'D5:1 A5:2 G5:.5 F5:.5 E5:1 F5:1 D5:2 Bb4:1 D5:1 F5:1.5 Bb5:.5 A5:1 G5:1 E5:2 D5:1 A5:1 D6:2 Bb5:1 G5:1 D5:2 C#5:1 E5:1 A5:2 G5:1 E5:1 C#5:1 r:1 F5:1 Bb5:1 D6:2 C6:1.5 A5:.5 F5:2 G5:1 Bb5:1 D5:2 A5:2 F5:2 D5:1 F5:1 Bb5:2 A5:1 G5:1 E5:1 C#5:1 D5:6 r:2',
    leadInst: 'strings', counter: 'bell', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'ostinato', drums: 'battle',
  },
  onda6: {
    bpm: 80, chords: 'C:4 G:4 Am:4 Em:4 F:4 C:4 Dm:4 G:4 C:4 E:4 Am:4 F:4 C:4 G:4 C:8',
    lead: 'C5:1 E5:1 G5:2 A5:1 G5:1 D5:2 E5:1 A5:1 C6:2 B5:1 G5:1 E5:2 F5:1 A5:1 C6:1 A5:1 G5:2 E5:2 D5:1 F5:1 A5:2 G5:3 r:1 C5:1 E5:1 G5:1 C6:1 B5:1 G#5:1 E5:2 A5:1 C6:1 E6:2 C6:1 A5:1 F5:2 G5:1.5 E5:.5 C5:2 D5:1 B4:1 G4:2 C5:6 r:2',
    leadInst: 'flute', counter: 'harp', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 1, bass: 'long',
  },
  polvere1: {
    bpm: 92, chords: 'F:4 Dm:4 Bb:4 C:4 F:4 Am:4 Bb:4 C:4 Dm:4 Bb:4 F:4 C:4 Bb:4 C:4 F:8',
    lead: 'C5:1.5 D5:.5 F5:2 A5:1.5 G5:.5 F5:2 D5:1.5 F5:.5 Bb5:2 G5:3 r:1 C5:1.5 D5:.5 F5:1 A5:1 C6:2 A5:2 Bb5:1 A5:1 G5:1 F5:1 G5:3 r:1 A5:1.5 F5:.5 D5:2 F5:1.5 D5:.5 Bb4:2 C5:1 F5:1 A5:2 G5:3 E5:1 D5:1 F5:1 Bb5:2 A5:1 G5:1 E5:2 F5:6 r:2',
    leadInst: 'flute', counter: 'pluck', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  polvere2: {
    bpm: 84, chords: 'Dm:4 Gm:4 C:4 F:4 Bb:4 Gm:4 A:4 Dm:4 F:4 C:4 Bb:4 F:4 Gm:4 Dm:4 A:4 Dm:4',
    lead: 'A4:1 D5:1 F5:1.5 E5:.5 D5:2 Bb4:2 C5:1 E5:1 G5:1.5 F5:.5 A5:3 r:1 Bb5:1.5 A5:.5 F5:2 G5:1.5 F5:.5 D5:2 E5:1 C#5:1 A4:2 D5:3 r:1 A5:1 C6:1 A5:1 F5:1 G5:2 E5:2 F5:1 D5:1 Bb4:2 C5:3 r:1 Bb4:1 D5:1 G5:2 F5:1.5 E5:.5 D5:2 C#5:1 E5:1 A5:2 D5:4',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'ostinato', drums: 'soft',
  },
  polvere3: {
    bpm: 132, chords: 'F:3 C:3 Dm:3 Bb:3 F:3 Gm:3 C:3 C:3 F:3 A:3 Dm:3 Bb:3 F:3 C:3 F:3 F:3',
    lead: 'C5:1 F5:1 A5:1 G5:2 E5:1 F5:1 A5:1 D6:1 C6:2 Bb5:1 A5:1 F5:1 C5:1 D5:2 G5:1 E5:3 G5:2 r:1 C5:1 F5:1 A5:1 C#6:2 A5:1 D6:1 A5:1 F5:1 G5:1 Bb5:1 D6:1 C6:2 A5:1 G5:1 A5:1 E5:1 F5:3 F5:2 r:1',
    leadInst: 'organ', counter: 'bell', pad: 'strings', arp: [0, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'waltz', drums: 'waltz',
  },
  polvere4: {
    bpm: 66, chords: 'D:4 Bm:4 G:4 A:4 D:4 F#:4 Bm:4 A:4 G:4 D:4 Em:4 A:4 G:4 A:4 D:8',
    lead: 'F#5:3 E5:1 D5:2 B4:2 D5:3 B4:1 C#5:2 E5:2 F#5:2 A5:2 A#5:2 F#5:2 B5:3 A5:1 A5:2 E5:2 G5:2 B5:2 A5:2 F#5:2 G5:2 E5:2 C#5:2 E5:2 D5:1 G5:1 B5:2 A5:1 G5:1 E5:2 D5:6 r:2',
    leadInst: 'harp', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'bell', arpRate: 1, bass: 'long',
  },
  polvere5: {
    bpm: 152, chords: 'F:4 C:4 Dm:4 Bb:4 F:4 C:4 Bb:2 C:2 F:4 Bb:4 F:4 Gm:4 C:4 F:4 C:4 Bb:2 C:2 F:4',
    lead: 'C5:.5 F5:.5 A5:.5 F5:.5 C6:1 A5:1 G5:.5 E5:.5 G5:.5 Bb5:.5 G5:2 F5:.5 A5:.5 D6:.5 A5:.5 F5:1 A5:1 Bb5:.5 A5:.5 G5:.5 F5:.5 D5:2 C5:.5 F5:.5 A5:.5 F5:.5 C6:1 A5:1 G5:1 E5:1 C6:2 Bb5:1 D6:1 C6:1 E5:1 F5:3 r:1 D6:1 Bb5:1 F5:1 D5:1 C6:1 A5:1 F5:2 Bb5:.5 A5:.5 G5:1 D5:1 G5:1 E5:1 G5:1 C6:2 A5:.5 C6:.5 A5:.5 F5:.5 C5:2 E5:.5 G5:.5 C6:.5 G5:.5 E5:2 D5:1 F5:1 G5:1 E5:1 F5:3 r:1',
    leadInst: 'flute', counter: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'festa',
  },
  polvere6: {
    bpm: 72, chords: 'F:4 C:4 Dm:4 Am:4 Bb:4 F:4 Gm:4 C:4 F:4 A:4 Dm:4 Bb:4 F:4 C:4 F:8',
    lead: 'A4:1 C5:1 F5:2 E5:1 D5:1 C5:2 D5:1 F5:1 A5:2 G5:1 F5:1 E5:2 D5:1 F5:1 Bb5:2 A5:2 C5:2 Bb4:1 D5:1 G5:2 E5:3 r:1 A5:1 C6:1 A5:1 F5:1 G5:1 E5:1 C#5:2 D5:1 F5:1 A5:2 Bb5:1 A5:1 G5:1 F5:1 A5:2 F5:2 G5:1 F5:1 E5:2 F5:6 r:2',
    leadInst: 'flute', counter: 'harp', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 1, bass: 'long',
  },
  freccia1: {
    bpm: 92, chords: 'Dm:4 G:4 Bb:4 F:4 Gm:4 Dm:4 A:4 Dm:4 F:4 C:4 Bb:4 Am:4 Gm:4 Bb:4 A:4 Dm:4',
    lead: 'A5:2 F5:1 D5:1 B4:1 D5:1 G5:2 F5:1.5 D5:.5 Bb4:2 C5:1 F5:1 A5:2 Bb5:1 A5:1 G5:2 F5:1 E5:1 D5:2 E5:1.5 C#5:.5 A4:2 D5:3 r:1 A5:1 C6:1 A5:2 G5:1.5 E5:.5 C5:2 D5:1 F5:1 Bb5:2 A5:1 G5:1 E5:2 G5:1 Bb5:1 D6:2 C6:1 Bb5:1 F5:2 E5:1 A5:1 C#6:2 D6:3 r:1',
    leadInst: 'bell', counter: 'harp', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'long',
  },
  // narrow streets, quick feathers
  freccia2: {
    bpm: 104, chords: 'Am:4 F:4 C:4 G:4 Am:4 Dm:4 E:4 Am:4 C:4 G:4 F:4 C:4 Dm:4 F:4 E:4 Am:4',
    lead: 'E5:.5 A5:.5 C6:1 B5:.5 A5:.5 E5:1 F5:.5 A5:.5 C6:1 A5:2 G5:.5 E5:.5 C5:1 E5:1 G5:1 B5:1 A5:.5 G5:.5 D5:2 A5:.5 B5:.5 C6:1 E6:1 C6:1 D6:1 C6:.5 A5:.5 F5:2 E5:.5 G#5:.5 B5:1 D6:1 B5:1 A5:3 r:1 G5:1 C6:1 E6:1 D6:.5 C6:.5 B5:1 D6:1 G5:2 A5:.5 C6:.5 F6:1 E6:.5 C6:.5 A5:1 G5:2 E5:1 C5:1 D5:.5 F5:.5 A5:1 D6:1 A5:1 C6:1 A5:1 F5:2 E5:1 G#5:1 B5:1 G#5:1 A5:3 r:1',
    leadInst: 'pluck', counter: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // the biggest lamp of all, switched off
  freccia3: {
    bpm: 84, chords: 'Em:4 C:4 G:4 D:4 Am:4 Em:4 B:4 Em:4 C:4 D:4 G:4 Em:4 Am:4 C:4 B:4 Em:4',
    lead: 'B4:2 E5:2 G5:3 E5:1 D5:2 B4:1 G4:1 A4:2 F#5:2 E5:1 C5:1 A5:2 G5:2 E5:2 F#5:1 D#5:1 B4:2 E5:4 G5:1 C6:1 E6:2 D6:1 A5:1 F#5:2 B5:2 D6:1 B5:1 G5:3 E5:1 C6:1 A5:1 E5:2 G5:1 E5:1 C5:2 D#5:1 F#5:1 B5:2 E5:4',
    leadInst: 'flute', counter: 'bell', pad: 'organ', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'pulse',
  },
  // the whole shot, in one go
  freccia4: {
    bpm: 126, chords: 'D:4 A:4 Bm:4 G:4 D:4 G:4 A:4 D:4 Bm:4 F#m:4 G:4 D:4 Em:4 G:4 A:4 D:4',
    lead: 'A5:1 D6:1 F#6:1.5 E6:.5 E6:1 C#6:1 A5:2 B5:1 D6:1 F#6:1 D6:1 B5:1.5 A5:.5 G5:2 F#5:.5 G5:.5 A5:1 D6:1 E6:1 D6:1 B5:1 G6:2 E6:1 C#6:1 E6:1 A5:1 D6:3 r:1 F#6:1.5 D6:.5 B5:2 A5:1 C#6:1 F#6:2 G6:1 F#6:.5 E6:.5 D6:1 B5:1 A5:1 D6:1 F#6:2 G6:1 E6:1 B5:2 D6:1 B5:1 G5:2 A5:1 C#6:1 E6:1 G6:1 D6:3 r:1',
    leadInst: 'flute', counter: 'brass', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'levare', drums: 'levare',
  },
  // someone very large, holding her breath
  freccia5: {
    bpm: 66, chords: 'Bm:4 G:4 D:4 A:4 Em:4 Bm:4 F#:4 Bm:4',
    lead: 'F#5:3 D5:1 B4:2 G5:2 F#5:2 A5:2 E5:3 C#5:1 G5:2 B5:2 F#5:3 D5:1 C#5:2 A#4:2 B4:4',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 1, bass: 'drone',
  },
  drago1: {
    bpm: 116, chords: 'Dm:4 Bb:4 F:4 C:4 Dm:4 Gm:4 A:4 Dm:4 F:4 C:4 Gm:4 Dm:4 Bb:4 C:4 A:4 Dm:4',
    lead: 'D5:1.5 E5:.5 F5:1 A5:1 G5:1 F5:1 D5:2 C5:1 F5:1 A5:1.5 G5:.5 E5:3 G5:1 F5:1.5 E5:.5 D5:1 F5:1 G5:1 Bb5:1 A5:1 G5:1 E5:1 C#5:1 E5:1 A5:1 D5:4 A5:2 C6:1 A5:1 G5:1.5 E5:.5 C5:2 Bb5:1.5 A5:.5 G5:1 Bb5:1 A5:2 F5:1 D5:1 D5:1 F5:1 Bb5:1 D6:1 C6:1.5 Bb5:.5 G5:1 E5:1 A5:1 G5:.5 F5:.5 E5:1 C#5:1 D5:4',
    leadInst: 'flute', counter: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // every note comes back with an edge
  drago2: {
    bpm: 122, chords: 'Em:4 C:4 D:4 Bm:4 Em:4 Am:4 B:4 Em:4 G:4 D:4 C:4 Em:4 Am:4 C:4 B:4 Em:4',
    lead: 'E5:.5 G5:.5 B5:1 E6:1 D6:1 C6:1 B5:.5 A5:.5 G5:2 F#5:.5 A5:.5 D6:1 C6:1 A5:1 B5:3 r:1 E5:.5 G5:.5 B5:1 G5:1 E5:1 A5:1 C6:1 E6:1 C6:1 B5:1 D#5:1 F#5:1 A5:1 G5:3 r:1 D6:1.5 B5:.5 G5:1 D5:1 F#5:1 A5:1 D6:2 E6:1 D6:.5 C6:.5 G5:1 C6:1 B5:3 r:1 C6:1 A5:1 E5:1 A5:1 G5:1 C6:1 E6:1 D6:1 B5:1 F#5:1 D#5:1 B4:1 E5:3 r:1',
    leadInst: 'bell', counter: 'strings', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // a wood that breathes in four
  drago3: {
    bpm: 108, chords: 'C:4 Am:4 F:4 G:4 C:4 Em:4 F:4 G:4 Am:4 F:4 C:4 G:4 F:4 Em:4 Dm:4 C:4',
    lead: 'E5:2 G5:2 C6:1.5 B5:.5 A5:2 A5:1 G5:1 F5:1 A5:1 G5:3 D5:1 E5:2 G5:1 C6:1 B5:2 G5:2 A5:1 C6:1 F5:1 A5:1 G5:3 r:1 C6:2 A5:1 E5:1 F5:1 A5:1 C6:2 G5:1.5 E5:.5 C5:1 E5:1 D5:3 G5:1 A5:1.5 G5:.5 F5:1 C5:1 G5:1 B5:1 E5:2 F5:1 D5:1 A4:1 D5:1 C5:3 r:1',
    leadInst: 'flute', counter: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // where the hours are made, by the dozen
  drago4: {
    bpm: 128, chords: 'Gm:4 Eb:4 Bb:4 F:4 Gm:4 Cm:4 D:4 Gm:4 Bb:4 F:4 Eb:4 Gm:4 Cm:4 Eb:4 D:4 Gm:4',
    lead: 'G5:1 Bb5:.5 A5:.5 G5:1 D5:1 Eb5:1 G5:1 Bb5:2 D6:1 Bb5:.5 C6:.5 D6:1 F5:1 A5:2 C6:2 Bb5:1 A5:.5 G5:.5 D5:1 G5:1 Eb5:1 G5:1 C6:1 Eb6:1 D6:1 A5:1 F#5:1 D5:1 G5:3 r:1 D6:1.5 C6:.5 Bb5:1 F5:1 A5:1 C6:1 F5:2 G5:1 Bb5:1 Eb6:1 D6:1 D6:2 Bb5:1 G5:1 C6:1 Eb5:1 G5:1 C6:1 Bb5:1 G5:1 Eb5:1 Bb4:1 A4:1 D5:1 F#5:1 A5:1 G5:3 r:1',
    leadInst: 'strings', counter: 'brass', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // whoever puts things out works to this
  drago5: {
    bpm: 124, chords: 'Am:4 F:4 Dm:4 E:4 Am:4 C:4 F:4 E:4 Dm:4 Am:4 Bb:4 F:4 Dm:4 F:4 E:4 Am:4',
    lead: 'A4:1 C5:.5 B4:.5 A4:1 E5:1 F5:1.5 E5:.5 C5:2 D5:1 F5:.5 E5:.5 D5:1 A5:1 G#5:2 E5:2 A4:1 C5:.5 B4:.5 A4:1 E5:1 G5:1.5 E5:.5 C5:2 F5:1 A5:1 C6:1 A5:1 B5:2 G#5:1 E5:1 F5:1.5 E5:.5 D5:1 A4:1 C5:1 E5:1 A5:2 Bb5:1 A5:.5 G5:.5 F5:1 D5:1 C5:1 F5:1 A5:2 D5:1 F5:1 A5:1 D6:1 C6:1 A5:1 F5:1 C5:1 B4:1 E5:1 G#5:1 B5:1 A5:3 r:1',
    leadInst: 'brass', counter: 'strings', pad: 'dark', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // the same tune as the first night, and now everybody is awake
  drago6: {
    bpm: 124, chords: 'D:4 A:4 Bm:4 G:4 D:4 F#m:4 G:4 A:4 Bm:4 G:4 D:4 A:4 G:4 D:4 A:4 D:4',
    lead: 'D5:1.5 E5:.5 F#5:1 A5:1 C#6:1 B5:1 A5:2 D6:1 C#6:1 B5:1 F#5:1 G5:3 B5:1 A5:1.5 B5:.5 D6:1 F#5:1 A5:1 C#6:1 F#5:2 G5:1 B5:1 D6:1 B5:1 C#6:2 A5:2 B5:1.5 C#6:.5 D6:1 F#6:1 E6:1 D6:1 B5:2 A5:1 D6:1 F#5:1 A5:1 E5:3 A5:1 B5:1.5 A5:.5 G5:1 D5:1 F#5:1 A5:1 D6:2 C#6:1 B5:1 A5:1 E5:1 D5:4',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // two chairs, one game, all the time in the world
  scacchi1: {
    bpm: 92, chords: 'Am:4 G:4 C:4 Dm:4 F:4 C:4 E:4 Am:4 C:4 F:4 F:4 G:4 Am:4 F:4 E:4 Am:4',
    lead: 'A4:1 C5:.5 E5:.5 D5:1 C5:1 B4:1 D5:.5 F5:.5 E5:1 D5:1 C5:1 E5:.5 A5:.5 G5:1 E5:1 F5:1.5 E5:.5 D5:2 E5:1 F5:.5 G5:.5 A5:1 F5:1 G5:1 E5:.5 C5:.5 E5:2 D5:1 C5:.5 D5:.5 E5:1 B4:1 A4:3 r:1 C5:1 E5:.5 G5:.5 C6:1 B5:1 A5:1 F5:.5 A5:.5 G5:2 F5:1 A5:.5 F5:.5 E5:1 C5:1 D5:1 E5:.5 D5:.5 B4:2 A4:1 C5:.5 E5:.5 A5:1 G5:1 F5:1 E5:.5 D5:.5 C5:1 E5:1 D5:1 F5:.5 D5:.5 B4:1 E5:1 A4:3 r:1',
    leadInst: 'pluck', counter: 'flute', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // the lamp is low, and nobody has moved
  scacchi2: {
    bpm: 70, chords: 'C:4 Am:4 F:4 Dm:4 Dm:4 C:4 G:4 Am:4 Am:4 F:4 C:4 C:4 Dm:4 Am:4 E:4 Am:4',
    lead: 'E5:3 D5:1 C5:2 A4:2 F5:3 E5:1 D5:4 D5:2 F5:1 A5:1 G5:2 E5:2 F5:1 E5:1 D5:1 B4:1 C5:3 r:1 A5:3 G5:1 F5:2 C5:2 G5:3 F5:1 E5:4 F5:2 E5:1 D5:1 C5:2 E5:2 D5:1 C5:1 B4:1 G#4:1 A4:3 r:1',
    leadInst: 'flute', counter: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: null,
  },
  // the blanket comes down the board, one row at a time
  scacchi3: {
    bpm: 118, chords: 'Am:4 F:4 Dm:4 E:4 Am:4 F:4 E:4 Am:4 Am:4 Em:4 F:4 E:4 Am:4 Dm:4 E:4 Am:4',
    lead: 'A4:.5 A4:.5 E5:1 D5:.5 C5:.5 B4:1 C5:.5 C5:.5 A5:1 G5:.5 F5:.5 E5:1 F5:.5 F5:.5 D5:1 F5:.5 A5:.5 G5:1 E5:1 G#5:1 B5:1 E5:1 A4:.5 A4:.5 E5:1 D5:.5 C5:.5 B4:1 C5:.5 D5:.5 E5:1 F5:1 A5:1 G#5:1 F5:.5 E5:.5 D5:1 B4:1 A4:3 r:1 E5:1 A5:1.5 B5:.5 C6:1 B5:1 G5:1 E5:2 A5:1 F5:1.5 G5:.5 A5:1 G#5:2 E5:2 C6:1.5 B5:.5 A5:1 E5:1 F5:1.5 E5:.5 D5:1 F5:1 E5:1 G#5:1 B5:1 D6:1 A5:3 r:1',
    leadInst: 'strings', counter: 'brass', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // a yard, a ball, and five minutes before somebody's mother calls
  cortile1: {
    bpm: 138, chords: 'G:4 C:4 G:4 D:4 G:4 C:4 D:4 G:4 Em:4 Em:4 C:4 D:4 Em:4 C:4 D:4 G:4',
    lead: 'G4:.5 B4:.5 D5:1 D5:.5 E5:.5 D5:1 C5:.5 E5:.5 G5:1 G5:.5 A5:.5 G5:1 B5:1 A5:.5 G5:.5 E5:1 D5:1 A4:.5 B4:.5 C5:1 D5:2 G4:.5 B4:.5 D5:1 D5:.5 E5:.5 D5:1 C5:.5 E5:.5 G5:1 A5:1 B5:1 C6:1 B5:.5 A5:.5 G5:1 F#5:1 G5:3 r:1 B5:1.5 B5:.5 A5:1 G5:1 E5:1.5 G5:.5 B5:2 C6:1.5 C6:.5 B5:1 A5:1 D5:1 F#5:1 A5:2 B5:1.5 B5:.5 A5:1 G5:1 E5:1 G5:1 C6:1 B5:1 A5:1 C6:1 F#5:1 A5:1 G5:3 r:1',
    leadInst: 'brass', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'festa', altInst: 'flute',
  },
  // the same game, in a ballroom, by candlelight
  cortile2: {
    bpm: 126, chords: 'Em:4 Em:4 Am:4 B:4 Em:4 G:4 B:4 Em:4 G:4 G:4 Am:4 G:4 D:4 C:4 B:4 Em:4',
    lead: 'E5:1 B5:1 B5:1 A5:.5 G5:.5 F#5:1 G5:1 E5:2 C5:1 E5:1 A5:1 G5:1 F#5:1 D#5:1 B4:2 E5:1 B5:1 B5:1 C6:.5 B5:.5 A5:1 B5:1 G5:2 A5:1 G5:1 F#5:1 D#5:1 E5:3 r:1 G5:1.5 F#5:.5 G5:1 B5:1 D6:2 B5:2 C6:1.5 B5:.5 A5:1 C6:1 B5:3 r:1 A5:1.5 G5:.5 F#5:1 A5:1 G5:1 E5:1 C5:2 F#5:1 A5:1 D#5:1 F#5:1 E5:3 r:1',
    leadInst: 'harp', counter: 'bell', pad: 'organ', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft', altInst: 'strings',
  },
  // a final. Nobody here has ever seen one
  cortile3: {
    bpm: 144, chords: 'G:4 Am:4 Em:4 D:4 G:4 G:4 D:4 G:4 C:4 G:4 Am:4 D:4 C:4 G:4 D:4 G:4',
    lead: 'D5:1 D5:.5 D5:.5 G5:2 A5:1 A5:.5 B5:.5 C6:2 B5:1 G5:1 E5:1 G5:1 A5:3 r:1 D5:1 D5:.5 D5:.5 G5:2 B5:1 B5:.5 C6:.5 D6:2 C6:1 B5:1 A5:1 F#5:1 G5:3 r:1 E6:1.5 D6:.5 C6:1 B5:1 D6:1.5 C6:.5 B5:1 G5:1 C6:1.5 B5:.5 A5:1 E5:1 F#5:1 G5:1 A5:2 E6:1.5 D6:.5 C6:1 B5:1 D6:1 B5:1 G5:1 B5:1 A5:1 D5:1 F#5:1 A5:1 G5:3 r:1',
    leadInst: 'brass', counter: 'strings', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'ostinato', drums: 'festa', altInst: 'strings',
  },
  // the quills have a tune, and then the pond has another one
  ponte1: {
    bpm: 104, chords: 'Am:4 F:4 G:4 C:4 Am:4 F:4 G:4 Am:4 Am:4 F:4 G:4 C:4 Am:4 F:4 G:4 Am:4',
    lead: 'A4:.5 C5:.5 E5:1 D5:.5 C5:.5 E5:1 F5:.5 E5:.5 C5:1 A4:2 G4:.5 B4:.5 D5:1 B4:.5 D5:.5 G5:1 E5:1 C5:1 E5:2 A5:.5 G5:.5 E5:1 C5:.5 D5:.5 E5:1 F5:.5 E5:.5 D5:1 C5:1 A4:1 B4:.5 C5:.5 D5:1 E5:.5 D5:.5 B4:1 A4:3 r:1 r:32', due: 'r:32 E4:3 A4:1 C5:3 A4:1 B4:3 D5:1 G4:4 C5:3 E5:1 A4:3 C5:1 B4:2 G4:2 A4:3 r:1', dueInst: 'brass',
    leadInst: 'pluck', counter: 'bell', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // the same evening, seen from both sides
  ponte2: {
    bpm: 72, chords: 'Am:4 F:4 G:4 C:4 Am:4 F:4 G:4 Am:4 F:4 G:4 Em:4 Am:4 F:4 G:4 Am:4 Am:4',
    lead: 'E4:3 A4:1 C5:3 A4:1 B4:3 D5:1 G4:4 C5:3 E5:1 A4:3 C5:1 B4:2 G4:2 A4:3 r:1 A4:2 C5:2 B4:2 D5:2 B4:2 G4:1 B4:1 A4:3 r:1 C5:2 F5:2 D5:2 B4:2 A4:3 r:1 r:4',
    leadInst: 'flute', counter: 'bell', pad: 'pad', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: null,
  },
  // both at once: they always fitted
  ponte3: {
    bpm: 112, chords: 'Am:4 F:4 G:4 C:4 Am:4 F:4 G:4 Am:4 Am:4 F:4 G:4 C:4 Am:4 F:4 G:4 Am:4',
    lead: 'A4:.5 C5:.5 E5:1 D5:.5 C5:.5 E5:1 F5:.5 E5:.5 C5:1 A4:2 G4:.5 B4:.5 D5:1 B4:.5 D5:.5 G5:1 E5:1 C5:1 E5:2 A5:.5 G5:.5 E5:1 C5:.5 D5:.5 E5:1 F5:.5 E5:.5 D5:1 C5:1 A4:1 B4:.5 C5:.5 D5:1 E5:.5 D5:.5 B4:1 A4:3 r:1 A4:.5 C5:.5 E5:1 D5:.5 C5:.5 E5:1 F5:.5 E5:.5 C5:1 A4:2 G4:.5 B4:.5 D5:1 B4:.5 D5:.5 G5:1 E5:1 C5:1 E5:2 A5:.5 G5:.5 E5:1 C5:.5 D5:.5 E5:1 F5:.5 E5:.5 D5:1 C5:1 A4:1 B4:.5 C5:.5 D5:1 E5:.5 D5:.5 B4:1 A4:3 r:1', due: 'E4:3 A4:1 C5:3 A4:1 B4:3 D5:1 G4:4 C5:3 E5:1 A4:3 C5:1 B4:2 G4:2 A4:3 r:1 E4:3 A4:1 C5:3 A4:1 B4:3 D5:1 G4:4 C5:3 E5:1 A4:3 C5:1 B4:2 G4:2 A4:3 r:1', dueInst: 'brass',
    leadInst: 'flute', counter: 'bell', pad: 'strings', arp: [0, 2, 1, 2, 3, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'festa',
  },
  // a kite, and all that blue
  strappo1: {
    bpm: 108, chords: 'G:4 C:4 Em:4 D:4 G:4 G:4 Am:4 G:4 Em:4 C:4 Am:4 G:4 Em:4 G:4 D:4 G:4',
    lead: 'D5:1 G5:1.5 A5:.5 B5:1 A5:1 G5:1 E5:1.5 D5:.5 G5:3 B4:1 F#5:1.5 E5:.5 D5:1 A4:1 D5:1 G5:1.5 A5:.5 B5:1 D6:1.5 C6:.5 B5:1 A5:1 G5:1 E5:1 A5:1 G5:1 F#5:1 G5:2 r:1 E5:1.5 G5:.5 B5:2 A5:1 G5:1 E5:2 C5:1 E5:1 G5:1 E5:1 D5:3 r:1 E5:1.5 G5:.5 B5:2 D6:1 B5:1 G5:2 A5:1 C6:1 B5:1 A5:1 G5:3 r:1',
    leadInst: 'flute', counter: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // the same kite, from the side where it is always night
  strappo2: {
    bpm: 76, chords: 'Em:4 Em:4 G:4 Em:4 Am:4 Am:4 B:4 Em:4 Em:4 G:4 Am:4 B:4 C:4 Am:4 B:4 Em:4',
    lead: 'B4:2 E5:2 G5:3 F#5:1 E5:2 D5:1 B4:1 B4:3 r:1 C5:2 E5:2 A5:3 G5:1 F#5:2 D#5:1 F#5:1 E5:3 r:1 G5:2 B5:2 D6:2 B5:2 A5:2 G5:1 E5:1 F#5:3 r:1 G5:1.5 F#5:.5 E5:2 C5:2 E5:2 D#5:2 F#5:1 B4:1 E5:3 r:1',
    leadInst: 'bell', counter: 'flute', pad: 'pad', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: null,
  },
  strappo3: {
    bpm: 126, chords: 'Em:4 D:4 G:4 B:4 Em:4 Am:4 B:4 Em:4 Em:4 D:4 C:4 B:4 Em:4 Am:4 B:4 Em:4',
    lead: 'E5:.5 E5:.5 G5:1 B5:1 A5:.5 G5:.5 F#5:1 D5:1 F#5:1 A5:1 G5:.5 G5:.5 B5:1 D6:1 C6:.5 B5:.5 A5:1 F#5:1 D#5:2 E5:.5 E5:.5 G5:1 B5:1 D6:1 C6:1.5 B5:.5 A5:1 G5:1 F#5:1 A5:1 D#5:1 F#5:1 E5:3 r:1 B5:1.5 C6:.5 B5:1 G5:1 A5:1.5 B5:.5 A5:1 F#5:1 G5:1.5 A5:.5 G5:1 E5:1 F#5:2 D#5:2 B5:1.5 C6:.5 D6:1 B5:1 C6:1.5 B5:.5 A5:1 G5:1 F#5:1 G5:1 A5:1 D#5:1 E5:3 r:1',
    leadInst: 'strings', counter: 'brass', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // by candlelight: somebody is reading, somebody is folding
  lettera1: {
    bpm: 84, chords: 'Dm:4 Dm:4 F:4 Dm:4 F:4 Bb:4 Dm:4 A:4 Bb:4 Bb:4 C:4 F:4 Gm:4 F:4 A:4 Dm:4',
    lead: 'A4:1 D5:1.5 E5:.5 F5:3 E5:1 D5:1 A5:1.5 G5:.5 F5:1 E5:1 D5:3 r:1 F5:1 A5:1.5 C6:.5 Bb5:3 A5:1 G5:1 F5:1.5 E5:.5 D5:1 F5:1 E5:3 r:1 D5:1 Bb4:1.5 C5:.5 D5:3 F5:1 E5:1 C5:1.5 D5:.5 E5:1 G5:1 F5:3 r:1 Bb5:1.5 A5:.5 G5:1 F5:1 A5:1.5 G5:.5 F5:1 E5:1 F5:1 E5:1 C#5:1 E5:1 D5:4',
    leadInst: 'flute', counter: null, pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'long', drums: null,
  },
  lettera2: {
    bpm: 92, chords: 'D:4 D:4 G:4 D:4 D:4 G:4 D:4 A:4 G:4 G:4 A:4 D:4 G:4 D:4 A:4 D:4',
    lead: 'A4:1 D5:1.5 E5:.5 F#5:3 E5:1 D5:1 A5:1.5 G5:.5 F#5:1 E5:1 D5:3 r:1 F#5:1 A5:1.5 C#6:.5 B5:3 A5:1 G5:1 F#5:1.5 E5:.5 D5:1 F#5:1 E5:3 r:1 D5:1 B4:1.5 C#5:.5 D5:3 F#5:1 E5:1 C#5:1.5 D5:.5 E5:1 G5:1 F#5:3 r:1 B5:1.5 A5:.5 G5:1 F#5:1 A5:1.5 G5:.5 F#5:1 E5:1 F#5:1 E5:1 C#5:1 E5:1 D5:4',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: null,
  },
  // a waltz that has lost its last note, and then the same waltz
  carillon1: {
    bpm: 108, bar: 3, chords: 'D:3 D:3 G:3 D:3 Em:3 A:3 D:3 A:3 G:3 D:3 Em:3 A:3 D:3 G:3 A:3 A:3',
    lead: 'F#5:2 A5:1 A5:1 G5:1 F#5:1 B5:2 G5:1 F#5:1.5 E5:.5 D5:1 E5:1 F#5:1 G5:1 A5:1.5 G5:.5 C#5:1 D5:1 E5:1 F#5:1 E5:3 B5:1 D6:1 B5:1 A5:1 F#5:1 D5:1 G5:1 F#5:1 E5:1 C#5:1.5 E5:1.5 F#5:2 A5:1 B5:1 A5:1 G5:1 E5:3 r:3',
    leadInst: 'bell', counter: null, pad: null, arp: [0, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'long', drums: null,
  },
  carillon2: {
    bpm: 116, bar: 3, chords: 'D:3 D:3 G:3 D:3 Em:3 A:3 D:3 A:3 G:3 D:3 Em:3 A:3 D:3 G:3 A:3 D:3',
    lead: 'F#5:2 A5:1 A5:1 G5:1 F#5:1 B5:2 G5:1 F#5:1.5 E5:.5 D5:1 E5:1 F#5:1 G5:1 A5:1.5 G5:.5 C#5:1 D5:1 E5:1 F#5:1 E5:3 B5:1 D6:1 B5:1 A5:1 F#5:1 D5:1 G5:1 F#5:1 E5:1 C#5:1.5 E5:1.5 F#5:2 A5:1 B5:1 A5:1 G5:1 E5:1 C#5:2 D5:3',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // somebody is out there, and somebody is keeping a light for them
  vespera1: {
    bpm: 92, bar: 3, chords: 'F:3 C:3 Dm:3 Bb:3 F:3 Gm:3 C:3 C:3 Dm:3 Bb:3 F:3 C:3 Gm:3 C:3 F:3 F:3',
    lead: 'A5:1.5 C6:.5 A5:1 G5:2 E5:1 F5:1.5 A5:.5 F5:1 D5:3 C5:1 F5:1 A5:1 Bb5:2 D5:1 G5:3 r:3 A5:1 D6:1 A5:1 Bb5:1.5 A5:.5 F5:1 A5:2 C5:1 G5:3 Bb5:1 A5:1 G5:1 E5:1 G5:1 C6:1 A5:3 r:3',
    leadInst: 'flute', counter: 'harp', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long', drums: null,
  },
  vespera2: {
    bpm: 104, bar: 3, chords: 'Dm:3 A:3 Dm:3 Gm:3 Bb:3 F:3 Gm:3 A:3 Dm:3 C:3 Bb:3 A:3 Gm:3 A:3 Dm:3 Dm:3',
    lead: 'D5:1 F5:1 A5:1 G5:1.5 E5:.5 C#5:1 D5:2 A4:1 Bb4:1 D5:1 G5:1 F5:1.5 D5:.5 Bb4:1 C5:2 A4:1 Bb4:1 D5:1 G5:1 E5:3 F5:1 A5:1 D6:1 C6:1.5 G5:.5 E5:1 D5:1 F5:1 Bb5:1 A5:3 G5:1 Bb5:1 G5:1 E5:1 A5:1 C#5:1 D5:3 r:3',
    leadInst: 'strings', counter: 'flute', pad: 'dark', arp: [0, 2, 1], arpInst: 'pluck', arpRate: 1, bass: 'walk', drums: 'soft',
  },
  vespera3: {
    bpm: 72, bar: 3, chords: 'F:3 C:3 Dm:3 Am:3 Bb:3 F:3 Gm:3 C:3 F:3 Am:3 Bb:3 F:3 Gm:3 C:3 F:3 F:3',
    lead: 'C5:1 F5:1 A5:1 G5:3 F5:1 A5:1 D6:1 C6:3 D6:1.5 C6:.5 Bb5:1 A5:2 F5:1 G5:1 Bb5:1 A5:1 G5:3 A5:1 C6:1 F6:1 E6:2 C6:1 D6:1.5 Bb5:.5 F5:1 A5:3 Bb5:1 A5:1 G5:1 C5:1 G5:1 E5:1 F5:3 r:3',
    leadInst: 'bell', counter: 'strings', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: null,
  },
  // one hand, the other hand, and a lot of air
  corda1: {
    bpm: 108, bar: 4, chords: 'D:4 A:4 Bm:4 G:4 D:4 A:4 G:4 A:4 Bm:4 G:4 D:4 A:4 G:4 A:4 D:4 D:4',
    lead: 'D5:1 F#5:1 A5:1.5 G5:.5 E5:1 A4:1 C#5:2 D5:1 F#5:1 B5:1.5 A5:.5 G5:2 D5:2 F#5:1 A5:1 D6:1.5 C#6:.5 A5:1 E5:1 C#5:2 B4:1 D5:1 G5:1 B5:1 A5:3 r:1 B5:1.5 A5:.5 F#5:1 D5:1 G5:1 A5:1 B5:2 A5:1.5 F#5:.5 D5:1 A4:1 E5:3 r:1 G5:1 B5:1 D6:1 B5:1 C#6:1 A5:1 E5:1 A5:1 D6:4 r:4',
    leadInst: 'flute', counter: 'harp', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  corda2: {
    bpm: 84, bar: 4, chords: 'Bm:4 G:4 D:4 A:4 Bm:4 G:4 Em:4 F#:4 G:4 A:4 D:4 Bm:4 Em:4 F#:4 Bm:4 Bm:4',
    lead: 'F#5:2 B5:1 D6:1 B5:3 r:1 A5:1.5 F#5:.5 D5:1 F#5:1 E5:3 r:1 F#5:2 B5:1 D6:1 E6:2 D6:1 B5:1 G5:1.5 F#5:.5 E5:1 G5:1 F#5:3 r:1 G5:1 B5:1 D6:2 C#6:1 A5:1 E5:2 F#5:1 A5:1 D6:1 A5:1 F#5:3 r:1 G5:1 E5:1 B4:1 E5:1 A#4:1 C#5:1 F#5:2 B5:4 r:4',
    leadInst: 'harp', counter: 'flute', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'bell', arpRate: 0.5, bass: 'long', drums: null,
  },
  corda3: {
    bpm: 66, bar: 4, chords: 'D:4 G:4 D:4 A:4 Bm:4 G:4 Em:4 A:4 D:4 F#m:4 G:4 D:4 G:4 A:4 D:4 D:4',
    lead: 'A4:2 D5:1 F#5:1 G5:3 r:1 F#5:1.5 E5:.5 D5:1 A4:1 C#5:3 r:1 D5:2 F#5:1 B5:1 A5:1.5 G5:.5 D5:2 E5:1 G5:1 B5:1 G5:1 A5:3 r:1 F#5:1 A5:1 D6:2 C#6:1 A5:1 F#5:2 B5:1 G5:1 D5:1 G5:1 F#5:3 r:1 G5:1 B5:1 D6:1 B5:1 A5:1 E5:1 C#5:1 E5:1 D5:4 r:4',
    leadInst: 'strings', counter: 'harp', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 1, bass: 'long', drums: null,
  },
  // clay, fire, and what is made of the two of them
  crepe1: {
    bpm: 88, bar: 4, chords: 'G:4 Em:4 C:4 D:4 G:4 Bm:4 C:4 D:4 Em:4 Bm:4 C:4 G:4 Am:4 D:4 G:4 G:4',
    lead: 'D5:1.5 B4:.5 G4:1 B4:1 E5:2 B4:2 C5:1.5 E5:.5 G5:1 E5:1 D5:3 r:1 G5:1.5 F#5:.5 D5:1 B4:1 F#5:1 D5:1 B4:2 C5:1 E5:1 A5:1 G5:1 F#5:3 r:1 G5:1.5 E5:.5 B4:1 E5:1 D5:1 F#5:1 B5:2 A5:1 G5:1 E5:1 C5:1 D5:3 r:1 C5:1 E5:1 A5:1 C6:1 B5:1 A5:1 F#5:1 D5:1 G5:4 r:4',
    leadInst: 'pluck', counter: 'flute', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  crepe2: {
    bpm: 104, bar: 4, chords: 'Em:4 Em:4 C:4 D:4 Em:4 G:4 Am:4 B:4 C:4 D:4 G:4 Em:4 Am:4 B:4 Em:4 Em:4',
    lead: 'E5:1 r:.5 E5:.5 G5:1 B5:1 A5:1 G5:1 E5:2 C5:1 E5:1 G5:1 C6:1 B5:1 A5:1 F#5:2 E5:1 r:.5 E5:.5 G5:1 B5:1 D6:1 B5:1 G5:2 C6:1 A5:1 E5:1 A5:1 B5:3 r:1 G5:1 E5:1 C5:1 G5:1 A5:1 F#5:1 D5:1 A5:1 B5:1 G5:1 D5:1 G5:1 E5:3 r:1 A5:1 C6:1 E6:1 C6:1 B5:1 A5:1 F#5:1 D#5:1 E5:4 r:4',
    leadInst: 'pluck', counter: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  crepe3: {
    bpm: 62, bar: 4, chords: 'Em:4 C:4 G:4 D:4 Em:4 C:4 Am:4 B:4 C:4 D:4 Bm:4 Em:4 C:4 D:4 G:4 G:4',
    lead: 'B4:2 E5:1 G5:1 E5:3 r:1 D5:1.5 B4:.5 G4:1 B4:1 A4:3 r:1 B4:2 E5:1 G5:1 C6:2 B5:1 G5:1 A5:1.5 G5:.5 E5:1 C5:1 D#5:3 r:1 E5:1 G5:1 C6:2 A5:1.5 G5:.5 F#5:1 D5:1 F#5:1 B5:1 F#5:1 D5:1 G5:2 E5:1 B4:1 C5:1 E5:1 G5:1 C6:1 B5:1 A5:1 F#5:1 A5:1 G5:4 r:4',
    leadInst: 'harp', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 1, bass: 'long', drums: null,
  },
  gregge1: {
    bpm: 116, bar: 3, chords: 'F:3 F:3 Bb:3 F:3 Gm:3 C:3 F:3 C:3 Dm:3 Am:3 Bb:3 F:3 Gm:3 C:3 F:3 F:3',
    lead: 'C5:1.5 D5:.5 C5:1 A4:1 F4:1 A4:1 Bb4:1.5 C5:.5 D5:1 C5:2 r:1 D5:1 Bb4:1 G4:1 E5:1.5 D5:.5 C5:1 F5:1 C5:1 A4:1 G4:2 r:1 F5:1.5 E5:.5 D5:1 E5:1 C5:1 A4:1 D5:1 F5:1 Bb5:1 A5:2 C5:1 Bb5:1 A5:.5 G5:.5 D5:1 G5:1 E5:1 C5:1 F5:3 r:3',
    leadInst: 'flute', counter: 'pluck', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  gregge2: {
    bpm: 76, bar: 3, chords: 'Dm:3 Bb:3 F:3 C:3 Dm:3 Bb:3 Gm:3 A:3 Bb:3 C:3 F:3 Dm:3 Gm:3 C:3 F:3 F:3',
    lead: 'A4:2 D5:1 F5:2 D5:1 C5:1 A4:1 F4:1 G4:3 A4:2 D5:1 F5:1 G5:1 F5:1 D5:1 Bb4:1 G4:1 A4:3 D5:2 F5:1 E5:1 G5:1 C5:1 A5:2 F5:1 D5:3 Bb4:1 D5:1 G5:1 E5:1 D5:1 C5:1 F5:3 r:3',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: null,
  },
  gregge3: {
    bpm: 90, bar: 4, chords: 'F:4 Am:4 Bb:4 C:4 Dm:4 Am:4 Bb:4 C:4 Bb:4 C:4 Am:4 Dm:4 Gm:4 C:4 F:4 F:4',
    lead: 'C5:1.5 D5:.5 C5:1 F5:1 E5:2 C5:1 A4:1 D5:1.5 E5:.5 F5:1 Bb5:1 A5:1 G5:2 r:1 F5:1.5 G5:.5 A5:1 D5:1 E5:2 C5:1 E5:1 D5:1 F5:1 Bb5:1 D6:1 C6:3 r:1 D6:1.5 C6:.5 Bb5:1 F5:1 G5:1 C6:1 E5:1 G5:1 A5:1.5 G5:.5 E5:1 C5:1 F5:2 D5:1 A4:1 Bb4:1 D5:1 G5:1 Bb5:1 A5:1 G5:1 E5:1 G5:1 F5:4 r:4',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'soft',
  },
  barca1: {
    bpm: 104, bar: 4, chords: 'D:4 A:4 Bm:4 G:4 D:4 G:4 Em:4 A:4 G:4 A:4 F#m:4 Bm:4 G:4 A:4 D:4 D:4',
    lead: 'F#4:.5 A4:.5 D5:1 C#5:.5 D5:.5 A4:1 E5:1 C#5:.5 A4:.5 E4:2 D5:.5 E5:.5 F#5:1 E5:.5 D5:.5 B4:1 D5:1 B4:.5 G4:.5 D4:2 F#4:.5 A4:.5 D5:1 F#5:1 A5:1 G5:1 F#5:.5 E5:.5 D5:1 B4:1 E5:1 G5:.5 F#5:.5 E5:1 B4:1 C#5:2 A4:1 r:1 B4:.5 D5:.5 G5:1 F#5:.5 G5:.5 D5:1 E5:1 A5:1 G5:.5 F#5:.5 E5:1 F#5:1 C#5:1 A4:1 C#5:1 D5:1.5 C#5:.5 B4:2 G4:.5 B4:.5 D5:1 G5:1 F#5:1 E5:1 C#5:1 A4:1 E5:1 D5:3 r:1 r:4',
    leadInst: 'flute', counter: 'pluck', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.25, bass: 'long', drums: 'soft',
  },
  barca2: {
    bpm: 96, bar: 3, chords: 'G:3 C:3 G:3 D:3 Em:3 C:3 Am:3 D:3 C:3 D:3 G:3 Em:3 C:3 D:3 G:3 G:3',
    lead: 'B4:1 D5:1 G5:1 E5:2 C5:1 D5:1 B4:1 G4:1 A4:2 r:1 G4:1 B4:1 E5:1 G5:1.5 E5:.5 C5:1 C5:1 B4:1 A4:1 F#4:2 r:1 E5:1 G5:1 C6:1 A5:1 F#5:1 D5:1 B5:1.5 A5:.5 G5:1 G5:1 E5:1 B4:1 C5:1 E5:1 G5:1 F#5:1 E5:1 A4:1 G4:3 r:3',
    leadInst: 'pluck', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  barca3: {
    bpm: 84, bar: 4, chords: 'Bm:4 G:4 D:4 A:4 Bm:4 G:4 Em:4 F#:4 G:4 A:4 D:4 Bm:4 G:4 A:4 D:4 D:4',
    lead: 'B4:1.5 C#5:.5 D5:1 F#5:1 D5:2 B4:1 G4:1 A4:1.5 D5:.5 F#5:1 E5:1 C#5:3 r:1 D5:1.5 C#5:.5 B4:1 F#4:1 G4:1 B4:1 D5:1 G5:1 E5:1 G5:1 B5:1 A5:1 F#5:3 r:1 G5:1.5 F#5:.5 G5:1 B5:1 A5:1 E5:1 C#5:1 E5:1 F#5:1 A5:1 D6:1.5 C#6:.5 B5:2 F#5:1 D5:1 G5:1 B5:1 G5:1 D5:1 E5:1 A5:1 C#5:1 E5:1 D5:4 r:4',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'soft',
  },
  // the long line: a clockwork walk on tiptoe, the same at dusk, and the ballroom
  fila1: {
    bpm: 112, bar: 4, chords: 'G:4 Em:4 C:4 D:4 G:4 Em:4 Am:4 D:4 C:4 D:4 Bm:4 Em:4 Am:4 D:4 G:4 G:4',
    lead: 'G4:.5 B4:.5 D5:.5 B4:.5 C5:.5 D5:.5 E5:1 D5:.5 B4:.5 G4:1 r:2 A4:.5 B4:.5 C5:.5 E5:.5 D5:1 C5:.5 B4:.5 A4:1 F#4:1 D4:1 F#4:1 G4:.5 B4:.5 D5:.5 G5:.5 F#5:1 E5:1 D5:.5 B4:.5 G4:1 r:2 C5:.5 E5:.5 A5:1 G5:.5 E5:.5 C5:1 A4:1 D5:2 r:1 E5:1 G5:.5 E5:.5 C5:2 F#5:1 A5:.5 F#5:.5 D5:2 D5:.5 F#5:.5 B5:1 A5:1 F#5:1 G5:1 E5:1 B4:2 C5:.5 B4:.5 A4:1 E5:1 C5:1 A4:1 F#4:1 D4:1 F#4:1 G4:2 r:2 r:4',
    leadInst: 'pluck', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  fila2: {
    bpm: 92, bar: 4, chords: 'Em:4 C:4 G:4 D:4 Em:4 C:4 Am:4 B:4 C:4 D:4 G:4 Em:4 Am:4 B:4 Em:4 Em:4',
    lead: 'E4:1 G4:1 B4:1.5 A4:.5 G4:1 E4:1 G4:2 B4:1 D5:1 G5:1.5 F#5:.5 A4:1 D5:1 F#4:2 G4:1 B4:1 E5:1.5 D5:.5 C5:1 G4:1 E4:2 C5:1 A4:1 E4:1 A4:1 B4:3 r:1 E5:1 C5:1 G4:1 C5:1 F#5:1 D5:1 A4:2 B4:1 D5:1 G5:2 G5:1 F#5:.5 E5:.5 B4:2 C5:1 E5:1 A5:1 G5:1 F#5:1 D#5:1 B4:2 E5:3 r:1 r:4',
    leadInst: 'bell', counter: 'strings', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'long', drums: 'soft',
  },
  fila3: {
    bpm: 96, bar: 3, chords: 'G:3 D:3 Em:3 C:3 G:3 Am:3 D:3 D:3 C:3 D:3 Bm:3 Em:3 Am:3 D:3 G:3 G:3',
    lead: 'D5:2 B4:1 A4:2 F#4:1 G4:1 B4:1 E5:1 E5:2 C5:1 D5:2 G5:1 E5:1 C5:1 A4:1 F#4:1 A4:1 D5:1 D5:3 E5:1 G5:1 C6:1 A5:2 F#5:1 D5:1 F#5:1 B5:1 G5:2 E5:1 C5:1 E5:1 A5:1 F#5:1 D5:1 A4:1 B4:1 D5:1 G5:1 G5:3',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'soft',
  },
  // the card table on the mill: a waltz that shuffles and cuts, then the same tune at sunset and by lantern light
  mazzo1: {
    bpm: 132, bar: 3, chords: 'G:3 G:3 C:3 D:3 G:3 Em:3 Am:3 D:3 G:3 G7:3 C:3 Cm:3 G:3 D:3 G:3 G:3',
    lead: 'B4:1 D5:.5 B4:.5 G4:1 A4:1 B4:1 D5:1 E5:1.5 D5:.5 C5:1 A4:2 F#4:1 G4:1 B4:.5 D5:.5 G5:1 F#5:1 E5:1 B4:1 C5:1.5 E5:.5 A5:1 F#5:2 r:1 B5:1 A5:.5 G5:.5 D5:1 F5:1 D5:1 B4:1 E5:1.5 G5:.5 C6:1 D#5:1 G5:1 C6:1 B5:1 G5:1 D5:1 C5:1 A4:1 F#4:1 G4:3 r:3',
    leadInst: 'flute', counter: 'pluck', pad: 'strings', arp: [0, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'walk', drums: 'soft',
  },
  mazzo2: {
    bpm: 120, bar: 3, chords: 'Em:3 Em:3 Am:3 B:3 Em:3 C:3 Am:3 B:3 Em:3 E7:3 Am:3 F:3 Em:3 B:3 Em:3 Em:3',
    lead: 'G4:1 B4:.5 G4:.5 E4:1 F#4:1 G4:1 B4:1 C5:1.5 B4:.5 A4:1 F#4:2 D#4:1 E4:1 G4:.5 B4:.5 E5:1 D5:1 C5:1 G4:1 A4:1.5 C5:.5 E5:1 D#5:2 r:1 G5:1 F#5:.5 E5:.5 B4:1 D5:1 B4:1 G#4:1 C5:1.5 E5:.5 A5:1 C5:1 F5:1 A5:1 G5:1 E5:1 B4:1 A4:1 F#4:1 D#4:1 E4:3 r:3',
    leadInst: 'pluck', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'walk', drums: 'soft',
  },
  mazzo3: {
    bpm: 104, bar: 3, chords: 'D:3 D:3 G:3 A:3 D:3 Bm:3 Em:3 A:3 D:3 D7:3 G:3 Gm:3 D:3 A:3 D:3 D:3',
    lead: 'F#5:1 A5:.5 F#5:.5 D5:1 E5:1 F#5:1 A5:1 B5:1.5 A5:.5 G5:1 E5:2 C#5:1 D5:1 F#5:.5 A5:.5 D6:1 C#6:1 B5:1 F#5:1 G5:1.5 B5:.5 E5:1 C#5:2 r:1 F#5:1 E5:.5 D5:.5 A4:1 C5:1 A4:1 F#4:1 B4:1.5 D5:.5 G5:1 A#4:1 D5:1 G5:1 F#5:1 D5:1 A4:1 G4:1 E5:1 C#5:1 D5:3 r:3',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'soft',
  },
  // the crossing: one tune for the whole way, and as many instruments as there are birds
  stormo1: {
    bpm: 98, bar: 4, chords: 'D:4 A:4 Bm:4 G:4 D:4 A:4 G:4 A:4 Bm:4 F#m:4 G:4 D:4 Em:4 G:4 A:4 D:4',
    lead: 'A4:1.5 D5:.5 F#5:2 E5:1.5 C#5:.5 A4:2 B4:1.5 D5:.5 F#5:1 A5:1 G5:3 r:1 A5:1.5 F#5:.5 D5:2 E5:1.5 F#5:.5 E5:1 C#5:1 D5:1.5 B4:.5 G4:1 B4:1 A4:3 r:1 D5:1.5 F#5:.5 B5:2 A5:1.5 F#5:.5 C#5:2 D5:1.5 G5:.5 B5:1 A5:1 F#5:3 r:1 G5:1.5 B5:.5 E5:2 D5:1.5 G5:.5 B5:2 C#6:1 B5:1 A5:1 E5:1 D5:4',
    leadInst: 'flute', counter: 'strings', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'passo',
  },
  stormo2: {
    bpm: 128, bar: 4, chords: 'G:4 D:4 Em:4 C:4 G:4 D:4 C:4 D:4 Em:4 Bm:4 C:4 G:4 Am:4 C:4 D:4 G:4',
    lead: 'D5:1.5 G5:.5 B5:2 A5:1.5 F#5:.5 D5:2 E5:1.5 G5:.5 B5:1 D6:1 C6:3 r:1 D6:1.5 B5:.5 G5:2 A5:1.5 B5:.5 A5:1 F#5:1 G5:1.5 E5:.5 C5:1 E5:1 D5:3 r:1 G5:1.5 B5:.5 E6:2 D6:1.5 B5:.5 F#5:2 G5:1.5 C6:.5 E6:1 D6:1 B5:3 r:1 C6:1.5 E6:.5 A5:2 G5:1.5 C6:.5 E6:2 F#6:1 E6:1 D6:1 A5:1 G5:4',
    leadInst: 'flute', counter: 'strings', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'festa',
  },
  stormo3: {
    bpm: 136, bar: 4, chords: 'Dm:4 Am:4 Bb:4 Gm:4 Dm:4 F:4 Gm:4 A:4 Bb:4 F:4 Gm:4 Dm:4 Gm:4 Dm:4 A:4 Dm:4',
    lead: 'D5:1.5 A4:.5 F5:2 E5:1.5 C5:.5 A4:2 A#4:1.5 D5:.5 F5:1 A5:1 G5:3 r:1 A5:1.5 F5:.5 D5:2 F5:1.5 G5:.5 A5:1 F5:1 G5:1.5 D5:.5 A#4:1 D5:1 C#5:3 r:1 D5:1.5 F5:.5 A#5:2 A5:1.5 F5:.5 C5:2 D5:1.5 G5:.5 A#5:1 A5:1 F5:3 r:1 G5:1.5 A#5:.5 D5:2 F5:1.5 A5:.5 D6:2 C#6:1 A#5:1 A5:1 E5:1 D5:4',
    leadInst: 'strings', counter: 'flute', pad: 'dark', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'ostinato', drums: 'battle',
  },
  stormo4: {
    bpm: 88, bar: 4, chords: 'D:4 A:4 Bm:4 G:4 D:4 A:4 G:4 A:4 Bm:4 F#m:4 G:4 D:4 Em:4 G:4 A:4 D:4',
    lead: 'A4:1.5 D5:.5 F#5:2 E5:1.5 C#5:.5 A4:2 B4:1.5 D5:.5 F#5:1 A5:1 G5:3 r:1 A5:1.5 F#5:.5 D5:2 E5:1.5 F#5:.5 E5:1 C#5:1 D5:1.5 B4:.5 G4:1 B4:1 A4:3 r:1 D5:1.5 F#5:.5 B5:2 A5:1.5 F#5:.5 C#5:2 D5:1.5 G5:.5 B5:1 A5:1 F#5:3 r:1 G5:1.5 B5:.5 E5:2 D5:1.5 G5:.5 B5:2 C#6:1 B5:1 A5:1 E5:1 D5:4',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1, 2, 1, 0, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'soft',
  },
  // the five houses: one tune, and a life that goes through it
  casa1: {
    bpm: 104, bar: 3, chords: 'C:3 G:3 Am:3 Em:3 F:3 C:3 Dm:3 G:3 C:3 G:3 Am:3 Em:3 F:3 G:3 C:3 C:3',
    lead: 'G4:1 C5:1 E5:1 D5:2 B4:1 C5:1 E5:1 A5:1 G5:3 A5:1 G5:1 F5:1 E5:2 C5:1 D5:1 E5:1 F5:1 D5:3 G4:1 C5:1 E5:1 D5:2 G5:1 A5:1.5 G5:.5 E5:1 G5:3 F5:1 A5:1 C6:1 B5:2 G5:1 C6:3 r:3',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'waltz', drums: 'soft',
  },
  casa2: {
    bpm: 78, bar: 4, chords: 'Am:4 Em:4 F:4 C:4 Dm:4 Am:4 F:4 E:4 Am:4 Em:4 F:4 C:4 Dm:4 E:4 Am:4 Am:4',
    lead: 'E5:1 A5:1 C6:2 B5:3 r:1 A5:1 C6:1 F5:2 G5:3 r:1 F5:1 A5:1 D6:1.5 C6:.5 A5:3 r:1 C6:1 A5:1 F5:1 A5:1 G#5:3 r:1 E5:1 A5:1 C6:2 B5:2 G5:2 A5:1.5 G5:.5 F5:1 A5:1 G5:3 r:1 F5:1 D5:1 F5:1 A5:1 G#5:2 B5:2 A5:4 r:4',
    leadInst: 'flute', counter: 'strings', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long', drums: 'passo',
  },
  casa3: {
    bpm: 118, bar: 3, chords: 'D:3 A:3 Bm:3 F#m:3 G:3 D:3 Em:3 A:3 D:3 A:3 Bm:3 F#m:3 G:3 A:3 D:3 D:3',
    lead: 'A4:1 D5:1 F#5:1 E5:2 C#5:1 D5:1 F#5:1 B5:1 A5:3 B5:1 A5:1 G5:1 F#5:2 D5:1 E5:1 F#5:1 G5:1 E5:3 A4:1 D5:1 F#5:1 E5:2 A5:1 B5:1.5 A5:.5 F#5:1 A5:3 G5:1 B5:1 D6:1 C#6:2 A5:1 D6:3 r:3',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'waltz', drums: 'waltz',
  },
  casa4: {
    bpm: 72, bar: 3, chords: 'Bm:3 F#m:3 G:3 D:3 G:3 D:3 Em:3 A:3 Bm:3 F#m:3 G:3 D:3 G:3 A:3 Bm:3 Bm:3',
    lead: 'A4:1 D5:1 F#5:1 E5:2 r:1 D5:1 F#5:1 r:1 r:3 B5:1 A5:1 r:1 F#5:2 r:1 E5:1 F#5:1 r:1 r:3 A4:1 D5:1 F#5:1 E5:2 r:1 B5:1.5 A5:.5 r:1 r:3 G5:1 B5:1 r:1 r:3 D5:3 r:3',
    leadInst: 'flute', counter: null, pad: 'strings', arp: [0, 2, 1], arpInst: 'harp', arpRate: 1, bass: 'long', drums: null,
  },
  casa5: {
    bpm: 106, bar: 3, chords: 'D:3 A:3 Bm:3 F#m:3 G:3 D:3 Em:3 A:3 G:3 A:3 F#m:3 Bm:3 Em:3 A:3 D:3 A:3 D:3 A:3 Bm:3 F#m:3 G:3 A:3 D:3 D:3',
    lead: 'A4:1 D5:1 F#5:1 E5:2 C#5:1 D5:1 F#5:1 B5:1 A5:3 B5:1 A5:1 G5:1 F#5:2 D5:1 E5:1 F#5:1 G5:1 E5:3 B5:1 A5:1 G5:1 C#6:2 A5:1 A5:1 F#5:1 C#5:1 D5:2 F#5:1 G5:1 B5:1 D6:1 E6:2 C#6:1 D6:3 C#6:1 B5:1 A5:1 A4:1 D5:1 F#5:1 E5:2 A5:1 B5:1.5 A5:.5 F#5:1 A5:3 G5:1 B5:1 D6:1 C#6:2 A5:1 D6:3 r:3',
    leadInst: 'flute', counter: 'strings', pad: 'strings', arp: [0, 1, 2, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'waltz', drums: 'waltz',
  },
  cuscini: {
    bpm: 104, bar: 3,
    chords: 'Bb:3 Gm:3 Cm:3 F:3 Bb:3 Eb:3 Cm:3 F:3 Gm:3 D:3 Gm:3 C:3 Cm:3 F:3 Bb:3 Bb:3',
    lead: 'D5:1 F5:1 Bb5:1 A5:1 G5:2 Eb5:1 G5:1 C6:1 Bb5:1 A5:2 D5:1 F5:1 Bb5:1 D6:1 C6:1 Bb5:1 G5:1 Eb5:1 C5:1 A4:2 r:1 D5:1 G5:1 Bb5:1 A5:1.5 G5:.5 F#5:1 G5:1 Bb5:1 D6:1 C6:1 Bb5:.5 G5:.5 E5:1 Eb5:1 G5:1 Bb5:1 A5:1 F5:1 C5:1 D5:1 Bb4:2 r:3',
    leadInst: 'flute', counter: 'strings', pad: 'strings', arp: [0, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'waltz', drums: 'waltz',
  },
  cuscinate: {
    bpm: 146, bar: 4,
    chords: 'Gm:4 Gm:4 Cm:4 D:4 Gm:4 Eb:4 Cm:4 D:4 Bb:4 F:4 Gm:4 D:4 Eb:4 Cm:4 D:4 Gm:4',
    lead: 'D5:.5 G5:.5 r:.5 G5:.5 Bb5:1 A5:.5 G5:.5 D5:.5 G5:.5 r:.5 G5:.5 D6:1 r:1 C6:.5 Bb5:.5 r:.5 G5:.5 Eb5:1 G5:1 F#5:1 A5:.5 F#5:.5 D5:1 r:1 D5:.5 G5:.5 r:.5 G5:.5 Bb5:1 D6:1 Eb6:1 D6:.5 Bb5:.5 G5:1 Bb5:1 C6:.5 D6:.5 C6:.5 Bb5:.5 G5:1 Eb5:1 D5:1 F#5:1 A5:1 r:1 D6:1.5 Bb5:.5 F5:1 Bb5:1 C6:1.5 A5:.5 F5:2 Bb5:.5 A5:.5 G5:.5 F5:.5 D5:1 G5:1 A5:1 F#5:1 D5:2 G5:.5 Bb5:.5 Eb6:1 D6:1 Bb5:1 C6:.5 Bb5:.5 G5:1 Eb5:1 C5:1 D5:.5 F#5:.5 A5:.5 C6:.5 Bb5:.5 A5:.5 F#5:1 G5:2 r:2',
    leadInst: 'brass', counter: 'flute', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'festa',
  },
  zanzara: {
    bpm: 150, bar: 4,
    chords: 'Em:4 F:4 Em:4 B:4 Am:4 Em:4 F:4 B:4',
    lead: 'E5:.5 F5:.5 E5:.5 D#5:.5 E5:2 F5:.5 F#5:.5 F5:.5 E5:.5 F5:2 G5:.5 G#5:.5 G5:.5 F#5:.5 E5:1 B4:1 D#5:.5 E5:.5 D#5:.5 C5:.5 B4:2 C5:.5 C#5:.5 C5:.5 B4:.5 A4:1 E5:1 G5:.5 F#5:.5 G5:.5 E5:.5 B5:2 A5:.5 Bb5:.5 A5:.5 G#5:.5 F5:1 C5:1 B4:1 D#5:1 F#5:1 r:1',
    leadInst: 'strings', counter: 'bell', arp: [0, 2], arpInst: 'pluck', arpRate: 1, bass: 'soft', drums: 'pulse',
  },
  piumina: {
    bpm: 138, bar: 4,
    chords: 'Dm:4 A:4 Bb:4 Gm:4 Dm:4 Gm:4 A:4 A:4 F:4 C:4 Dm:4 Bb:4 F:4 C:4 F:4 A:4',
    lead: 'A5:1.5 F5:.5 F5:1 r:1 E5:1.5 A5:.5 A5:1 r:1 D6:1 C6:.5 Bb5:.5 D6:2 Bb5:1.5 A5:.5 G5:2 A5:1 F5:1 D5:1 F5:1 G5:1 Bb5:1 D6:1 Bb5:1 A5:3 r:.5 A5:.5 C#6:1 B5:.5 A5:.5 G5:1 E5:1 C6:1.5 A5:.5 A5:1 F5:1 G5:1.5 C6:.5 C6:2 F6:1 E6:.5 D6:.5 F6:2 D6:1 F6:1 D6:1 Bb5:1 C6:2 A5:1 F5:1 G5:1 E5:1 G5:1 C6:1 A5:2 F5:2 E5:1 G5:1 A5:1 C#6:1',
    leadInst: 'brass', counter: 'strings', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'ostinato', drums: 'battle',
  },
  nanna: {
    bpm: 66, bar: 3,
    chords: 'F:3 C:3 Dm:3 Bb:3 F:3 Gm:3 C:3 C:3 F:3 C:3 Dm:3 Bb:3 F:3 C:3 F:3 F:3',
    lead: 'C5:2 A4:1 G4:2 C5:1 F5:2 E5:1 D5:3 C5:2 A4:1 Bb4:2 D5:1 G4:3 r:3 C5:2 A4:1 G4:2 C5:1 F5:2 A5:1 G5:2 F5:1 C5:2 A4:1 G4:2 E4:1 F4:3 r:3',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long',
  },
  // the Silk Road: a harp alone, and one more instrument for every few friends who climb on (see strati)
  seta: {
    bpm: 100, bar: 4,
    chords: 'D:4 Eb:4 D:4 Cm:4 Gm:4 Eb:4 Cm:4 D:4 Gm:4 D:4 Cm:4 D:4 Eb:4 Cm:4 D:4 D:4',
    lead: 'D5:1 Eb5:.5 F#5:.5 G5:1 F#5:.5 Eb5:.5 G5:1 F5:.5 Eb5:.5 Bb4:1 Eb5:1 F#5:1.5 G5:.5 A5:1 F#5:1 Eb5:1 D5:.5 C5:.5 Eb5:1 C5:1 D5:1 G5:1 Bb5:1 A5:.5 G5:.5 Bb5:1 G5:.5 Eb5:.5 G5:2 C6:1 Bb5:.5 A5:.5 G5:1 Eb5:1 F#5:1 Eb5:1 D5:1 r:1 G5:.5 A5:.5 Bb5:1 D6:1 Bb5:1 A5:1 F#5:1 A5:1.5 G5:.5 G5:1 Eb5:1 C5:1 Eb5:1 D5:2 F#5:1 A5:1 Bb5:1.5 A5:.5 G5:1 Eb5:1 C5:1 Eb5:1 G5:1 F5:.5 Eb5:.5 F#5:1 G5:.5 F#5:.5 Eb5:1 F#5:1 D5:3 r:1',
    leadInst: 'pluck', counter: 'flute', pad: 'strings', arp: [0, 2, 1, 2, 3, 2, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'soft', drums: 'soft',
  },
  // the courtyard: everybody has brought an instrument
  corte: {
    bpm: 124, bar: 4,
    chords: 'D:4 D:4 Gm:4 D:4 Gm:4 Cm:4 D:4 D:4 Bb:4 F:4 Gm:4 D:4 Eb:4 Cm:4 D:4 D:4',
    lead: 'D5:.5 Eb5:.5 F#5:.5 G5:.5 A5:1 A5:1 Bb5:.5 A5:.5 G5:.5 F#5:.5 A5:2 D6:.5 C6:.5 Bb5:.5 A5:.5 G5:1 Bb5:1 A5:1 F#5:.5 G5:.5 A5:2 G5:.5 A5:.5 Bb5:.5 C6:.5 D6:1 Bb5:1 C6:.5 Bb5:.5 A5:.5 G5:.5 Eb5:1 G5:1 F#5:.5 Eb5:.5 F#5:.5 G5:.5 F#5:1 Eb5:1 D5:2 r:2 F5:1 Bb5:1 D6:1 C6:.5 Bb5:.5 A5:1 C6:1 F5:2 G5:.5 A5:.5 Bb5:1 A5:.5 G5:.5 D5:1 F#5:1 A5:1 D6:2 Eb6:1 D6:.5 C6:.5 Bb5:1 G5:1 C6:1 Bb5:.5 A5:.5 G5:1 Eb5:1 F#5:.5 G5:.5 A5:.5 G5:.5 F#5:.5 Eb5:.5 D5:.5 Eb5:.5 D5:3 r:1',
    leadInst: 'flute', counter: 'pluck', pad: 'strings', arp: [0, 2, 3, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'soft', drums: 'soft',
  },
  // the inn above the clouds: tiptoeing round a sofa; the hour when people tell the truth; and six in the morning, at last
  alba: {
    bpm: 104, bar: 4,
    chords: 'Am:4 Am:4 Dm:4 E:4 Am:4 F:4 Bdim:4 E:4 Am:4 Dm:4 G:4 C:4 F:4 Dm:4 E:4 Am:4',
    lead: 'A4:.5 r:.5 C5:.5 r:.5 E5:1 D#5:1 E5:1.5 C5:.5 A4:1 r:1 F5:.5 r:.5 D5:.5 r:.5 A4:1 D5:1 G#4:1 B4:1 E5:1 r:1 A5:.5 r:.5 E5:.5 r:.5 C5:1 A4:1 F5:1.5 E5:.5 C5:1 A4:1 B4:.5 D5:.5 F5:1 E5:.5 D5:.5 B4:1 G#4:2 r:2 C5:1 E5:1 A5:1.5 G5:.5 F5:1 D5:1 A4:1 r:1 B4:.5 D5:.5 G5:1 F5:1 D5:1 E5:2 C5:1 r:1 A4:.5 C5:.5 F5:1 E5:.5 C5:.5 A4:1 D5:1 F5:1 A5:1 F5:1 E5:.5 D#5:.5 E5:.5 B4:.5 G#4:1 B4:1 A4:2 r:2',
    leadInst: 'pluck', counter: 'flute', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 1, bass: 'soft',
  },
  albaLenta: {
    bpm: 58, bar: 4,
    chords: 'Am:4 F:4 C:4 E:4 Am:4 Dm:4 E:4 Am:4 F:4 C:4 Dm:4 Am:4 F:4 G:4 C:4 E:4',
    lead: 'E5:2 C5:1 A4:1 A4:2 C5:2 G5:2 E5:1 C5:1 B4:3 r:1 C5:1 E5:1 A5:2 F5:2 D5:1 A4:1 G#4:2 B4:2 A4:3 r:1 A5:2 F5:1 C5:1 G5:2 E5:2 F5:1 E5:1 D5:1 A4:1 C5:3 r:1 A4:1 C5:1 F5:2 D5:1 G5:1 B5:2 C6:3 G5:1 G#5:2 B4:2',
    leadInst: 'harp', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 1, bass: 'soft',
  },
  albaSole: {
    bpm: 76, bar: 4,
    chords: 'D:4 G:4 D:4 A:4 Bm:4 G:4 Em:4 A:4 D:4 F#m:4 G:4 D:4 G:4 A:4 D:4 D:4',
    lead: 'A4:1 D5:1 F#5:2 G5:1.5 F#5:.5 D5:2 A5:2 F#5:1 D5:1 E5:3 r:1 F#5:1 B5:1 D6:2 B5:1.5 A5:.5 G5:2 E5:1 G5:1 B5:1 G5:1 A5:3 r:1 D6:2 A5:1 F#5:1 C#6:2 A5:2 B5:1 D6:1 G6:2 F#6:1.5 E6:.5 D6:2 B5:1 D6:1 E6:1 G6:1 F#6:1 E6:1 C#6:1 A5:1 D6:4 D6:3 r:1',
    leadInst: 'strings', counter: 'harp', pad: 'organ', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'soft',
  },
  // the valley in a pocket: somebody drawing with the tongue between the teeth; and what is left in the bottom of a suitcase
  tasca: {
    bpm: 92, bar: 3,
    chords: 'F:3 C:3 Dm:3 Bb:3 F:3 Gm:3 C:3 F:3 Bb:3 F:3 Gm:3 Dm:3 Bb:3 F:3 C:3 F:3',
    lead: 'A5:1 C6:1 F6:1 E6:1.5 D6:.5 C6:1 D6:1 A5:1 F5:1 G5:1 A5:.5 Bb5:.5 D6:1 C6:2 A5:1 Bb5:1 G5:1 D5:1 E5:1 G5:.5 Bb5:.5 E6:1 F6:2 r:1 D6:1 F6:1 D6:1 C6:1 A5:1 F5:1 G5:1.5 A5:.5 Bb5:1 A5:2 F5:1 D5:1 F5:.5 Bb5:.5 D6:1 C6:1 A5:.5 G5:.5 F5:1 G5:1 E5:1 C5:1 F5:2 r:1',
    leadInst: 'harp', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'soft',
  },
  valigia: {
    bpm: 66, bar: 3,
    chords: 'Dm:3 Bb:3 F:3 C:3 Dm:3 Gm:3 A:3 Dm:3 Bb:3 F:3 Gm:3 Dm:3 Bb:3 C:3 F:3 F:3',
    lead: 'A5:2 F5:1 D5:2 F5:1 C5:3 E5:2 r:1 F5:1 A5:1 D6:1 Bb5:2 G5:1 E5:2 C#5:1 D5:2 r:1 D5:1 F5:1 Bb5:1 A5:2 C6:1 Bb5:1 G5:1 D5:1 F5:3 G5:1 F5:1 D5:1 E5:1 G5:1 C6:1 A5:3 F5:2 r:1',
    leadInst: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'soft',
  },
  // the nine holes: a whistle with its hands in its pockets; and the lullaby of somebody very large
  golf: {
    bpm: 112, bar: 4,
    chords: 'G:4 C:4 G:4 D:4 G:4 C:4 D:4 G:4 Em:4 Am:4 D:4 G:4 C:4 G:4 D:4 G:4',
    lead: 'G5:.5 B5:.5 D6:1 B5:.5 G5:.5 D5:1 E5:.5 G5:.5 C6:1 G5:.5 E5:.5 G5:1 B5:1 D6:.5 B5:.5 G5:2 A5:.5 B5:.5 A5:.5 F#5:.5 D5:2 G5:.5 B5:.5 D6:1 G6:1 D6:1 E6:.5 D6:.5 C6:.5 B5:.5 C6:2 A5:.5 C6:.5 B5:.5 A5:.5 F#5:1 A5:1 G5:2 r:2 E5:.5 G5:.5 B5:1 E6:1.5 D6:.5 C6:.5 B5:.5 A5:1 E5:2 F#5:.5 A5:.5 D6:1 C6:.5 B5:.5 A5:1 B5:1.5 A5:.5 G5:2 E6:1 C6:.5 E6:.5 G6:1 E6:1 D6:.5 B5:.5 G5:.5 B5:.5 D6:2 C6:.5 A5:.5 F#5:.5 A5:.5 D6:1 F#5:1 G5:1 B5:.5 D6:.5 G6:1 r:1',
    leadInst: 'flute', counter: 'pluck', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'festa',
  },
  ninna: {
    bpm: 72, bar: 3,
    chords: 'C:3 F:3 C:3 G:3 Am:3 F:3 G:3 C:3 F:3 C:3 Dm:3 G:3 C:3 F:3 G:3 C:3',
    lead: 'E5:2 G5:1 A5:2 F5:1 G5:3 D5:2 r:1 C5:1 E5:1 A5:1 C6:2 A5:1 B5:2 G5:1 C6:2 r:1 A5:1 C6:1 F6:1 E6:2 C6:1 D6:1 A5:1 F5:1 G5:3 E5:1 G5:1 C6:1 A5:2 F5:1 D5:1 F5:1 B5:1 C6:2 r:1',
    leadInst: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'soft',
  },
  // the inn of the defeated: an accordion with flour on its sleeves; the last minute; the empty chair; the toast
  cena: {
    bpm: 126, bar: 4,
    chords: 'C:4 G:4 Am:4 F:4 C:4 F:4 G:4 C:4 Am:4 E:4 Am:4 F:4 Dm:4 G:4 C:4 G:4',
    lead: 'E5:.5 G5:.5 C6:.5 G5:.5 E5:1 C5:1 D5:.5 G5:.5 B5:.5 G5:.5 D5:2 C5:.5 E5:.5 A5:.5 E5:.5 C6:1 A5:1 G5:.5 F5:.5 E5:.5 F5:.5 A5:2 G5:.5 E5:.5 G5:.5 C6:.5 E6:1 C6:1 D6:.5 C6:.5 A5:.5 F5:.5 A5:2 B5:.5 A5:.5 G5:.5 F5:.5 D5:1 G5:1 C5:1 E5:.5 G5:.5 C6:1 r:1 A5:1.5 E5:.5 C6:1 A5:1 G#5:1.5 E5:.5 B5:2 C6:.5 B5:.5 A5:.5 B5:.5 C6:1 E6:1 D6:.5 C6:.5 A5:1 F5:2 F5:.5 A5:.5 D6:.5 A5:.5 F5:1 D5:1 G5:.5 B5:.5 D6:.5 F6:.5 D6:1 B5:1 E6:.5 D6:.5 C6:.5 G5:.5 E5:1 C6:1 B5:.5 A5:.5 G5:2 r:1',
    leadInst: 'organ', counter: 'pluck', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'festa',
  },
  fretta: {
    bpm: 154, bar: 4,
    chords: 'Am:4 E:4 Am:4 F:4 Dm:4 Am:4 E:4 Am:4 C:4 G:4 Am:4 E:4',
    lead: 'A5:.5 C6:.5 E6:.5 C6:.5 A5:.5 E5:.5 A5:1 G#5:.5 B5:.5 E6:.5 B5:.5 G#5:.5 E5:.5 G#5:1 A5:.5 B5:.5 C6:.5 D6:.5 E6:1 C6:1 F6:.5 E6:.5 D6:.5 C6:.5 A5:2 D6:.5 F6:.5 A6:.5 F6:.5 D6:1 A5:1 C6:.5 E6:.5 A6:.5 E6:.5 C6:1 A5:1 B5:.5 G#5:.5 E5:.5 G#5:.5 B5:1 D6:1 C6:.5 B5:.5 A5:2 r:1 G5:.5 C6:.5 E6:.5 C6:.5 G5:1 E6:1 D6:.5 B5:.5 G5:.5 B5:.5 D6:2 C6:.5 A5:.5 E5:.5 A5:.5 C6:1 E6:1 E6:.5 D6:.5 B5:.5 G#5:.5 E5:2',
    leadInst: 'organ', counter: 'pluck', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'ostinato', drums: 'festa',
  },
  sedia: {
    bpm: 66, bar: 3,
    chords: 'Am:3 F:3 C:3 G:3 Am:3 Dm:3 E:3 E:3 F:3 C:3 Dm:3 Am:3 F:3 G:3 C:3 C:3',
    lead: 'E5:2 A5:1 C6:2 A5:1 G5:3 D5:2 r:1 C5:1 E5:1 A5:1 F5:2 D5:1 E5:3 r:3 A5:1 C6:1 F6:1 E6:2 C6:1 D6:1 A5:1 F5:1 E5:3 F5:1 A5:1 C6:1 B5:2 G5:1 C6:3 r:3',
    leadInst: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'soft',
  },
  brindisi: {
    bpm: 138, bar: 3,
    chords: 'C:3 C:3 G:3 G:3 G:3 G:3 C:3 C:3 F:3 C:3 G:3 C:3 F:3 C:3 G:3 C:3',
    lead: 'G5:1 E6:1 E6:1 D6:1 C6:1 E6:1 D6:2 B5:1 G5:3 G5:1 D6:1 D6:1 C6:1 B5:1 D6:1 C6:2 E6:1 C6:2 G5:1 A5:1 C6:1 F6:1 E6:2 C6:1 D6:1 B5:1 G5:1 C6:2 G5:1 A5:1 C6:1 F6:1 E6:1.5 F6:.5 G6:1 F6:1 D6:1 B5:1 C6:3',
    leadInst: 'brass', counter: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'festa',
  },
  // the dream guard: a lullaby that keeps its boots on; the assault; Tomorrow, walking; and the morning
  guardia: {
    bpm: 84, bar: 3,
    chords: 'F:3 C:3 Dm:3 Bb:3 F:3 C:3 Bb:3 C:3 F:3 Am:3 Bb:3 F:3 Gm:3 C:3 F:3 F:3',
    lead: 'C5:1 F5:1 A5:1 G5:2 E5:1 F5:1 A5:1 D6:1 C6:1.5 Bb5:.5 F5:1 A5:2 F5:1 G5:1 E5:1 C5:1 D5:1 F5:1 Bb5:1 G5:3 C6:1.5 A5:.5 F5:1 E5:1 A5:1 C6:1 D6:1.5 C6:.5 Bb5:1 A5:2 F5:1 Bb5:1 A5:1 G5:1 E5:1 G5:1 Bb5:1 A5:3 r:3',
    leadInst: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'soft',
  },
  assalto: {
    bpm: 132, bar: 4,
    chords: 'Dm:4 Dm:4 Bb:4 F:4 Gm:4 Dm:4 A:4 A:4 Dm:4 C:4 Bb:4 F:4 Gm:4 Bb:4 A:4 Dm:4',
    lead: 'D5:.5 D5:.5 F5:.5 A5:.5 D6:1 A5:1 G5:.5 F5:.5 E5:.5 F5:.5 D5:2 F5:.5 F5:.5 Bb5:.5 D6:.5 F6:1 D6:1 C6:1 A5:1 F5:2 G5:.5 G5:.5 Bb5:.5 D6:.5 G6:1 D6:1 F6:.5 E6:.5 D6:.5 A5:.5 D6:2 C#6:1 E6:1 A5:2 C#6:.5 D6:.5 E6:1 r:2 D6:1.5 A5:.5 F5:1 A5:1 C6:1.5 G5:.5 E5:1 G5:1 Bb5:1 D6:1 F6:1 D6:1 C6:2 A5:2 Bb5:.5 A5:.5 G5:1 D6:2 F6:.5 E6:.5 D6:1 Bb5:2 C#6:1 A5:1 C#6:1 E6:1 D6:3 r:1',
    leadInst: 'flute', counter: 'pluck', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'festa',
  },
  domani: {
    bpm: 96, bar: 4,
    chords: 'Dm:4 Dm:4 Gm:4 Dm:4 Bb:4 F:4 A:4 A:4 Dm:4 Bb:4 F:4 C:4 Gm:4 Dm:4 A:4 Dm:4',
    lead: 'D4:2 A4:1 D5:1 C#5:2 A4:2 Bb4:2 D5:1 G5:1 F5:2 D5:2 F5:1.5 D5:.5 Bb4:2 C5:2 A4:2 E5:1 C#5:1 A4:2 A4:4 D5:2 F5:1 A5:1 Bb5:2 F5:2 A5:1.5 G5:.5 F5:2 E5:2 C5:2 D5:1 G5:1 Bb5:2 A5:2 F5:2 E5:1 C#5:1 E5:1 A5:1 D5:4',
    leadInst: 'brass', counter: 'strings', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'ostinato', drums: 'battle',
  },
  buongiorno: {
    bpm: 96, bar: 3,
    chords: 'F:3 C:3 Dm:3 Bb:3 F:3 C:3 Bb:3 F:3',
    lead: 'C6:1 F6:1 A6:1 G6:2 E6:1 F6:1 A6:1 D6:1 C6:2 Bb5:1 A5:1 C6:1 F6:1 E6:2 G5:1 Bb5:1 D6:1 F6:1 F6:3',
    leadInst: 'flute', pad: 'strings', arp: [0, 1, 2, 3], arpInst: 'harp', arpRate: 0.5, bass: 'soft',
  },
  // the pinball: a band of the fifties that never sat down; the storm itself; and then a clear sky
  flipper: {
    bpm: 152, bar: 4,
    chords: 'D:4 G:4 D:4 D:4 G:4 G:4 D:4 Bm:4 Em:4 A:4 D:4 A:4',
    lead: 'D5:.5 F#5:.5 A5:.5 B5:1 A5:.5 F#5:1 G5:.5 B5:.5 D6:.5 E6:1 D6:.5 B5:1 D5:.5 F#5:.5 A5:.5 B5:1 D6:1.5 C6:.5 A5:.5 F#5:1 r:2 G5:.5 B5:.5 D6:.5 E6:1 D6:.5 B5:1 D6:.5 B5:.5 G5:1 r:2 A5:.5 r:.5 A5:.5 B5:.5 A5:.5 F#5:.5 D5:1 F#5:1 B5:1 D6:1 F#6:1 E6:.5 D6:.5 B5:.5 G5:1 B5:.5 E6:1 C#6:.5 B5:.5 A5:.5 E5:1 G5:.5 A5:1 D6:1 A5:.5 B5:.5 D6:1 F#6:1 E6:.5 C#6:.5 A5:1 r:2',
    leadInst: 'brass', pad: null, arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'festa',
  },
  temporalone: {
    bpm: 166, bar: 4,
    chords: 'Dm:4 Dm:4 Bb:4 C:4 Dm:4 Gm:4 Bb:4 A:4',
    lead: 'D5:1 F5:.5 A5:.5 D6:1.5 C6:.5 A5:1 F5:.5 D5:.5 A5:2 Bb5:1 D6:1 F6:1.5 D6:.5 E6:1 C6:1 G5:2 D6:.5 D6:.5 C6:.5 A5:.5 D6:1 F6:1 G6:1 F6:.5 D6:.5 Bb5:2 D6:1 Bb5:1 F5:1 Bb5:1 A5:1 C#6:1 E6:1 r:1',
    leadInst: 'brass', counter: 'strings', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'ostinato', drums: 'battle',
  },
  schiarita: {
    bpm: 104, bar: 4,
    chords: 'G:4 D:4 Em:4 C:4 G:4 D:4 C:4 G:4',
    lead: 'B5:2 D6:1 G6:1 F#6:2 D6:2 E6:1.5 D6:.5 B5:2 C6:2 E6:2 D6:2 B5:1 G5:1 A5:2 F#5:2 G5:1 E5:1 C5:1 E5:1 G5:4',
    leadInst: 'flute', pad: 'strings', arp: [0, 1, 2, 3], arpInst: 'harp', arpRate: 0.5, bass: 'soft',
  },
  // the last minute: the hall holds its breath (the Maestro does the rest). Then a new year, all twelve bells of it
  minuto: {
    bpm: 40, bar: 3,
    chords: 'D:3 D:3 Bm:3 G:3 D:3 A:3 Bm:3 G:3',
    lead: 'r:24', leadInst: 'bell', pad: 'soft', bass: 'drone',
  },
  capodanno: {
    bpm: 168, bar: 3,
    chords: 'D:3 D:3 G:3 G:3 A:3 A:3 D:3 D:3 Bm:3 F#m:3 G:3 D:3 Em:3 A:3 D:3 D:3',
    lead: 'A5:2 F#5:1 D6:2 A5:1 B5:1 D6:1 G6:1 F#6:3 E6:2 C#6:1 A5:2 C#6:1 D6:3 A5:3 B5:2 D6:1 C#6:2 A5:1 B5:1 A5:1 G5:1 A5:3 G5:1 B5:1 E6:1 D6:1 C#6:1 E6:1 D6:3 r:3',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'waltz', drums: 'waltz',
  },
  // the river: an oar that hurries nobody. The gorge: drops and small lights. The lagoon: one hears it twice. Then the group photograph
  timidi: {
    bpm: 76, bar: 3,
    chords: 'G:3 D:3 Em:3 C:3 G:3 D:3 C:3 D:3 Em:3 Bm:3 C:3 G:3 Am:3 D:3 G:3 G:3',
    lead: 'D5:1.5 E5:.5 G5:1 F#5:2 r:1 E5:1.5 F#5:.5 G5:1 E5:3 D5:1.5 E5:.5 B5:1 A5:2 F#5:1 G5:1.5 A5:.5 B5:1 A5:3 B5:1.5 A5:.5 G5:1 F#5:1 D5:2 E5:1.5 G5:.5 E5:1 D5:3 C5:1.5 D5:.5 E5:1 F#5:1 A5:2 G5:3 r:3',
    leadInst: 'flute', counter: 'strings', pad: 'soft', arp: [0, 2, 1, 2, -1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'long',
  },
  timidigola: {
    bpm: 64, bar: 4,
    chords: 'Em:4 C:4 Am:4 Bm:4 Em:4 G:4 Am:2 B:2 Em:4',
    lead: 'B5:.5 r:1.5 G5:.5 r:1.5 E5:1 G5:.5 r:2.5 C6:.5 r:1 A5:.5 E5:2 F#5:1 D5:1 r:2 B5:.5 r:1.5 E6:.5 r:1.5 D6:1 B5:1 G5:2 A5:.5 C6:.5 r:1 B5:.5 D#5:.5 r:1 E5:3 r:1',
    leadInst: 'bell', counter: 'flute', pad: 'dark', arp: [0, -1, 2, -1, 1, -1, 2, -1], arpInst: 'pluck', arpRate: 0.5, bass: 'drone',
  },
  timidilaguna: {
    bpm: 60, bar: 3,
    chords: 'D:3 A:3 Bm:3 F#m:3 G:3 D:3 Em:3 A:3 D:3 A:3 G:3 D:3',
    lead: 'F#5:2 A5:1 E5:3 D5:2 F#5:1 C#5:3 B4:2 D5:1 F#5:2 A5:1 G5:2 E5:1 E5:3 A5:2 D6:1 C#6:2 A5:1 B5:1 A5:1 G5:1 F#5:3',
    leadInst: 'harp', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1, 2, 1], arpInst: 'bell', arpRate: 0.5, bass: 'long',
  },
  timidifesta: {
    bpm: 104, bar: 3,
    chords: 'G:3 G:3 C:3 G:3 Em:3 Am:3 D:3 D:3 G:3 G:3 C:3 G:3 C:3 D:3 G:3 G:3',
    lead: 'D5:1 G5:1 B5:1 D6:2 B5:1 C6:1 B5:1 A5:1 B5:3 G5:1 F#5:1 E5:1 C6:2 A5:1 A5:1 F#5:1 D5:1 A5:3 D5:1 G5:1 B5:1 D6:2 G6:1 E6:1 D6:1 C6:1 B5:2 G5:1 E5:1 G5:1 C6:1 B5:1 A5:1 F#5:1 G5:3 r:3',
    leadInst: 'flute', counter: 'strings', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'waltz', drums: 'waltz',
  },
  // the cake: a kitchen in a good mood. Then something that bounces. Then the evening. Then everybody
  torta: {
    bpm: 116, bar: 4,
    chords: 'F:4 Dm:4 Gm:4 C:4 F:4 Dm:4 Bb:2 C:2 F:4 Bb:4 F:4 Gm:4 C:4 Bb:4 Am:2 Dm:2 Gm:2 C:2 F:4',
    lead: 'C6:.5 r:.5 A5:.5 C6:.5 F5:1 r:1 D5:.5 F5:.5 A5:1 F5:1 r:1 A#5:.5 r:.5 G5:.5 A#5:.5 D5:1 r:1 E5:.5 G5:.5 C6:1 G5:1 r:1 C6:.5 r:.5 A5:.5 C6:.5 F6:1 r:1 D6:.5 C6:.5 A5:1 F5:1 r:1 A#5:.5 A5:.5 G5:.5 F5:.5 E5:.5 G5:.5 C5:1 F5:2 r:2 D6:1 A#5:.5 D6:.5 F6:1 r:1 C6:1 A5:.5 C6:.5 F5:1 r:1 A#5:.5 A5:.5 G5:1 D5:1 r:1 E5:.5 F5:.5 G5:1 C5:1 r:1 D6:1 A#5:.5 D6:.5 F6:1 D6:1 C6:1 E5:1 F5:1 A5:1 A#5:.5 G5:.5 A5:.5 A#5:.5 G5:.5 E5:.5 C5:1 F5:1 C5:.5 F5:.5 F5:1 r:1',
    leadInst: 'pluck', counter: 'flute', pad: 'soft', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  tortalievito: {
    bpm: 126, bar: 4,
    chords: 'Dm:4 Dm:4 Gm:4 A:4 Dm:4 Bb:4 Gm:2 A:2 Dm:4',
    lead: 'D5:.5 r:.5 D5:.5 F5:.5 A5:1 r:1 G5:.5 F5:.5 E5:.5 F5:.5 D5:1 r:1 A#5:.5 r:.5 A#5:.5 A5:.5 G5:1 r:1 A5:.5 G5:.5 F5:.5 E5:.5 C#5:1 r:1 D5:.5 r:.5 D5:.5 F5:.5 A5:1 D6:1 D6:.5 C6:.5 A#5:.5 A5:.5 F5:1 r:1 G5:.5 A#5:.5 D6:1 C#6:.5 A5:.5 E5:1 D5:2 r:2',
    leadInst: 'pluck', counter: 'brass', pad: 'dark', arp: [0, -1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  tortasera: {
    bpm: 66, bar: 3,
    chords: 'F:3 C:3 Dm:3 Am:3 Bb:3 F:3 Gm:3 C:3',
    lead: 'A5:2 C6:1 G5:2 E5:1 F5:2 A5:1 E5:3 D5:2 F5:1 C5:2 F5:1 A#5:2 A5:1 G5:3',
    leadInst: 'harp', counter: 'strings', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long',
  },
  tortafesta: {
    bpm: 132, bar: 3,
    chords: 'F:3 F:3 C:3 C:3 Dm:3 Dm:3 Bb:3 C:3 F:3 F:3 Gm:3 Gm:3 C:3 C:3 F:3 F:3',
    lead: 'F5:1 A5:1 C6:1 F6:2 C6:1 E6:1 D6:1 C6:1 G5:3 D6:1 C6:1 A5:1 F5:2 A5:1 A#5:1 A5:1 G5:1 E5:2 C5:1 F5:1 A5:1 C6:1 F6:2 A6:1 G6:1 F6:1 D6:1 A#5:3 C6:1 D6:1 E6:1 G6:2 E6:1 F6:2 C6:1 F6:3',
    leadInst: 'flute', counter: 'strings', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'waltz', drums: 'waltz',
  },
  // the cave: almost nothing, and what there is leaves room to listen. Then she comes. Then the nest. Then the valley, from above
  grotta: {
    bpm: 58, bar: 4,
    chords: 'Dm:4 Dm:4 Bb:4 C:4 Dm:4 Am:4 Gm:4 Dm:4',
    lead: 'r:4 r:2 A5:1 D6:1 r:4 r:2 G5:1 E5:1 r:4 r:1 C6:1 A5:2 r:4 r:2 F5:1 D5:1',
    leadInst: 'harp', pad: 'dark', arp: [-1, -1, 2, -1, -1, 1, -1, -1], arpInst: 'harp', arpRate: 1, bass: 'drone',
  },
  grottacerca: {
    bpm: 96, bar: 4,
    chords: 'Dm:4 Dm:4 Eb:4 Eb:4 Dm:4 Dm:4 Gm:4 A:4',
    lead: 'r:2 A5:.5 r:.5 A5:1 r:4 r:2 A#5:.5 r:.5 A#5:1 r:4 r:2 D6:.5 r:.5 D6:1 r:4 r:2 A#5:1 G5:1 A5:2 r:2',
    leadInst: 'strings', pad: 'dark', arp: [0, -1, 0, -1], arpInst: 'pluck', arpRate: 0.5, bass: 'drone', drums: 'soft',
  },
  grottanido: {
    bpm: 72, bar: 3,
    chords: 'D:3 A:3 Bm:3 F#m:3 G:3 D:3 G:3 A:3',
    lead: 'F#5:2 A5:1 E5:2 C#5:1 D5:2 F#5:1 C#5:3 B4:2 D5:1 A4:2 D5:1 G5:2 F#5:1 E5:3',
    leadInst: 'flute', counter: 'strings', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long',
  },
  grottavolo: {
    bpm: 108, bar: 3,
    chords: 'D:3 D:3 A:3 A:3 Bm:3 Bm:3 F#m:3 F#m:3 G:3 G:3 D:3 D:3 Em:3 Em:3 A:3 A:3 D:3 D:3 F#m:3 F#m:3 G:3 G:3 A:3 A:3 Bm:3 G:3 D:3 A:3 G:3 A:3 D:3 D:3',
    lead: 'F#5:2 A5:1 D6:3 C#6:2 B5:1 A5:3 B5:2 D6:1 F#6:3 E6:2 C#6:1 A5:3 G5:2 B5:1 D6:2 B5:1 A5:2 F#5:1 D5:3 E5:1 G5:1 B5:1 E6:2 D6:1 C#6:3 A5:3 F#5:2 A5:1 D6:2 E6:1 F#6:2 E6:1 C#6:3 D6:2 B5:1 G5:2 B5:1 A5:1 B5:1 C#6:1 E6:3 F#6:2 D6:1 B5:2 D6:1 A5:2 F#5:1 E5:3 G5:1 B5:1 D6:1 C#6:1 E6:1 A6:1 F#6:3 D6:3',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'waltz', drums: 'waltz',
  },
  // the alley at night: a tiptoe in minor, a chase that trips over itself, and the waltz of the Sundays
  vicolo: {
    bpm: 104, bar: 4,
    chords: 'Dm:4 Dm:4 Gm:4 A:4 Dm:4 Bb:4 Gm:4 A:4 F:4 C:4 Gm:4 Dm:4 Bb:4 Gm:4 A:4 Dm:4',
    lead: 'r:1 D5:.5 F5:.5 A5:1 r:1 r:1 G#5:.5 A5:.5 F5:1 D5:1 r:1 A#4:.5 D5:.5 G5:1 r:1 E5:.5 C#5:.5 A4:1 r:2 r:1 D5:.5 F5:.5 A5:1 D6:1 C6:.5 A#5:.5 F5:1 D5:2 A#5:1 A5:.5 G5:.5 D5:1 r:1 C#5:.5 E5:.5 A5:1 r:2 C6:1 A5:.5 F5:.5 C5:2 E5:1 G5:.5 E5:.5 C5:1 r:1 A#5:.5 A5:.5 G5:1 D5:1 r:1 F5:.5 E5:.5 D5:1 r:2 D5:.5 F5:.5 A#5:1 A5:.5 F5:.5 D5:1 G5:.5 A#5:.5 D6:1 C6:.5 A#5:.5 G5:1 A5:1 E5:.5 C#5:.5 A4:1 C#5:1 D5:2 r:2',
    leadInst: 'pluck', counter: 'flute', pad: 'strings', arp: [0, -1, 2, -1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk',
  },
  vicolocaccia: {
    bpm: 168, bar: 4,
    chords: 'Dm:4 Dm:4 A:4 A:4 Dm:4 Gm:4 A:4 Dm:4',
    lead: 'D5:.5 E5:.5 F5:.5 D5:.5 A5:1 F5:1 D5:.5 E5:.5 F5:.5 D5:.5 A5:1 r:1 C#5:.5 D5:.5 E5:.5 C#5:.5 G5:1 E5:1 A5:.5 G5:.5 F5:.5 E5:.5 C#5:1 r:1 D6:.5 C6:.5 A5:.5 F5:.5 D5:1 F5:1 A#5:.5 A5:.5 G5:.5 D5:.5 A#4:1 D5:1 A5:.5 G#5:.5 A5:.5 E5:.5 C#5:1 E5:1 D5:1 A4:1 D5:1 r:1',
    leadInst: 'pluck', counter: 'strings', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk',
  },
  vicolocena: {
    bpm: 112, bar: 3,
    chords: 'F:3 F:3 C:3 C:3 Gm:3 Gm:3 C:3 F:3 F:3 Dm:3 Bb:3 Bb:3 F:3 C:3 F:3 F:3',
    lead: 'A5:2 C6:1 A5:2 F5:1 G5:2 E5:1 C5:3 A#5:2 D6:1 A#5:2 G5:1 E5:1 G5:1 A#5:1 A5:3 C6:2 F6:1 D6:2 A5:1 A#5:1 D6:1 F6:1 D6:3 C6:2 A5:1 G5:1 A5:1 G5:1 F5:3 r:3',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'waltz',
  },
  // the palace that lies: a clockwork in a key that keeps turning; the rubber's march; and what was missing
  palazzo: {
    bpm: 96, bar: 4,
    chords: 'C:4 E:4 Am:4 Ab:4 C:4 G:4 F:4 Fm:4 C:4 E:4 Am:4 F#m:4 Dm:4 G:4 C:4 G:4',
    lead: 'E5:1 G5:.5 E5:.5 B5:2 G#5:1 B5:.5 G#5:.5 E5:2 C6:1.5 B5:.5 A5:1 E5:1 Eb5:1 G#5:1 C6:2 G5:1 E5:.5 G5:.5 C6:2 B5:1 D6:1 G5:2 A5:1 C6:.5 A5:.5 F5:2 G#5:1 F5:1 C5:2 E5:1 G5:.5 C6:.5 E6:2 D6:1 B5:1 G#5:2 A5:1 C6:1 E6:2 C#6:1 A5:1 F#5:2 F5:1 A5:1 D6:2 B5:1 A5:.5 G5:.5 D5:2 E5:1 G5:1 C6:2 r:4',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'long',
  },
  gomma: {
    bpm: 148, bar: 4,
    chords: 'Am:4 Am:4 F:4 E:4 Am:4 C:4 Dm:4 E:4 F:4 G:4 C:4 Am:4 Dm:4 F:4 E:4 E:4',
    lead: 'A4:.5 C5:.5 E5:1 D#5:.5 E5:.5 C5:1 A4:.5 C5:.5 E5:1 A5:2 F5:.5 A5:.5 C6:1 B5:.5 A5:.5 F5:1 G#5:.5 B5:.5 E5:1 D5:.5 C5:.5 B4:1 A4:.5 C5:.5 E5:1 D#5:.5 E5:.5 A5:1 G5:.5 E5:.5 C5:1 E5:.5 G5:.5 C6:1 D6:.5 C6:.5 A5:1 F5:.5 D5:.5 A4:1 B4:.5 D5:.5 G#5:1 B5:2 C6:1 A5:.5 F5:.5 A5:1 C6:1 D6:1 B5:.5 G5:.5 B5:1 D6:1 E6:1 C6:.5 G5:.5 E5:1 G5:1 A5:1.5 E5:.5 C5:1 A4:1 D5:.5 F5:.5 A5:1 D6:.5 C6:.5 A5:1 C6:.5 A5:.5 F5:1 D5:1 C5:1 B4:.5 D5:.5 G#5:1 F5:.5 E5:.5 D5:1 E5:3 r:1',
    leadInst: 'pluck', counter: 'strings', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk',
  },
  palazzoquiete: {
    bpm: 62, bar: 4,
    chords: 'F:4 C:4 Dm:4 Bb:4 F:4 Am:4 Bb:4 C:4 Dm:4 Am:4 Bb:4 F:4 Gm:4 C:4 F:4 F:4',
    lead: 'A5:2 F5:1 A5:1 G5:3 E5:1 F5:2 A5:1 D6:1 D6:2 A#5:2 C6:2 A5:1 F5:1 E5:2 A5:2 A#5:1 A5:1 G5:1 F5:1 G5:3 r:1 A5:2 D6:1 F6:1 E6:2 C6:2 D6:1 C6:1 A#5:1 F5:1 A5:3 r:1 A#5:2 G5:1 D5:1 E5:1 G5:1 C6:2 A5:1 G5:1 F5:2 r:4',
    leadInst: 'flute', counter: 'bell', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'harp', arpRate: 1, bass: 'long',
  },
  // the hanging wood: a waltz one can swing on; he who cuts; and the first morning with the wings open
  sospeso: {
    bpm: 126, bar: 3,
    chords: 'D:3 A:3 Bm:3 G:3 D:3 F#m:3 G:3 A:3 Bm:3 F#m:3 G:3 D:3 Em:3 G:3 A:3 A:3 G:3 A:3 F#m:3 Bm:3 Em:3 A:3 D:3 D:3',
    lead: 'A5:2 F#5:1 E5:1.5 C#5:.5 E5:1 F#5:2 D5:1 B4:3 A5:1 B5:1 D6:1 C#6:2 A5:1 B5:1.5 A5:.5 G5:1 A5:3 D6:2 B5:1 A5:1.5 F#5:.5 A5:1 B5:1 G5:1 D5:1 F#5:3 G5:1 A5:1 B5:1 D6:2 B5:1 C#6:1.5 B5:.5 A5:1 E5:3 B5:1 D6:1 G6:1 E6:2 C#6:1 A5:1 C#6:1 F#6:1 D6:3 G5:1 B5:1 E6:1 C#6:1 A5:1 E5:1 D5:3 r:3',
    leadInst: 'flute', counter: 'harp', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'long',
  },
  tenaglia: {
    bpm: 138, bar: 4,
    chords: 'Bm:4 Bm:4 G:4 F#:4 Bm:4 D:4 Em:4 F#:4 G:4 A:4 Bm:4 Bm:4 Em:4 G:4 F#:4 F#:4',
    lead: 'B4:1 F#5:1.5 E5:.5 D5:1 C#5:1 D5:1 F#5:2 B5:2 A5:1 G5:1 F#5:1 A#5:1 C#6:2 D6:1.5 C#6:.5 B5:1 F#5:1 A5:2 F#5:1 D5:1 E5:1 G5:1 B5:1 G5:1 F#5:3 r:1 B5:1 D6:1 G5:1 B5:1 C#6:1.5 B5:.5 A5:1 E5:1 F#5:1 B5:1 D6:2 F#5:2 r:2 G5:1 E5:1 B4:1 E5:1 D5:1 G5:1 B5:2 A#5:1 F#5:1 C#5:1 F#5:1 A#5:1 C#6:1 F#5:2',
    leadInst: 'strings', counter: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk',
  },
  sospesoquiete: {
    bpm: 66, bar: 3,
    chords: 'G:3 D:3 Em:3 Bm:3 G:3 D:3 A:3 A:3 Bm:3 F#m:3 G:3 D:3 Em:3 A:3 D:3 D:3',
    lead: 'B5:2 A5:1 F#5:3 G5:1 B5:1 E5:1 D5:3 B5:1 D6:1 B5:1 A5:2 F#5:1 E5:1.5 F#5:.5 A5:1 C#5:3 D5:1 F#5:1 B5:1 C#6:2 A5:1 B5:1.5 A5:.5 G5:1 F#5:3 G5:1 F#5:1 E5:1 A5:1 G5:1 C#5:1 D5:3 r:3',
    leadInst: 'bell', counter: 'flute', pad: 'strings', arp: [0, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long',
  },
  museo: {
    bpm: 88, bar: 4,
    chords: 'D:4 F#m:4 G:4 D:4 Bm:4 G:4 Em:4 A:4 D:4 F#m:4 G:4 Gm:4 D:4 Bm:4 Em:2 A:2 D:4',
    lead: 'A5:1 F#5:.5 D5:.5 r:1 F#5:1 C#6:2 A5:1 r:1 B5:1 G5:.5 D5:.5 r:1 G5:1 F#5:3 r:1 D6:1 B5:.5 F#5:.5 r:1 B5:1 G5:2 B5:1 r:1 E5:1 G5:.5 B5:.5 E6:1 D6:1 C#6:3 r:1 A5:1 F#5:.5 D5:.5 r:1 F#5:1 C#6:2 E6:1 r:1 D6:1 B5:.5 G5:.5 r:1 D6:1 Bb5:2 G5:1 r:1 F#5:1 A5:1 D6:1 F#6:1 D6:2 B5:1 F#5:1 G5:1 E5:1 C#5:1 E5:1 D5:3 r:1',
    leadInst: 'bell', counter: 'harp', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 0.5, bass: 'walk',
  },
  magnifico: {
    bpm: 126, bar: 4,
    chords: 'Cm:4 Cm:4 G:4 Cm:4 Fm:4 Cm:4 G:4 G:4 Ab:4 Eb:4 Bb:4 G:4 Ab:4 Fm:4 G:4 Cm:4',
    lead: 'C5:1.5 C5:.5 Eb5:1 G5:1 C6:2 G5:2 B5:1.5 G5:.5 D5:1 B5:1 C6:3 r:1 Ab5:1.5 Ab5:.5 F5:1 C5:1 G5:2 Eb5:2 D5:1 Eb5:1 F5:1 D5:1 G5:3 r:1 C6:1.5 Ab5:.5 Eb5:1 Ab5:1 Bb5:2 G5:2 D6:1.5 Bb5:.5 F5:1 Bb5:1 B5:2 G5:2 C6:1 Eb6:1 Ab5:2 F5:1 Ab5:1 C6:2 B5:1 G5:1 D5:1 B5:1 C6:3 r:1',
    leadInst: 'brass', counter: 'organ', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'levare', drums: 'levare',
  },
  organofesta: {
    bpm: 116, bar: 4,
    chords: 'F:4 C:4 Dm:4 Bb:4 F:4 Gm:4 Bb:2 C:2 F:4 Bb:4 F:4 Gm:4 Dm:4 Bb:4 F:4 Gm:2 C:2 F:4',
    lead: 'C6:1 A5:.5 F5:1 A5:.5 C6:1 Bb5:1 G5:.5 E5:1 G5:.5 C5:1 D5:1 F5:.5 A5:1 D6:.5 A5:1 Bb5:1 D6:.5 F6:1 D6:.5 Bb5:1 C6:1 A5:.5 F5:1 A5:.5 C6:1 D6:1 Bb5:.5 G5:1 Bb5:.5 D6:1 D6:1 F6:1 E6:1 C6:1 F6:3 r:1 D6:1 Bb5:.5 F5:1 Bb5:.5 D6:1 C6:1 A5:.5 F5:1 A5:.5 C6:1 Bb5:1 G5:.5 D5:1 G5:.5 Bb5:1 A5:2 F5:1 D5:1 F5:1 Bb5:.5 D6:1 Bb5:.5 F5:1 A5:1 C6:.5 F6:1 C6:.5 A5:1 Bb5:1 D6:1 C6:1 E5:1 F5:3 r:1',
    leadInst: 'organ', counter: 'flute', pad: 'organ', arp: [0, 2, 1, 3], arpInst: 'harp', arpRate: 0.5, bass: 'levare', drums: 'festa',
  },
  // a night train: the wheels keep the time; and what comes up from behind
  treno: {
    bpm: 112, bar: 4,
    chords: 'Am:4 F:4 C:4 G:4 Am:4 Dm:4 F:2 G:2 E:4 F:4 C:4 Dm:4 Am:4 F:4 G:4 C:2 G:2 Am:4',
    lead: 'E5:1.5 A5:.5 C6:1 B5:1 A5:2 F5:2 G5:1.5 E5:.5 C5:1 E5:1 D5:3 r:1 E5:1.5 A5:.5 C6:1 D6:1 F6:2 D6:2 C6:1 A5:1 B5:1 D6:1 G#5:3 r:1 A5:1 C6:1 F6:1 E6:1 E6:2 C6:2 D6:1.5 C6:.5 A5:1 F5:1 E5:3 r:1 F5:1 A5:1 C6:1 A5:1 B5:1.5 A5:.5 G5:1 D5:1 E5:1 G5:1 D5:1 B4:1 A4:4',
    leadInst: 'flute', pad: 'strings', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'walk',
  },
  dimenticanza: {
    bpm: 144, bar: 4,
    chords: 'Dm:4 Dm:4 Bb:4 A:4 Dm:4 Gm:4 Bb:4 A:4 Gm:4 Dm:4 Eb:4 A:4 Bb:4 C:4 Dm:4 A:4',
    lead: 'D5:1.5 F5:.5 A5:2 G5:1 F5:1 E5:1 D5:1 Bb5:2 A5:1 F5:1 E5:3 r:1 D5:1.5 F5:.5 A5:2 Bb5:1 A5:1 G5:2 D6:2 C6:1 Bb5:1 A5:3 r:1 Bb5:1 G5:1 D5:1 G5:1 A5:2 F5:2 G5:1 Bb5:1 Eb5:1 G5:1 A5:1 G5:1 E5:1 C#5:1 D5:1 F5:1 Bb5:1 D6:1 C6:2 G5:2 A5:1 F5:1 D5:2 C#5:3 r:1',
    leadInst: 'strings', pad: 'dark', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'ostinato',
  },
  // a waltz for small round worlds; and for the one who eats them
  lune: {
    bpm: 104, bar: 3,
    chords: 'F:3 F:3 Dm:3 Dm:3 A#:3 F:3 Gm:3 C:3 F:3 A:3 Dm:3 A#:3 F:3 C:3 F:3 F:3',
    lead: 'C6:2 A5:1 C6:1.5 D6:.5 C6:1 A5:2 F5:1 A5:3 D6:2 A#5:1 C6:2 A5:1 A#5:1 A5:1 G5:1 G5:3 C6:2 A5:1 C#6:2 E6:1 D6:1.5 C6:.5 A5:1 A#5:2 D6:1 C6:1 A5:1 F5:1 G5:2 E5:1 F5:3 r:3',
    leadInst: 'bell', pad: 'strings', arp: [0, 1, 2, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'waltz',
  },
  retarlo: {
    bpm: 150, bar: 4,
    chords: 'Dm:4 Dm:4 A#:4 A:4 Dm:4 Gm:4 A#:4 A:4 Gm:4 Dm:4 Gm:4 A:4 A#:4 C:4 Dm:4 Dm:4',
    lead: 'D5:1 r:.5 D5:.5 F5:1 E5:1 D5:1 A4:1 D5:2 A#4:1 D5:1 F5:1 G5:1 A5:3 G5:1 F5:1 r:.5 F5:.5 A5:1 G5:1 G5:1 F5:1 D5:2 D5:1 F5:1 A#5:1 A5:1 G5:1 E5:1 C#5:2 A#5:1 A5:1 G5:2 F5:1 E5:1 D5:2 G5:1 A5:1 A#5:2 A5:3 r:1 D5:1 F5:1 A#5:2 C6:1 A#5:1 G5:2 A5:1 F5:1 D5:2 D5:3 r:1',
    leadInst: 'brass', pad: 'dark', arp: [0, 1, 2, 1], arpInst: 'pluck', arpRate: 0.5, bass: 'ostinato',
  },
  // above the clouds, at the pace of a giant; then the same melody at dawn
  colosso: {
    bpm: 66, bar: 4,
    chords: 'Dm:4 Dm:4 A#:4 C:4 Dm:4 F:4 Gm:4 A:4 A#:4 F:4 Gm:4 Dm:4 A#:4 C:4 Dm:4 Dm:4',
    lead: 'r:2 D5:1 E5:1 F5:3 E5:1 D5:2 A#4:2 C5:3 r:1 D5:2 A5:2 A5:1.5 G5:.5 F5:2 G5:2 A#5:1 A5:1 A5:3 r:1 A#5:2 A5:1 G5:1 F5:2 C5:2 D5:2 G5:1 F5:1 E5:1 D5:3 F5:2 D5:2 E5:2 G5:2 D5:4 r:4',
    leadInst: 'strings', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long',
  },
  colossoalba: {
    bpm: 72, bar: 4,
    chords: 'F:4 C:4 Dm:4 A#:4 F:4 C:4 A#:4 C:4 Dm:4 A#:4 F:4 C:4 A#:4 C:4 F:4 F:4',
    lead: 'A5:1.5 G5:.5 F5:2 G5:2 E5:2 F5:1.5 E5:.5 D5:2 D5:1 F5:1 A#5:2 A5:1.5 G5:.5 F5:2 C6:2 G5:2 A#5:1 A5:1 G5:1 F5:1 G5:3 r:1 F5:1.5 G5:.5 A5:2 A#5:1 A5:1 F5:2 C6:2 A5:2 G5:3 r:1 D5:1 F5:1 A#5:2 A5:1 G5:1 E5:2 F5:4 r:4',
    leadInst: 'flute', pad: 'strings', arp: [0, 1, 2, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long',
  },
  ombre: {
    bpm: 116,
    chords: 'Dm:4 Dm:4 Gm:4 A:4 Dm:4 Bb:4 Gm:2 A:2 Dm:4 F:4 C:4 Gm:4 Dm:4 Bb:4 Gm:4 A:4 A:4',
    lead: 'D5:.5 r:.5 F5:.5 r:.5 A5:1 G#5:.5 A5:.5 F5:.5 r:.5 D5:.5 r:.5 A4:2 G5:.5 r:.5 Bb5:.5 r:.5 D6:1 C#6:.5 D6:.5 C#6:.5 A5:.5 G5:.5 E5:.5 A5:2 F5:.5 r:.5 A5:.5 r:.5 D6:1 C6:.5 Bb5:.5 D6:.5 Bb5:.5 F5:.5 D5:.5 F5:2 G5:.5 Bb5:.5 A5:.5 G5:.5 E5:.5 C#5:.5 E5:.5 G5:.5 F5:.5 E5:.5 D5:1 r:2 C6:1.5 A5:.5 F5:1 A5:1 G5:1.5 E5:.5 C5:1 E5:1 Bb5:1.5 G5:.5 D5:1 G5:1 F5:.5 A5:.5 D6:1 A5:2 D6:1.5 Bb5:.5 F5:1 Bb5:1 G5:.5 Bb5:.5 D6:1 Bb5:1 G5:1 A5:.5 r:.5 C#6:.5 r:.5 E6:1 C#6:1 A5:.5 G5:.5 F5:.5 E5:.5 A4:2',
    leadInst: 'flute', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // the Book of Words: a music box waltz that somebody hums while turning pages
  libro: {
    bpm: 132, bar: 3,
    chords: 'F:3 F:3 C:3 C:3 Bb:3 F:3 G:3 C:3 F:3 A:3 Dm:3 Bb:3 F:3 C:3 F:3 F:3 Dm:3 Am:3 Bb:3 F:3 Gm:3 C:3 F:3 C:3',
    lead: 'C5:1 F5:1 A5:1 C6:2 A5:1 G5:1 E5:1 G5:1 Bb5:2 G5:1 F5:1 D5:1 F5:1 A5:2 F5:1 G5:1 A5:1 B5:1 C6:3 C5:1 F5:1 A5:1 C#6:2 A5:1 D6:1 A5:1 F5:1 G5:2 Bb5:1 A5:1.5 G5:.5 F5:1 E5:1 G5:1 E5:1 F5:3 r:3 D6:2 A5:1 C6:2 A5:1 Bb5:1 C6:1 D6:1 A5:3 G5:1 A5:1 Bb5:1 E5:2 G5:1 F5:2 A5:1 G5:3',
    leadInst: 'bell', pad: 'strings', arp: [0, 2, 3], arpInst: 'pluck', arpRate: 1, bass: 'waltz', drums: 'waltz',
  },
  // the Zero Hour: a clock that walks in seven, tick and tock, and a tune that keeps coming back a little late
  orologio: {
    bpm: 126, bar: 4,
    chords: 'Am:4 F:4 C:4 E:4 Am:4 F:4 Dm:4 E:4 C:4 G:4 F:4 Am:4 Dm:4 Am:4 E:4 Am:4',
    lead: 'A5:.5 r:.5 E5:.5 r:.5 A5:.5 B5:.5 C6:1 A5:.5 r:.5 F5:.5 r:.5 A5:1 G5:.5 F5:.5 E5:.5 r:.5 G5:.5 r:.5 C6:.5 D6:.5 E6:1 D6:1.5 B5:.5 G#5:2 A5:.5 r:.5 E5:.5 r:.5 A5:.5 B5:.5 C6:1 D6:.5 r:.5 C6:.5 r:.5 A5:2 F5:.5 G5:.5 A5:1 D6:1 C6:1 B5:1 G#5:1 E5:2 G5:1.5 C6:.5 E6:1 C6:1 D6:1.5 B5:.5 G5:2 A5:.5 r:.5 C6:.5 r:.5 F6:1 E6:1 E6:.5 C6:.5 A5:1 r:2 D6:.5 r:.5 A5:.5 r:.5 F5:1 D6:1 C6:.5 r:.5 A5:.5 r:.5 E5:1 C6:1 B5:.5 C6:.5 D6:.5 B5:.5 G#5:1 B5:1 A5:1 r:3',
    leadInst: 'bell', pad: 'strings', arp: [0, 3, 1, 3, 2, 3, 1, 3], arpInst: 'pluck', arpRate: 0.5, bass: 'walk', drums: 'soft',
  },
  // by the fire, at home
  home: {
    bpm: 82, bar: 3,
    chords: 'F:3 C:3 Dm:3 A#:3 F:3 C:3 A#:3 C:3 Dm:3 Am:3 A#:3 F:3 Gm:3 C:3 F:3 F:3',
    lead: 'A5:1.5 G5:.5 F5:1 G5:2 E5:1 F5:1 A5:1 D6:1 A#5:2 A5:1 C6:1.5 A5:.5 F5:1 G5:3 F5:1 D5:1 F5:1 E5:3 F5:1 A5:1 D6:1 C6:2 A5:1 A#5:1 A5:1 F5:1 A5:3 G5:1 A#5:1 D6:1 C6:1 A#5:1 G5:1 F5:3 r:3',
    leadInst: 'flute', pad: 'strings', arp: [0, 2, 1, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'none',
  },
  // among the islands: thin air, bells far away
  isles: {
    bpm: 72, bar: 4,
    chords: 'C:4 D:4 Bm:4 Em:4 C:4 D:4 G:4 G:4 Am:4 Bm:4 C:4 D:4 Em:4 C:4 D:4 G:4',
    lead: 'E5:1.5 G5:.5 B5:2 A5:1.5 F#5:.5 D5:2 F#5:1 B5:1 D6:2 B5:3 r:1 G5:1.5 E5:.5 C6:2 B5:1 A5:1 F#5:2 G5:4 r:4 C6:1.5 B5:.5 A5:2 D6:1.5 C6:.5 B5:2 E6:1.5 D6:.5 C6:1 G5:1 A5:3 r:1 B5:1.5 A5:.5 G5:1 E5:1 E5:1 G5:1 C6:2 A5:1.5 G5:.5 F#5:1 A5:1 G5:4',
    leadInst: 'flute', pad: 'strings', arp: [0, 2, 4, 3, 2, 4, 3, 1], arpInst: 'bell', arpRate: 0.5, bass: 'long', drums: 'none',
  },
  // round the fire in the square: low, slow, hummed more than played
  veglia: {
    bpm: 66, bar: 3,
    chords: 'G:3 Em:3 C:3 D:3 G:3 Bm:3 C:3 D:3 Em:3 C:3 G:3 D:3 C:3 D:3 G:3 G:3',
    lead: 'D5:2 B4:1 E5:1.5 D5:.5 B4:1 G4:2 A4:1 A4:3 D5:2 G5:1 F#5:1.5 E5:.5 D5:1 E5:1 D5:1 C5:1 D5:3 G5:1.5 F#5:.5 E5:1 C5:2 E5:1 D5:1.5 B4:.5 G4:1 A4:3 E5:1 D5:1 C5:1 B4:1 A4:2 G4:3 r:3',
    leadInst: 'flute', pad: 'strings', arp: [0, 2, 1, 2], arpInst: 'harp', arpRate: 1, bass: 'long', drums: 'none',
  },
  // the Moon Market: plucked strings and a bell, a step out of the ordinary
  mercato: {
    bpm: 104, bar: 3,
    chords: 'Dm:3 Dm:3 A#:3 A:3 Dm:3 F:3 Gm:3 A:3 Dm:3 Dm:3 A#:3 F:3 Gm:3 Dm:3 A:3 Dm:3 F:3 C:3 Gm:3 Dm:3 A#:3 F:3 G:3 A:3',
    lead: 'A4:1 D5:1 F5:1 E5:1.5 F5:.5 D5:1 D5:1 F5:1 A#5:1 A5:3 A5:.5 A#5:.5 A5:1 F5:1 A5:1 F5:1 C5:1 D5:1 G5:1 F5:1 E5:2 C#5:1 A4:1 D5:1 F5:1 E5:1.5 F5:.5 D5:1 D6:1 A#5:1 F5:1 C6:2 A5:1 A#5:.5 A5:.5 G5:1 D5:1 F5:1 E5:1 D5:1 C#5:1 E5:1 G5:1 D5:3 C6:1.5 A5:.5 F5:1 G5:1 E5:1 C5:1 A#5:1.5 G5:.5 D5:1 A5:2 F5:1 D5:1 F5:1 A#5:1 A5:1 F5:1 C5:1 B4:1 D5:1 G5:1 E5:1 C#5:1 A4:1',
    leadInst: 'harp', pad: 'strings', arp: [0, 2, 3], arpInst: 'harp', arpRate: 1, bass: 'long', drums: 'none',
  },
  // on Nonna Lenta's shell: an old walking song, in no hurry at all
  lenta: {
    bpm: 66, bar: 3,
    chords: 'F:3 C:3 Dm:3 A#:3 F:3 Gm:3 C:3 C:3 F:3 Am:3 A#:3 F:3 Gm:3 C:3 F:3 F:3 A#:3 F:3 Gm:3 Dm:3 A#:3 F:3 G:3 C:3',
    lead: 'C5:1.5 D5:.5 F5:1 E5:2 C5:1 F5:1.5 G5:.5 A5:1 D5:3 A5:1 G5:1 F5:1 D5:1.5 F5:.5 A#5:1 G5:3 r:3 C5:1.5 D5:.5 F5:1 E5:1 C6:1.5 A5:.5 A#5:1 A5:1 G5:1 A5:2 F5:1 D5:1.5 G5:.5 F5:1 E5:1 G5:1 E5:1 F5:3 r:3 D6:1.5 C6:.5 A#5:1 A5:2 C6:1 A#5:1 A5:1 G5:1 F5:3 D5:1 F5:1 A#5:1 A5:1.5 G5:.5 F5:1 G5:1 B5:1 D6:1 C6:3',
    leadInst: 'flute', pad: 'strings', arp: [0, 2, 1, 2, 3, 2], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'none',
  },
  // on Zefira's back: a broad song, as slow as her breathing
  whale: {
    bpm: 88, bar: 3,
    chords: 'D:3 A:3 Bm:3 F#m:3 G:3 D:3 Em:3 A:3 D:3 A:3 Bm:3 F#m:3 G:3 A:3 D:3 D:3 G:3 A:3 F#m:3 Bm:3 G:3 A:3 D:3 D:3 G:3 A:3 F#m:3 Bm:3 Em:3 G:3 A:3 A:3',
    lead: 'D5:1 F#5:1 A5:1 C#6:2 A5:1 B5:2 F#5:1 A5:3 G5:1 B5:1 D6:1 F#6:2 D6:1 E6:1 D6:1 B5:1 C#6:3 D6:1 F#6:1 A6:1 G6:1 F#6:1 E6:1 D6:2 B5:1 C#6:2 A5:1 B5:1 D6:1 G6:1 F#6:1 E6:1 C#6:1 D6:3 r:3 B5:2 D6:1 C#6:2 E6:1 A5:2 C#6:1 D6:3 B5:1 D6:1 G6:1 E6:2 C#6:1 F#6:3 D6:3 B5:2 D6:1 C#6:2 E6:1 F#6:2 C#6:1 D6:3 G6:2 E6:1 D6:2 B5:1 C#6:3 E6:2 A5:1',
    leadInst: 'strings', pad: 'strings', arp: [0, 1, 2, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'none',
  },
  ending: {
    bpm: 80, bar: 4,
    chords: 'D:4 Bm:4 G:4 A:4 D:4 Bm:4 G:4 Asus4:2 A:2 G:4 A:4 F#m:4 Bm:4 G:4 Em:4 A:4 D:4',
    lead: 'F#5:2 A5:1 D6:1 C#6:2 B5:2 B5:1 A5:1 G5:1 B5:1 A5:3 r:1 F#5:2 A5:1 D6:1 E6:2 F#6:2 D6:1 B5:1 G5:1 E5:1 E5:2 F#5:1 E5:1 D5:2 E5:1 F#5:1 G5:2 A5:2 A5:2 C#6:2 B5:2 F#5:2 D6:2 B5:2 G5:1 A5:1 B5:1 G5:1 E5:2 G5:1 A5:1 D5:4',
    leadInst: 'flute', pad: 'strings', arp: [0, 1, 2, 3, 2, 1], arpInst: 'harp', arpRate: 0.5, bass: 'long', drums: 'soft',
  },
};
// the Song of the Valley, sung by everybody at once, whatever verses have come home
TRACKS.setacanto = { ...TRACKS.valley, bpm: 84, leadInst: 'strings', counter: 'flute', drums: 'soft' };

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.volumes = { master: 0.8, music: 0.55, sfx: 0.8 };
    this.track = null; this.nextTrack = null;
    this.reverbSend = 0.25;
  }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { this.ctx = new AC(); } catch (e) { return; }
    const c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = this.volumes.master;
    this.comp = c.createDynamicsCompressor(); this.comp.threshold.value = -14; this.comp.ratio.value = 4;
    this.master.connect(this.comp); this.comp.connect(c.destination);
    this.musicBus = c.createGain(); this.musicBus.gain.value = this.volumes.music; this.musicBus.connect(this.master);
    this.sfxBus = c.createGain(); this.sfxBus.gain.value = this.volumes.sfx; this.sfxBus.connect(this.master);
    this.reverb = c.createConvolver(); this.reverb.buffer = this.impulse(2.8, 2.2);
    this.revOut = c.createGain(); this.revOut.gain.value = 0.9;
    this.reverb.connect(this.revOut); this.revOut.connect(this.master);
    this.sfxRev = c.createGain(); this.sfxRev.gain.value = this.reverbSend; this.sfxRev.connect(this.reverb);
    this.musicRev = c.createGain(); this.musicRev.gain.value = 0.45; this.musicRev.connect(this.reverb);
    this.noiseBuf = this.makeNoise(2);
    // music track gain chain
    this.trackGain = c.createGain(); this.trackGain.gain.value = 1; this.trackGain.connect(this.musicBus); this.trackGain.connect(this.musicRev);
    this.ambGain = c.createGain(); this.ambGain.gain.value = 0; this.ambGain.connect(this.sfxBus);
    this.startAmbience();
    if (this.ambKind) this.setAmbience(this.ambKind, this.ambVol);
    if (this.pendingTrack) { const t = this.pendingTrack; this.pendingTrack = null; this.playMusic(t); }
  }
  setVolume(k, v) {
    this.volumes[k] = v;
    if (!this.ctx) return;
    if (k === 'master') this.master.gain.value = v;
    if (k === 'music') this.musicBus.gain.value = v;
    if (k === 'sfx') this.sfxBus.gain.value = v;
  }
  setReverb(amount) { this.reverbSend = amount; if (this.ctx) this.sfxRev.gain.setTargetAtTime(amount, this.ctx.currentTime, 0.3); }
  impulse(sec, decay) {
    const c = this.ctx, len = Math.floor(c.sampleRate * sec);
    const b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }
  makeNoise(sec) {
    const c = this.ctx, len = Math.floor(c.sampleRate * sec);
    const b = c.createBuffer(1, len, c.sampleRate); const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  get now() { return this.ctx ? this.ctx.currentTime : 0; }

  // ---------- primitive voices ----------
  env(g, t, a, peak, dec, sus, rel, dur) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setTargetAtTime(peak * sus, t + a, dec);
    g.gain.setTargetAtTime(0.0001, t + Math.max(a, dur), rel);
  }
  osc(type, f, t, dur, dest, vol = 0.3, opts = {}) {
    const c = this.ctx; const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (opts.detune) o.detune.value = opts.detune;
    if (opts.slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.slide), t + (opts.slideT || dur));
    this.env(g, t, opts.a ?? 0.005, vol, opts.d ?? 0.1, opts.s ?? 0.3, opts.r ?? 0.1, dur);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + (opts.r ?? 0.1) * 6 + 0.05);
    return { o, g };
  }
  // a crowd, a whistle, a foot against a ball
  folla(v = 0.5, dur = 1.6) { if (!this.ctx) return; const t = this.ctx.currentTime + 0.01; for (const [f, q, k] of [[480, 0.8, 1], [860, 1.1, 0.75], [1500, 1.5, 0.35]]) this.noise(t, dur, this.sfxBus, v * 0.2 * k, { type: 'bandpass', f, f2: f * (1.05 + v * 0.25), q }, { a: 0.22, d: 0.5, s: 0.65, r: 0.5 }); }
  fischietto(n = 1, v = 0.3) { if (!this.ctx) return; let t = this.ctx.currentTime + 0.02; for (let i = 0; i < n; i++) { const d = i === n - 1 ? 0.5 : 0.2; for (const f of [2250, 2390]) this.osc('sine', f, t, d, this.sfxBus, v * 0.16, { a: 0.01, d: 0.05, s: 0.9, r: 0.04 }); this.noise(t, d, this.sfxBus, v * 0.1, { type: 'bandpass', f: 2300, q: 6 }, { s: 0.7 }); t += d + 0.12; } }
  pedata(k = 0.5) { if (!this.ctx) return; const t = this.ctx.currentTime + 0.002; this.osc('sine', 190 - k * 40, t, 0.1, this.sfxBus, 0.28 + k * 0.4, { slide: 58, slideT: 0.09, a: 0.002, d: 0.08, s: 0.1, r: 0.04 }); this.noise(t, 0.03, this.sfxBus, 0.1 + k * 0.22, { type: 'lowpass', f: 1500 + k * 1800 }, { d: 0.02, s: 0.1, r: 0.02 }); }
  noise(t, dur, dest, vol = 0.3, filt = { type: 'bandpass', f: 1000, q: 1 }, opts = {}) {
    const c = this.ctx; const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    s.loop = true;
    const f = c.createBiquadFilter(); f.type = filt.type; f.frequency.setValueAtTime(filt.f, t); f.Q.value = filt.q ?? 1;
    if (filt.f2) f.frequency.exponentialRampToValueAtTime(filt.f2, t + dur);
    const g = c.createGain();
    this.env(g, t, opts.a ?? 0.003, vol, opts.d ?? 0.05, opts.s ?? 0.2, opts.r ?? 0.05, dur);
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t, Math.random()); s.stop(t + dur + (opts.r ?? 0.05) * 6 + 0.05);
    return g;
  }
  sfxOut(pan = 0) {
    const c = this.ctx; const g = c.createGain(); g.gain.value = 1;
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(this.sfxBus); p.connect(this.sfxRev); }
    else { g.connect(this.sfxBus); g.connect(this.sfxRev); }
    setTimeout(() => { try { g.disconnect(); } catch (e) {} }, 6000);
    return g;
  }

  // ---------- instruments (music) ----------
  inst(name, m, t, dur, vel, dest) { if (!Number.isFinite(m)) return;
    const f = mtof(m);
    switch (name) {
      case 'flute': {
        const c = this.ctx; const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        const o2 = c.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2; const g2 = c.createGain(); g2.gain.value = 0.12;
        const lfo = c.createOscillator(); lfo.frequency.value = 5.2; const lg = c.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.012, t + Math.min(0.5, dur));
        lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
        const g = c.createGain(); this.env(g, t, 0.06, vel * 0.22, 0.3, 0.8, 0.12, dur * 0.95);
        o.connect(g); o2.connect(g2); g2.connect(g); g.connect(dest);
        this.noise(t, 0.08, dest, vel * 0.03, { type: 'bandpass', f: f * 2, q: 2 });
        const end = t + dur + 0.8;
        o.start(t); o2.start(t); lfo.start(t); o.stop(end); o2.stop(end); lfo.stop(end);
        break;
      }
      case 'bell': {
        const c = this.ctx; const car = c.createOscillator(); car.frequency.value = f;
        const mod = c.createOscillator(); mod.frequency.value = f * 3.5; const mg = c.createGain();
        mg.gain.setValueAtTime(f * 2.2, t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 1.2);
        mod.connect(mg); mg.connect(car.frequency);
        const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.16, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(1.5, dur * 1.5));
        car.connect(g); g.connect(dest);
        const end = t + Math.max(1.6, dur * 1.6);
        car.start(t); mod.start(t); car.stop(end); mod.stop(end);
        break;
      }
      case 'brass': {
        const c = this.ctx; const g = c.createGain(); const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = 2;
        fl.frequency.setValueAtTime(400, t); fl.frequency.linearRampToValueAtTime(2600, t + 0.08); fl.frequency.setTargetAtTime(1400, t + 0.1, 0.2);
        for (const dt of [-8, 8]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; o.connect(fl); o.start(t); o.stop(t + dur + 0.6); }
        this.env(g, t, 0.03, vel * 0.09, 0.2, 0.7, 0.08, dur * 0.9);
        fl.connect(g); g.connect(dest);
        break;
      }
      // a row of bows: the note starts when the hair bites, and the hand never stays quite still on it
      case 'arco': { const c = this.ctx, g = c.createGain(), fl = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain(); fl.type = 'lowpass'; fl.Q.value = 0.6; fl.frequency.setValueAtTime(700 + Math.min(1.4, vel) * 700, t); fl.frequency.linearRampToValueAtTime(1300 + Math.min(1.5, vel) * 2100, t + 0.12); lfo.frequency.value = 5.3; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(11, t + Math.min(0.5, dur * 0.6)); lfo.connect(lg); this.env(g, t, dur < 0.5 ? 0.045 : 0.11, vel * 0.05, 0.5, 0.86, 0.2, dur * 0.95); for (const dt of [-8, 1, 9]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = dt; lg.connect(o.detune); o.connect(fl); o.start(t); o.stop(t + dur + 1.2); } lfo.start(t); lfo.stop(t + dur + 1.2); fl.connect(g); g.connect(dest); break; }
      // a flue pipe: a breath, then its first harmonics, all at once and all the way
      case 'organ': { const c = this.ctx, g = c.createGain(); this.env(g, t, 0.025, vel * 0.075, 0.1, 0.88, 0.09, dur * 0.94); for (const [k, a] of [[1, 1], [2, 0.55], [3, 0.2], [4, 0.24], [6, 0.07]]) { if (f * k > 7000) continue; const o = c.createOscillator(), q = c.createGain(); o.type = 'sine'; o.frequency.value = f * k; o.detune.value = (k - 2) * 1.6; q.gain.value = a; o.connect(q); q.connect(g); o.start(t); o.stop(t + dur + 0.6); } g.connect(dest); this.noise(t, 0.05, dest, vel * 0.02, { type: 'bandpass', f: Math.min(6000, f * 3), q: 1.5 }); break; }
      case 'pluck': this.osc('triangle', f, t, 0.05, dest, vel * 0.16, { a: 0.003, d: 0.18, s: 0.0, r: 0.25 }); this.osc('square', f, t, 0.03, dest, vel * 0.025, { a: 0.002, d: 0.08, s: 0, r: 0.1 }); break;
      case 'harp': this.osc('sine', f, t, 0.05, dest, vel * 0.14, { a: 0.002, d: 0.6, s: 0.0, r: 0.6 }); this.osc('triangle', f * 2, t, 0.02, dest, vel * 0.03, { a: 0.002, d: 0.2, s: 0, r: 0.2 }); break;
      case 'bass': this.osc('sine', f, t, dur * 0.9, dest, vel * 0.32, { a: 0.01, d: 0.3, s: 0.6, r: 0.1 }); this.osc('triangle', f * 2, t, dur * 0.5, dest, vel * 0.06, { a: 0.01, d: 0.15, s: 0.3, r: 0.1 }); break;
      case 'pad': case 'strings': case 'dark': {
        const c = this.ctx; const fl = c.createBiquadFilter(); fl.type = 'lowpass';
        fl.frequency.value = name === 'dark' ? 500 : name === 'strings' ? 1600 : 1100; fl.Q.value = 0.7;
        const g = c.createGain(); const atk = name === 'strings' ? 0.35 : 0.8;
        this.env(g, t, atk, vel * (name === 'strings' ? 0.045 : 0.05), 1, 0.9, 0.6, dur);
        for (const dt of [-9, 0, 9]) { const o = c.createOscillator(); o.type = name === 'pad' ? 'triangle' : 'sawtooth'; o.frequency.value = f; o.detune.value = dt; o.connect(fl); o.start(t); o.stop(t + dur + 3); }
        fl.connect(g); g.connect(dest);
        break;
      }
      case 'kick': this.osc('sine', 120, t, 0.12, dest, vel * 0.7, { slide: 40, slideT: 0.12, a: 0.002, d: 0.1, s: 0.2, r: 0.08 }); break;
      case 'taiko': this.osc('sine', 80, t, 0.3, dest, vel * 0.7, { slide: 45, slideT: 0.3, a: 0.003, d: 0.2, s: 0.2, r: 0.15 }); this.noise(t, 0.05, dest, vel * 0.12, { type: 'lowpass', f: 600 }); break;
      case 'snare': this.noise(t, 0.12, dest, vel * 0.25, { type: 'bandpass', f: 1800, q: 0.8 }, { d: 0.06, s: 0.1, r: 0.06 }); this.osc('triangle', 190, t, 0.06, dest, vel * 0.18, { d: 0.05, s: 0, r: 0.05 }); break;
      case 'hat': this.noise(t, 0.03, dest, vel * 0.08, { type: 'highpass', f: 7000, q: 1 }, { d: 0.02, s: 0, r: 0.02 }); break;
      case 'shaker': this.noise(t, 0.06, dest, vel * 0.05, { type: 'bandpass', f: 5500, q: 1.5 }, { a: 0.02, d: 0.03, s: 0, r: 0.03 }); break;
    }
  }

  // ---------- music sequencer ----------
  playMusic(name, fade = 1.5) {
    if (!this.ctx) { this.pendingTrack = name; return; }
    if (this.track && this.track.name === name) return;
    const c = this.ctx;
    const def = TRACKS[name];
    const old = this.track;
    // a theme left recently picks up where it was (at the start of that bar) instead of from the top
    if (old && old.def) { this.resumeAt = this.resumeAt || {}; this.resumeAt[old.name] = { beats: (c.currentTime - old.start) / old.spb, at: c.currentTime }; }
    if (old) {
      old.gain.gain.cancelScheduledValues(c.currentTime);
      old.gain.gain.setValueAtTime(old.gain.gain.value, c.currentTime);
      old.gain.gain.linearRampToValueAtTime(0.0001, c.currentTime + fade);
      old.stopAt = c.currentTime + fade;
      setTimeout(() => { try { old.gain.disconnect(); } catch (e) {} }, (fade + 4) * 1000);
    }
    if (!def) { this.track = null; return; }
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, c.currentTime); g.gain.linearRampToValueAtTime(1, c.currentTime + fade);
    g.connect(this.trackGain);
    const spb = 60 / def.bpm;
    this.track = {
      name, def, gain: g, spb,
      lead: seq(def.lead), ch: chords(def.chords),
      start: c.currentTime + 0.1, cursor: 0, loopLen: 0,
    };
    this.track.loopLen = this.track.ch.len;
    this.track.events = this.buildEvents(this.track);
    this.track.evIdx = 0; this.track.loop = 0;
    const R = this.resumeAt && this.resumeAt[name], tr = this.track;
    if (R && c.currentTime - R.at < 150 && R.beats > 0 && !['boss', 'ending', 'title', 'silence'].includes(name)) {
      const bar = def.bar || 4, total = Math.floor(R.beats / bar) * bar;
      tr.loop = Math.floor(total / tr.loopLen); const b = total - tr.loop * tr.loopLen;
      tr.start = c.currentTime + 0.1 - total * spb;
      tr.evIdx = tr.events.findIndex((e) => e.t >= b - 1e-6); if (tr.evIdx < 0) { tr.evIdx = 0; tr.loop++; }
      tr.resumed = true;
    }
  }
  // a track from its first beat, `delay` seconds from now (the dance counts on it)
  restartTrack(name, delay = 2) {
    if (this.resumeAt) delete this.resumeAt[name]; if (this.track && this.track.name === name) this.playMusic(null, 0.4); if (this.resumeAt) delete this.resumeAt[name];
    this.playMusic(name, 0.05); if (this.track && this.ctx) this.track.start = this.ctx.currentTime + delay;
  }
  stopMusic(fade = 1.5) { this.playMusic(null, fade); }
  // what a track plays and when, in beats, for those who must move with it (sound on or off)
  spartito(name) { const def = TRACKS[name], tr = { name, def, spb: 60 / def.bpm, lead: seq(def.lead), ch: chords(def.chords) }; return { spb: tr.spb, loopLen: tr.ch.len, events: this.buildEvents(tr) }; }
  // one note of an instrument, now: v loudness
  nota(i, m, d = 0.5, v = 1, pan = 0) { if (!this.ctx || this.ctx.state !== 'running') return; this.inst(i, m, this.ctx.currentTime, d, v * 2.2, this.sfxOut(pan * (this.side || 1))); }
  // an orchestra played note by note: now or in `tra` seconds, left or right. sordo(k): how much of it gets through
  orc() { if (!this.orcIn) { const c = this.ctx, a = (this.orcIn = c.createGain()), f = (this.orcF = c.createBiquadFilter()); f.type = 'lowpass'; f.frequency.value = 20000; f.Q.value = 0.4; a.gain.value = 1.6; a.connect(f); f.connect(this.musicBus); f.connect(this.musicRev); } return this.orcIn; }
  orchestra(i, m, tra, d, v, pan = 0) { const c = this.ctx; if (!c || c.state !== 'running') return; const P = (this.orcP ||= {}), k = Math.round(pan * 10); if (!P[k]) { const q = c.createStereoPanner(); q.pan.value = (k / 10) * (this.side || 1); q.connect(this.orc()); P[k] = q; } this.inst(i, m, c.currentTime + Math.max(0.004, tra), d, v, P[k]); }
  sordo(k, T = 0.4) { if (!this.ctx) return; this.orc(); const t = this.ctx.currentTime, f = this.orcF.frequency, g = this.orcIn.gain; f.cancelScheduledValues(t); f.setTargetAtTime(k > 0 ? 95 * Math.pow(170, 1 - k) : 20000, t, T); g.cancelScheduledValues(t); g.setTargetAtTime(1.6 * (1 - k * 0.62), t, T); }
  buildEvents(tr) {
    const d = tr.def; const ev = [];
    for (const e of tr.lead.ev) for (const n of e.n) ev.push({ t: e.t, i: d.leadInst, n, d: e.d * tr.spb, v: 1, L: 'lead' });
    if (d.due) for (const e of seq(d.due).ev) for (const n of e.n) ev.push({ t: e.t, i: d.dueInst, n, d: e.d * tr.spb, v: 0.85, L: 'due' }); // a second tune, as good as the first
    // counter-melody: a chord tone a third to a sixth under each longer lead note, on a second voice
    const counterInst = d.counter || (d.leadInst === 'flute' ? 'bell' : d.leadInst === 'bell' ? 'flute' : 'strings');
    const chordAt = (t) => { let c = tr.ch.ev[0].c; for (const x of tr.ch.ev) if (x.t <= t + 1e-6) c = x.c; return c; };
    for (const e of tr.lead.ev) {
      if (e.d < 1) continue;
      const top = Math.max(...e.n); const c = chordAt(e.t); let best = null;
      for (let o = -12; o <= 24; o += 12) for (const cn of c.notes) { const m = cn + o; const gap = top - m; if (gap >= 3 && gap <= 9 && (!best || gap < top - best)) best = m; }
      if (best) ev.push({ t: e.t, i: counterInst, n: best, d: e.d * tr.spb, v: 0.42, L: 'counter' });
    }
    for (const e of tr.ch.ev) {
      const c = e.c;
      if (d.pad) for (const n of c.notes) ev.push({ t: e.t, i: d.pad, n: n + (d.pad === 'dark' ? -12 : 0), d: e.d * tr.spb, v: 1, L: 'pad' });
      if (d.arp) {
        const notes = [...c.notes, c.notes[0] + 12].map((x) => x + 12);
        let k = 0;
        for (let b = 0; b < e.d - 1e-6; b += d.arpRate) { const q = d.arp[k++ % d.arp.length]; if (q >= 0) ev.push({ t: e.t + b, i: d.arpInst, n: notes[q % notes.length], d: d.arpRate * tr.spb, v: 0.8, L: 'arp' }); } // -1 = a rest
      }
      if (d.waltz) {
        for (let b = 1; b < e.d; b++) for (const n of c.notes) ev.push({ t: e.t + b, i: 'pluck', n: n + 12, d: 0.3, v: 0.55 });
      }
      const r = c.root - 12;
      switch (d.bass) {
        case 'long': ev.push({ t: e.t, i: 'bass', n: r, d: e.d * tr.spb, v: 0.8 }); break;
        case 'walk': ev.push({ t: e.t, i: 'bass', n: r, d: 1.5 * tr.spb, v: 0.9 }); ev.push({ t: e.t + 1.5, i: 'bass', n: r + 7, d: 0.5 * tr.spb, v: 0.7 }); ev.push({ t: e.t + 2, i: 'bass', n: r + 12, d: 1 * tr.spb, v: 0.7 }); ev.push({ t: e.t + 3, i: 'bass', n: r + 7, d: 1 * tr.spb, v: 0.7 }); break;
        case 'waltz': ev.push({ t: e.t, i: 'bass', n: r, d: 1 * tr.spb, v: 0.9 }); break;
        case 'drone': ev.push({ t: e.t, i: 'bass', n: r - 12 + 12, d: e.d * tr.spb, v: 0.6 }); break;
        case 'levare': for (let b = 0; b < e.d; b++) { ev.push({ t: e.t + b, i: 'bass', n: r + (b % 2 ? 7 : 0), d: 0.4 * tr.spb, v: 0.85 }); ev.push({ t: e.t + b + 0.5, i: 'bass', n: r + 12, d: 0.35 * tr.spb, v: 0.75 }); } break;
        case 'ostinato': for (let b = 0; b < e.d; b += 0.5) ev.push({ t: e.t + b, i: 'bass', n: r + ((b * 2) % 4 === 3 ? 12 : (b * 2) % 4 === 2 ? 7 : 0), d: 0.45 * tr.spb, v: 0.9 }); break;
      }
      const bar = d.bar;
      for (let b = 0; b < e.d; b += bar) {
        const t0 = e.t + b;
        switch (d.drums) {
          case 'soft': for (let s = 0; s < bar; s += 0.5) ev.push({ t: t0 + s, i: 'shaker', n: 0, d: 0.1, v: s % 1 ? 0.6 : 1 }); ev.push({ t: t0, i: 'kick', n: 0, d: 0.1, v: 0.35 }); ev.push({ t: t0 + 2, i: 'kick', n: 0, d: 0.1, v: 0.25 }); break;
          case 'waltz': ev.push({ t: t0, i: 'kick', n: 0, d: 0.1, v: 0.3 }); ev.push({ t: t0 + 1, i: 'shaker', n: 0, d: 0.1, v: 0.8 }); ev.push({ t: t0 + 2, i: 'shaker', n: 0, d: 0.1, v: 0.8 }); break;
          case 'tribal': ev.push({ t: t0, i: 'taiko', n: 0, d: 0.1, v: 0.35 }); ev.push({ t: t0 + 2.5, i: 'taiko', n: 0, d: 0.1, v: 0.22 }); ev.push({ t: t0 + 3, i: 'taiko', n: 0, d: 0.1, v: 0.25 }); break;
          case 'festa': for (let s = 0; s < bar; s++) { ev.push({ t: t0 + s, i: s % 2 ? 'shaker' : 'taiko', n: 0, d: 0.1, v: s % 2 ? 1 : 0.42 }); ev.push({ t: t0 + s + 0.5, i: 'shaker', n: 0, d: 0.1, v: 0.6 }); } ev.push({ t: t0 + 2.5, i: 'taiko', n: 0, d: 0.1, v: 0.24 }); ev.push({ t: t0 + 3.5, i: 'taiko', n: 0, d: 0.1, v: 0.3 }); break;
          case 'passo': for (let s = 0; s < bar; s++) { ev.push({ t: t0 + s, i: 'kick', n: 0, d: 0.1, v: s ? 0.6 : 0.85 }); ev.push({ t: t0 + s + 0.5, i: 'hat', n: 0, d: 0.05, v: 0.9 }); } ev.push({ t: t0 + 1, i: 'snare', n: 0, d: 0.1, v: 0.3 }); ev.push({ t: t0 + 3, i: 'snare', n: 0, d: 0.1, v: 0.38 }); break;
          case 'levare': for (let s = 0; s < bar; s++) { ev.push({ t: t0 + s, i: 'kick', n: 0, d: 0.1, v: 0.75 }); ev.push({ t: t0 + s + 0.5, i: 'snare', n: 0, d: 0.1, v: s % 2 ? 0.5 : 0.3 }); ev.push({ t: t0 + s + 0.5, i: 'hat', n: 0, d: 0.05, v: 1 }); } ev.push({ t: t0, i: 'taiko', n: 0, d: 0.1, v: 0.35 }); break;
          case 'pulse': ev.push({ t: t0, i: 'taiko', n: 0, d: 0.1, v: 0.3 }); ev.push({ t: t0 + 0.5, i: 'taiko', n: 0, d: 0.1, v: 0.15 }); break;
          case 'battle':
            for (let s = 0; s < bar; s += 0.5) ev.push({ t: t0 + s, i: 'hat', n: 0, d: 0.05, v: 0.8 });
            ev.push({ t: t0, i: 'kick', n: 0, d: 0.1, v: 0.8 }); ev.push({ t: t0 + 1, i: 'snare', n: 0, d: 0.1, v: 0.7 });
            ev.push({ t: t0 + 2, i: 'kick', n: 0, d: 0.1, v: 0.8 }); ev.push({ t: t0 + 2.5, i: 'kick', n: 0, d: 0.1, v: 0.5 }); ev.push({ t: t0 + 3, i: 'snare', n: 0, d: 0.1, v: 0.7 });
            ev.push({ t: t0, i: 'taiko', n: 0, d: 0.1, v: 0.4 });
            break;
        }
      }
    }
    for (const e of ev) if (!e.L) e.L = ['kick', 'snare', 'hat', 'shaker', 'taiko'].includes(e.i) ? 'drums' : e.i === 'bass' ? 'bass' : 'pad';
    ev.sort((a, b) => a.t - b.t);
    return ev;
  }
  update() {
    if (!this.ctx) return;
    const tr = this.track; if (!tr) return;
    const c = this.ctx; const ahead = c.currentTime + 0.6; // generous look-ahead: a frame hitch (shader compile, loading) never leaves the music with holes
    for (;;) {
      if (tr.evIdx >= tr.events.length) { tr.evIdx = 0; tr.loop++; }
      const e = tr.events[tr.evIdx];
      const t = tr.start + (tr.loop * tr.loopLen + e.t) * tr.spb;
      if (t > ahead) break;
      if (t >= c.currentTime - 0.05 && this.layerOn(tr, e.L)) {
        const hum = e.L === 'drums' || tr.def.drums === 'passo' ? 0 : (Math.random() - 0.5) * 0.012, vel = e.v * (e.L === 'lead' && tr.loop % 4 === 3 ? 0.8 : 1) * (0.92 + Math.random() * 0.16);
        const n = e.L === 'lead' && tr.loop % 4 === 3 && !['brass', 'organ'].includes(tr.def.leadInst) ? e.n - 12 : e.n;
        this.inst(e.L === 'lead' && tr.loop % 4 === 3 && tr.def.altInst ? tr.def.altInst : e.i, n, Math.max(t + hum, c.currentTime), e.d, vel, tr.gain);
      }
      tr.evIdx++;
    }
  }
  // arrangement: loop 0 is a lighter intro (no lead on tracks that have an intro), the counter-melody joins on later loops,
  // every fourth loop the lead drops an octave as a breather
  layerOn(tr, L) {
    const k = tr.loop, battle = tr.name === 'boss';
    if (battle) return L !== 'counter' || k % 2 === 1;
    if (tr.name === 'valley' && this.valleyK !== undefined && this.valleyK < 4) return L === 'arp' || (L === 'pad' && this.valleyK > 1) || (L === 'bass' && this.valleyK > 1) || (L === 'counter' && this.valleyK > 2) || (L === 'drums' && this.valleyK > 2);
    if ((tr.name.startsWith('casa') && tr.name.length === 5) || tr.name.startsWith('stormo')) return ({ arp: 0, pad: 1, lead: 2, bass: 3, counter: 3, drums: 4 }[L] ?? 0) <= (this.strati ?? 4); if (tr.name === 'seta') return ({ arp: 1, bass: 2, pad: 2, lead: 3, counter: 4, drums: 4 }[L] ?? 0) <= (this.strati ?? 4); if (tr.name === 'corte' || tr.name === 'setacanto' || tr.name === 'nanna') return true;
    if (tr.name === 'organo') return ({ arp: 1, pad: 2, counter: 3, lead: 3 }[L] ?? 0) <= (this.strati ?? 3); if (tr.name === 'contrattempo' || tr.name === 'organofesta') return true; // the hall follows the notes: none may be missing
    if (L === 'counter') return k % 3 !== 0;
    if (tr.name === 'festa') return true;
    if (L === 'drums') return k > 0 || !tr.def.leadInst || tr.name === 'village';
    return true;
  }
  duck(amount = 0.25, time = 2) {
    if (!this.ctx) return;
    const g = this.trackGain.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(amount, t + 0.15);
    g.setValueAtTime(amount, t + time); g.linearRampToValueAtTime(1, t + time + 0.8);
  }
  muteMusic(on) { if (!this.ctx) return; const g = this.trackGain.gain; g.cancelScheduledValues(this.ctx.currentTime); g.setTargetAtTime(on ? 0.0001 : 1, this.ctx.currentTime, 0.2); }

  // ---------- ambience ----------
  startAmbience() {
    const c = this.ctx;
    // wind: filtered noise with slow LFO
    const s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 400; f.Q.value = 0.6;
    const lfo = c.createOscillator(); lfo.frequency.value = 0.07; const lg = c.createGain(); lg.gain.value = 250;
    lfo.connect(lg); lg.connect(f.frequency);
    const g = c.createGain(); g.gain.value = 0.06;
    s.connect(f); f.connect(g); g.connect(this.ambGain);
    s.start(); lfo.start();
    this.windGain = g;
    // rain: two noise layers (hiss + soft patter), silent until weather asks for it
    const r = c.createBufferSource(); r.buffer = this.noiseBuf; r.loop = true; r.playbackRate.value = 0.93;
    const rh = c.createBiquadFilter(); rh.type = 'highpass'; rh.frequency.value = 900;
    const rl = c.createBiquadFilter(); rl.type = 'lowpass'; rl.frequency.value = 6500;
    const rg = c.createGain(); rg.gain.value = 0;
    r.connect(rh); rh.connect(rl); rl.connect(rg); rg.connect(this.ambGain);
    const r2 = c.createBufferSource(); r2.buffer = this.noiseBuf; r2.loop = true; r2.playbackRate.value = 0.61;
    const bf = c.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 520; bf.Q.value = 0.8;
    const rg2 = c.createGain(); rg2.gain.value = 0;
    r2.connect(bf); bf.connect(rg2); rg2.connect(this.ambGain);
    r.start(); r2.start();
    this.rainGain = rg; this.rainGain2 = rg2; this.rainLevel = 0;
    // place beds: the river's babble and the lake's lapping, silent until the overworld says how near they are
    const river = this.bed(0.85, [['highpass', 320, 0.5], ['bandpass', 1050, 0.55], ['lowpass', 3400, 0.7]]);
    { const l = c.createOscillator(); l.frequency.value = 0.31; const lg2 = c.createGain(); lg2.gain.value = 240; l.connect(lg2); lg2.connect(river.f[1].frequency); l.start(); }
    const lake = this.bed(0.5, [['lowpass', 440, 0.6]]);
    { const l = c.createOscillator(); l.frequency.value = 0.13; const lg2 = c.createGain(); lg2.gain.value = 0.45; l.connect(lg2); lg2.connect(lake.swell.gain); l.start(); }
    this.beds = { river, lake };
    this.ambTimer = 0;
  }
  // a looping noise layer through a filter chain, a swell stage, its volume and a panner
  bed(rate, chain) {
    const c = this.ctx; const s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true; s.playbackRate.value = rate;
    let node = s; const f = [];
    for (const [type, fr, q] of chain) { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = fr; b.Q.value = q; node.connect(b); node = b; f.push(b); }
    const swell = c.createGain(); swell.gain.value = 0.55; const g = c.createGain(); g.gain.value = 0;
    node.connect(swell); swell.connect(g);
    const p = c.createStereoPanner ? c.createStereoPanner() : null;
    if (p) { g.connect(p); p.connect(this.ambGain); } else g.connect(this.ambGain);
    s.start(0, Math.random() * 1.5);
    return { s, f, swell, g, p, vol: 0, pan: 0 };
  }
  // the trunk: a hiss, a body, and what it drums on (k = on, c = it hits something, b = which mouth)
  getto(k, c = 0, b = 0) {
    if (!this.ctx || !this.ambGain) return; if (!this.gettoBed) { if (!k) return; this.gettoBed = { su: this.bed(1.15, [['highpass', 1500, 0.6], ['lowpass', 7200, 0.6]]), co: this.bed(0.8, [['bandpass', 720, 0.8]]), ur: this.bed(0.55, [['bandpass', 300, 1.1]]) }; } const t = this.ctx.currentTime, { su, co, ur } = this.gettoBed, v = b === 2 ? 0.5 : 1; su.g.gain.setTargetAtTime(k * v * (b === 0 ? 0.2 : 0.26), t, k ? 0.05 : 0.09); co.g.gain.setTargetAtTime(k * v * 0.34, t, k ? 0.05 : 0.1); ur.g.gain.setTargetAtTime(k * c * v * 0.5, t, 0.07); su.f[0].frequency.setTargetAtTime([2300, 1400, 900][b], t, 0.06); co.f[0].frequency.setTargetAtTime([980, 620, 420][b] * (1 + 0.08 * Math.sin(t * 9)), t, 0.06);
  }
  // a wave that never stops breaking: k how near, t how much one is inside it, v how fast the board goes (0 = silence)
  ondata(k, t = 0, v = 0) {
    if (!this.ctx || !this.ambGain) return; if (!this.ondaBed) { if (!k) return; this.ondaBed = { ro: this.bed(0.45, [['lowpass', 240, 0.7]]), sc: this.bed(1.0, [['bandpass', 900, 0.5]]), ta: this.bed(1.5, [['highpass', 2600, 0.5]]) }; } const c = this.ctx.currentTime, { ro, sc, ta } = this.ondaBed, q = k ? 0.25 : 0.5; ro.g.gain.setTargetAtTime(k * (0.75 + 0.5 * t), c, q); ro.f[0].frequency.setTargetAtTime(220 + 160 * t, c, 0.2); sc.g.gain.setTargetAtTime(k * (0.3 - 0.12 * t), c, q); sc.f[0].frequency.setTargetAtTime(900 - 520 * t + 90 * Math.sin(c * 0.7), c, 0.2); ta.g.gain.setTargetAtTime(k * Math.min(0.22, v * 0.22), c, 0.06); ta.f[0].frequency.setTargetAtTime(2000 + v * 1800, c, 0.08);
  }
  // the cart: a rumble that rises with speed, and the iron that sings in the curves (0 = silence)
  cart(k, v = 0, bend = 0) {
    if (!this.ctx || !this.ambGain) return; if (!this.cartBed) { if (!k) return; this.cartBed = { low: this.bed(0.55, [['lowpass', 260, 0.8]]), iron: this.bed(1.4, [['bandpass', 2300, 5]]) }; } const t = this.ctx.currentTime, u = Math.min(1, v / 18), { low, iron } = this.cartBed; low.g.gain.setTargetAtTime(k * u * 0.95, t, 0.08); low.f[0].frequency.setTargetAtTime(170 + u * 300, t, 0.1); iron.g.gain.setTargetAtTime(k * Math.min(0.3, bend * 0.32), t, 0.12); iron.f[0].frequency.setTargetAtTime(1900 + u * 900, t, 0.1);
  }
  // the shield on the sand: a hiss that opens with speed and thickens in the curves (0 = silence)
  slide(k, v = 0, bend = 0) {
    if (!this.ctx || !this.ambGain) return; if (!this.slideBed) { if (!k) return; this.slideBed = { hiss: this.bed(1.1, [['bandpass', 1500, 0.6]]), low: this.bed(0.6, [['lowpass', 420, 0.7]]), wind: this.bed(0.8, [['bandpass', 620, 1.4]]) }; } const t = this.ctx.currentTime, u = Math.min(1, v / 26), { hiss, low, wind } = this.slideBed; hiss.g.gain.setTargetAtTime(k * (0.08 + u * 0.3 + bend * u * 0.35), t, 0.06); hiss.f[0].frequency.setTargetAtTime(900 + u * 2200 - bend * 400, t, 0.1); low.g.gain.setTargetAtTime(k * u * 0.5, t, 0.08); wind.g.gain.setTargetAtTime(v > 0 ? u * u * 0.5 : 0, t, 0.25); wind.f[0].frequency.setTargetAtTime(420 + u * 700, t, 0.2);
  }
  // how loud each place is where Arin stands (0 = silent) and where it lies (pan -1..1); wind 0..1 blows harder up high
  setPlaces(o = {}) {
    this.places = o;
    if (!this.ctx || !this.beds) return;
    const t = this.ctx.currentTime, inside = this.ambKind === 'dungeon';
    for (const k of ['river', 'lake']) {
      const b = this.beds[k]; const [v, p0] = inside ? [0, 0] : o[k] || [0, 0], p = p0 * (this.side || 1);
      if (Math.abs(v - b.vol) > 0.002) { b.vol = v; b.g.gain.setTargetAtTime(v, t, 0.35); }
      if (b.p && Math.abs(p - b.pan) > 0.02) { b.pan = p; b.p.pan.setTargetAtTime(p, t, 0.2); }
    }
    const w = inside ? 0 : o.wind || 0;
    if (Math.abs(w - (this.windHi || 0)) > 0.01) { this.windHi = w; if (!inside) this.windGain.gain.setTargetAtTime(0.06 + 0.1 * w, t, 0.8); }
  }
  // the air in one's ears, when one falls through it
  raffica(v) { if (!this.ctx || Math.abs(v - (this.rafV ?? -1)) < 0.004) return; this.rafV = v; this.windGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.25); }
  setRain(w, indoor = false) {
    if (!this.ctx || !this.rainGain) return;
    const v = indoor ? 0 : w;
    if (Math.abs(v - this.rainLevel) < 0.01) return; this.rainLevel = v;
    const t = this.ctx.currentTime;
    this.rainGain.gain.setTargetAtTime(0.11 * v, t, 0.6); this.rainGain2.gain.setTargetAtTime(0.09 * v, t, 0.6);
  }
  setAmbience(kind, vol = 1) {
    this.ambKind = kind; this.ambVol = vol; this.rafV = -1;
    if (!this.ctx) return;
    this.ambGain.gain.setTargetAtTime(kind === 'none' ? 0 : vol, this.ctx.currentTime, 0.8);
    this.windGain.gain.setTargetAtTime(kind === 'home' ? 0.008 : kind === 'dungeon' ? 0.035 : kind === 'deep' ? 0.012 : 0.06 + 0.1 * (this.windHi || 0), this.ctx.currentTime, 0.8);
    if (kind === 'dungeon' || kind === 'home' || kind === 'deep') { this.windHi = 0; this.setPlaces({}); }
  }
  ambienceTick(dt, isNight, area, winter = false) {
    if (!this.ctx || !this.ambKind || this.ambKind === 'none' || this.ambKind === 'cielo') return;
    this.ambTimer -= dt;
    if (this.ambTimer > 0) return;
    const t = this.ctx.currentTime;
    const out = this.sfxOut((Math.random() - 0.5) * 1.6);
    if (this.ambKind === 'home') {
      // the fire: small dry snaps, now and then a deeper pop
      this.ambTimer = 0.05 + Math.random() * 0.34; const big = Math.random() < 0.08;
      this.noise(t, big ? 0.05 : 0.014, out, big ? 0.06 : 0.02 + Math.random() * 0.025, { type: 'bandpass', f: big ? 700 : 1800 + Math.random() * 2600, q: 1.4 }, { a: 0.001, d: big ? 0.04 : 0.012, s: 0, r: 0.01 });
    } else if (this.ambKind === 'deep') {
      // under the sea: bubbles that climb, now and then something very large breathing far away
      this.ambTimer = 1.2 + Math.random() * 3.2; if (Math.random() < 0.12) this.osc('sine', 90 + Math.random() * 40, t, 2.4, out, 0.05, { slide: 150 + Math.random() * 60, slideT: 2, a: 0.7, d: 0.5, s: 0.7, r: 1.4 });
      else for (let i = 0, n = 3 + Math.random() * 6; i < n; i++) { const f = 380 + Math.random() * 520 + i * 40; this.osc('sine', f, t + i * (0.05 + Math.random() * 0.06), 0.05, out, 0.022, { slide: f * 1.7, slideT: 0.05, a: 0.004, d: 0.03, s: 0.3, r: 0.03 }); }
    } else if (this.ambKind === 'dungeon') {
      this.ambTimer = 2 + Math.random() * 5;
      // water drip
      const f = 1400 + Math.random() * 1200;
      this.osc('sine', f, t, 0.05, out, 0.05, { slide: f * 0.5, slideT: 0.06, a: 0.001, d: 0.05, s: 0, r: 0.05 });
    } else if (winter) {
      // snow hushes the valley: a low gust now and then, sometimes a robin
      this.ambTimer = 5 + Math.random() * 7; if (isNight || Math.random() < 0.6) this.noise(t, 2.6, out, 0.03, { type: 'bandpass', f: 420, f2: 260, q: 1.2 }, { a: 1.1, d: 0.4, s: 0.7, r: 1.2 });
      else for (let i = 0; i < 5; i++) { const f = 3400 + Math.random() * 1500; this.osc('sine', f, t + i * 0.13 + Math.random() * 0.03, 0.07, out, 0.012, { slide: f * (0.8 + Math.random() * 0.4), slideT: 0.06, a: 0.01, d: 0.04, s: 0.4, r: 0.03 }); }
    } else if (isNight && area === 'lake' && Math.random() < 0.5) {
      this.ambTimer = 0.6 + Math.random() * 2;
      // frogs by the water
      const f = 150 + Math.random() * 60, n = 2 + (Math.random() * 3 | 0);
      for (let i = 0; i < n; i++) { this.osc('square', f, t + i * 0.17, 0.08, out, 0.014, { slide: f * 0.72, slideT: 0.08, a: 0.006, d: 0.05, s: 0.4, r: 0.04 }); this.noise(t + i * 0.17, 0.06, out, 0.02, { type: 'bandpass', f: 700, q: 3 }); }
    } else if (isNight && area === 'forest' && Math.random() < 0.2) {
      this.ambTimer = 4 + Math.random() * 6;
      // an owl: hoo... hoo-hoo
      [[0, 0.42], [0.75, 0.16], [0.98, 0.5]].forEach(([d, len]) => this.osc('sine', 392, t + d, len, out, 0.03, { slide: 350, slideT: len, a: 0.06, d: 0.1, s: 0.8, r: 0.12 }));
    } else if (isNight) {
      this.ambTimer = 0.4 + Math.random() * 1.6;
      // crickets
      for (let i = 0; i < 3; i++) this.osc('sine', 4200 + Math.random() * 300, t + i * 0.05, 0.025, out, 0.012, { a: 0.003, d: 0.01, s: 0.5, r: 0.01 });
    } else if (area === 'forest' && Math.random() < 0.15) {
      this.ambTimer = 5 + Math.random() * 6;
      // a woodpecker drumming on a far trunk
      const n = 10 + (Math.random() * 6 | 0);
      for (let i = 0; i < n; i++) this.noise(t + i * 0.048, 0.012, out, 0.07 * (1 - i / n * 0.6), { type: 'bandpass', f: 1500, q: 4 }, { a: 0.001, d: 0.01, s: 0.1, r: 0.01 });
    } else {
      this.ambTimer = 1.5 + Math.random() * 4;
      // bird chirp
      const base = 2200 + Math.random() * 1600; const n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) this.osc('sine', base, t + i * 0.11, 0.06, out, 0.025, { slide: base * (1.3 + Math.random() * 0.4), slideT: 0.06, a: 0.005, d: 0.04, s: 0.3, r: 0.03 });
    }
  }

  // ---------- SFX ----------
  play(name, opts = {}) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + (opts.delay || 0);
    const o = this.sfxOut((opts.pan || 0) * (this.side || 1));
    const v = opts.vol ?? 1;
    const p = opts.pitch ?? 1;
    switch (name) {
      case 'swing': this.noise(t, 0.16, o, 0.22 * v, { type: 'bandpass', f: 900 * p, f2: 3200 * p, q: 1.6 }, { a: 0.03, d: 0.06, s: 0.4, r: 0.06 }); break;
      case 'swingBig': this.noise(t, 0.45, o, 0.3 * v, { type: 'bandpass', f: 500, f2: 2600, q: 1.2 }, { a: 0.05, d: 0.2, s: 0.5, r: 0.15 }); this.osc('sine', 300, t, 0.4, o, 0.05, { slide: 900 }); break;
      case 'charge': this.osc('sine', 600, t, 0.3, o, 0.05 * v, { slide: 1400, a: 0.05 }); break;
      case 'chargeReady': [1318, 1760].forEach((f, i) => this.osc('triangle', f, t + i * 0.06, 0.12, o, 0.07, { a: 0.003, d: 0.1, s: 0.2, r: 0.2 })); break;
      case 'hit': this.noise(t, 0.08, o, 0.35 * v, { type: 'lowpass', f: 2500 }, { d: 0.04, s: 0.2, r: 0.05 }); this.osc('square', 180 * p, t, 0.08, o, 0.12 * v, { slide: 70, d: 0.05, s: 0.2 }); break;
      case 'hitMetal': this.osc('square', 1200 * p, t, 0.05, o, 0.08 * v, { d: 0.1, s: 0.1, r: 0.2 }); this.osc('sine', 2400 * p, t, 0.05, o, 0.08 * v, { d: 0.2, s: 0.1, r: 0.3 }); this.noise(t, 0.05, o, 0.2 * v, { type: 'highpass', f: 3000 }); break;
      case 'block': this.osc('triangle', 900, t, 0.05, o, 0.12 * v, { d: 0.08, s: 0.1, r: 0.25 }); this.osc('sine', 1350, t, 0.05, o, 0.08 * v, { d: 0.1, s: 0.1, r: 0.3 }); this.noise(t, 0.06, o, 0.15, { type: 'highpass', f: 2000 }); break;
      case 'kill': this.osc('sine', 110 * p, t, 0.18, o, 0.55 * v, { slide: 40, d: 0.12, s: 0.2 }); this.noise(t, 0.12, o, 0.25 * v, { type: 'lowpass', f: 700 }, { d: 0.08, s: 0.1, r: 0.04 }); break;
      case 'enemyDie': this.noise(t, 0.4, o, 0.25 * v, { type: 'lowpass', f: 3000, f2: 200 }, { d: 0.2, s: 0.4, r: 0.2 }); [880, 660, 440].forEach((f, i) => this.osc('triangle', f, t + i * 0.05, 0.08, o, 0.06, { d: 0.05, s: 0.3 })); break;
      case 'slime': this.osc('sine', 220 * p, t, 0.12, o, 0.1 * v, { slide: 500 * p, slideT: 0.1 }); break;
      case 'hurt': this.osc('square', 330, t, 0.15, o, 0.1, { slide: 160, d: 0.05, s: 0.4 }); this.noise(t, 0.1, o, 0.25, { type: 'lowpass', f: 1500 }); this.osc('sine', 520, t + 0.05, 0.1, o, 0.06, { slide: 260 }); break;
      case 'roll': this.noise(t, 0.3, o, 0.14 * v, { type: 'lowpass', f: 900, f2: 300 }, { a: 0.03, d: 0.1, s: 0.5, r: 0.1 }); break;
      // footsteps by surface, each a little different in pitch
      case 'step': case 'land': {
        const r = 1 + (Math.random() - 0.5) * 0.12, sv = opts.s, w = name === 'land' ? 1.8 : 1, L = name === 'land' ? 1.6 : 1;
        if (sv === 'grass') { this.noise(t, 0.06 * L, o, 0.05 * v * w, { type: 'highpass', f: 2500 * r, f2: 5000 }, { d: 0.03, s: 0.15, r: 0.03 }); this.noise(t, 0.04 * L, o, 0.04 * v * w, { type: 'lowpass', f: 300 * r }, { d: 0.02, s: 0.1, r: 0.02 }); }
        else if (sv === 'stone') { this.noise(t, 0.025 * L, o, 0.07 * v * w, { type: 'bandpass', f: 1800 * r, q: 2 }, { d: 0.015, s: 0.1, r: 0.02 }); this.osc('triangle', 320 * r, t, 0.03 * L, o, 0.03 * v * w, { d: 0.02, s: 0.1, r: 0.02 }); }
        else if (sv === 'wood') { this.osc('sine', 190 * r, t, 0.07 * L, o, 0.11 * v * w, { slide: 140 * r, d: 0.05, s: 0.15, r: 0.04 }); this.noise(t, 0.05 * L, o, 0.04 * v * w, { type: 'bandpass', f: 800 * r, q: 1.5 }, { d: 0.03, s: 0.1, r: 0.03 }); }
        else if (sv === 'snow') { this.noise(t, 0.1 * L, o, 0.075 * v * w, { type: 'bandpass', f: 2100 * r, f2: 900, q: 0.8 }, { a: 0.012, d: 0.05, s: 0.35, r: 0.05 }); this.noise(t + 0.035, 0.06 * L, o, 0.05 * v * w, { type: 'lowpass', f: 420 * r }, { d: 0.03, s: 0.2, r: 0.04 }); }
        else if (sv === 'ice') { this.noise(t, 0.16 * L, o, 0.045 * v * w, { type: 'highpass', f: 3200 * r, f2: 5200 }, { a: 0.03, d: 0.08, s: 0.4, r: 0.08 }); this.osc('sine', 1250 * r, t, 0.03, o, 0.012 * v * w, { d: 0.03, s: 0.1, r: 0.05 }); }
        else if (sv === 'sand') this.noise(t, 0.09 * L, o, 0.06 * v * w, { type: 'lowpass', f: 500 * r }, { d: 0.05, s: 0.2, r: 0.04 });
        else this.noise(t, 0.04 * L, o, 0.05 * v * w, { type: 'lowpass', f: (opts.f || 700) * r }, { d: 0.02, s: 0.1, r: 0.02 });
        if (name === 'land') this.osc('sine', 90, t, 0.12, o, 0.12 * v, { slide: 45, d: 0.08, s: 0.1 });
        break;
      }
      case 'gem': [1568, 2093, 2637].forEach((f, i) => this.osc('sine', f * p, t + i * 0.05, 0.06, o, 0.08, { d: 0.08, s: 0.3, r: 0.2 })); break;
      case 'heart': [784, 988, 1175, 1568].forEach((f, i) => this.osc('triangle', f, t + i * 0.06, 0.07, o, 0.07, { d: 0.1, s: 0.3, r: 0.15 })); break;
      case 'pickup': [659, 988].forEach((f, i) => this.osc('triangle', f, t + i * 0.07, 0.07, o, 0.07, { d: 0.1, s: 0.3, r: 0.15 })); break;
      case 'chestOpen': this.osc('sawtooth', 90, t, 0.5, o, 0.05, { slide: 60 }); this.noise(t, 0.5, o, 0.1, { type: 'lowpass', f: 600 }); break;
      case 'fanfare': {
        const notes = [[67, 0], [71, 0.12], [74, 0.24], [79, 0.36], [78, 0.62], [79, 0.74]];
        notes.forEach(([m, dt]) => this.inst('brass', m, t + dt, dt > 0.7 ? 1.1 : 0.14, 1.1, o));
        [55, 59, 62, 67].forEach((m) => this.inst('strings', m, t + 0.74, 1.3, 1.2, o));
        this.inst('bell', 91, t + 0.74, 1, 1, o);
        break;
      }
      case 'smallItem': [72, 76, 79, 84].forEach((m, i) => this.inst('harp', m, t + i * 0.08, 0.2, 1.4, o)); break;
      case 'corno': [38, 38.06, 45, 50].forEach((m, i) => this.osc(i > 1 ? 'triangle' : 'sawtooth', mtof(m), t, 2, o, [0.1, 0.1, 0.09, 0.06][i], { a: 0.35, d: 0.5, s: 0.85, r: 0.5 })); this.noise(t, 2, o, 0.03, { type: 'bandpass', f: 500, q: 1 }, { a: 0.4, d: 0.5, s: 0.8, r: 0.5 }); break;
      case 'secret': [77, 81, 84, 88, 89].forEach((m, i) => this.inst('bell', m, t + i * 0.11, 0.4, 1.2, o)); this.inst('pad', 65, t, 1.2, 1, o); break;
      case 'door': this.osc('sawtooth', 55, t, 1.2, o, 0.08, { a: 0.1, d: 0.5, s: 0.8, r: 0.3 }); this.noise(t, 1.2, o, 0.15, { type: 'lowpass', f: 300 }, { a: 0.1, d: 0.5, s: 0.8, r: 0.3 }); break;
      case 'doorSlam': this.osc('sine', 70, t, 0.3, o, 0.4, { slide: 35 }); this.noise(t, 0.3, o, 0.35, { type: 'lowpass', f: 500 }); break;
      case 'unlock': this.osc('square', 1600, t, 0.03, o, 0.05, { d: 0.02, s: 0, r: 0.03 }); this.osc('square', 1200, t + 0.12, 0.03, o, 0.06, { d: 0.02, s: 0, r: 0.03 }); this.noise(t + 0.12, 0.08, o, 0.1, { type: 'highpass', f: 2500 }); break;
      case 'bow': this.osc('triangle', 220, t, 0.12, o, 0.1, { slide: 110, d: 0.05, s: 0.2 }); this.noise(t, 0.15, o, 0.1, { type: 'highpass', f: 2500, f2: 6000 }); break;
      case 'gustCharge': this.noise(t, 0.2, o, 0.07 * v, { type: 'bandpass', f: 400, f2: 1400, q: 2 }, { a: 0.12, d: 0.05, s: 0.6, r: 0.05 }); break;
      case 'breeze': this.noise(t, 1.3, o, 0.07 * v, { type: 'bandpass', f: 420 * p, f2: 1300 * p, q: 1.4 }, { a: 0.45, d: 0.4, s: 0.5, r: 0.45 }); this.noise(t + 0.15, 0.9, o, 0.025 * v, { type: 'highpass', f: 2600 * p, f2: 4200 * p }, { a: 0.35, d: 0.3, s: 0.4, r: 0.3 }); break;
      case 'gust': this.noise(t, 0.7, o, 0.3 * v, { type: 'bandpass', f: 1800, f2: 350, q: 0.9 }, { a: 0.02, d: 0.25, s: 0.45, r: 0.35 }); this.noise(t, 0.4, o, 0.12 * v, { type: 'highpass', f: 3000, f2: 1200 }, { a: 0.01, d: 0.15, s: 0.3, r: 0.2 }); this.osc('sine', 180, t, 0.3, o, 0.06, { slide: 90 }); break;
      case 'fan': this.noise(t, 0.5, o, 0.12 * v, { type: 'bandpass', f: 600, f2: 1800, q: 4 }, { a: 0.05, d: 0.2, s: 0.5, r: 0.2 }); [523, 659].forEach((f, i) => this.osc('triangle', f, t + i * 0.08, 0.1, o, 0.05, { d: 0.1, s: 0.2, r: 0.15 })); break;
      case 'roll2': this.noise(t, 0.9, o, 0.18 * v, { type: 'lowpass', f: 260, f2: 160 }, { a: 0.05, d: 0.2, s: 0.7, r: 0.3 }); break;
      case 'screech': this.osc('sawtooth', 1400, t, 0.7, o, 0.08 * v, { slide: 700, a: 0.03, d: 0.2, s: 0.6, r: 0.3 }); this.osc('square', 1900, t + 0.05, 0.5, o, 0.03 * v, { slide: 1100 }); this.noise(t, 0.6, o, 0.1 * v, { type: 'bandpass', f: 2400, f2: 1200, q: 3 }); break;
      case 'bowDraw': this.noise(t, 0.35, o, 0.06, { type: 'bandpass', f: 800, f2: 1600, q: 3 }, { a: 0.2, d: 0.1, s: 0.8, r: 0.05 }); break;
      case 'arrowHit': this.noise(t, 0.05, o, 0.2 * v, { type: 'bandpass', f: 1500 }); this.osc('triangle', 400, t, 0.05, o, 0.08, { slide: 200 }); break;
      case 'lockOn': this.osc('sine', 880, t, 0.06, o, 0.07, { slide: 1320, d: 0.05, s: 0.3 }); break;
      case 'lockOff': this.osc('sine', 1320, t, 0.06, o, 0.05, { slide: 880, d: 0.05, s: 0.3 }); break;
      case 'menu': this.osc('triangle', 1046, t, 0.03, o, 0.06, { d: 0.03, s: 0.2, r: 0.04 }); break;
      case 'tip': this.osc('sine', 988, t, 0.05, o, 0.045, { d: 0.06, s: 0.3, r: 0.18 }); this.osc('sine', 1480, t + 0.09, 0.06, o, 0.04, { d: 0.06, s: 0.3, r: 0.26 }); break;
      case 'select': this.osc('triangle', 1318, t, 0.04, o, 0.07, { d: 0.05, s: 0.2, r: 0.06 }); this.osc('triangle', 1760, t + 0.05, 0.05, o, 0.07, { d: 0.05, s: 0.2, r: 0.08 }); break;
      case 'back': this.osc('triangle', 880, t, 0.04, o, 0.06, { slide: 600, d: 0.05, s: 0.2 }); break;
      case 'blip': this.osc('square', 600 + Math.random() * 60, t, 0.015, o, 0.018, { d: 0.01, s: 0.1, r: 0.01 }); break;
      case 'grass': this.noise(t, 0.15, o, 0.18 * v, { type: 'highpass', f: 2500, f2: 5000 }, { d: 0.06, s: 0.3, r: 0.05 }); break;
      case 'pot': this.noise(t, 0.2, o, 0.3, { type: 'bandpass', f: 2000, q: 0.7 }, { d: 0.05, s: 0.3, r: 0.1 }); [1800, 2400, 1500].forEach((f, i) => this.osc('triangle', f, t + i * 0.03, 0.03, o, 0.05, { d: 0.03, s: 0, r: 0.04 })); break;
      case 'wade': this.noise(t, 0.16, o, 0.1 * v, { type: 'bandpass', f: 1500 * p, f2: 600 * p, q: 0.9 }, { a: 0.008, d: 0.06, s: 0.35, r: 0.08 }); this.noise(t + 0.03, 0.12, o, 0.035 * v, { type: 'highpass', f: 3200 * p }, { a: 0.005, d: 0.04, s: 0.2, r: 0.05 }); this.osc('sine', 430 * p, t + 0.02, 0.05, o, 0.03 * v, { slide: 230 * p, slideT: 0.05, d: 0.04, s: 0.2, r: 0.05 }); break;
      case 'winch': for (let i = 0; i < 9; i++) { this.osc('square', 520 + i * 45, t + i * 0.045, 0.025, o, 0.045 * v, { a: 0.002, d: 0.01, s: 0.3, r: 0.01 }); this.noise(t + i * 0.045, 0.03, o, 0.07 * v, { type: 'bandpass', f: 3200, q: 3 }, { a: 0.002, d: 0.02, s: 0.2, r: 0.01 }); } break;
      case 'tide': this.noise(t, 3.2, o, 0.3 * v, { type: 'lowpass', f: 240, f2: 900 }, { a: 1.1, d: 0.6, s: 0.7, r: 1.3 }); this.noise(t + 0.3, 2.8, o, 0.1 * v, { type: 'bandpass', f: 1500, f2: 600, q: 0.7 }, { a: 0.9, d: 0.8, s: 0.5, r: 1.2 }); this.osc('sine', 58, t, 3, o, 0.16 * v, { slide: 42, a: 0.6, d: 0.6, s: 0.7, r: 1.2 }); break;
      case 'zap': this.noise(t, 0.28, o, 0.2 * v, { type: 'highpass', f: 2600, f2: 5200 }, { a: 0.003, d: 0.06, s: 0.5, r: 0.12 }); for (let i = 0; i < 4; i++) this.osc('sawtooth', 180 + Math.random() * 900, t + i * 0.05, 0.05, o, 0.06 * v, { slide: 90 }); break;
      // fire that catches, fire that dies, ice that gives way, the breath of the grates, dry wings, the old tortoise
      case 'ignite': this.noise(t, 0.55, o, 0.26 * v, { type: 'bandpass', f: 420 * p, f2: 2100 * p, q: 0.7 }, { a: 0.02, d: 0.16, s: 0.4, r: 0.3 }); this.osc('triangle', 392 * p, t + 0.04, 0.1, o, 0.05 * v, { slide: 784 * p, d: 0.1, s: 0.3, r: 0.2 }); for (let i = 0; i < 5; i++) this.noise(t + 0.18 + Math.random() * 0.5, 0.012, o, 0.12 * v, { type: 'bandpass', f: 1800 + Math.random() * 2600, q: 2 }, { a: 0.001, d: 0.008, s: 0.1, r: 0.01 }); break;
      case 'snuff': this.noise(t, 0.4, o, 0.17 * v, { type: 'highpass', f: 5200 * p, f2: 1800 * p }, { a: 0.005, d: 0.14, s: 0.3, r: 0.2 }); this.osc('sine', 520 * p, t, 0.18, o, 0.05 * v, { slide: 170 * p, d: 0.1, s: 0.3, r: 0.1 }); break;
      case 'melt': this.noise(t, 1.5, o, 0.14 * v, { type: 'highpass', f: 3600, f2: 1600 }, { a: 0.1, d: 0.5, s: 0.5, r: 0.6 }); for (let i = 0; i < 7; i++) { const f = 900 + Math.random() * 1500; this.osc('sine', f, t + 0.15 + i * 0.19, 0.03, o, 0.035 * v, { slide: f * 0.6, a: 0.002, d: 0.04, s: 0.1, r: 0.08 }); } break;
      // the Silence: a breath drawn in, that swallows what was sounding; and a bronze bell
      case 'hush': this.noise(t, 0.8, o, 0.26 * v, { type: 'bandpass', f: 420 * p, f2: 2600 * p, q: 0.9 }, { a: 0.55, d: 0.1, s: 0.6, r: 0.06 }); this.osc('sine', 92 * p, t, 0.8, o, 0.16 * v, { slide: 44 * p, a: 0.3, d: 0.2, s: 0.7, r: 0.12 }); break;
      case 'bell': for (const [m, a, d] of [[1, 0.16, 2.2], [2.01, 0.09, 1.6], [2.76, 0.07, 1.1], [5.4, 0.03, 0.5]]) this.osc('sine', 392 * p * m, t, 0.05, o, a * v, { a: 0.002, d: d * 0.4, s: 0.25, r: d }); break;
      case 'applauso': for (let i = 0; i < 90; i++) { const d = Math.pow(Math.random(), 1.25) * 2.4, k = Math.min(1, d * 5) * (1 - d / 2.6); this.noise(t + d, 0.03, o, (0.03 + Math.random() * 0.075) * k * v, { type: 'bandpass', f: (900 + Math.random() * 1500) * p, q: 1.1 }, { a: 0.001, d: 0.018, s: 0.1, r: 0.012 }); } break;
      case 'sipario': this.noise(t, 1.5, o, 0.17 * v, { type: 'bandpass', f: 380 * p, f2: 900 * p, q: 0.7 }, { a: 0.25, d: 0.5, s: 0.6, r: 0.5 }); for (let i = 0; i < 12; i++) this.noise(t + 0.1 + i * 0.1 + Math.random() * 0.04, 0.03, o, 0.05 * v, { type: 'bandpass', f: 3200 + Math.random() * 1200, q: 3 }, { a: 0.001, d: 0.02, s: 0.1, r: 0.02 }); break;
      case 'stella': for (const [f, d] of [[1047, 0], [1319, 0.06], [1568, 0.12], [2093, 0.18]]) { this.osc('sine', f * p, t + d, 0.5, o, 0.11 * v, { a: 0.003, d: 0.25, s: 0.2, r: 0.25 }); this.osc('triangle', f * 2 * p, t + d, 0.2, o, 0.03 * v, { a: 0.002, d: 0.1, s: 0.1, r: 0.08 }); } break;
      case 'lama': this.noise(t, 0.34, o, 0.2 * v, { type: 'bandpass', f: 2300 * p, f2: 5200 * p, q: 0.9 }, { a: 0.07, d: 0.1, s: 0.45, r: 0.16 }); this.noise(t + 0.02, 0.2, o, 0.1 * v, { type: 'highpass', f: 6200 * p, q: 0.6 }, { a: 0.03, d: 0.08, s: 0.3, r: 0.09 }); break;
      case 'crac': for (const [b, k] of [[0, 1], [0.05, 1.5], [0.13, 0.8], [0.2, 1.25]]) this.noise(t + b, 0.05, o, 0.3 * v, { type: 'bandpass', f: 1900 * p * k, q: 2.2 }, { a: 0.002, d: 0.03, s: 0.15, r: 0.02 }); this.osc('triangle', 210 * p, t, 0.5, o, 0.22 * v, { slide: 62 * p, slideT: 0.4, a: 0.004, d: 0.2, s: 0.2, r: 0.2 }); break;
      case 'ciuf': this.noise(t, 0.2, o, 0.34 * v, { type: 'bandpass', f: 620 * p, f2: 260 * p, q: 0.8 }, { a: 0.012, d: 0.07, s: 0.25, r: 0.1 }); this.noise(t + 0.01, 0.12, o, 0.1 * v, { type: 'highpass', f: 3400 * p, q: 0.5 }, { a: 0.01, d: 0.05, s: 0.2, r: 0.06 }); break;
      case 'ferro': for (const [f, k] of [[420, 1], [1130, 0.5], [1890, 0.28]]) this.osc('triangle', f * p, t, 0.28, o, 0.16 * v * k, { a: 0.002, d: 0.08, s: 0.18, r: 0.16 }); this.noise(t, 0.05, o, 0.3 * v, { type: 'lowpass', f: 900 * p, q: 0.7 }, { a: 0.002, d: 0.03, s: 0.2, r: 0.02 }); break;
      case 'fiuto': for (const [b, k] of [[0, 1], [0.15, 1.12], [0.29, 0.94]]) this.noise(t + b, 0.11, o, 0.11 * v, { type: 'bandpass', f: 1500 * p * k, f2: 2600 * p * k, q: 1.1 }, { a: 0.03, d: 0.03, s: 0.6, r: 0.05 }); break;
      case 'bau': for (const [b, k] of [[0, 1], [0.26, 0.92]]) { this.osc('sawtooth', 250 * p * k, t + b, 0.16, o, 0.13 * v, { slide: 120 * p, slideT: 0.14, a: 0.012, d: 0.06, s: 0.5, r: 0.07 }); this.osc('triangle', 330 * p * k, t + b, 0.17, o, 0.2 * v, { slide: 150 * p, slideT: 0.15, a: 0.01, d: 0.06, s: 0.5, r: 0.07 }); this.noise(t + b, 0.12, o, 0.13 * v, { type: 'bandpass', f: 720 * p, q: 1.1 }, { a: 0.01, d: 0.05, s: 0.3, r: 0.05 }); } break;
      case 'gufo': for (const [b, l] of [[0, 0.16], [0.24, 0.42]]) { this.osc('sine', 392 * p, t + b, l, o, 0.2 * v, { slide: 340 * p, a: 0.05, d: 0.06, s: 0.7, r: 0.12 }); this.noise(t + b, l, o, 0.05 * v, { type: 'bandpass', f: 620 * p, q: 2.2 }, { a: 0.05, d: 0.05, s: 0.5, r: 0.1 }); } break;
      case 'carta': for (let i = 0; i < 4; i++) this.noise(t + i * 0.035 * (1 + Math.random() * 0.5), 0.05, o, (0.16 - i * 0.025) * v, { type: 'bandpass', f: (2400 + Math.random() * 1800) * p, q: 1.2 }, { a: 0.003, d: 0.03, s: 0.2, r: 0.02 }); break;
      // a foot as large as a square, somewhere under the clouds; the voice of a hill; iron that lets go; bells and goats
      case 'colossopasso': this.osc('sine', 46 * p, t, 1.6, o, 0.7 * v, { slide: 24 * p, slideT: 1.1, a: 0.02, d: 0.7, s: 0.3, r: 0.8 }); this.noise(t, 1.9, o, 0.32 * v, { type: 'lowpass', f: 210 * p, f2: 60 }, { a: 0.03, d: 0.6, s: 0.4, r: 1.1 }); this.noise(t + 0.18, 2.2, o, 0.08 * v, { type: 'bandpass', f: 700, f2: 260, q: 0.6 }, { a: 0.5, d: 0.6, s: 0.5, r: 1.1 }); break;
      case 'colosso': for (const [k, a] of [[1, 0.26], [1.5, 0.13], [2.01, 0.12], [3.02, 0.05]]) this.osc(k < 1.2 ? 'sawtooth' : 'sine', 41 * k * p, t, 3, o, a * (k < 1.2 ? 0.3 : 1) * v, { slide: 34 * k * p, slideT: 2.6, a: 0.7, d: 0.6, s: 0.8, r: 1.3 }); this.osc('sine', 82 * p, t + 0.2, 2.6, o, 0.24 * v, { slide: 61 * p, slideT: 2.2, a: 0.6, d: 0.5, s: 0.8, r: 1.1 }); this.noise(t, 3.2, o, 0.2 * v, { type: 'lowpass', f: 160 * p, f2: 330 * p }, { a: 0.8, d: 0.6, s: 0.7, r: 1.4 }); break;
      case 'scarica': this.noise(t, 0.42, o, 0.34 * v, { type: 'bandpass', f: 2600 * p, f2: 500 * p, q: 0.8 }, { a: 0.002, d: 0.16, s: 0.35, r: 0.2 }); for (let i = 0; i < 7; i++) this.osc('square', (180 + Math.random() * 900) * p, t + i * 0.035, 0.03, o, 0.05 * v, { slide: 90 }); this.osc('sine', 90 * p, t, 0.5, o, 0.4 * v, { slide: 38 * p }); break;
      case 'chiodovia': this.noise(t, 0.7, o, 0.4 * v, { type: 'lowpass', f: 900, f2: 120 }, { a: 0.003, d: 0.25, s: 0.4, r: 0.35 }); for (const [f, a] of [[196, 0.2], [293, 0.12], [523, 0.09], [831, 0.06]]) this.osc('triangle', f * p, t + 0.05, 1.6, o, a * v, { slide: f * 1.5 * p, slideT: 1.2, a: 0.004, d: 0.6, s: 0.3, r: 0.9 }); this.osc('sine', 60, t, 0.9, o, 0.5 * v, { slide: 28 }); break;
      // the white canvas: a wet slap of paint, a rubber on paper, and someone sighing over your shoulder
      // chalk on a wall, one stroke round; and going through a door that was drawn
      case 'gesso': for (const [k, d, f] of [[0, 0.09, 3100], [0.1, 0.13, 3900], [0.24, 0.08, 2900]]) { this.noise(t + k, d, o, 0.3 * v, { type: 'bandpass', f: f * p, f2: f * 1.25 * p, q: 3.2 }, { a: 0.012, d: 0.04, s: 0.7, r: 0.03 }); this.noise(t + k, d, o, 0.12 * v, { type: 'highpass', f: 5200 * p }, { a: 0.01, d: 0.03, s: 0.5, r: 0.03 }); this.osc('triangle', 170 * p, t + k, 0.03, o, 0.08 * v, { slide: 110 * p, a: 0.002, d: 0.02, s: 0.1, r: 0.02 }); } break;
      case 'varco': this.noise(t, 0.42, o, 0.2 * v, { type: 'bandpass', f: 360 * p, f2: 1900 * p, q: 1.6 }, { a: 0.05, d: 0.14, s: 0.5, r: 0.2 }); for (const [f, d] of [[294, 0], [440, 0.06]]) { this.osc('sine', f * p, t + d, 0.4, o, 0.13 * v, { slide: f * 1.5 * p, slideT: 0.16, a: 0.02, d: 0.14, s: 0.35, r: 0.2 }); this.osc('triangle', f * 2 * p, t + d + 0.05, 0.24, o, 0.03 * v, { a: 0.02, d: 0.1, s: 0.2, r: 0.14 }); } break;
      case 'pittura': this.noise(t, 0.11, o, 0.5 * v, { type: 'lowpass', f: 1900 * p, f2: 380 * p }, { a: 0.001, d: 0.05, s: 0.2, r: 0.05 }); this.osc('sine', 210 * p, t, 0.13, o, 0.3 * v, { slide: 85 * p, a: 0.002, d: 0.06, s: 0.2, r: 0.05 }); for (let i = 0; i < 4; i++) this.osc('sine', (500 + Math.random() * 700) * p, t + 0.06 + i * 0.045 + Math.random() * 0.03, 0.05, o, 0.06 * v, { slide: (900 + Math.random() * 700) * p, a: 0.003, d: 0.02, s: 0.3, r: 0.02 }); break;
      case 'gomma': for (let i = 0; i < 3; i++) { this.osc('triangle', (620 + (i % 2) * 260) * p, t + i * 0.09, 0.085, o, 0.09 * v, { slide: (860 - (i % 2) * 260) * p, a: 0.012, d: 0.03, s: 0.6, r: 0.03 }); this.noise(t + i * 0.09, 0.08, o, 0.12 * v, { type: 'bandpass', f: 2600 * p, f2: 1700 * p, q: 2.5 }, { a: 0.01, d: 0.03, s: 0.5, r: 0.03 }); } break;
      case 'dubbio': this.noise(t, 1.1, o, 0.24 * v, { type: 'bandpass', f: 780 * p, f2: 300 * p, q: 1.4 }, { a: 0.22, d: 0.3, s: 0.5, r: 0.45 }); for (const [f, a] of [[146, 0.12], [173, 0.08], [220, 0.05]]) this.osc('triangle', f * p, t + 0.05, 1, o, a * v, { slide: f * 0.78 * p, slideT: 0.9, a: 0.2, d: 0.2, s: 0.6, r: 0.4 }); break;
      // the orchard of moons: rope that creaks, a bud that opens, a moon that ripens, a pip, a new down, and the grubs
      case 'corda': for (let i = 0; i < 4; i++) { this.osc('sawtooth', (150 + i * 14) * p, t + i * 0.42, 0.16, o, 0.05 * v, { slide: 110 * p, a: 0.02, d: 0.05, s: 0.5, r: 0.06 }); this.noise(t + i * 0.42, 0.14, o, 0.12 * v, { type: 'bandpass', f: 900 * p, f2: 500, q: 2 }, { a: 0.01, d: 0.05, s: 0.4, r: 0.06 }); } break;
      case 'sboccia': [523, 659, 784, 1047, 1319].forEach((f, i) => { this.osc('triangle', f * p, t + i * 0.09, 0.9, o, 0.11 * v, { a: 0.01, d: 0.3, s: 0.25, r: 0.45 }); this.osc('sine', f * 2 * p, t + i * 0.09 + 0.03, 0.6, o, 0.04 * v, { a: 0.01, d: 0.2, s: 0.2, r: 0.3 }); }); this.noise(t, 0.7, o, 0.08 * v, { type: 'bandpass', f: 1800 * p, f2: 5200 * p, q: 0.8 }, { a: 0.2, d: 0.2, s: 0.4, r: 0.25 }); break;
      case 'matura': for (const [f, d, a] of [[174.6, 0, 0.16], [261.6, 0.25, 0.13], [349.2, 0.5, 0.12], [440, 0.8, 0.11], [523.3, 1.1, 0.1], [698.5, 1.45, 0.09], [880, 1.8, 0.07], [1046.5, 2.1, 0.06]]) { this.osc('sine', f * p, t + d, 3.4 - d, o, a * v, { a: 0.25, d: 0.5, s: 0.7, r: 1.1 }); this.osc('triangle', f * 1.003 * p, t + d, 3.2 - d, o, a * 0.4 * v, { a: 0.3, d: 0.5, s: 0.6, r: 1 }); } this.noise(t, 3.2, o, 0.05 * v, { type: 'bandpass', f: 1200, f2: 7000, q: 0.7 }, { a: 1.4, d: 0.5, s: 0.7, r: 1.1 }); break;
      case 'punto': this.osc('triangle', 523 * p, t, 0.7, o, 0.22 * v, { a: 0.003, d: 0.2, s: 0.25, r: 0.35 }); this.osc('sine', 1046 * p, t, 0.5, o, 0.1 * v, { a: 0.002, d: 0.14, s: 0.2, r: 0.25 }); this.osc('sine', 1571 * p, t + 0.02, 0.3, o, 0.04 * v, { a: 0.002, d: 0.1, s: 0.1, r: 0.15 }); break;
      case 'luna': this.osc('sine', 220 * p, t, 0.8, o, 0.2 * v, { slide: 440 * p, slideT: 0.35, a: 0.05, d: 0.2, s: 0.4, r: 0.35 }); this.osc('sine', 330 * p, t + 0.12, 0.7, o, 0.12 * v, { slide: 660 * p, slideT: 0.3, a: 0.05, d: 0.2, s: 0.3, r: 0.3 }); break;
      case 'tarlo': for (let i = 0; i < 5; i++) this.osc('square', (520 + (i % 2) * 190 - i * 26) * p, t + i * 0.062, 0.055, o, 0.055 * v, { slide: (420 + (i % 2) * 230) * p, a: 0.004, d: 0.02, s: 0.6, r: 0.018 }); this.noise(t, 0.34, o, 0.09 * v, { type: 'bandpass', f: 2400 * p, f2: 1100 * p, q: 3 }, { a: 0.01, d: 0.1, s: 0.5, r: 0.1 }); if (p < 0.6) this.osc('sawtooth', 120 * p, t, 1.1, o, 0.16 * v, { slide: 64 * p, slideT: 0.9, a: 0.05, d: 0.3, s: 0.6, r: 0.4 }); break;
      case 'sgranocchia': for (let i = 0; i < 3; i++) this.noise(t + i * 0.13 + Math.random() * 0.03, 0.06, o, 0.3 * v, { type: 'bandpass', f: (1500 + Math.random() * 900) * p, q: 1.6 }, { a: 0.002, d: 0.025, s: 0.3, r: 0.025 }); break;
      case 'rotola': this.noise(t, 0.42, o, 0.3 * v, { type: 'lowpass', f: 420 * p, f2: 210 * p }, { a: 0.05, d: 0.12, s: 0.6, r: 0.18 }); this.osc('sine', 78 * p, t, 0.36, o, 0.2 * v, { slide: 58 * p, a: 0.03, d: 0.1, s: 0.5, r: 0.14 }); break;
      case 'campanella': for (const [f, d, a] of [[1244, 0, 0.09], [1244, 0.19, 0.07], [1480, 0.33, 0.05]]) { this.osc('triangle', f * p, t + d, 0.28, o, a * v, { a: 0.001, d: 0.12, s: 0.15, r: 0.14 }); this.osc('sine', f * 2.41 * p, t + d, 0.16, o, a * 0.5 * v, { a: 0.001, d: 0.06, s: 0.1, r: 0.08 }); } break;
      case 'capra': for (let i = 0; i < 9; i++) this.osc('sawtooth', (430 - i * 7 + (i % 2) * 26) * p, t + i * 0.062, 0.056, o, (0.085 - i * 0.006) * v, { slide: (400 - i * 7) * p, a: 0.008, d: 0.02, s: 0.7, r: 0.018 }); this.noise(t, 0.55, o, 0.05 * v, { type: 'bandpass', f: 1500 * p, q: 2 }, { a: 0.03, d: 0.1, s: 0.7, r: 0.12 }); break;
      case 'piega': this.noise(t, 0.34, o, 0.2 * v, { type: 'bandpass', f: 900 * p, f2: 3400 * p, q: 0.9 }, { a: 0.06, d: 0.12, s: 0.5, r: 0.1 }); this.noise(t + 0.24, 0.05, o, 0.34 * v, { type: 'bandpass', f: 1700 * p, q: 1 }, { a: 0.002, d: 0.03, s: 0.1, r: 0.02 }); this.osc('sine', 150 * p, t + 0.24, 0.12, o, 0.2 * v, { slide: 80 * p, a: 0.002, d: 0.08, s: 0.1, r: 0.04 }); break;
      case 'pagina': this.noise(t, 1.1, o, 0.2 * v, { type: 'bandpass', f: 500, f2: 2600, q: 0.7 }, { a: 0.4, d: 0.3, s: 0.7, r: 0.3 }); for (let i = 0; i < 7; i++) this.noise(t + 0.3 + i * 0.09, 0.04, o, 0.06 * v, { type: 'bandpass', f: 2600 + Math.random() * 1600, q: 1.4 }, { a: 0.003, d: 0.02, s: 0.2, r: 0.02 }); this.noise(t + 1.2, 0.16, o, 0.28 * v, { type: 'lowpass', f: 700 }, { a: 0.004, d: 0.09, s: 0.2, r: 0.06 }); break;
      case 'parola': for (const [f, d] of [[784, 0], [1175, 0.07], [1568, 0.14]]) { this.osc('triangle', f * p, t + d, 0.3, o, 0.1 * v, { a: 0.004, d: 0.16, s: 0.25, r: 0.14 }); this.osc('sine', f * 2 * p, t + d, 0.18, o, 0.035 * v, { a: 0.003, d: 0.1, s: 0.1, r: 0.08 }); } this.noise(t, 0.05, o, 0.12 * v, { type: 'bandpass', f: 3000 * p, q: 1.4 }, { a: 0.002, d: 0.03, s: 0.1, r: 0.02 }); break;
      case 'tic': this.noise(t, 0.02, o, 0.3 * v, { type: 'bandpass', f: 2600 * p, q: 4 }, { a: 0.001, d: 0.012, s: 0.1, r: 0.01 }); this.osc('triangle', 900 * p, t, 0.025, o, 0.1 * v, { slide: 520 * p, slideT: 0.02, a: 0.001, d: 0.02, s: 0.1, r: 0.02 }); break;
      case 'riavvolgi': this.osc('sine', 240, t, 0.8, o, 0.09 * v, { slide: 980, slideT: 0.75, a: 0.25, d: 0.2, s: 0.8, r: 0.06 }); this.noise(t, 0.8, o, 0.09 * v, { type: 'bandpass', f: 700, f2: 3600, q: 2 }, { a: 0.4, d: 0.2, s: 0.9, r: 0.05 }); for (let i = 0; i < 9; i++) this.noise(t + 0.75 - 0.75 * Math.pow(1 - i / 9, 1.6), 0.02, o, (0.06 + i * 0.012) * v, { type: 'bandpass', f: 2200 + i * 160, q: 4 }, { a: 0.001, d: 0.012, s: 0.1, r: 0.01 }); break;
      case 'molla': for (let i = 0; i < 7; i++) this.osc('triangle', (170 + (i % 2) * 90) * p, t + i * 0.05, 0.06, o, 0.13 * v * (1 - i / 9), { slide: (260 - (i % 2) * 80) * p, slideT: 0.05, a: 0.002, d: 0.05, s: 0.3, r: 0.05 }); this.noise(t, 0.08, o, 0.14 * v, { type: 'bandpass', f: 1400, q: 2 }); break;
      case 'cucu': for (const [f, d, l] of [[659, 0, 0.26], [523, 0.36, 0.5]]) { this.osc('sine', f * p, t + d, l, o, 0.24 * v, { a: 0.02, d: 0.08, s: 0.8, r: 0.12 }); this.osc('triangle', f * p, t + d, l, o, 0.09 * v, { a: 0.03, d: 0.08, s: 0.7, r: 0.1 }); this.osc('sine', f * 2 * p, t + d, l * 0.6, o, 0.04 * v, { a: 0.02, d: 0.1, s: 0.3, r: 0.1 }); this.noise(t + d, l, o, 0.05 * v, { type: 'bandpass', f: f * 1.5 * p, q: 3 }, { a: 0.02, d: 0.06, s: 0.4, r: 0.1 }); } break;
      case 'campana': for (const [m, a, d] of [[0.5, 0.12, 3.4], [1, 0.2, 3], [1.19, 0.09, 2.4], [1.56, 0.06, 1.8], [2, 0.1, 2], [2.52, 0.05, 1.2], [4.1, 0.03, 0.6]]) this.osc('sine', 262 * p * m, t, 0.06, o, a * v, { a: 0.002, d: d * 0.4, s: 0.3, r: d }); this.noise(t, 0.05, o, 0.12 * v, { type: 'bandpass', f: 2400, q: 1 }, { a: 0.001, d: 0.03, s: 0.1, r: 0.02 }); break;
      case 'sughero': this.osc('sine', 720 * p, t, 0.09, o, 0.3 * v, { slide: 150 * p, slideT: 0.07, a: 0.001, d: 0.06, s: 0.2, r: 0.05 }); this.noise(t, 0.12, o, 0.2 * v, { type: 'bandpass', f: 900, f2: 300, q: 0.8 }, { a: 0.001, d: 0.08, s: 0.2, r: 0.06 }); break;
      case 'coldJet': this.noise(t, 0.9, o, 0.2 * v, { type: 'bandpass', f: 2600 * p, f2: 900 * p, q: 0.6 }, { a: 0.05, d: 0.25, s: 0.5, r: 0.4 }); this.osc('sine', 1760 * p, t, 0.4, o, 0.012 * v, { slide: 1240 * p, a: 0.05, d: 0.2, s: 0.4, r: 0.3 }); break;
      case 'moth': for (let i = 0; i < 6; i++) this.noise(t + i * 0.045, 0.03, o, 0.11 * v, { type: 'bandpass', f: (700 + i * 60) * p, q: 1.1 }, { a: 0.006, d: 0.015, s: 0.3, r: 0.015 }); this.osc('triangle', 1480 * p, t, 0.16, o, 0.02 * v, { slide: 1050 * p, a: 0.02, d: 0.08, s: 0.3, r: 0.1 }); break;
      case 'lenta': for (const [f0, f1, at, d, a] of [[87, 110, 0, 1.5, 0.24], [110, 82, 1.25, 2.1, 0.26]]) { this.osc('triangle', f0 * p, t + at, d, o, a * v, { slide: f1 * p, slideT: d * 0.7, a: d * 0.25, d: 0.4, s: 0.8, r: 0.7 }); this.osc('sine', f0 * 2.01 * p, t + at, d, o, a * 0.5 * v, { slide: f1 * 2.01 * p, slideT: d * 0.7, a: d * 0.3, d: 0.4, s: 0.7, r: 0.7 }); this.osc('sine', f0 * 3 * p, t + at, d, o, a * 0.16 * v, { slide: f1 * 3 * p, slideT: d * 0.7, a: d * 0.35, d: 0.4, s: 0.6, r: 0.7 }); this.noise(t + at, d, o, 0.03 * v, { type: 'bandpass', f: 420 * p, f2: 300 * p, q: 1.2 }, { a: d * 0.3, d: 0.4, s: 0.6, r: 0.6 }); } break;
      case 'snore': this.noise(t, 1.7, o, 0.3 * v, { type: 'lowpass', f: 170, f2: 380 }, { a: 0.8, d: 0.4, s: 0.8, r: 0.4 }); this.osc('sawtooth', 46, t + 0.3, 1.3, o, 0.05 * v, { slide: 58, a: 0.5, d: 0.3, s: 0.7, r: 0.4 }); this.noise(t + 2.3, 1.9, o, 0.2 * v, { type: 'lowpass', f: 420, f2: 160 }, { a: 0.3, d: 0.6, s: 0.6, r: 0.8 }); break;
      case 'cloth': this.noise(t, 0.34, o, 0.2 * v, { type: 'bandpass', f: 700 * p, f2: 1900 * p, q: 0.8 }, { a: 0.05, d: 0.1, s: 0.5, r: 0.16 }); this.noise(t + 0.16, 0.12, o, 0.16 * v, { type: 'lowpass', f: 420 }, { a: 0.01, d: 0.05, s: 0.3, r: 0.06 }); break;
      case 'squelch': this.noise(t, 0.4, o, 0.3 * v, { type: 'bandpass', f: 260, f2: 720, q: 2.2 }, { a: 0.08, d: 0.12, s: 0.5, r: 0.18 }); this.osc('sine', 120, t + 0.05, 0.28, o, 0.16 * v, { slide: 210, a: 0.05, d: 0.1, s: 0.4, r: 0.12 }); break;
      case 'knock': for (const [q, k] of [[0, 1], [0.17, 0.96], [0.36, 1.04]]) { this.osc('triangle', 310 * k * p, t + q, 0.09, o, 0.34 * v, { slide: 190 * k * p, a: 0.001, d: 0.05, s: 0.15, r: 0.05 }); this.noise(t + q, 0.05, o, 0.2 * v, { type: 'bandpass', f: 1100, q: 1.4 }, { a: 0.001, d: 0.03, s: 0.1, r: 0.03 }); } break;
      case 'tortoise': this.osc('sawtooth', 74 * p, t, 1.6, o, 0.2 * v, { slide: 46 * p, a: 0.18, d: 0.4, s: 0.7, r: 0.6 }); this.osc('triangle', 111 * p, t + 0.05, 1.4, o, 0.13 * v, { slide: 69 * p, a: 0.2, d: 0.4, s: 0.6, r: 0.6 }); this.noise(t, 1.7, o, 0.17 * v, { type: 'lowpass', f: 520, f2: 170 }, { a: 0.25, d: 0.4, s: 0.6, r: 0.6 }); break;
      case 'serpent': this.osc('sawtooth', 150, t, 1.3, o, 0.15 * v, { slide: 62, a: 0.08, d: 0.3, s: 0.7, r: 0.5 }); this.osc('sawtooth', 157, t + 0.03, 1.2, o, 0.1 * v, { slide: 70, a: 0.1, d: 0.3, s: 0.6, r: 0.5 }); this.osc('triangle', 620, t + 0.1, 0.9, o, 0.06 * v, { slide: 260, a: 0.1, d: 0.3, s: 0.5, r: 0.4 }); this.noise(t, 1.3, o, 0.16 * v, { type: 'bandpass', f: 520, f2: 1500, q: 0.8 }, { a: 0.12, d: 0.4, s: 0.6, r: 0.5 }); break;
      case 'splash': this.noise(t, 0.4, o, 0.2, { type: 'lowpass', f: 2000, f2: 400 }, { d: 0.1, s: 0.4, r: 0.2 }); break;
      case 'sail': this.noise(t, 0.7, o, 0.09 * v, { type: 'bandpass', f: 240, f2: 520, q: 0.9 }, { a: 0.28, d: 0.2, s: 0.5, r: 0.2 }); break;
      case 'creak': this.osc('sawtooth', 92 * p, t, 0.42, o, 0.012 * v, { slide: 124 * p, slideT: 0.42, a: 0.06, d: 0.2, s: 0.6, r: 0.1 }); this.noise(t, 0.4, o, 0.018 * v, { type: 'bandpass', f: 900 * p, q: 7 }, { a: 0.05, d: 0.2, s: 0.5, r: 0.1 }); break;
      case 'gurgle': { const f = (320 + Math.random() * 480) * p; this.osc('sine', f, t, 0.05, o, 0.03 * v, { slide: f * 1.7, slideT: 0.05, a: 0.003, d: 0.04, s: 0.2, r: 0.03 }); break; }
      // a hoofbeat: a hollow knock and the ground under it
      case 'hoof': { const sv = opts.s, r = p; this.osc('sine', (sv === 'stone' || sv === 'wood' ? 420 : 150) * r, t, 0.06, o, 0.13 * v, { slide: (sv === 'stone' || sv === 'wood' ? 250 : 70) * r, slideT: 0.05, a: 0.002, d: 0.04, s: 0.15, r: 0.03 });
        this.noise(t, 0.05, o, 0.07 * v, sv === 'stone' ? { type: 'bandpass', f: 1900 * r, q: 2 } : { type: 'lowpass', f: 620 * r }, { a: 0.002, d: 0.03, s: 0.15, r: 0.03 }); if (sv === 'grass') this.noise(t + 0.01, 0.06, o, 0.022 * v, { type: 'highpass', f: 2600 }, { d: 0.03, s: 0.15, r: 0.03 }); break; }
      // a whinny: a high call that falls while it trembles, then a snort
      case 'neigh': { const n = 11; for (let i = 0; i < n; i++) { const u = i / n, f = (980 - 430 * u + 130 * Math.sin(u * 3.1)) * p, a = 0.03 * v * Math.sin(Math.PI * Math.min(1, u + 0.12)); this.osc('sawtooth', f * 1.09, t + i * 0.075, 0.075, o, a, { slide: f * 0.88, slideT: 0.07, a: 0.012, d: 0.03, s: 0.75, r: 0.03 }); this.osc('square', f * 0.545, t + i * 0.075, 0.075, o, a * 0.4, { slide: f * 0.44, slideT: 0.07, a: 0.012, d: 0.03, s: 0.7, r: 0.03 }); }
        this.noise(t, 0.85, o, 0.02 * v, { type: 'bandpass', f: 2400 * p, f2: 1200 * p, q: 1.2 }, { a: 0.05, d: 0.3, s: 0.6, r: 0.15 }); this.noise(t + 0.98, 0.28, o, 0.07 * v, { type: 'lowpass', f: 900 * p, f2: 380 * p }, { a: 0.02, d: 0.1, s: 0.4, r: 0.12 }); break; }
      case 'snort': this.noise(t, 0.3, o, 0.08 * v, { type: 'lowpass', f: 950 * p, f2: 360 * p }, { a: 0.02, d: 0.1, s: 0.4, r: 0.12 }); break;
      case 'bela': { const f = (330 + Math.random() * 70) * p, d = 0.34 + Math.random() * 0.2, n = Math.round(d * 13); for (let i = 0; i < n; i++) { const u = i / n, a = Math.sin((u * 0.9 + 0.1) * Math.PI); this.osc('sawtooth', f * (1.06 - u * 0.16 + (i % 2) * 0.05), t + i * 0.075 * 0.9, 0.055, o, 0.02 * v * a, { a: 0.012, d: 0.05, s: 0.6, r: 0.03 }); this.osc('triangle', f * 2.02 * (1.05 - u * 0.15), t + i * 0.075 * 0.9, 0.055, o, 0.03 * v * a, { a: 0.012, d: 0.05, s: 0.5, r: 0.03 }); } break; }
      case 'cluck': { const n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { const f = (520 + Math.random() * 120) * p; this.osc('square', f, t + i * 0.11, 0.05, o, 0.022 * v, { slide: f * 1.6, slideT: 0.03, a: 0.003, d: 0.03, s: 0.3, r: 0.03 }); this.noise(t + i * 0.11, 0.04, o, 0.03 * v, { type: 'bandpass', f: 1800, q: 3 }); } break; }
      case 'thunder': {
        const near = opts.near ?? 0.5;
        this.noise(t, 3.2, o, (0.25 + near * 0.35) * v, { type: 'lowpass', f: 900 + near * 1400, f2: 90 }, { a: 0.01 + (1 - near) * 0.25, d: 0.6, s: 0.5, r: 2 });
        this.noise(t + 0.05, 1.8, o, 0.2 * near * v, { type: 'lowpass', f: 3500, f2: 200 }, { a: 0.005, d: 0.12, s: 0.25, r: 1 });
        break;
      }
      case 'cast': this.noise(t, 0.35, o, 0.16 * v, { type: 'bandpass', f: 1800, f2: 600, q: 2.2 }, { a: 0.02, d: 0.15, s: 0.4, r: 0.12 }); this.osc('sine', 1400, t, 0.25, o, 0.025 * v, { slide: 700 }); break;
      case 'boing': this.osc('sine', 150 * p, t, 0.34, o, 0.26 * v, { slide: 560 * p, slideT: 0.2, a: 0.005, d: 0.16, s: 0.4, r: 0.12 }); this.osc('triangle', 300 * p, t + 0.02, 0.26, o, 0.08 * v, { slide: 1150 * p, slideT: 0.2, d: 0.12, s: 0.2, r: 0.1 }); this.noise(t, 0.09, o, 0.1 * v, { type: 'lowpass', f: 900 }, { d: 0.05, s: 0.1 }); break;
      case 'plop': this.osc('sine', 720 * p, t, 0.09, o, 0.12 * v, { slide: 240 * p, slideT: 0.08, d: 0.05, s: 0.2, r: 0.06 }); this.noise(t, 0.18, o, 0.08 * v, { type: 'lowpass', f: 1600, f2: 500 }, { d: 0.06, s: 0.3, r: 0.1 }); break;
      case 'reel': this.noise(t, 0.012, o, 0.05 * v, { type: 'highpass', f: 3500 * p }, { d: 0.008, s: 0.1, r: 0.01 }); break;
      case 'snap': this.osc('triangle', 1200, t, 0.12, o, 0.1 * v, { slide: 260, d: 0.08, s: 0.2, r: 0.2 }); this.noise(t, 0.08, o, 0.12 * v, { type: 'highpass', f: 2500 }); break;
      case 'bite': this.noise(t, 0.3, o, 0.22 * v, { type: 'lowpass', f: 2600, f2: 500 }, { d: 0.08, s: 0.4, r: 0.15 }); [988, 1319].forEach((f, i) => this.osc('triangle', f, t + i * 0.05, 0.06, o, 0.08, { d: 0.08, s: 0.3, r: 0.1 })); break;
      case 'fireball': this.noise(t, 0.4, o, 0.15 * v, { type: 'lowpass', f: 800, f2: 2000 }, { a: 0.05 }); this.osc('sawtooth', 120, t, 0.3, o, 0.04 * v, { slide: 80 }); break;
      case 'rocket': this.osc('sine', 500, t, 1.1, o, 0.05 * v, { slide: 1900, slideT: 1.1, a: 0.1, d: 0.6, s: 0.4, r: 0.2 }); this.noise(t, 1.1, o, 0.09 * v, { type: 'bandpass', f: 1800, f2: 3800, q: 0.8 }, { a: 0.05, d: 0.7, s: 0.3, r: 0.2 }); break;
      case 'firework': this.noise(t, 0.7, o, 0.4 * v, { type: 'lowpass', f: 1100, f2: 90 }, { d: 0.25, s: 0.25, r: 0.4 }); this.osc('sine', 75, t, 0.5, o, 0.35 * v, { slide: 32 }); for (let i = 0; i < 7; i++) this.noise(t + 0.25 + Math.random() * 0.9, 0.04, o, 0.07 * v, { type: 'highpass', f: 3500, q: 1 }, { d: 0.03, s: 0, r: 0.03 }); break;
      case 'explode': this.noise(t, 0.8, o, 0.5 * v, { type: 'lowpass', f: 1500, f2: 100 }, { d: 0.3, s: 0.3, r: 0.3 }); this.osc('sine', 90, t, 0.6, o, 0.4 * v, { slide: 30 }); break;
      case 'roar': this.osc('sawtooth', 110, t, 1.1, o, 0.12, { slide: 60, a: 0.1, d: 0.5, s: 0.7, r: 0.3 }); this.osc('sawtooth', 116, t, 1.1, o, 0.1, { slide: 58, a: 0.1, d: 0.5, s: 0.7, r: 0.3 }); this.noise(t, 1.1, o, 0.2, { type: 'bandpass', f: 400, q: 0.8 }, { a: 0.1, d: 0.5, s: 0.7, r: 0.3 }); break;
      case 'stomp': this.osc('sine', 60, t, 0.4, o, 0.6 * v, { slide: 30 }); this.noise(t, 0.3, o, 0.35 * v, { type: 'lowpass', f: 400 }); break;
      case 'crystal': [1568, 1976, 2349].forEach((f, i) => this.osc('sine', f, t + i * 0.04, 0.3, o, 0.07, { d: 0.4, s: 0.2, r: 0.4 })); break;
      case 'switch': this.osc('square', 300, t, 0.05, o, 0.06, { slide: 150 }); this.osc('triangle', 700, t + 0.08, 0.15, o, 0.08); break;
      case 'push': this.noise(t, 0.6, o, 0.18, { type: 'lowpass', f: 300 }, { a: 0.05, d: 0.2, s: 0.8, r: 0.1 }); break;
      case 'fall': this.osc('sine', 800, t, 0.8, o, 0.1, { slide: 150 }); break;
      case 'lowHp': this.osc('sine', 880, t, 0.06, o, 0.04, { d: 0.05, s: 0.2 }); this.osc('sine', 880, t + 0.18, 0.06, o, 0.03, { d: 0.05, s: 0.2 }); break;
      // a bell as tall as Arin, heard from one island to the next
      case 'skybell': { const f = 196 * p; [[1, 0.2, 3.2], [2, 0.13, 2.6], [2.4, 0.09, 2.0], [3.01, 0.07, 1.6], [4.52, 0.05, 1.0], [5.43, 0.03, 0.7]].forEach(([k, a, l]) => { this.osc('sine', f * k, t, l * 0.35, o, a * v, { a: 0.004, d: l * 0.5, s: 0.35, r: l * 0.55 }); this.osc('sine', f * k * 1.003, t, l * 0.35, o, a * 0.5 * v, { a: 0.004, d: l * 0.5, s: 0.35, r: l * 0.55 }); }); this.noise(t, 0.05, o, 0.12 * v, { type: 'bandpass', f: 2600, q: 1 }); break; }
      // Zefira: two long calls that slide, with a breath underneath
      case 'voce': for (const [m, a, w] of [[1, 0.16, 'triangle'], [2, 0.05, 'sine'], [3, 0.035, 'sine'], [1.006, 0.09, 'triangle']]) this.osc(w, 146.8 * m * p, t, 1.5, o, a * v, { a: 0.14, d: 0.4, s: 0.75, r: 0.7 }); this.noise(t, 1.3, o, 0.025 * v, { type: 'bandpass', f: 420 * p, q: 3 }, { a: 0.2, d: 0.4, s: 0.6, r: 0.5 }); break;
      case 'gabbiano': for (let i = 0; i < 3; i++) this.osc('sawtooth', (1250 - i * 90) * p, t + i * 0.24, 0.17, o, 0.02 * v, { slide: 820 * p, slideT: 0.17, a: 0.03, d: 0.08, s: 0.6, r: 0.06 }); break;
      // a steam whistle, three pipes slightly sour; and the joint between two rails
      case 'fischio': for (const [f, k] of [[466, 0.1], [587, 0.09], [698, 0.07]]) { this.osc('triangle', f * p * 0.94, t, 1.5, o, k * v, { slide: f * p, slideT: 0.18, a: 0.07, d: 0.3, s: 0.85, r: 0.35 }); this.osc('sawtooth', f * p * 1.004, t, 1.45, o, k * 0.22 * v, { a: 0.09, d: 0.3, s: 0.8, r: 0.35 }); } this.noise(t, 1.5, o, 0.1 * v, { type: 'bandpass', f: 2300 * p, q: 0.8 }, { a: 0.05, d: 0.4, s: 0.6, r: 0.4 }); break;
      case 'rotaia': for (const k of [0, 0.11, 0.3, 0.41]) { this.noise(t + k, 0.06, o, 0.3 * v, { type: 'lowpass', f: 420, f2: 160 }, { a: 0.001, d: 0.03, s: 0.2, r: 0.03 }); this.osc('sine', 92, t + k, 0.08, o, 0.2 * v, { slide: 54, a: 0.002, d: 0.04, s: 0.2, r: 0.03 }); } break;
      case 'steam': this.noise(t, 1.5, o, 0.34 * v, { type: 'highpass', f: 2400, q: 0.6 }, { a: 0.02, d: 0.5, s: 0.35, r: 0.9 }); this.noise(t, 0.5, o, 0.25 * v, { type: 'bandpass', f: 900, q: 0.8 }); break;
      case 'scatto': this.noise(t, 0.02, o, 0.34 * v, { type: 'highpass', f: 2600, q: 0.8 }); this.osc('square', 190 * p, t, 0.012, o, 0.1 * v, { a: 0.001, d: 0.01, s: 0.1, r: 0.01 }); this.noise(t + 0.08, 0.035, o, 0.24 * v, { type: 'bandpass', f: 1700, q: 1.4 }); break;
      case 'conchiglia': for (const [m, q] of [[1, 0.15], [2, 0.05], [3, 0.022], [0.5, 0.05]]) this.osc('sine', 523.25 * p * m, t, 0.5, o, q * v, { a: 0.07, d: 0.3, s: 0.55, r: 1.1 }); this.osc('triangle', 526 * p, t, 0.4, o, 0.03 * v, { a: 0.1, d: 0.3, s: 0.4, r: 0.9 }); this.noise(t, 0.4, o, 0.03 * v, { type: 'bandpass', f: 1050 * p, f2: 1500 * p, q: 6 }, { a: 0.08, d: 0.2, s: 0.4, r: 0.4 }); break;
      case 'delfino': for (let i = 0; i < 7; i++) this.osc('sine', (2100 + (i * 7 % 5) * 260) * p, t + i * 0.075, 0.06, o, 0.05 * v, { slide: (3000 + (i * 3 % 4) * 240) * p, slideT: 0.05, a: 0.005, d: 0.03, s: 0.5, r: 0.03 }); this.osc('sine', 1900 * p, t + 0.62, 0.4, o, 0.05 * v, { slide: 3300 * p, slideT: 0.3, a: 0.04, d: 0.1, s: 0.7, r: 0.12 }); break;
      case 'whale': { const w = (f0, f1, at, d, a) => { this.osc('sine', f0, t + at, d, o, a * v, { slide: f1, slideT: d * 0.9, a: d * 0.28, d: 0.3, s: 0.8, r: 0.5 }); this.osc('triangle', f0 * 2.01, t + at, d, o, a * 0.28 * v, { slide: f1 * 2.01, slideT: d * 0.9, a: d * 0.35, d: 0.3, s: 0.7, r: 0.5 }); this.osc('sine', f0 * 0.5, t + at, d, o, a * 0.7 * v, { slide: f1 * 0.5, slideT: d * 0.9, a: d * 0.3, d: 0.3, s: 0.8, r: 0.6 }); }; w(196, 294, 0, 1.5, 0.2); w(294, 220, 1.45, 1.1, 0.17); w(330, 494, 2.7, 0.9, 0.1); w(440, 247, 3.5, 1.9, 0.14); this.noise(t, 3.6, o, 0.03 * v, { type: 'bandpass', f: 500, f2: 260, q: 0.7 }, { a: 1.2, d: 0.6, s: 0.6, r: 1.2 }); break; }
      case 'crepitio': for (let i = 0; i < 46; i++) { const q = t + 1.1 + Math.random() * 1.5; this.noise(q, 0.018, o, (0.05 + Math.random() * 0.07) * v, { type: 'highpass', f: 2600 + Math.random() * 3000, q: 1 }, { a: 0.001, d: 0.014, s: 0, r: 0.01 }); } break;
      case 'crackle': { const big = Math.random() < 0.15; this.noise(t, big ? 0.05 : 0.014, o, (big ? 0.06 : 0.035) * v, { type: 'bandpass', f: big ? 700 : 1800 + Math.random() * 2600, q: 1.4 }, { a: 0.001, d: big ? 0.04 : 0.012, s: 0, r: 0.01 }); break; }
      case 'meow': { const f = (560 + Math.random() * 120) * p; this.osc('sawtooth', f, t, 0.42, o, 0.045 * v, { slide: f * 1.35, slideT: 0.16, a: 0.05, d: 0.2, s: 0.6, r: 0.16 }); this.osc('sine', f * 2, t, 0.4, o, 0.05 * v, { slide: f * 1.6, slideT: 0.3, a: 0.06, d: 0.2, s: 0.5, r: 0.15 }); break; }
      // the fox: a short bright yap, a whimper that slides down, a low growl, the chatter of a happy fox, a nose at work
      // the mine: a joint of the rails under two wheels; the voice of the Talpona, and her sneeze
      case 'clack': for (const q of [0, 0.075]) { this.noise(t + q, 0.05, o, 0.2 * v, { type: 'bandpass', f: 1500 * p, q: 1.6 }); this.osc('triangle', 210 * p, t + q, 0.06, o, 0.12 * v, { slide: 120, slideT: 0.05, a: 0.002, d: 0.03, s: 0.2, r: 0.03 }); } break;
      case 'talpa': for (let i = 0; i < 26; i++) { const u = i / 26, f = (70 + Math.sin(u * 3.14) * 46 + Math.random() * 12) * p; this.osc('sawtooth', f, t + i * 0.034, 0.05, o, 0.13 * v * Math.sin((i + 1) / 27 * 3.14), { a: 0.006, d: 0.03, s: 0.5, r: 0.02 }); } this.noise(t, 0.9, o, 0.2 * v, { type: 'bandpass', f: 380 * p, q: 0.7 }, { a: 0.1, d: 0.3, s: 0.6, r: 0.3 }); break;
      case 'starnuto': this.noise(t, 0.5, o, 0.14 * v, { type: 'bandpass', f: 900, q: 0.8 }, { a: 0.42, d: 0.05, s: 0.9, r: 0.06 }); this.osc('sawtooth', 120, t, 0.5, o, 0.06 * v, { slide: 260, slideT: 0.48, a: 0.3, d: 0.1, s: 0.8, r: 0.05 }); this.noise(t + 0.62, 0.6, o, 0.75 * v, { type: 'lowpass', f: 3200, q: 0.5 }, { a: 0.004, d: 0.16, s: 0.25, r: 0.4 }); this.osc('sawtooth', 330, t + 0.62, 0.42, o, 0.2 * v, { slide: 80, slideT: 0.3, a: 0.004, d: 0.12, s: 0.3, r: 0.2 }); break;
      // the garden: a crow, and water falling on leaves
      case 'dig': for (const [q, k] of [[0, 1], [0.21, 0.8]]) { this.noise(t + q, 0.16, o, 0.5 * v * k, { type: 'lowpass', f: 900 * p, q: 0.7 }, { a: 0.008, d: 0.06, s: 0.4, r: 0.07 }); this.osc('sine', 120 * p, t + q, 0.09, o, 0.22 * v * k, { slide: 60, slideT: 0.08, a: 0.003, d: 0.04, s: 0.3, r: 0.04 }); this.noise(t + q + 0.05, 0.2, o, 0.1 * v * k, { type: 'bandpass', f: 2600 * p, q: 0.8 }, { a: 0.02, d: 0.08, s: 0.3, r: 0.09 }); } break;
      case 'chop': this.noise(t, 0.09, o, 0.5 * v, { type: 'lowpass', f: 1500 * p, q: 0.8 }, { a: 0.002, d: 0.04, s: 0.3, r: 0.04 }); this.osc('triangle', 210 * p, t, 0.08, o, 0.3 * v, { slide: 110, slideT: 0.06, a: 0.002, d: 0.04, s: 0.3, r: 0.03 }); break;
      case 'gracchio': for (const [q, k] of [[0, 1], [0.26, 0.94], [0.52, 0.9]]) { this.osc('sawtooth', 620 * p * k, t + q, 0.19, o, 0.1 * v, { slide: 430 * p * k, slideT: 0.17, a: 0.012, d: 0.06, s: 0.7, r: 0.05 }); this.osc('square', 317 * p * k, t + q, 0.18, o, 0.05 * v, { slide: 240 * p * k, slideT: 0.16, a: 0.01, d: 0.05, s: 0.6, r: 0.05 }); this.noise(t + q, 0.18, o, 0.16 * v, { type: 'bandpass', f: 1500 * p * k, q: 1.4 }, { a: 0.012, d: 0.06, s: 0.6, r: 0.05 }); } break;
      case 'acqua': this.noise(t + 0.15, 1.1, o, 0.2 * v, { type: 'bandpass', f: 3600, q: 0.6 }, { a: 0.12, d: 0.2, s: 0.8, r: 0.25 }); for (let i = 0; i < 12; i++) this.osc('sine', 700 + Math.random() * 900, t + 0.2 + i * 0.08 + Math.random() * 0.04, 0.06, o, 0.035 * v, { slide: 1500 + Math.random() * 600, slideT: 0.05, a: 0.004, d: 0.03, s: 0.2, r: 0.03 }); break;
      case 'yip': { const n = Math.random() < 0.5 ? 1 : 2; for (let i = 0; i < n; i++) { const f = (720 + Math.random() * 90) * p, q = t + i * 0.17; this.osc('sawtooth', f, q, 0.11, o, 0.07 * v, { slide: f * 1.75, slideT: 0.035, a: 0.004, d: 0.05, s: 0.45, r: 0.05 }); this.osc('triangle', f * 1.5, q, 0.1, o, 0.09 * v, { slide: f * 0.9, slideT: 0.1, a: 0.004, d: 0.05, s: 0.4, r: 0.05 }); this.noise(q, 0.07, o, 0.07 * v, { type: 'bandpass', f: 1900 * p, q: 1.2 }); } break; }
      case 'guaito': for (let i = 0; i < 2; i++) { const f = (980 + Math.random() * 120) * p, q = t + i * 0.42; this.osc('sine', f, q, 0.34, o, 0.1 * v, { slide: f * 0.55, slideT: 0.33, a: 0.05, d: 0.12, s: 0.6, r: 0.12 }); this.osc('triangle', f * 2, q, 0.3, o, 0.022 * v, { slide: f * 1.12, slideT: 0.3, a: 0.05, d: 0.1, s: 0.5, r: 0.1 }); } break;
      case 'ringhio': for (let i = 0; i < 16; i++) { this.osc('sawtooth', (92 + Math.random() * 22) * p, t + i * 0.036, 0.034, o, 0.075 * v * Math.sin((i + 1) / 17 * 3.14), { a: 0.004, d: 0.02, s: 0.4, r: 0.012 }); } this.noise(t, 0.6, o, 0.08 * v, { type: 'bandpass', f: 420, q: 0.8 }, { a: 0.12, d: 0.2, s: 0.6, r: 0.2 }); break;
      case 'volpe': for (let i = 0; i < 7; i++) { const f = (860 + Math.random() * 340) * p, q = t + i * 0.085 + Math.random() * 0.02; this.osc('triangle', f, q, 0.055, o, 0.075 * v, { slide: f * (1.2 + Math.random() * 0.35), slideT: 0.04, a: 0.004, d: 0.03, s: 0.4, r: 0.03 }); this.noise(q, 0.04, o, 0.025 * v, { type: 'bandpass', f: 2400, q: 1.5 }); } break;
      case 'annusa': for (let i = 0; i < 5; i++) this.noise(t + i * 0.15 + (i > 2 ? 0.12 : 0), 0.07, o, 0.13 * v, { type: 'bandpass', f: (1500 + (i % 2) * 500) * p, q: 0.9 }, { a: 0.02, d: 0.03, s: 0.4, r: 0.03 }); break;
      case 'purr': for (let i = 0; i < 44; i++) this.noise(t + i * 0.043 + (i > 21 ? 0.12 : 0), 0.026, o, 0.05 * v * (0.6 + 0.4 * Math.sin(i * 0.14)), { type: 'lowpass', f: 210, q: 1 }, { a: 0.006, d: 0.02, s: 0.2, r: 0.01 }); break;
      case 'warp': for (let i = 0; i < 8; i++) this.inst('bell', 72 + [0, 4, 7, 11, 12, 16, 19, 24][i], t + i * 0.07, 0.4, 0.8, o); break;
      case 'gameOver': [64, 63, 62, 61].forEach((m, i) => this.inst('strings', m, t + i * 0.45, 0.5, 1.4, o)); this.inst('bass', 37, t + 1.8, 2, 1, o); break;
      case 'heartContainer': [72, 76, 79, 84, 88].forEach((m, i) => this.inst('bell', m, t + i * 0.09, 0.5, 1, o)); [60, 64, 67, 72].forEach((m) => this.inst('strings', m, t + 0.45, 1.6, 1.3, o)); break;
      case 'bossDie': this.play('explode'); for (let i = 0; i < 6; i++) this.play('explode', { delay: 0.3 + i * 0.35, vol: 0.6 }); break;
      case 'shock': this.noise(t, 0.6, o, 0.3, { type: 'bandpass', f: 200, f2: 800, q: 1 }); break;
      case 'spike': this.noise(t, 0.25, o, 0.3, { type: 'highpass', f: 1200, f2: 400 }, { d: 0.05, s: 0.3 }); this.osc('square', 200, t, 0.1, o, 0.06, { slide: 400 }); break;
      case 'flap': this.noise(t, 0.08, o, 0.06 * v, { type: 'lowpass', f: 700 }, { d: 0.03, s: 0.1 }); break;
      case 'potion': [60, 64, 67, 72, 76].forEach((m, i) => this.inst('harp', m, t + i * 0.05, 0.2, 1.2, o)); this.osc('sine', 300, t, 0.6, o, 0.05, { slide: 900 }); break;
      case 'buy': [1046, 1318].forEach((f, i) => this.osc('square', f, t + i * 0.08, 0.05, o, 0.04, { d: 0.05, s: 0.3 })); break;
      case 'error': this.osc('square', 200, t, 0.12, o, 0.05, { d: 0.05, s: 0.5 }); this.osc('square', 150, t + 0.13, 0.15, o, 0.05, { d: 0.05, s: 0.5 }); break;
      case 'firefly': [2093, 2637, 3136].forEach((f, i) => this.osc('sine', f, t + i * 0.07, 0.15, o, 0.05, { d: 0.2, s: 0.3, r: 0.3 })); break;
    }
  }
  fluteNote(i, dur = 0.5, vol = 1) {
    if (!this.ctx) return;
    const NOTES = [74, 77, 79, 81, 84];
    this.inst('flute', NOTES[i], this.ctx.currentTime + 0.01, dur, 1.6 * vol, this.sfxOut());
  }
  melody(notes, step = 0.45, harmony = true) {
    if (!this.ctx) return 0;
    const NOTES = [74, 77, 79, 81, 84];
    const o = this.sfxOut(); const t = this.ctx.currentTime + 0.05;
    notes.forEach((n, i) => {
      this.inst('flute', NOTES[n], t + i * step, step * 0.95, 1.5, o);
      if (harmony) this.inst('harp', NOTES[n] - 12, t + i * step, step, 1, o);
    });
    if (harmony) this.inst('pad', 62, t, notes.length * step + 0.5, 1.2, o);
    return notes.length * step;
  }
}
