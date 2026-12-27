import { fade, resetFrame } from '../../art/frame';
import { light } from '../../state/light';
import { audio } from '../../audio/AudioDirector';
import { paintOverture, stepOverture } from '../../pixel/overture';
import { calm, game, trained, type Hero } from '../../state/game';
import { readSave } from '../../state/save';
import { stats } from '../../state/stats';
import { refill } from '../../state/vitals';
import { pointer } from '../pointer';
import { warm, warmFirst } from '../warm';
import { StageScene } from './StageScene';

/** segundos entre escolher "Novo jogo" e a cutscene começar */
const LEAVE = 1.55;

export class TitleScene extends StageScene {
  private t = 0;
  private leaving = -1;
  private px = 0;
  private py = 0;
  /** quem aparece no caminho: o do jogo salvo, ou Odashi */
  private hero: Hero = 'odashi';

  constructor() {
    super('title');
  }

  init(): void {
    const saved = readSave();
    this.t = calm ? 2 : 0;
    this.leaving = -1;
    this.hero = saved?.hero ?? 'odashi';
    warmFirst(saved?.place ?? 'home');
  }

  protected paint(dt: number): void {
    audio.feed();
    /* a paisagem fica pronta quase sempre antes do primeiro toque; se não, espera no escuro */
    if (!stepOverture(14)) {
      resetFrame();
      return fade(0x050103, 1);
    }
    this.t += dt;
    const { t } = this;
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
    paintOverture(t, this.px, this.py, this.hero, this.leaving);
    if (t > 1.15 && !game.get().titleReady) game.set({ titleReady: true });
  }
}
