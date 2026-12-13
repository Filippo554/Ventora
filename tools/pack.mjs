import { NodeIO } from '@gltf-transform/core';
import { prune, dedup, resample, meshopt, quantize } from '@gltf-transform/functions';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { MeshoptEncoder } from 'meshoptimizer';
import fs from 'fs';
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const DL = '/tmp/claude-0/s/390856239939/scratchpad/dl/';
const ADV = DL + 'kk/addons/kaykit_character_pack_adventures/';
const SK = DL + 'KayKit-Character-Pack-Skeletons-1.0/addons/kaykit_character_pack_skeletons/';
const OUT = 'assets/chars/'; fs.mkdirSync(OUT, { recursive: true });
const KEEP = new Set(`Idle Idle_B Idle_Combat Walking_A Walking_B Walking_C Walking_D_Skeletons Walking_Backwards Running_A Running_B Running_C Running_Strafe_Left Running_Strafe_Right
1H_Melee_Attack_Chop 1H_Melee_Attack_Slice_Diagonal 1H_Melee_Attack_Slice_Horizontal 1H_Melee_Attack_Stab 1H_Melee_Attack_Jump_Chop 2H_Melee_Attack_Spin 2H_Melee_Attack_Spinning 2H_Melee_Idle 2H_Melee_Attack_Chop
Block Block_Hit Blocking Cheer Death_A Death_A_Pose Death_B Death_B_Pose Death_C_Skeletons Dodge_Forward Dodge_Backward Hit_A Hit_B Interact Jump_Idle Jump_Land Jump_Start PickUp
Sit_Chair_Idle Sit_Floor_Idle Lie_Idle Spellcast_Long Spellcasting Spellcast_Shoot Spellcast_Summon Spellcast_Raise Skeletons_Awaken_Floor Skeletons_Awaken_Standing Skeletons_Inactive_Floor_Pose
Skeleton_Inactive_Standing_Pose Spawn_Ground_Skeletons Taunt Taunt_Longer Use_Item 1H_Ranged_Aiming 1H_Ranged_Shoot 2H_Ranged_Aiming 2H_Ranged_Shoot Throw Unarmed_Idle Unarmed_Melee_Attack_Punch_A`.split(/\s+/));
async function model(src, name) {
  const doc = await io.read(src);
  for (const a of doc.getRoot().listAnimations()) { for (const c of a.listChannels()) c.dispose(); for (const sm of a.listSamplers()) sm.dispose(); a.dispose(); }
  await doc.transform(prune(), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  await io.write(OUT + name + '.glb', doc);
}
for (const n of ['Rogue', 'Rogue_Hooded', 'Knight', 'Mage', 'Barbarian']) await model(ADV + 'Characters/gltf/' + n + '.glb', n);
for (const n of ['Skeleton_Minion', 'Skeleton_Warrior', 'Skeleton_Rogue', 'Skeleton_Mage']) await model(SK + 'Characters/gltf/' + n + '.glb', n);
// animation library
{
  const doc = await io.read(SK + 'Characters/gltf/Skeleton_Minion.glb');
  const root = doc.getRoot();
  const skin = root.listSkins()[0]; const joints = new Set(skin.listJoints());
  for (const n of root.listNodes()) if (n.getName().startsWith('handslot')) joints.add(n);
  for (const a of root.listAnimations()) {
    if (!KEEP.has(a.getName())) { a.dispose(); continue; }
    for (const c of a.listChannels()) if (!joints.has(c.getTargetNode())) { c.getSampler().dispose(); c.dispose(); }
  }
  for (const n of root.listNodes()) if (n.getMesh()) { n.getMesh().dispose(); n.setSkin(null); }
  for (const s of root.listSkins()) s.dispose();
  await doc.transform(resample({ tolerance: 1e-4 }), prune({ keepLeaves: true }), dedup(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
  console.log('anims', root.listAnimations().length);
  await io.write(OUT + 'anims.glb', doc);
}
// weapons / accessories
const W = ADV + 'Assets/gltf/';
for (const n of ['sword_1handed', 'shield_badge_color', 'shield_round_color', 'quiver', 'arrow']) await model(W + n + '.gltf', n);
const SW = SK + 'Assets/gltf/';
for (const n of ['Skeleton_Blade', 'Skeleton_Axe', 'Skeleton_Shield_Small_A', 'Skeleton_Shield_Large_A', 'Skeleton_Staff', 'Skeleton_Crossbow']) await model(SW + n + '.gltf', n);
