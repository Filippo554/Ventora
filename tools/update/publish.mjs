// Pubblica la versione attuale del gioco nel repository degli aggiornamenti.
//   npm run build && node tools/update/publish.mjs <cartella del clone di Ventora-aggiornamenti> [--push]
// Copia i file del gioco in <clone>/gioco/, toglie quelli non più usati, scrive update-manifest.json e fa il commit.
// Le app installate lo scaricano al prossimo avvio.
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { buildManifest } from './manifest.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dest = process.argv[2];
if (!dest || !fs.existsSync(path.join(dest, '.git'))) { console.error('Indica la cartella del clone di Ventora-aggiornamenti.'); process.exit(1); }
const m = buildManifest();
const game = path.join(dest, 'gioco');
fs.mkdirSync(game, { recursive: true });
for (const rel of Object.keys(m.files)) { const to = path.join(game, rel); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(ROOT, rel), to); }
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((n) => (n.isDirectory() ? walk(path.join(d, n.name)) : [path.join(d, n.name)]));
for (const f of walk(game)) { const rel = path.relative(game, f).split(path.sep).join('/'); if (!m.files[rel]) fs.rmSync(f); }
m.prefix = 'gioco/';
fs.writeFileSync(path.join(dest, 'update-manifest.json'), JSON.stringify(m, null, 1));
fs.writeFileSync(path.join(dest, 'README.md'), `# Ventora — aggiornamenti\n\nQuesto repository contiene solo i file già compilati del gioco *Ventora: Il Canto della Valle*.\nL'app desktop legge \`update-manifest.json\` all'avvio e scarica da \`gioco/\` i file cambiati, verificandone l'impronta sha256.\n\nVersione attuale: **${m.version}**\n`);
const git = (...a) => execFileSync('git', ['-C', dest, ...a], { stdio: 'inherit' });
git('add', '-A');
try { git('commit', '-q', '-m', `Ventora ${m.version}`); } catch (e) { console.log('Nessuna modifica da pubblicare.'); }
if (process.argv.includes('--push')) git('push', 'origin', 'HEAD');
console.log(`Pubblicata la versione ${m.version} (${Object.keys(m.files).length} file).`);
