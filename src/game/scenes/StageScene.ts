import Phaser from 'phaser';
import { out } from '../../art/frame';
import { bindSurface } from '../../art/surface';
import { ctxOf, mk } from '../../art/util';
import { lowerQuality, profile, settings } from '../../state/settings';
import { LightDust } from '../LightDust';
import { PetalField, addPetalTextures } from '../PetalField';
import { warm } from '../warm';

const STAGE = 'stage';
/** milésimos de segundo por quadro para adiantar a pintura das próximas telas */
const AHEAD = 5;

export const DEPTH = { stage: 0, dust: 1, petals: 2, reveal: 3, fade: 4 } as const;

type Bloom = Phaser.Types.Actions.AddEffectBloomReturn;

/**
 * Textura para pintar com canvas 2D. O contexto é criado aqui, e não pelo Phaser, porque o dele pede
 * `willReadFrequently`, que tira a pintura da placa de vídeo.
 */
export function paintable(
  textures: Phaser.Textures.TextureManager,
  key: string,
): Phaser.Textures.CanvasTexture {
  if (textures.exists(key)) return textures.get(key) as Phaser.Textures.CanvasTexture;
  const canvas = mk(2, 2);
  ctxOf(canvas);
  return textures.addCanvas(key, canvas)!;
}

/**
 * Base das cenas. Cada quadro: a subclasse pinta o cenário numa CanvasTexture e diz, em `out`,
 * quantas pétalas, quanto brilho e que fusão quer; aqui o Phaser compõe tudo por cima.
 */
export abstract class StageScene extends Phaser.Scene {
  private texture!: Phaser.Textures.CanvasTexture;
  private stage!: Phaser.GameObjects.Image;
  private petals!: PetalField;
  private dust!: LightDust;
  private cover!: Phaser.GameObjects.Rectangle;
  private bloom: Bloom | undefined;
  private slow = 0;

  protected abstract paint(seconds: number): void;
  protected onResize(_w: number, _h: number): void {}

  create(): void {
    const { width: W, height: H } = this.scale;
    this.texture = paintable(this.textures, STAGE);
    addPetalTextures(this.textures);

    this.stage = this.add.image(0, 0, STAGE).setOrigin(0).setDepth(DEPTH.stage);
    this.dust = new LightDust(this, DEPTH.dust);
    this.petals = new PetalField(this, DEPTH.petals);
    this.cover = this.add.rectangle(0, 0, W, H, 0x000000).setOrigin(0).setDepth(DEPTH.fade).setVisible(false);

    /* o brilho usa filtros de WebGL; no modo canvas o jogo segue sem ele */
    if (this.renderer.type === Phaser.WEBGL) {
      [this.bloom] = Phaser.Actions.AddEffectBloom(this.cameras.main, {
        threshold: 0.78,
        blurRadius: 3,
        blurSteps: 5,
        blurQuality: 1,
        blendAmount: 0,
        blendMode: Phaser.BlendModes.SCREEN,
      });
    }

    this.layout(W, H);
    const resize = (size: Phaser.Structs.Size) => this.layout(size.width, size.height);
    this.scale.on(Phaser.Scale.Events.RESIZE, resize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, resize);
      this.bloom = undefined;
    });
  }

  override update(_time: number, delta: number): void {
    const { width: W, height: H } = this.scale;
    this.watchSpeed(delta);
    /* volta de outra aba: não deixa o tempo saltar */
    this.paint(Math.min(0.1, delta / 1000));
    this.texture.refresh();

    this.petals.update(out.petals, W, H, profile().petals);
    this.dust.strength = out.motes;
    this.cover.setVisible(out.fade.alpha > 0).setFillStyle(out.fade.color, out.fade.alpha);
    if (this.bloom) {
      this.bloom.parallelFilters.active = profile().bloom && out.bloom > 0.01;
      this.bloom.parallelFilters.blend.amount = out.bloom;
    }
    if (delta > 0) warm(AHEAD);
  }

  private layout(w: number, h: number): void {
    this.texture.setSize(w, h);
    bindSurface(this.texture.context, w, h);
    this.stage.setFrame('__BASE').setDisplaySize(w, h);
    this.cover.setSize(w, h);
    this.onResize(w, h);
    /* na pausa ninguém repinta a tela, e mudar o tamanho a apaga */
    if (this.scene.isPaused()) this.update(0, 0);
  }

  private watchSpeed(delta: number): void {
    this.slow = delta > 36 ? this.slow + 1 : Math.max(0, this.slow - 1);
    if (this.slow > 25 && !settings.get().chosen) {
      this.slow = 0;
      lowerQuality();
    }
  }
}
