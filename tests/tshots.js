const open = require('./h.js');
const V = JSON.parse(process.argv[2]);
(async () => {
  const { b, p, logs, shot } = await open();
  await p.waitForTimeout(3000);
  await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  for (const [k, v] of V.entries()) {
    await p.evaluate((v) => { window.__game.title.debugShot(v.i, v.u ?? 0.5, v.o); step(2); }, v);
    await shot('tv' + k);
  }
  console.log(logs.filter(l => !l.startsWith('log')).join('\n'));
  await b.close();
  const { execSync } = require('child_process');
  execSync(`python3 -c "
from PIL import Image
n=${V.length}
ims=[Image.open(f'tv{i}.png').resize((640,360)) for i in range(n)]
o=Image.new('RGB',(1280,360*((n+1)//2)))
for i,im in enumerate(ims): o.paste(im,((i%2)*640,(i//2)*360))
o.save('tvgrid.png')"`);
})();
