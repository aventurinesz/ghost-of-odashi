import { cl, sin, type Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import { R, glow } from '../pixel/draw';
import { game } from '../state/game';
import { wait, type Script } from './stage';

/*
 * OS DOIS ALAÚDES: a musicista toca uma parte da canção, e quem joga repete corda por corda. Errar só faz ela tocar de
 * novo. As cordas vão da mais grave, 0, à mais aguda, 3. Mude aqui a canção.
 */
export const SONG: readonly (readonly number[])[] = [
  [0, 2, 1],
  [2, 3, 1, 0],
  [0, 1, 3, 2, 0],
];
/** segundos entre uma nota e a próxima */
const BEAT = 0.55;

/** as cordas que quem joga tocou e ainda não foram ouvidas */
let touched: number[] = [];
export const pluck = (n: number): void => void touched.push(n);

/** a tela mostra a corda que soa; se quem joga já parou, não faz nada */
const show = (more: Partial<{ turn: boolean; lit: number | undefined; wrong: boolean }>): void => {
  const { song } = game.get();
  if (song) game.set({ song: { ...song, ...more } });
};
const playing = (): boolean => !!game.get().song;

export class Duet {
  private waves: { mine: boolean; n: number; t: number }[] = [];

  private *note(n: number, mine: boolean, seconds: number): Script {
    audio.string(n);
    this.waves.push({ mine, n, t: 0 });
    show({ lit: n });
    yield* wait(seconds * 0.7);
    show({ lit: undefined });
    yield* wait(seconds * 0.3);
  }
  /** uma parte da canção: ela toca, quem joga repete. Termina antes se quem joga parar */
  *part(n: number): Script {
    const notes = SONG[n]!;
    for (let right = false; !right && playing();) {
      show({ turn: false, wrong: false });
      yield* wait(0.8);
      for (const k of notes) if (playing()) yield* this.note(k, false, BEAT);
      if (!playing()) return;
      show({ turn: true });
      touched = [];
      right = true;
      for (let i = 0; right && i < notes.length && playing();) {
        const k = touched.shift();
        if (k === undefined) {
          yield;
          continue;
        }
        right = k === notes[i];
        yield* this.note(k, true, 0.22);
        if (right) i++;
      }
      if (right) continue;
      show({ turn: false, wrong: true });
      audio.tired();
      yield* wait(1.2);
    }
  }
  /** a canção inteira, com os dois juntos */
  *whole(): Script {
    show({ turn: false });
    yield* wait(0.6);
    for (const part of SONG) {
      for (const k of part) {
        if (!playing()) return;
        this.waves.push({ mine: true, n: k, t: 0 });
        yield* this.note(k, false, 0.42);
      }
      yield* wait(0.26);
    }
  }

  update(dt: number): void {
    this.waves = this.waves.filter((w) => (w.t += dt / 0.9) < 1);
  }
  /** o som que sobe de cada alaúde */
  draw(x: Ctx, me: { x: number; y: number }, her: { x: number; y: number }): void {
    for (const { mine, n, t } of this.waves) {
      const { x: X, y: Y } = mine ? me : her,
        k = 1 - t,
        w = 5 + t * 16;
      glow(x, X, Y - 12, 26 + t * 10, mine ? '110,180,255' : '255,210,130', 0.5 * k);
      x.globalAlpha = cl(k, 0, 1);
      for (let i = -w; i <= w; i++)
        R(
          x,
          mine ? '#bfe0ff' : '#ffe6a8',
          X + i,
          Y - 20 - t * 34 - n * 2 + sin(i * 0.7 + t * 9) * 2 * k,
          1,
          1,
        );
      x.globalAlpha = 1;
    }
  }
}
