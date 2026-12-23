import Phaser from 'phaser';
import type { PetalState } from '../art/frame';
import { PET, PETR } from '../art/petals';
import { abs, cos, floor, hash, sin } from '../art/util';

const MAX = 170;
const KEYS = ['petal-0', 'petal-1', 'petal-soft'];
const RED_KEYS = ['petal-red-0', 'petal-red-1', 'petal-red-soft'];

export function addPetalTextures(textures: Phaser.Textures.TextureManager): void {
  if (textures.exists(KEYS[0]!)) return;
  PET.forEach((c, i) => textures.addCanvas(KEYS[i]!, c));
  PETR.forEach((c, i) => textures.addCanvas(RED_KEYS[i]!, c));
}

/** Pétalas ao vento, como sprites do Phaser. A posição é função do tempo, então nada se perde ao pausar. */
export class PetalField {
  private readonly petals: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene, depth: number) {
    for (let i = 0; i < MAX; i++) {
      this.petals.push(
        scene.add
          .image(0, 0, KEYS[i % 2]!)
          .setDepth(depth)
          .setVisible(false),
      );
    }
  }

  update(s: PetalState, W: number, H: number, density: number): void {
    const n = floor(s.count * density),
      { time: t, wind } = s;
    this.petals.forEach((p, i) => {
      if (i >= n || s.alpha <= 0) {
        p.setVisible(false);
        return;
      }
      const d = 0.35 + hash(i, 7) * 0.65,
        big = i % 19 === 0 /* de vez em quando, uma desfocada bem perto da câmera */,
        size = H * (big ? 0.075 : 0.011 + d * 0.017),
        w = W + size * 4,
        h = H + size * 4,
        drift =
          hash(i, 1) * w + t * W * 0.05 * wind * (1 + d) * (big ? 2.4 : 1) + sin(t * 0.9 + i) * H * 0.03,
        fall = hash(i, 2) * h + t * H * 0.055 * (1 + d) * (big ? 1.7 : 1) + cos(t * 1.3 + i * 2) * H * 0.015,
        keys = hash(i, 9) < s.red ? RED_KEYS : KEYS;
      p.setTexture(keys[big ? 2 : i % 2]!)
        .setVisible(true)
        .setPosition((((drift % w) + w) % w) - size * 2, (((fall % h) + h) % h) - size * 2)
        .setRotation(t * (0.5 + hash(i, 3)) + i)
        .setDisplaySize(size, size * (big ? 1 : 0.35 + 0.65 * abs(sin(t * (1 + hash(i, 5)) + i))))
        .setAlpha((big ? 0.6 : 0.6 + 0.4 * d) * s.alpha);
    });
  }
}
