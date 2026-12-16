// node tools/beasts/render.cjs [id ...]  -> assets/beasts/<id>.webp (needs the dev server on :8765); no ids = all
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..');
(async () => {
  execFileSync('npx', ['esbuild', 'tools/beasts/entry.js', '--bundle', '--outfile=tools/beasts/bundle.js', '--log-level=warning', '--alias:postprocessing=./src/engine/pp-stub.js'], { cwd: ROOT, stdio: 'inherit' });
  fs.writeFileSync(path.join(ROOT, 'tools/beasts/index.html'), '<!doctype html><head><base href="/"></head><body style="margin:0;background:transparent"><script src="tools/beasts/bundle.js"></script></body>');
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage();
  p.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await p.goto('http://127.0.0.1:8765/tools/beasts/index.html');
  const { out, errors } = await p.evaluate((only) => window.renderBeasts(256, only), process.argv.slice(2));
  await b.close();
  const dir = path.join(ROOT, 'assets/beasts'); fs.mkdirSync(dir, { recursive: true });
  for (const [id, url] of Object.entries(out)) {
    const png = path.join(dir, id + '.png'); fs.writeFileSync(png, Buffer.from(url.split(',')[1], 'base64'));
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-c:v', 'libwebp', '-quality', '88', '-compression_level', '6', path.join(dir, id + '.webp')]);
    fs.unlinkSync(png); console.log('ok', id);
  }
  for (const [id, e] of Object.entries(errors)) console.log('ERRORE', id, e);
})();
