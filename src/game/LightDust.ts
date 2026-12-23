import Phaser from 'phaser';
import { ctxOf, mk } from '../art/util';

const KEY = 'light-dust';

function dustTexture(textures: Phaser.Textures.TextureManager): void {
  if (textures.exists(KEY)) return;
  const c = mk(32, 32),
    x = ctxOf(c),
    q = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  q.addColorStop(0, 'rgba(255,250,226,1)');
  q.addColorStop(0.25, 'rgba(255,236,190,.55)');
  q.addColorStop(1, 'rgba(255,226,190,0)');
  x.fillStyle = q;
  x.fillRect(0, 0, 32, 32);
  textures.addCanvas(KEY, c);
}

/** Poeira dourada que sobe devagar na luz do sol. */
export class LightDust {
  private readonly emitter: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(scene: Phaser.Scene, depth: number) {
    dustTexture(scene.textures);
    const { width: W, height: H } = scene.scale;
    this.emitter = scene.add
      .particles(0, 0, KEY, {
        x: { onEmit: () => Phaser.Math.Between(0, scene.scale.width) },
        y: { onEmit: () => scene.scale.height * Phaser.Math.FloatBetween(0.25, 1.02) },
        lifespan: { min: 5000, max: 9000 },
        speedX: { min: W * 0.004, max: W * 0.018 },
        speedY: { min: -H * 0.03, max: -H * 0.008 },
        scale: { min: H * 0.00012, max: H * 0.00036 },
        alpha: { values: [0, 0.75, 0.35, 0.7, 0], interpolation: 'catmull' },
        frequency: 170,
        blendMode: Phaser.BlendModes.ADD,
        advance: 7000,
      })
      .setDepth(depth);
  }

  set strength(a: number) {
    this.emitter.setAlpha(a).setVisible(a > 0.01);
  }
}
