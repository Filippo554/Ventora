// Scrive update-manifest.json: l'elenco dei file del gioco con impronta sha256 e dimensione.
// L'app installata lo porta con sé; il repository degli aggiornamenti ne ha una copia più recente.
//   node tools/update/manifest.mjs            -> update-manifest.json nella cartella del progetto
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const APP = 1; // versione del "contenitore" Electron: alzala quando serve reinstallare l'app
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

// the game files are the electron-builder "files" entries, without the Electron shell itself
function globToRe(g) { return new RegExp('^' + g.split('**').map((p) => p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*')).join('.*') + '$'); }
function walk(dir, out = []) { for (const n of fs.readdirSync(dir, { withFileTypes: true })) { if (n.name.startsWith('.')) continue; const p = path.join(dir, n.name); if (n.isDirectory()) walk(p, out); else out.push(p); } return out; }
export function gameFiles() {
  const pats = pkg.build.files.filter((f) => !f.startsWith('desktop/') && f !== 'package.json' && f !== 'update-manifest.json').map(globToRe);
  const all = walk(ROOT).map((f) => path.relative(ROOT, f).split(path.sep).join('/')).filter((f) => !f.startsWith('node_modules/') && !f.startsWith('release/'));
  return all.filter((f) => pats.some((re) => re.test(f))).sort();
}
export function buildManifest() {
  const now = new Date(); const pad = (n) => String(n).padStart(2, '0');
  const files = {};
  for (const rel of gameFiles()) { const buf = fs.readFileSync(path.join(ROOT, rel)); files[rel] = { sha256: crypto.createHash('sha256').update(buf).digest('hex'), size: buf.length }; }
  return {
    version: `${pkg.version.split('.').slice(0, 2).join('.')}.${now.getUTCFullYear() % 100}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}`,
    build: Math.floor(now.getTime() / 1000), app: APP, minApp: APP, files,
  };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let m = buildManifest();
  // same files as the committed list: keep its version, so rebuilding without changes is not a new version
  try { const old = JSON.parse(fs.readFileSync(path.join(ROOT, 'update-manifest.json'), 'utf8')); if (JSON.stringify(old.files) === JSON.stringify(m.files) && old.app === m.app) m = old; } catch (e) { /* first run */ }
  fs.writeFileSync(path.join(ROOT, 'update-manifest.json'), JSON.stringify(m, null, 1));
  const size = Object.values(m.files).reduce((a, f) => a + f.size, 0);
  console.log(`update-manifest.json: versione ${m.version}, ${Object.keys(m.files).length} file, ${(size / 1048576).toFixed(1)} MB`);
}
