# Voci dei dialoghi

Le voci sono generate in locale con Kokoro (kokoro-onnx, modello kokoro-v1.0, voci italiane `if_sara` e `im_nicola`)
e rifinite con ffmpeg (intonazione per personaggio, filtro passa-alto, volume uniforme).

1. `node extract.mjs` raccoglie le battute dal codice → `lines.json`
2. `node all.mjs` aggiunge le varianti (numeri, nomi) → `all.json`
3. `python synth.py` crea `out/<chiave>.mp3` (serve `kokoro-v1.0.onnx` e `voices-v1.0.bin` dalla release di kokoro-onnx)
4. `node pack.mjs <cartella del gioco>` crea `voices.mp3` e `voices.json`

La chiave di ogni battuta è l'hash FNV-1a di `personaggio|testo`, lo stesso di `src/engine/voice.js`:
se cambi il testo di una battuta, rigenerala, altrimenti quella battuta torna al suono "bip".

## Pacchetti successivi

`node pacchetto.mjs <cartella del gioco> <numero> <chiavi.json>` mette le battute nuove in `assets/voci/<numero>.mp3`
e le aggiunge a `voices.json` (il quarto numero di ogni voce dell'indice dice in quale pacchetto sta).
Un pacchetto già uscito non si tocca: così l'app scarica solo quello nuovo.
