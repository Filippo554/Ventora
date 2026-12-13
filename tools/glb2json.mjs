// GLB -> self-contained glTF JSON (buffer embedded as data URI), served as .json
import fs from 'fs';
for (const f of process.argv.slice(2)) {
  const b = fs.readFileSync(f); let o = 12; let json, bin;
  while (o < b.length) { const len = b.readUInt32LE(o), type = b.readUInt32LE(o + 4); const c = b.subarray(o + 8, o + 8 + len); if (type === 0x4e4f534a) json = JSON.parse(c.toString('utf8').replace(/\0+$/, '').trim()); else bin = c; o += 8 + len; }
  const i = json.buffers.findIndex((x) => x.uri === undefined && !(x.extensions && x.extensions.EXT_meshopt_compression && x.extensions.EXT_meshopt_compression.fallback));
  if (bin && i >= 0) json.buffers[i].uri = 'data:application/octet-stream;base64,' + bin.toString('base64');
  fs.writeFileSync(f.replace(/\.glb$/, '.json'), JSON.stringify(json));
}
