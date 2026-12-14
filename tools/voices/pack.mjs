// packs out/<k>.mp3 into voices.bin + voices.json {k:[offset,length,duration]}
import fs from 'fs';
import { execFileSync } from 'child_process';
const all = JSON.parse(fs.readFileSync('all.json', 'utf8'));
const dest = process.argv[2];
const idx = {}; const parts = []; let off = 0, miss = 0;
for (const l of all) {
  const f = `out/${l.k}.mp3`;
  if (!fs.existsSync(f)) { miss++; continue; }
  if (idx[l.k]) continue;
  const b = fs.readFileSync(f);
  const d = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();
  idx[l.k] = [off, b.length, Math.round(d * 100) / 100]; parts.push(b); off += b.length;
}
fs.writeFileSync(dest + '/voices.bin', Buffer.concat(parts));
fs.writeFileSync(dest + '/voices.json', JSON.stringify(idx));
console.log(Object.keys(idx).length, 'lines', (off / 1048576).toFixed(2), 'MB, missing', miss);
