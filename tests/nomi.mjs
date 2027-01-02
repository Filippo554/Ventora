// Ogni mondo si riconosce da un segno (level.lastra = true). Se un altro mondo usa lo stesso nome per una funzione o un dato, Arin crede di essere altrove:
// la spada sparisce, il corpo sbaglia posa. Qui si controlla che i segni contesi siano sempre confrontati con «=== true».
import fs from 'fs';
const js = (d) => fs.readdirSync(d).filter((f) => /\.js$/.test(f)).map((f) => [d + '/' + f, fs.readFileSync(d + '/' + f, 'utf8')]), P = [['src/main.js', fs.readFileSync('src/main.js', 'utf8')], ...js('src/entities'), ...js('src/engine')], W = js('src/world'), segni = new Set(P.flatMap(([, s]) => [...s.matchAll(/level\.([a-z]\w*)/g)].map((m) => m[1]))); let male = 0, contesi = 0;
for (const n of segni) {
  if (n === 'indoor') continue; const vero = W.filter(([, s]) => s.includes(`this.${n} = true`)), altri = W.filter(([, s]) => !s.includes(`this.${n} = true`) && (new RegExp(`^  (async |get )?${n} ?\\(`, 'm').test(s) || new RegExp(`this\\.${n} = `).test(s))); if (!vero.length || !altri.length) continue; contesi++;
  for (const [f, s] of P) for (const m of s.matchAll(new RegExp(`level\\.${n}\\b(?! [!=]== true)`, 'g'))) { male++; console.log('FAIL', f, n, 'usato anche da', altri.map((q) => q[0]).join(' '), '…' + s.slice(Math.max(0, m.index - 30), m.index + 40).replace(/\n/g, ' ')); }
}
console.log(male ? `ROSSO ${male}` : `VERDE: ${contesi} nomi contesi, tutti confrontati bene`); process.exit(male ? 1 : 0);
