import { audio } from '../../audio/AudioDirector';
import { paintChoose } from '../../pixel/dream';
import { game } from '../../state/game';
import { StageScene } from './StageScene';

/** segundos entre escolher e acordar */
const LEAVE = 1.35;

/** Fim do sonho, já em pixel: escolher entre Odashi e Atsu. */
export class ChooseScene extends StageScene {
  private t = 0;
  private leaving = -1;

  constructor() {
    super('choose');
  }
  init(): void {
    this.t = 0;
    this.leaving = -1;
  }
  protected paint(dt: number): void {
    this.t += dt;
    audio.feed();
    const { hero, leaving } = game.get();
    if (leaving) {
      this.leaving = Math.max(0, this.leaving) + dt;
      if (this.leaving >= LEAVE) {
        audio.loop('home');
        game.set({ mode: 'home', leaving: false });
        this.scene.start('home', {});
        return;
      }
    }
    paintChoose(this.t, hero, this.leaving);
  }
}
