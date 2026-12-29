import { DesertLevel } from '../world/desert.js';
export class Desert {
  constructor(game) { this.game = game; this.on = false; }
  get F() { return this.game.save.flags; }
  async enter() {
    const g = this.game, p = g.player; if (g.transitioning) return; g.transitioning = true; g.mode = 'cutscene'; p.setLock(null); await g.ui.fade(true, 600); if (g.dungeon) g.disposeScene(g.dungeon.scene);
    const L = this.L = g.dungeon = new DesertLevel(g); L.particles.setScale(innerHeight * g.renderer.getPixelRatio()); g.setLevel(L); const sp = L.playerSpawn(); p.state = 'normal'; p.setPos(sp.x, sp.y, sp.z, sp.yaw); g.camRig.snapBehind(p); g.camRig.pitch = 0.25; g.camRig.pivot.copy(p.pos); g.camRig.clearCut(); L.update(0.01); this.on = true; g.mode = 'play'; await g.warmLevel(); await g.ui.fade(false, 700); g.transitioning = false; g.ui.areaTitle(L.title, L.subtitle);
  }
  markers() { return []; }
  update() {}
}
