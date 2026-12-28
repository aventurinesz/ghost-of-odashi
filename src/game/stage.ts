import { CITY_FOLK, OVERLORD_NAME, type CityId } from '../art/cityScript';
import { HERMIT_NAME } from '../art/hermitScript';
import { HEROES, MOTHER_NAME } from '../art/homeScript';
import { MATE_NAME } from '../art/mateScript';
import { FOLK, type FolkId } from '../art/smithScript';
import { SPIRIT_NAME, UNKNOWN } from '../art/spiritScript';
import type { SceneSpeech } from '../art/villageScript';
import { allied, game } from '../state/game';
import { walk } from './walk';
import { steer, type Walker } from './walker';

/*
 * CENAS DIRIGIDAS: um roteiro que anda sozinho. Cada `yield` espera o próximo quadro e recebe quantos
 * segundos se passaram.
 */
/** todos os que têm nome próprio de ofício, na vila dos ferreiros e na cidade */
const NAMED = { ...FOLK, ...CITY_FOLK };
type NamedId = FolkId | CityId;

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

/** leva alguém em linha reta até um ponto, e espera que pare */
export function* stroll(w: Walker, x: number, y: number, speed: number): Script {
  for (let dt = 0; ; dt = yield) {
    const left = Math.hypot(x - w.x, y - w.y);
    if (left < 4) break;
    steer(w, ((x - w.x) / left) * speed, ((y - w.y) / left) * speed, dt, speed, 1.4);
  }
  for (let i = 0; i < 10; i++) steer(w, 0, 0, yield, speed, 1.4);
}

/** Uma conversa entre quem joga e outra pessoa, ou a deusa, dentro de uma cena dirigida. */
export class Voices {
  /** quem está falando, enquanto a boca se mexe */
  speaker:
    | 'mother'
    | 'hero'
    | 'matsumai'
    | 'matsumaiDark'
    | 'crone'
    | 'overlord'
    | 'overlordTorn'
    | NamedId
    | undefined;
  private left = 0;
  /** no campo de sakuras, todas as vozes saem distorcidas */
  warped = false;

  /** quake: o que fazer nas falas em que a terra treme */
  constructor(private readonly quake: () => void) {}

  *say(lines: SceneSpeech[]): Script {
    walk.clear();
    for (const { quem, fala, atsu, estrondo } of lines) {
      const { hero } = game.get(),
        { name } = HEROES[hero],
        text = (hero === 'atsu' && atsu ? atsu : fala)
          .replace('{nome}', name)
          .replace('{DO FILHO}', hero === 'odashi' ? 'DO MEU FILHO' : 'DA MINHA FILHA')
          .replaceAll('{meu jovem}', hero === 'odashi' ? 'meu rapaz' : 'minha menina')
          .replaceAll('{Obrigado}', hero === 'odashi' ? 'Obrigado' : 'Obrigada')
          .replaceAll('{o}', hero === 'odashi' ? 'o' : 'a')
          .replaceAll('{a}', hero === 'odashi' ? '' : 'a');
      if (estrondo) this.quake();
      const speaker = (this.speaker =
        quem in NAMED
          ? (quem as NamedId)
          : (
              {
                heroi: 'hero',
                morador: 'mother',
                deusa: 'matsumai',
                voz: 'matsumai',
                males: 'matsumaiDark',
                senhora: 'crone',
                chefe: 'overlord',
                chefeFerido: 'overlordTorn',
              } as const
            )[quem as Exclude<typeof quem, NamedId>]);
      this.left = text.length * PER_LETTER;
      game.set({
        talk: {
          who: {
            heroi: name,
            morador: MOTHER_NAME,
            deusa: SPIRIT_NAME,
            voz: UNKNOWN,
            males: SPIRIT_NAME,
            senhora: HERMIT_NAME,
            chefe: OVERLORD_NAME,
            chefeFerido: OVERLORD_NAME,
            ...NAMED,
            /* só se apresenta quando aceita ir junto */
            veteran: allied(game.get().quest) ? MATE_NAME : NAMED.veteran,
          }[quem],
          face: speaker === 'hero' ? hero : speaker,
          text,
          warped: this.warped,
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
