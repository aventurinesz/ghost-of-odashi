import { HEROES, MOTHER_NAME } from '../art/homeScript';
import { SPIRIT_NAME, UNKNOWN } from '../art/spiritScript';
import type { SceneSpeech } from '../art/villageScript';
import { game } from '../state/game';
import { walk } from './walk';

/*
 * CENAS DIRIGIDAS: um roteiro que anda sozinho. Cada `yield` espera o próximo quadro e recebe quantos
 * segundos se passaram.
 */
export type Script = Generator<void, void, number>;

/** quanto tempo a boca mexe por letra da fala */
const PER_LETTER = 0.03;

/** espera um tempo, em segundos; during recebe quanto dele já passou, de 0 a 1 */
export function* wait(seconds: number, during?: (u: number) => void): Script {
  for (let t = 0; t < seconds;) {
    t += yield;
    during?.(Math.min(1, t / seconds));
  }
}

/** Uma conversa entre quem joga e a mãe, ou a deusa, dentro de uma cena dirigida. */
export class Voices {
  /** quem está falando, enquanto a boca se mexe */
  speaker: 'mother' | 'hero' | 'matsumai' | undefined;
  private left = 0;

  /** quake: o que fazer nas falas em que a terra treme */
  constructor(private readonly quake: () => void) {}

  *say(lines: SceneSpeech[]): Script {
    walk.clear();
    for (const { quem, fala, estrondo } of lines) {
      const { hero } = game.get(),
        { name } = HEROES[hero],
        text = fala
          .replace('{nome}', name)
          .replace('{DO FILHO}', hero === 'odashi' ? 'DO MEU FILHO' : 'DA MINHA FILHA');
      if (estrondo) this.quake();
      this.speaker = quem === 'heroi' ? 'hero' : quem === 'morador' ? 'mother' : 'matsumai';
      this.left = text.length * PER_LETTER;
      game.set({
        talk: {
          who: { heroi: name, morador: MOTHER_NAME, deusa: SPIRIT_NAME, voz: UNKNOWN }[quem],
          face: this.speaker === 'hero' ? hero : this.speaker,
          text,
        },
      });
      while (game.get().talk) {
        this.left -= yield;
        if (this.left <= 0) this.speaker = undefined;
      }
    }
    this.speaker = undefined;
    walk.clear();
  }
}
