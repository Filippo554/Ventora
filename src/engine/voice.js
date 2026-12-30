// Spoken dialogue: pre-recorded lines packed one after the other in voices.mp3, indexed by voices.json.
// A line is found by the hash of "speaker|text" (FNV-1a, the same as the tool that packs the file).
export function voiceKey(s, t) {
  t = t.replace(/<\/?b>/g, ''); // bold marks are not spoken
  const str = (s || '') + '|' + t;
  let x = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; }
  return x.toString(16).padStart(8, '0');
}

export class VoicePlayer {
  constructor(audio) {
    this.audio = audio;
    this.index = null; this.bin = null; this.loading = null;
    this.cache = new Map(); this.src = null; this.token = 0;
    this.enabled = true; this.volume = 0.9;
  }
  load() {
    if (this.loading) return this.loading;
    this.loading = (async () => {
      try {
        const r = await fetch('voices.json'); if (!r.ok) throw 0;
        this.index = await r.json();
        const b = await fetch('voices.mp3'); if (!b.ok) throw 0;
        this.bin = await b.arrayBuffer();
      } catch (e) { this.index = {}; this.bin = null; } // no voices: dialogue falls back to the typing blip
    })();
    return this.loading;
  }
  has(s, t) { return !!(this.enabled && this.index && this.index[voiceKey(s, t)]); }
  bus() {
    const a = this.audio, c = a.ctx; if (!c) return null;
    if (!this.out) {
      this.out = c.createGain(); this.out.gain.value = this.volume; this.out.connect(a.master);
      // a touch of room, so the voices sit in the same space as the rest of the sound
      this.send = c.createGain(); this.send.gain.value = 0.08; this.out.connect(this.send); this.send.connect(a.reverb);
    }
    return this.out;
  }
  setVolume(v) { this.volume = v; if (this.out) this.out.gain.value = v; }
  async buffer(k) {
    if (this.cache.has(k)) return this.cache.get(k);
    const e = this.index[k]; if (!e || !this.bin) return null;
    const p = this.audio.ctx.decodeAudioData(this.bin.slice(e[0], e[0] + e[1])).catch(() => null);
    this.cache.set(k, p);
    return p;
  }
  // plays the line; resolves with its length in seconds, or 0 when there is no recording
  async play(s, t) {
    this.stop();
    const tok = ++this.token;
    if (!this.enabled || !this.audio.ctx) return 0;
    await this.load();
    const k = voiceKey(s, t);
    if (!this.index[k]) return 0;
    const buf = await this.buffer(k);
    if (!buf || tok !== this.token) return 0;
    const c = this.audio.ctx, src = c.createBufferSource(); src.buffer = buf;
    src.connect(this.bus()); src.start();
    this.src = src; this.duck(true);
    src.onended = () => { if (this.src === src) { this.src = null; this.duck(false); } };
    return buf.duration;
  }
  get playing() { return !!this.src; }
  stop() {
    this.token++;
    if (this.src) { const s = this.src; this.src = null; try { s.onended = null; s.stop(); } catch (e) { /* already ended */ } this.duck(false); }
  }
  // music steps back while someone speaks
  duck(on) {
    const a = this.audio; if (!a.ctx || !a.musicBus) return;
    const v = a.volumes.music * (on ? 0.45 : 1);
    a.musicBus.gain.setTargetAtTime(v, a.ctx.currentTime, on ? 0.08 : 0.4);
  }
}
