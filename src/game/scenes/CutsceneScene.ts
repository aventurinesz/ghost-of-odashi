import { MOONLIT, paintFilm } from '../../art/film';
import { H, W, g } from '../../art/surface';
import { FILM_END, captionAt } from '../../art/script';
import { audio } from '../../audio/AudioDirector';
import { develop } from '../../pixel/develop';
import { game } from '../../state/game';
import { settings } from '../../state/settings';
import { StageScene } from './StageScene';

export const FILM_OVER = 'film-over';

export class CutsceneScene extends StageScene {
  private t = 0;
  protected override readonly dots = 240;

  constructor() {
    super('cutscene');
  }
  init(data: { at?: number }): void {
    this.t = data.at ?? 0;
  }

  protected paint(dt: number): void {
    if (!game.get().paused) {
      /* a música manda no relógio; sem som, vale o tempo do jogo */
      const clock = audio.filmTime();
      this.t = clock === undefined ? this.t + dt : Math.max(this.t, clock);
    }
    if (this.t >= FILM_END) {
      this.game.events.emit(FILM_OVER);
      return;
    }
    paintFilm(this.t, settings.get().subtitles);
    develop(g, W, H, this.t < MOONLIT);

    const c = captionAt(this.t);
    game.set(c ? { caption: c.text, captionOn: this.t < c.to - 0.8 } : { captionOn: false });
  }
}
