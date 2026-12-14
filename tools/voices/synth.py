# Ventora: pre-generates every spoken line with Kokoro (Italian voices), one timbre per character.
import json, os, subprocess, sys, re, soundfile as sf
from kokoro_onnx import Kokoro
VOICES = {  # speaker: (base voice, speed, semitones, formant, extra filter)
  '':                ('im_nicola', 0.95, -1.0, 'preserved', ''),
  'Cartello':        ('im_nicola', 0.95, -1.0, 'preserved', ''),
  'Maestra Orla':    ('if_sara',   0.90, -2.5, 'preserved', ''),
  'Marta':           ('if_sara',   1.00, -0.5, 'preserved', ''),
  'Pia':             ('if_sara',   1.06,  4.0, 'shifted',   ''),
  'Lena':            ('if_sara',   1.03,  1.5, 'preserved', ''),
  'Gino':            ('im_nicola', 0.90, -2.5, 'preserved', ''),
  'Bruno':           ('im_nicola', 1.04, -1.0, 'preserved', ''),
  'Tomas':           ('im_nicola', 1.00,  1.5, 'preserved', ''),
  'Tavola del Sole': ('im_nicola', 0.86, -3.0, 'preserved', ',aecho=0.8:0.7:60|140:0.35|0.22'),
}
lines = json.load(open('all.json')); out = 'out'; os.makedirs(out, exist_ok=True)
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
def clean(t):
    t = t.replace('\n', ' ').replace('«', '').replace('»', '').replace('…', '...')
    return re.sub(r'\s+', ' ', t).strip()
for i, l in enumerate(lines):
    mp3 = f"{out}/{l['k']}.mp3"
    if os.path.exists(mp3): continue
    v, sp, st, fm, extra = VOICES.get(l['s'], VOICES[''])
    samples, sr = k.create(clean(l['t']), voice=v, speed=sp, lang='it')
    sf.write('tmp.wav', samples, sr)
    af = f"rubberband=pitch={2 ** (st / 12):.4f}:formant={fm},highpass=f=75,loudnorm=I=-18:TP=-2:LRA=9{extra},apad=pad_dur=0.12"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'tmp.wav', '-af', af, '-ac', '1', '-ar', '24000', '-c:a', 'libmp3lame', '-b:a', '48k', mp3], check=True)
    print(i, l['s'] or 'narratore', f"{len(samples)/sr:.1f}s", flush=True)
