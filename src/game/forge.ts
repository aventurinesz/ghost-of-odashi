import { TAU, cl, cos, hash, sin, type Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import { R, glow } from '../pixel/draw';
import { game } from '../state/game';
import { wait, type Script } from './stage';
import { walk } from './walk';

/*
 * A FORJA A DOIS: o ferreiro bate, quem joga bate. O círculo de calor se fecha sobre o ferro, e quem joga aperta quando
 * ele encosta no traço. Errar não perde a lâmina: só faz o martelo dele voar. Mude aqui a dificuldade.
 */
/** golpes de quem joga em cada lâmina */
const BLOWS = 6;
/** raio em que o círculo nasce e em que se deve bater */
const WIDE = 48;
const GOAL = 17;
/** segundos até o círculo encostar no traço, e quanto encurta a cada golpe e a cada lâmina */
const PACE = 1.05;
const HASTE = 0.05;
const HARDER = 0.09;
/** folga, em segundos, para mais e para menos */
const SLACK = 0.14;
/** o caminho do martelo que escapou */
const FLIGHT = 1.1;

/** martelo na mão de quem está em (x, y); s: para que lado olha; up: de 0, no ferro, a 1, no alto */
export function hammer(x: Ctx, X0: number, Y0: number, s: number, up: number): void {
  const X = X0 + s * (9 + 9 * (1 - up)),
    Y = Y0 - 27 - up * 15;
  for (let i = 0; i < 9; i++) R(x, i % 3 ? '#8f684a' : '#5e4028', X + s * i, Y - 1 - (up - 0.4) * i, 2, 2);
  R(x, '#1a1014', X + s * 9 - 4, Y - 7 - (up - 0.4) * 9, 9, 11);
  R(x, '#8d8d9c', X + s * 9 - 3, Y - 6 - (up - 0.4) * 9, 7, 9);
  R(x, '#c6c8d4', X + s * 9 - 3, Y - 6 - (up - 0.4) * 9, 7, 2);
}

export class Forge {
  /** altura de cada martelo, de 0 a 1 */
  his = 0.6;
  mine = 0.6;
  /** quanto a mão dele treme */
  shake = 1;
  /** há quanto tempo o martelo dele está no ar */
  lost: number | undefined;
  private t = 0;
  private hits = 0;
  private ring: number | undefined;
  private spark = 9;

  /** uma lâmina, da primeira à última pancada; n: qual delas. Termina antes se quem joga parar */
  *blade(n: number, tell: (text: string, seconds: number) => void): Script {
    this.hits = 0;
    while (this.hits < BLOWS && game.get().forging) {
      const { hits } = this;
      this.shake = cl(1 - (n * BLOWS + hits) / (BLOWS * 2), 0, 1);
      /* ele bate primeiro */
      yield* wait(0.26, (u) => (this.his = 0.6 + 0.4 * u));
      yield* wait(0.08, (u) => (this.his = 1 - u));
      this.strike(0.7);
      walk.done('talk');
      const time = PACE - HASTE * hits - HARDER * n;
      let good: boolean | undefined;
      for (let u = 0; good === undefined && game.get().forging;) {
        u += yield;
        this.his = Math.min(0.6, u * 1.6);
        this.mine = 0.6 + 0.4 * cl(u / time, 0, 1);
        this.ring = WIDE + (GOAL - WIDE) * (u / time);
        if (walk.wants('talk', 140)) {
          walk.done('talk');
          /* um toque logo depois da pancada dele ainda não conta */
          if (u > time * 0.4) good = Math.abs(u - time) <= SLACK;
        } else if (u > time + SLACK) good = false;
      }
      this.ring = undefined;
      if (good === undefined) break;
      const from = this.mine;
      yield* wait(0.06, (u) => (this.mine = from * (1 - u)));
      if (good) {
        this.hits++;
        this.strike(1);
        yield* wait(0.24, (u) => (this.mine = 0.6 * u));
        continue;
      }
      /* fora do compasso, o martelo dele escapa */
      audio.knock(false);
      tell('O martelo dele voou!', 1.2);
      yield* wait(FLIGHT, (u) => {
        this.lost = u;
        this.mine = 0.6 * u;
      });
      this.lost = undefined;
      audio.land();
      yield* wait(0.3);
    }
    this.mine = this.his = 0.6;
  }
  private strike(v: number): void {
    this.spark = 0;
    audio.anvil(v);
  }
  /** a lâmina chegou ao fim? */
  get done(): boolean {
    return this.hits >= BLOWS;
  }

  update(dt: number): void {
    this.t += dt;
    this.spark += dt;
  }

  /** o ferro em brasa, em cima da bigorna em (X, Y) */
  iron(x: Ctx, X: number, Y: number): void {
    const long = 10 + this.hits * 4;
    for (let i = 0; i < long; i++) {
      const u = i / long;
      R(x, '#7a2414', X - long / 2 + i, Y - 27 - u * u * 2, 1, 4);
      R(x, u > 0.8 ? '#ffb050' : '#ff8a3a', X - long / 2 + i, Y - 26 - u * u * 2, 1, 2);
      if (i % 4) R(x, '#ffe9a8', X - long / 2 + i, Y - 26 - u * u * 2, 1, 1);
    }
  }
  /** o martelo que voou, em volta de onde ele está; s: para que lado ele olha */
  flying(x: Ctx, X: number, Y: number): void {
    if (this.lost === undefined) return;
    const u = this.lost,
      a = u * 15,
      P = X + 10 + sin(u * Math.PI) * 22,
      Q = Y - 34 - sin(u * Math.PI) * 58;
    for (let i = -6; i < 7; i++) R(x, i % 3 ? '#8f684a' : '#5e4028', P + cos(a) * i, Q + sin(a) * i, 2, 2);
    R(x, '#1a1014', P + cos(a) * 7 - 4, Q + sin(a) * 7 - 4, 9, 9);
    R(x, '#8d8d9c', P + cos(a) * 7 - 3, Q + sin(a) * 7 - 3, 7, 7);
  }
  /** calor, faíscas e o círculo, por cima da noite */
  air(x: Ctx, X: number, Y: number): void {
    const C = Y - 25;
    glow(x, X, C, 40 + this.hits * 4, '255,140,60', 0.42 + 0.06 * sin(this.t * 7));
    this.circle(x, X, C, GOAL, '#ffe0a0', 0.85);
    if (this.ring !== undefined) {
      const near = Math.abs(this.ring - GOAL) < 5;
      this.circle(x, X, C, this.ring, near ? '#ffffff' : '#ff9a4a', 1);
      this.circle(x, X, C, this.ring + 1, near ? '#ffe9a8' : '#c8501e', 0.7);
    }
    if (this.spark > 0.35) return;
    const k = this.spark / 0.35;
    for (let i = 0; i < 18; i++) {
      const a = Math.PI + hash(i, 5) * Math.PI,
        r = (14 + hash(i, 6) * 40) * k;
      R(x, i % 2 ? '#ffd070' : '#ff8a3c', X + cos(a) * r, C + sin(a) * r * 0.8 + k * k * 18, 2, 1);
    }
  }
  private circle(x: Ctx, X: number, Y: number, r: number, c: string, a: number): void {
    const n = Math.ceil(r * TAU);
    x.globalAlpha = a;
    for (let i = 0; i < n; i++) R(x, c, X + cos((i / n) * TAU) * r, Y + sin((i / n) * TAU) * r, 1, 1);
    x.globalAlpha = 1;
  }
}
