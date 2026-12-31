// Spoken dialogue: pre-recorded lines packed one after the other in voices.mp3, indexed by voices.json.
// Later recordings live in assets/voci/<n>.mp3 (the fourth number of the index entry says which): a new pack is one more file,
// so an update never downloads again the lines already on the disk.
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
    this.index = null; this.bins = new Map(); this.loading = null; // pack number -> promise of its bytes (0 = voices.mp3)
    this.cache = new Map(); this.src = null; this.token = 0;
    this.enabled = true; this.volume = 0.9;
  }
  load() {
    if (this.loading) return this.loading;
    this.loading = (async () => {
      try {
        const r = await fetch('voices.json'); if (!r.ok) throw 0;
        const idx = await r.json();
        if (!await this.pack(0)) throw 0;
        this.index = idx;
        this.rest(); // not awaited: the other packs arrive in the background, one at a time
      } catch (e) { this.index = {}; } // no voices: dialogue falls back to the typing blip
    })();
    return this.loading;
  }
  pack(n) {
    if (!this.bins.has(n)) {
      const p = fetch(n ? `assets/voci/${n}.mp3` : 'voices.mp3').then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
      this.bins.set(n, p);
      p.then((b) => { if (!b) { this.bins.delete(n); this.cache.clear(); } }); // a failed download is tried again at the next line
    }
    return this.bins.get(n);
  }
  async rest() {
    const all = [...new Set(Object.values(this.index).map((e) => e[3] || 0))].sort((a, b) => a - b);
    for (const n of all) await this.pack(n);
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
    const e = this.index[k]; if (!e) return null;
    const p = this.pack(e[3] || 0).then((b) => (b ? this.audio.ctx.decodeAudioData(b.slice(e[0], e[0] + e[1])) : null)).catch(() => null);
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
