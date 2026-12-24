# Ventora — Il Canto della Valle

Action-adventure 3D in terza persona che si gioca nel browser. Arin esplora una
valle con villaggio, foresta, lago e rovine, combatte con spada, scudo e arco,
suona melodie con il Flauto del Vento e affronta il Tempio delle Radici, con
enigmi e un boss finale.

Tecnologia: [three.js](https://threejs.org) 0.170 + esbuild, nessun motore esterno.

## App desktop

Ventora è anche un'applicazione desktop (Electron): finestra propria a schermo
intero, salvataggi sul PC, funziona offline.

- **Scaricarla:** su GitHub, scheda **Releases** (installer `Ventora-Setup-x.y.z.exe`
  oppure lo zip portatile), oppure scheda **Actions** → ultima esecuzione di
  "App desktop" → artifact `Ventora-Windows`.
- **Provarla dal codice:** `npm install` e poi `npm run app`.
- **Compilarla:** `npm run dist:win` (o `dist:linux`, `dist:mac`), risultato in `release/`.

Ogni push su `main` ricompila l'app su GitHub Actions; un tag `v*`
(es. `git tag v1.1.0 && git push --tags`) crea anche una Release con i file
scaricabili. Tasti dell'app: F11 o Alt+Invio schermo intero, F12 strumenti di sviluppo.

## Giocare nel browser

Il gioco è una pagina statica (`index.html` + `game.js` + `assets/`), ma va
servito via HTTP: aprendo `index.html` direttamente da disco le risorse non si
caricano.

```bash
npm install
npm run build      # compila src/ in game.js
npm run serve      # http://localhost:8765/
```

Per avere una versione da dare a chi non ha Node:

```bash
npm run package    # crea dist/Ventora.zip
```

Lo zip contiene un avvio con doppio clic per Windows (`Avvia Ventora (Windows).bat`,
usa un piccolo server PowerShell incluso, nessuna installazione) e per Mac.

### Comandi (PC)

WASD muovi · mouse telecamera · clic sinistro spada · clic destro scudo ·
Spazio capriola · Q aggancio bersaglio · R arco · F flauto (tasti 1–5) ·
E parla/interagisci · H pozione · Esc/P pausa (con la scheda **Mappa**).

### Controller

Funzionano i controller Xbox, PlayStation e tutti quelli riconosciuti dal
browser. Basta premere un tasto e le indicazioni a schermo passano ai simboli
del controller.

- Levetta sinistra: muoversi (L3 o levetta a fondo per correre); levetta destra: telecamera.
- A/✕: parla, oppure capriola; B/○: capriola.
- X/□: spada; RB/R1 o LT/L2: scudo.
- Y/△: arco (RT/R2 per scoccare); LB/L1: aggancia il bersaglio.
- Croce su: flauto; croce giù: pozione.
- Start/Options: pausa; View/Share: mappa.
- Nei menu: croce per spostarsi, A per confermare, B per tornare indietro, LB/RB per cambiare scheda.

### Da fare nella valle, oltre alla storia

- **Frammenti di cuore**: 12 in tutto, ogni 4 raccolti Arin guadagna un cuore.
  Sette sono sparsi nella valle, uno è il premio di Marta, quattro stanno nei forzieri dei segreti.
- **Segreti della valle**: due occhi di pietra si aprono solo con una freccia; due pietre del canto
  si risvegliano se suoni loro la melodia giusta. Ognuno fa comparire un forziere nascosto.
- **Pesca al Lago Specchio**: parla con Marta in fondo al pontile.
  - Tieni premuto per caricare il lancio e aspetta che il galleggiante affondi.
  - Riavvolgi senza tendere troppo il filo.
  - Si pescano cinque specie, ognuna con il suo record. Il Baffo d'Argento è leggendario.
  - Di notte escono i lucci; con la pioggia i pesci abboccano di più.
- **Di notte nei campi**: gli scheletri risalgono dalla terra. Dal secondo capitolo può comparire
  lo Scheletro Stregone, che resta lontano e lancia sfere viola: si respingono con lo scudo.
- **Lucciole dorate**: 5, compaiono solo di notte.
- **Meteo dinamico**: schiarite, piogge e temporali con lampi e tuoni. Si può
  disattivare nelle Opzioni.
- **Le galline di Gino**: una piccola missione al mulino.
- **Le lettere di Lena**: dal secondo capitolo il vento ha sparso per la valle quattro lettere della postina.
  Una scappa col vento quando ti avvicini, due sono impigliate in alto (si fanno cadere con una freccia
  o una raffica), una galleggia sul lago e solo il Guanto del Vento la riporta a riva. Premio: la borsa
  della postina, con venti frecce in più.
- **Tiro al bersaglio di Tomas**: quando hai l'arco, Tomas ti sfida oltre il fiume. Dieci gemme, venti frecce,
  quarantacinque secondi: il centro vale 3, l'anello 2, il bordo 1, il bersaglio d'oro 5. Con 30 punti Tomas
  ti regala la corda del suo arco da caccia: le frecce volano più veloci e più dritte.
- **Tre slot di salvataggio**: "Nuova partita" sceglie lo slot, "Carica partita" elenca ed elimina, "Continua" riprende la più recente.
- **Traguardi**: 31 imprese, consultabili dal menu del titolo e dalla pausa.
  Restano anche se inizi una nuova partita.
- **Difficoltà**: Storia (danni dimezzati), Normale o Eroica (danni +50%).

Su telefono ci sono comandi touch (`?touch=1` per forzarli).

## Struttura

```
src/
  main.js            ciclo di gioco, stati, salvataggio, risoluzione automatica
  engine/            input, audio (musica sintetizzata a strati), collisioni,
                     particelle, texture, shader triplanare
  entities/          giocatore, personaggi KayKit animati, nemici, proiettili
  world/             terreno, cielo giorno/notte, acqua, vegetazione, villaggio,
                     tempio (dungeon), stanza del boss, chunk.js (culling a zone)
  game/              camera, UI e menu, titolo, flauto, storia, comandi touch
assets/chars/        modelli KayKit (.glb sorgente + .json usato dal gioco)
assets/tex/          texture fotografiche Poly Haven (.webp)
assets/fonts/        font inclusi (funziona offline)
desktop/             app Electron (main.cjs, icona)
tools/               conversione modelli (glb → json), viewer, pacchetto zip
tests/               test automatici con Playwright
```

I modelli sono serviti come JSON (convertiti con `tools/glb2json.mjs`) perché
l'ambiente artifact di claude.ai non permette `fetch` di URL `data:`.

## Test

I test usano Playwright con Chromium headless (rendering software) e si
aspettano il server su `http://127.0.0.1:8765`.

```bash
npm run serve &      # in un altro terminale
cd tests
node t3.js           # nuova partita → villaggio → ingresso nel tempio
node t7.js           # boss → titoli di coda
node ttitle2.js      # menu del titolo, conferma nuova partita, ritorno al titolo
node tperf.js        # draw call e triangoli in tre punti della valle
```

Gli altri script (`t22`, `t23`, `t25`, `tbat`, `tboss`, `tnight`, `ttouch`, …)
scattano screenshot di zone, nemici, notte e comandi touch.

## Crediti

- Personaggi, nemici e oggetti: **KayKit** di Kay Lousberg — CC0
  (Adventurers, Skeletons, Dungeon Remastered, Medieval Hexagon).
- Texture fotografiche: **Poly Haven** — CC0.
- Motore: **three.js** — licenza MIT.
- Font: Cinzel, Cinzel Decorative, Cormorant Garamond, Marcellus SC, Nunito
  (Google Fonts, SIL Open Font License).
- Mondo, storia, enigmi, musiche ed effetti sonori sono originali di Ventora.
