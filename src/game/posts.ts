import type { Ctx } from '../art/util';
import { R } from '../pixel/draw';
import type { Prop } from '../pixel/house';
import { digits, post, wobble } from '../pixel/training';
import { POSTS } from '../pixel/village';
import { caught, damageOf, type Spot, type Swing } from './blows';
import type { Mark } from './cursor';

interface Hit {
  x: number;
  y: number;
  n: number;
  /** experiência que o golpe trouxe */
  xp: number;
  strong: boolean;
  /** golpe com bônus */
  boosted: boolean;
  /** desvio para o lado, para números seguidos não se cobrirem */
  side: number;
  t: number;
}
/** quanto tempo o número fica na tela, em segundos */
const SHOW = 1;

/** Troncos de treino: balançam quando apanham e mostram o dano de cada golpe. */
export class Posts {
  readonly all: { x: number; y: number; t: number; force: number }[];
  private hits: Hit[] = [];
  private count = 0;

  /** learn: o que se aprende com o golpe, em pontos de experiência */
  constructor(
    private readonly learn: (s: Swing) => number,
    spots: readonly (readonly [number, number])[] = POSTS,
  ) {
    this.all = spots.map(([x, y]) => ({ x, y, t: 9, force: 0 }));
  }

  /** onde o cursor os encontra */
  get marks(): Mark[] {
    return this.all.map((p) => [p.x, p.y, 10, 44]);
  }

  /** um golpe passou por eles; devolve onde pegou */
  struck(s: Swing): Spot[] {
    return caught(s, this.all).map((p) => {
      p.t = 0;
      p.force = (s.dx < 0 ? -1 : 1) * (s.strong ? 7 : 3.5);
      this.hits.push({
        x: p.x,
        y: p.y,
        n: damageOf(s),
        xp: this.learn(s),
        strong: s.strong,
        boosted: s.boost > 1,
        side: [0, 17, -17][this.count++ % 3]!,
        t: 0,
      });
      return { x: p.x, y: p.y - 23 };
    });
  }

  update(dt: number): void {
    for (const p of this.all) p.t += dt;
    this.hits = this.hits.filter((h) => (h.t += dt) < SHOW);
  }

  props(): Prop[] {
    return this.all.map((p) => ({
      base: p.y,
      draw: (x) => post(x, p.x, p.y, wobble(p.t, p.force)),
    }));
  }

  /** lascas e números, por cima de tudo */
  over(x: Ctx): void {
    for (const h of this.hits) {
      const chip = h.t / 0.4;
      if (chip < 1)
        for (let i = 0; i < (h.strong ? 12 : 6); i++) {
          const a = i * 2.4,
            far = (1 - (1 - chip) ** 2) * (h.strong ? 24 : 14) * (0.6 + (i % 3) * 0.2);
          R(
            x,
            ['#ecca96', '#d9bd80', '#8f684a'][i % 3]!,
            h.x + Math.cos(a) * far,
            h.y - 23 + Math.sin(a) * far * 0.8 + chip * chip * 16,
            2,
            i % 2 ? 1 : 2,
          );
        }
      /* salta depressa, para no alto e some */
      const up = 1 - (1 - Math.min(1, h.t / 0.35)) ** 3;
      x.globalAlpha = Math.min(1, (SHOW - h.t) * 4);
      digits(
        x,
        h.n,
        h.x + h.side * up,
        Math.round(h.y - 48 - up * 14),
        h.boosted ? '#ff7048' : h.strong ? '#ffb43c' : '#fff4d6',
      );
      /* a experiência sobe logo abaixo do dano, em verde e com um sinal de mais */
      if (h.xp) {
        const X = Math.round(h.x + h.side * up),
          Y = Math.round(h.y - 37 - up * 14);
        digits(x, h.xp, X + 4, Y, '#a8e070');
        R(x, '#1a0d14', X - 8, Y + 2, 7, 3);
        R(x, '#1a0d14', X - 6, Y, 3, 7);
        R(x, '#a8e070', X - 7, Y + 3, 5, 1);
        R(x, '#a8e070', X - 5, Y + 1, 1, 5);
      }
      x.globalAlpha = 1;
    }
  }
}
