import * as acorn from 'acorn'; import * as walk from 'acorn-walk'; import fs from 'fs'; import path from 'path';
const root = '/home/user/ventora/src'; const files = [];
const scan = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) scan(p); else if (p.endsWith('.js')) files.push(p); } }; scan(root);
const lines = [], dyn = [];
const str = (n) => n && (n.type === 'Literal' && typeof n.value === 'string' ? n.value : n.type === 'TemplateLiteral' && n.expressions.length === 0 ? n.quasis[0].value.cooked : n.type === 'BinaryExpression' && n.operator === '+' ? (str(n.left) ?? null) !== null && (str(n.right) ?? null) !== null ? str(n.left) + str(n.right) : null : null);
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8'); const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' });
  walk.full(ast, (n) => {
    // the short forms of the pop-up book: L_('…') is the book that reads itself, Vi('…') the comma
    if (n.type === 'CallExpression' && ({ L_: 1, Vi: 1 })[n.callee.name]) { const who = n.callee.name === 'L_' ? 'Il Libro' : 'Virgola', all = (x) => x.type === 'ConditionalExpression' ? [...all(x.consequent), ...all(x.alternate)] : [str(x)]; for (const t of all(n.arguments[0])) if (t !== null) lines.push({ s: who, t, f: path.relative(root, f) }); else dyn.push({ s: who, src: src.slice(n.start, n.end).slice(0, 90), f: path.relative(root, f) }); return; }
    if (n.type !== 'ObjectExpression') return;
    const P = Object.fromEntries(n.properties.filter((p) => p.type === 'Property' && p.key).map((p) => [p.key.name || p.key.value, p.value]));
    if ('t' in P && 's' in P) {
      const s = str(P.s), t = str(P.t);
      if (s !== null && t !== null) lines.push({ s, t, f: path.relative(root, f) });
      else {
        // conditional texts: a ? 'x' : 'y'
        const alts = []; const coll = (x) => { if (!x) return; if (x.type === 'ConditionalExpression') { coll(x.consequent); coll(x.alternate); } else { const v = str(x); if (v !== null) alts.push(v); else alts.push(null); } };
        coll(P.t);
        if (s !== null && alts.length && alts.every((a) => a !== null)) for (const a of alts) lines.push({ s, t: a, f: path.relative(root, f) });
        else dyn.push({ s: s ?? '?', src: src.slice(P.t.start, P.t.end).slice(0, 90), f: path.relative(root, f) });
      }
    }
    if ('text' in P && 'name' in P && ('apply' in P)) { const t = str(P.text); if (t !== null) lines.push({ s: '', t, f: path.relative(root, f), item: true }); else dyn.push({ s: '', src: 'ITEM ' + src.slice(P.text.start, P.text.end).slice(0, 80), f: path.relative(root, f) }); }
  });
}
const seen = new Set(); const uniq = lines.filter((l) => { const k = l.s + '|' + l.t; if (seen.has(k)) return false; seen.add(k); return true; });
fs.writeFileSync('lines.json', JSON.stringify(uniq, null, 1));
console.log('static', uniq.length, 'chars', uniq.reduce((a, l) => a + l.t.length, 0));
const by = {}; for (const l of uniq) by[l.s] = (by[l.s] || 0) + 1; console.log(by);
console.log('dynamic', dyn.length); for (const d of dyn) console.log(' ', d.f, d.s, '::', d.src);
