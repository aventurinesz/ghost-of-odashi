import { fade } from '../art/frame';
import { ss } from '../art/util';
import type { Port } from '../art/yuraiScript';
import { audio } from '../audio/AudioDirector';
import { ARRIVE, FRAGMENTS } from '../pixel/fragment';
import { game } from '../state/game';
import type { Spot } from './blows';
import { wait, type Script } from './stage';

/** onde se fica de pé ao chegar por um fragmento */
export const landing = (to: Port): Spot => ({ x: FRAGMENTS[to].x, y: FRAGMENTS[to].y + ARRIVE });

/** A VIAGEM PELA LUZ: a coluna que leva embora, o clarão, e a chegada do outro lado. */
export class Warp {
  /** quanto a coluna de luz já cresceu, e quanto do clarão cobre a tela */
  beam = 0;
  private pale = 0;

  *depart(): Script {
    audio.mend();
    yield* wait(1.2, (u) => (this.beam = ss(0, 1, u)));
    audio.awaken();
    yield* wait(0.5, (u) => (this.pale = u));
  }
  *arrive(): Script {
    this.beam = this.pale = 1;
    yield;
    audio.arrive();
    yield* wait(0.9, (u) => (this.pale = 1 - u));
    yield* wait(0.8, (u) => (this.beam = 1 - ss(0, 1, u)));
  }
  /** o clarão, por cima de tudo */
  over(): void {
    if (this.pale > 0) fade(0xcfeeff, Math.ceil(this.pale * 16) / 16);
  }
}

/** abre a escolha do destino, assim que o roteiro termina; from: o fragmento em que se tocou */
export function* ask(from: Port): Script {
  audio.pick();
  game.set({ travel: from, going: undefined });
}
/** o destino que acabou de ser escolhido */
export function chosen(): Port | undefined {
  const { going } = game.get();
  if (going) game.set({ going: undefined });
  return going;
}
