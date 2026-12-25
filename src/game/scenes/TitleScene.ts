import { fade } from '../../art/frame';
import { ss } from '../../art/util';
import { REVEAL, paintReveal, paintTitle } from '../../art/title';
import { light } from '../../state/light';
import { audio } from '../../audio/AudioDirector';
import { calm, game, trained } from '../../state/game';
import { readSave } from '../../state/save';
import { stats } from '../../state/stats';
import { refill } from '../../state/vitals';
import { pointer } from '../pointer';
import { warm, warmFirst } from '../warm';
import { DEPTH, StageScene, paintable } from './StageScene';

const VEIL = 'reveal';
/** segundos entre escolher "Novo jogo" e a cutscene começar */
const LEAVE = 1.55;

export class TitleScene extends StageScene {
  private t = 0;
  private leaving = -1;
  private px = 0;
  private py = 0;
  private veil: Phaser.GameObjects.Image | undefined;

  constructor() {
    super('title');
  }

  init(): void {
    this.t = calm ? REVEAL : -0.35;
    this.leaving = -1;
    warmFirst(readSave()?.place ?? 'home');
  }

  override create(): void {
    paintable(this.textures, VEIL);
    this.veil = this.add.image(0, 0, VEIL).setOrigin(0).setDepth(DEPTH.reveal);
    super.create();
  }

  protected override onResize(w: number, h: number): void {
    this.canvas().setSize(w, h);
    this.veil?.setFrame('__BASE').setDisplaySize(w, h);
  }

  protected paint(dt: number): void {
    this.t += dt;
    const t = Math.max(0, this.t);
    audio.feed();
    /* o mouse move o olhar dela e a câmera, com atraso macio */
    this.px += (pointer.x - this.px) * 0.05;
    this.py += (pointer.y - this.py) * 0.05;

    const { leaving, resume } = game.get();
    if (leaving) {
      this.leaving = Math.max(0, this.leaving) + dt;
      if (resume && this.leaving >= LEAVE && warm(30)) {
        /* abre o jogo salvo no lugar em que ele parou */
        const { hero, quest, reaped, lesson, count, tasks, coins, weapons, weapon, met, place, x, y } =
          resume;
        audio.loop('home');
        game.set({ mode: 'home', leaving: false, titleReady: false, resume: undefined });
        game.set({ hero, quest, reaped, lesson, count, tasks, met, night: trained(quest) });
        game.set({ coins, weapons, weapon, shop: false });
        stats.set(resume.stats);
        light.set({ ...resume.light, rest: 0 });
        refill();
        this.scene.start(place, { back: true, at: { x, y } });
        return;
      }
      if (!resume && this.leaving >= LEAVE) {
        warmFirst('home');
        audio.film();
        game.set({ mode: 'film', leaving: false, titleReady: false });
        this.scene.start('cutscene');
        return;
      }
    }
    paintTitle(t, this.px, this.py, this.leaving);
    if (resume) fade(0x050103, ss(0.2, 1.4, this.leaving));

    const opening = t < REVEAL;
    this.veil?.setVisible(opening);
    if (opening) {
      const c = this.canvas();
      paintReveal(c.context, c.width, c.height, t);
      c.refresh();
    }
    if (t > 1.15 && !game.get().titleReady) game.set({ titleReady: true });
  }

  private canvas(): Phaser.Textures.CanvasTexture {
    return paintable(this.textures, VEIL);
  }
}
