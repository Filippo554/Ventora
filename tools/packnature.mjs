import { NodeIO, Document } from '@gltf-transform/core';
import { prune, dedup, meshopt, mergeDocuments, unpartition, simplify, weld } from '@gltf-transform/functions';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import fs from 'fs';
await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const SRC = '/tmp/claude-0/s/390856239939/scratchpad/ph_models/';
const RATIO = { fern_02: 0.5, shrub_02: 0.22, shrub_03: 0.45, shrub_04: 0.12, nettle_plant: 0.3 };
const doc = new Document(); doc.createBuffer();
for (const m of Object.keys(RATIO)) {
  const src = await io.read(SRC + m + '/' + m + '_512.gltf');
  await src.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: RATIO[m], error: 0.01 }));
  const root = src.getRoot(); const scene = root.listScenes()[0];
  // each top node is a variant: reset its translation, keep name
  for (const n of scene.listChildren()) n.setTranslation([0, 0, 0]);
  mergeDocuments(doc, src);
}
const scenes = doc.getRoot().listScenes(); const main = scenes[0];
for (const sc of scenes.slice(1)) { for (const c of sc.listChildren()) { sc.removeChild(c); main.addChild(c); } sc.dispose(); }
doc.getRoot().setDefaultScene(main);
await doc.transform(unpartition(), dedup(), prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
let tris = 0; for (const me of doc.getRoot().listMeshes()) for (const p of me.listPrimitives()) tris += p.getIndices().getCount() / 3;
await io.write('assets/chars/nature.glb', doc);
console.log('nature', fs.statSync('assets/chars/nature.glb').size, 'tris', tris, main.listChildren().map((n) => n.getName()).join(' '));
for (const n of main.listChildren()) { let t = 0; n.traverse((c) => { const me = c.getMesh(); if (me) for (const p of me.listPrimitives()) t += p.getIndices().getCount() / 3; }); console.log(' ', n.getName(), t); }
