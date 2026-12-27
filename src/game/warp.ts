import { fade } from '../art/frame';
import { cl, sin, ss, type Ctx } from '../art/util';
import type { Port } from '../art/yuraiScript';
import { audio } from '../audio/AudioDirector';
import { openView, showView } from '../pixel/draw';
import type { Prop } from '../pixel/house';
import { burst } from '../pixel/matsumai';
import type { Light } from '../pixel/night';
import { MIDDLE, beam, foresee, gathering, portal, portalAir, tunnel, type Gate } from '../pixel/portal';
import { MINE } from '../pixel/peak';
import type { Vista } from '../pixel/portIcon';
import { RUINS_START } from '../pixel/ruins';
import { game, type Origin } from '../state/game';
import type { Spot } from './blows';
import type { Player } from './Player';
import { wait, type Script } from './stage';
import { warm, warmFirst } from './warm';

/** onde se chega em cada lugar */
const LANDINGS: Record<Port, Spot> = {
  foot: { x: 222, y: 496 },
  smiths: { x: 856, y: 786 },
  city: { x: 880, y: 974 },
  ruins: { x: RUINS_START.x, y: RUINS_START.y },
};
export const landing = (to: Port): Spot => ({ ...LANDINGS[to] });

/** na frente da mina, de onde se saiu na noite do chamado */
export const mineFront = (): Spot => ({ x: MINE.x + 8, y: MINE.y + 12 });

/** a que distância de quem joga o portal se abre, e o passo de quem o atravessa */
const GAP = 34;
const PACE = 46;
/** até onde o túnel espera o destino ficar pintado, em segundos */
const PATIENCE = 9;
/** quanto dura o clarão de quando o portal se abre ou se fecha */
const BOOM = 1.1;
/** a travessia turbulenta: quanto dura, em segundos, e em que momentos dela vêm os solavancos */
const STORM = 9;
const JOLTS = [0.1, 0.24, 0.36, 0.47, 0.6, 0.7, 0.8, 0.9];

/** leva quem joga em linha reta até um ponto; cada cena tem o seu jeito */
type Lead = (x: number, y: number, speed: number) => Script;

/** A VIAGEM PELO PORTAL: o braço de luz rasga o ar, quem joga entra, atravessa o túnel e sai do outro lado. */
export class Warp {
  private t = 0;
  private gate: Gate | undefined;
  /** energia que se junta na mão, e o raio que sai dela */
  private gather = 0;
  private ray = 0;
  /** quanto do clarão cobre a tela */
  private pale = 0;
  private boom: (Spot & { t: number; size: number }) | undefined;
  /** dentro do túnel: para onde, e quanto falta */
  private inside: { to: Vista; u: number; player: Player; rage: number } | undefined;
  /** o último solavanco, de 1 a 0 */
  private shake = 0;

  /**
   * abre o portal, entra nele e atravessa o túnel; storm: o portal sai do controle, e a travessia é longa e
   * turbulenta — recebe quanto dela já passou, de 0 a 1
   */
  *depart(
    player: Player,
    to: Vista,
    lead: Lead,
    storm?: (u: number) => void,
    /** o lugar que precisa estar pintado na chegada */
    place: Parameters<typeof warmFirst>[0] = to,
  ): Script {
    const h = player.body;
    h.vx = h.vy = 0;
    h.facing = 'up';
    h.turn = 0;
    warmFirst(place);
    foresee(to);
    audio.mood('portal');
    yield* wait(1, (u) => {
      player.casting = ss(0, 0.45, u);
      this.gather = ss(0.1, 1, u);
    });
    const gate = (this.gate = { x: h.x, y: h.y - GAP, open: 0, view: to, flow: -1 as const });
    audio.tear();
    player.jolt(4, 0.6);
    yield* wait(0.95, (u) => {
      gate.open = u;
      this.gather = 1 - u;
      this.ray = Math.sin(u * Math.PI) ** 0.6;
      if (u > 0.3) this.boom ??= { x: gate.x, y: gate.y - MIDDLE, t: 0, size: 0.8 };
    });
    this.gather = this.ray = 0;
    yield* wait(0.4, (u) => (player.casting = 1 - u));
    player.casting = undefined;
    yield* wait(0.25);
    yield* this.cross(player, lead(gate.x, gate.y + 3, PACE), 1);
    yield* wait(0.25, (u) => (this.pale = u));

    const way = (this.inside = { to, u: 0, player, rage: 0 });
    yield* wait(0.8, (u) => {
      this.pale = 1 - cl(u * 2.4);
      way.u = 0.45 * u;
    });
    if (storm) {
      let next = 0;
      yield* wait(STORM, (u) => {
        way.u = 0.45 + 0.12 * sin(u * 9);
        way.rage = ss(0.04, 0.3, u);
        storm(u);
        if (u <= (JOLTS[next] ?? 2)) return;
        this.shake = 1;
        audio.boom(next % 2 ? 0.8 : 0.4);
        if (next % 3 === 0) audio.tear();
        next++;
      });
      way.rage = 0.7;
    }
    /* se o destino ainda está sendo pintado, a viagem demora um pouco mais */
    for (let spent = 0; spent < PATIENCE && !warm(9);) spent += yield;
    yield* wait(1, (u) => {
      way.u = 0.45 + 0.55 * u;
      this.pale = ss(0.78, 1, u);
    });
  }

  /** tenta abrir a passagem, que treme e não se completa; during recebe quanto já passou, de 0 a 1 */
  *strain(player: Player, to: Vista, seconds: number, during: (u: number) => void): Script {
    const h = player.body;
    h.vx = h.vy = 0;
    h.facing = 'up';
    h.turn = 0;
    foresee(to);
    const gate = (this.gate = { x: h.x, y: h.y - GAP, open: 0, view: to, flow: -1 as const });
    let torn = false;
    yield* wait(seconds, (u) => {
      player.casting = ss(0, 0.16, u);
      this.gather = ss(0.04, 0.3, u) * (0.8 + 0.2 * sin(u * 60));
      this.ray = ss(0.3, 0.4, u) * (0.7 + 0.3 * sin(u * 47));
      gate.open = ss(0.3, 0.7, u) * (0.4 + 0.07 * sin(u * 70));
      if (!torn && u > 0.3) {
        torn = true;
        audio.tear();
        player.jolt(4, 0.6);
      }
      during(u);
    });
  }
  /** a passagem se fecha de uma vez, com um estouro */
  *snuff(player: Player): Script {
    const { gate } = this,
      { gather, ray } = this,
      open = gate?.open ?? 0;
    audio.seal();
    yield* wait(0.35, (u) => {
      if (gate) gate.open = open * (1 - u);
      this.gather = gather * (1 - u);
      this.ray = ray * (1 - u);
      player.casting = 1 - u;
    });
    if (gate) this.boom = { x: gate.x, y: gate.y - MIDDLE, t: 0, size: 0.8 };
    this.gate = undefined;
    this.gather = this.ray = 0;
    player.casting = undefined;
  }

  /** o portal se abre do outro lado, quem joga sai dele, e ele se fecha */
  *arrive(player: Player, from: Origin, lead: Lead): Script {
    const h = player.body,
      { x, y } = h,
      gate = (this.gate = {
        ...{ x, y: y - GAP, open: 0, flow: 1 as const },
        view: from === 'peak' ? 'smiths' : from === 'castle' ? 'city' : from,
      } satisfies Gate);
    h.y = gate.y + 3;
    h.facing = 'down';
    player.vanish = 1;
    this.pale = 1;
    yield;
    yield* wait(0.35, (u) => (this.pale = 1 - u));
    audio.emerge();
    player.jolt(3, 0.5);
    yield* wait(0.75, (u) => {
      gate.open = u;
      if (u > 0.3) this.boom ??= { x, y: gate.y - MIDDLE, t: 0, size: 0.8 };
    });
    yield* this.cross(player, lead(x, y, PACE), 0);
    yield* wait(0.3);
    audio.seal();
    yield* wait(0.6, (u) => (gate.open = 1 - u));
    this.boom = { x, y: gate.y - MIDDLE, t: 0, size: 0.45 };
    this.gate = undefined;
    yield* wait(0.3);
  }

  /** anda pelo portal, sumindo dentro dele (to: 1) ou aparecendo (to: 0) */
  private *cross(player: Player, steps: Script, to: 0 | 1): Script {
    const y0 = player.body.y;
    for (let dt = 0; !steps.next(dt).done; dt = yield) {
      const far = Math.abs(player.body.y - y0) / (GAP - 3);
      player.vanish = to ? ss(0.45, 1, far) : 1 - ss(0, 0.5, far);
    }
    player.vanish = to;
  }

  /* ---------- o desenho ---------- */
  props(): Prop[] {
    const { gate } = this;
    return gate ? [{ base: gate.y + GAP - 0.5, draw: (x, t) => portal(x, gate, t) }] : [];
  }
  /**
   * a altura que vale para decidir quem fica na frente de quem: perto de uma casa, o portal se abre por cima
   * da parede, e quem o atravessa continua na frente dela
   */
  floor(y: number): number {
    return this.gate ? Math.max(y, this.gate.y + GAP) : y;
  }
  lights(): Light[] {
    const { gate } = this;
    return gate ? [[gate.x, gate.y - MIDDLE + 8, 150, gate.open]] : [];
  }
  /** por cima da noite; h: quem joga */
  air(x: Ctx, h: Spot, t: number): void {
    const { gate, boom } = this,
      /* a mão do braço de luz, erguida, de costas */
      X = h.x - 8,
      Y = h.y - 44;
    if (gate) portalAir(x, gate, t);
    gathering(x, X, Y, this.gather, t);
    if (gate) beam(x, X, Y, gate, this.ray, t);
    if (boom) burst(x, boom.x, boom.y, boom.t / BOOM, boom.size);
  }
  /** o túnel e o clarão, por cima de tudo; chamado uma vez por quadro */
  over(dt: number): void {
    this.t += dt;
    this.shake = Math.max(0, this.shake - dt * 2.2);
    if (this.boom) this.boom.t += dt;
    const { inside, t } = this;
    if (inside) {
      const v = openView(180, 228, true);
      const { rage, player } = inside,
        { x } = v,
        tilt = rage * (sin(t * 1.9) * 0.2 + sin(t * 61) * 0.05 * this.shake),
        big = 1 + rage * 0.34;
      x.save();
      /* na tempestade, tudo balança, e quem viaja gira sem controle */
      x.translate(v.w / 2, v.h / 2);
      x.rotate(tilt);
      x.scale(big, big);
      x.translate(-v.w / 2, -v.h / 2);
      tunnel(
        x,
        v.w,
        v.h,
        inside.to,
        inside.u,
        t,
        (X, Y) => {
          x.save();
          x.translate(X, Y - 26);
          x.rotate(rage * (t * 2.6 + sin(t * 3.1) * 0.8));
          x.translate(-X, 26 - Y);
          player.adrift(x, X, Y);
          x.restore();
        },
        rage,
      );
      x.restore();
      showView(v.scale, true);
    }
    if (this.shake > 0.05) fade(0xff5a4c, Math.ceil(this.shake * 7) / 16);
    if (this.pale > 0) fade(0xcfeeff, Math.ceil(this.pale * 16) / 16);
  }
}

/** abre a escolha do destino; from: onde se está */
export function ask(from: Origin): void {
  audio.pick();
  game.set({ travel: from, going: undefined });
}
/** o destino que acabou de ser escolhido */
export function chosen(): Port | undefined {
  const { going } = game.get();
  if (going) game.set({ going: undefined });
  return going;
}
