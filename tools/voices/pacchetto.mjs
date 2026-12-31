// mette le battute out/<k>.mp3 elencate in <chiavi.json> in assets/voci/<n>.mp3 e aggiorna voices.json: {k: [inizio, lunghezza, durata, n]}
//   node pacchetto.mjs <cartella del gioco> <n> <chiavi.json>
import fs from 'fs';
import { execFileSync } from 'child_process';
const [dest, num, list] = process.argv.slice(2), n = +num;
if (!dest || !(n > 0) || !list) { console.error('uso: node pacchetto.mjs <cartella del gioco> <n> <chiavi.json>'); process.exit(1); }
const idx = JSON.parse(fs.readFileSync(dest + '/voices.json', 'utf8')), parts = []; let off = 0, miss = 0, fatte = 0;
for (const k in idx) if (idx[k][3] === n) delete idx[k];
for (const k of JSON.parse(fs.readFileSync(list, 'utf8'))) {
  const f = `out/${k}.mp3`;
  if (!fs.existsSync(f)) { miss++; continue; }
  if (idx[k]) continue;
  const b = fs.readFileSync(f), d = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();
  idx[k] = [off, b.length, Math.round(d * 100) / 100, n]; parts.push(b); off += b.length; fatte++;
}
fs.mkdirSync(dest + '/assets/voci', { recursive: true });
fs.writeFileSync(`${dest}/assets/voci/${n}.mp3`, Buffer.concat(parts));
fs.writeFileSync(dest + '/voices.json', JSON.stringify(idx));
console.log(`pacchetto ${n}: ${fatte} battute, ${(off / 1048576).toFixed(2)} MB, mancanti ${miss}; in tutto ${Object.keys(idx).length}`);
