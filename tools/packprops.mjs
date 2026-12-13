import { NodeIO, Document } from '@gltf-transform/core';
import { prune, dedup, meshopt, mergeDocuments, unpartition } from '@gltf-transform/functions';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { MeshoptEncoder } from 'meshoptimizer';
import fs from 'fs';
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const DL = '/tmp/claude-0/s/390856239939/scratchpad/dl/';
const D = DL + 'KayKit-Dungeon-Remastered-1.0/addons/kaykit_dungeon_remastered/Assets/gltf/';
const H = DL + 'KayKit-Medieval-Hexagon-Pack-1.0/addons/kaykit_medieval_hexagon_pack/Assets/gltf/decoration/';
const sets = {
  dprops: { dir: D, ext: '.gltf.glb', names: process.argv[2].split(',') },
  vprops: { dir: H + 'props/', ext: '.gltf', names: process.argv[3].split(',') },
};
for (const [out, s] of Object.entries(sets)) {
  const doc = new Document(); doc.createBuffer();
  for (const n of s.names) {
    let f = s.dir + n + s.ext; if (!fs.existsSync(f)) f = s.dir + n + '.glb';
    if (!fs.existsSync(f)) { console.log('missing', n); continue; }
    const src = await io.read(f);
    // wrap scene roots in a group named after the prop
    const root = src.getRoot(); const scene = root.getDefaultScene() || root.listScenes()[0];
    const g = src.createNode(n); for (const c of scene.listChildren()) { scene.removeChild(c); g.addChild(c); } scene.addChild(g);
    const map = mergeDocuments(doc, src);
  }
  // single scene
  const scenes = doc.getRoot().listScenes(); const main = scenes[0];
  for (const sc of scenes.slice(1)) { for (const c of sc.listChildren()) { sc.removeChild(c); main.addChild(c); } sc.dispose(); }
  doc.getRoot().setDefaultScene(main);
  await doc.transform(unpartition(), dedup(), prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write('assets/chars/' + out + '.glb', doc);
  console.log(out, fs.statSync('assets/chars/' + out + '.glb').size, doc.getRoot().listTextures().length, 'textures');
}
