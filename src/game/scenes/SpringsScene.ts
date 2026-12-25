import { TO_BE_CONTINUED } from '../../art/attackScript';
import { CITY_FOLK } from '../../art/cityScript';
import { SPRINGS_NAME, SPRINGS_TALK } from '../../art/springsScript';
import type { Ctx } from '../../art/util';
import { audio } from '../../audio/AudioDirector';
import { R } from '../../pixel/draw';
import type { Prop } from '../../pixel/house';
import { person, type Facing, type Who } from '../../pixel/people';
import {
  SPRINGS_BACK,
  SPRINGS_DEN,
  SPRINGS_LAND,
  SPRINGS_LIGHTS,
  SPRINGS_PROPS,
  SPRINGS_SOLID,
  SPRINGS_START,
  springsAir,
  springsFloor,
  springsMap,
} from '../../pixel/springs';
import { bather, leaves } from '../../pixel/springsArt';
import { game, since } from '../../state/game';
import { saveAt } from '../../state/save';
import type { Spot } from '../blows';
import { wait, type Script } from '../stage';
import type { Land } from '../terrain';
import { blocks, look, steer, walker, type Walker } from '../walker';
import { warmFirst } from '../warm';
import { HighScene, bumps, type Item, type Offer } from './HighScene';

/** fim de tarde: as lanternas já estão acesas */
const GLOOM = 0.34;
/** na cidade, logo depois do portão sul */
const CITY_GATE = { x: 880, y: 1688 };
/** já esteve aqui: nome guardado no jogo salvo */
const SEEN = 'springs-seen';

interface Guest {
  who: Who;
  body: Walker;
  rest: Facing;
  low?: boolean;
  route?: readonly [number, number][];
  leg: number;
  pause: number;
}
const guest = (who: Who, x: number, y: number, rest: Facing, more: Partial<Guest> = {}): Guest => ({
  who,
  body: walker(x, y, rest),
  rest,
  leg: 0,
  pause: 0,
  ...more,
});
const strolling = (who: Who, ...route: [number, number][]): Guest =>
  guest(who, route[0]![0], route[0]![1], 'down', { route });

const crowd = (): Guest[] => [
  /* com os pés na água, na praça */
  guest('neighbor', 604, 787, 'down', { low: true }),
  guest('lady', 640, 787, 'down', { low: true }),
  guest('elder', 678, 787, 'down', { low: true }),
  /* na porta da hospedaria e das lojas */
  guest('hostess', 330, 658, 'down'),
  guest('merchant', 576, 458, 'down'),
  guest('weaver', 224, 1098, 'down'),
  guest('kid', 1176, 1168, 'down'),
  guest('noble', 1204, 1174, 'left'),
  strolling('noble', [482, 520], [482, 900], [482, 1100], [482, 900], [482, 700]),
  strolling('lady', [560, 486], [840, 486], [1000, 486], [840, 486]),
  strolling('carpenter', [456, 1100], [456, 760], [456, 460], [456, 760]),
  strolling('kid', [700, 850], [760, 830], [720, 860], [560, 858], [540, 846], [620, 856]),
  strolling('miner', [1006, 520], [1006, 880], [1006, 1160], [1006, 880]),
  strolling('neighbor', [820, 906], [560, 906], [820, 906], [990, 906]),
];
/** quem está na água: pessoa, lugar e para onde olha */
const BATHERS: [Who, number, number, Facing][] = [
  ['farmer', 1130, 548, 'right'],
  ['carpenter', 1170, 540, 'left'],
  ['hostess', 1244, 576, 'left'],
  ['weaver', 1212, 604, 'right'],
  ['merchant', 1108, 806, 'down'],
  ['lady', 1330, 838, 'left'],
  ['sweeper', 1290, 826, 'right'],
];

/** O Vale das Termas, ao sul da cidade: banhos ao ar livre, a rua das hospedarias e a cabana do caçador experiente. */
export class SpringsScene extends HighScene {
  protected readonly place = 'springs';
  private folk: Guest[] = [];
  private hunter!: Guest;

  constructor() {
    super('springs');
  }

  init({ at }: { at?: Spot } = {}): void {
    this.folk = crowd();
    this.hunter = guest('veteran', SPRINGS_DEN.x, SPRINGS_DEN.y, 'left', { low: true });
    const spot = at ?? SPRINGS_START;
    this.enter(spot.x, spot.y, 'down');
    warmFirst('city');
    this.tune('springs');
    this.act(this.arrive());
  }

  private *arrive(): Script {
    if (this.met(SEEN)) return yield* this.veil(0, 1.1);
    const h = this.player.body;
    this.aim = { x: h.x, y: h.y + 60 };
    this.tell(SPRINGS_NAME, 4);
    yield* this.veil(0, 1.4);
    /* desce até o fim da fenda, e o vale se abre */
    yield* this.lead(350, 292, 78);
    yield* wait(0.5);
    yield* this.voices.say(SPRINGS_TALK.chegada);
    this.meet(SEEN);
    this.store();
  }

  /** o caçador, ao lado do fogo: aqui o capítulo termina */
  private *meeting(): Script {
    const { hunter, player } = this,
      { x, y } = hunter.body,
      T = SPRINGS_TALK;
    this.face(x, y);
    if (since(game.get().quest, 'ally')) {
      hunter.body.facing = 'down';
      yield* this.voices.say(T.depois);
      hunter.body.facing = hunter.rest;
      return;
    }
    yield* this.lead(x + 2, y + 34, 70);
    player.body.facing = 'up';
    player.body.turn = 0;
    this.aim = { x: x - 10, y: y + 2 };
    yield* wait(0.5);
    yield* this.voices.say(T.encontro.slice(0, 2));
    /* só então ele tira os olhos do fogo */
    hunter.body.facing = 'down';
    yield* wait(0.5);
    yield* this.voices.say(T.encontro.slice(2, 6));
    hunter.body.facing = hunter.rest;
    yield* wait(1.4);
    yield* this.voices.say(T.encontro.slice(6, 7));
    yield* wait(0.8);
    hunter.body.facing = 'down';
    yield* this.voices.say(T.encontro.slice(7));
    game.set({ quest: 'ally' });
    this.store();
    audio.success();
    player.low = true;
    yield* wait(1.4);
    yield* this.veil(1, 2.2);
    this.tell(TO_BE_CONTINUED, 4.4);
    yield* wait(5);
    player.low = false;
    hunter.body.facing = hunter.rest;
    yield* this.veil(0, 1.2);
  }

  private *leave(): Script {
    this.aim = { x: 340, y: 90 };
    const h = this.player.body,
      steps = this.lead(h.x, -20, 80);
    yield* wait(0.9, (u) => {
      this.dark = u;
      steps.next(1 / 60);
    });
    saveAt('city', CITY_GATE);
    this.scene.start('city', { at: CITY_GATE });
    for (;;) yield;
  }

  protected land(): Land {
    return SPRINGS_LAND;
  }
  protected blocked(x: number, y: number): boolean {
    return (
      bumps(SPRINGS_SOLID, x, y) ||
      [...this.folk, this.hunter].some((n) => blocks(n.body, this.player.body, x, y))
    );
  }
  protected items(): readonly Item[] {
    return [];
  }
  protected offers(): Offer[] {
    const { x, y } = this.hunter.body;
    return [{ x, y, reach: 46, label: `Conversar: ${CITY_FOLK.veteran}`, act: () => this.meeting() }];
  }
  protected play(): void {
    const { player } = this;
    if (!player.busy && player.body.y < SPRINGS_BACK) this.act(this.leave());
  }

  protected stir(dt: number): void {
    const h = this.player.body;
    for (const n of this.folk) {
      const { body: b, route } = n;
      if (!route) {
        steer(b, 0, 0, dt, 50, 1.35);
        b.facing = n.rest;
        continue;
      }
      const [X, Y] = route[n.leg]!,
        dx = X - b.x,
        dy = Y - b.y,
        far = Math.hypot(dx, dy),
        top = n.who === 'kid' ? 80 : 40,
        /* espera quem estiver no caminho */
        stuck = Math.hypot(h.x - b.x, h.y - b.y) < 26 && (h.x - b.x) * dx + (h.y - b.y) * dy > 0;
      if (far < 5) {
        n.leg = (n.leg + 1) % route.length;
        n.pause = n.leg % 2 ? 0.4 : 2.4;
      }
      n.pause -= dt;
      if (n.pause > 0 || stuck || far < 5) steer(b, 0, 0, dt, top, 1.35);
      else steer(b, (dx / far) * top, (dy / far) * top, dt, top, 1.35);
    }
  }

  /* ---------- o desenho ---------- */
  private drawn(n: Guest): Prop {
    const { t, voices } = this,
      { body: b, who, low } = n;
    return {
      base: b.y,
      draw: (x) => {
        person(x, who, b.x, b.y, {
          ...look(b),
          t: t + b.x,
          low: !!low,
          talking: Math.floor(t * 7) % 2 === 0 && voices.speaker === who,
        });
        if (n === this.hunter) this.blade(x, b);
      },
    };
  }
  /** a espada comprida dele, deitada no chão ao alcance da mão */
  private blade(x: Ctx, b: Walker): void {
    for (let i = 0; i < 40; i++) {
      const X = b.x + 14 + i * 0.86,
        Y = b.y + 3 - i * 0.34;
      R(x, '#140e12', X, Y - 1, 2, 5);
      R(x, i < 10 ? (i % 3 ? '#2a4a58' : '#d8c89c') : i < 12 ? '#e0b244' : '#4a1c1c', X, Y, 2, 3);
      if (i > 12) R(x, '#8a3a30', X, Y, 2, 1);
    }
  }

  protected draw(): void {
    const { t, player } = this,
      { cam } = player,
      seen = (X: number, Y: number, r: number) =>
        Math.abs(X - cam.x) < 400 + r && Math.abs(Y - cam.y) < 280 + r,
      more: Prop[] = [];
    for (const n of [...this.folk, this.hunter]) if (seen(n.body.x, n.body.y, 40)) more.push(this.drawn(n));
    for (const [who, X, Y, facing] of BATHERS)
      if (seen(X, Y, 40)) more.push({ base: Y, draw: (x) => bather(x, who, X, Y, t, facing) });
    this.scenery(
      {
        map: springsMap(),
        props: SPRINGS_PROPS,
        lights: SPRINGS_LIGHTS,
        gloom: GLOOM,
        snow: 0,
        ground: (x) => springsFloor(x, t, seen),
        air: (x) => {
          springsAir(x, t, GLOOM, seen);
          leaves(x, t, cam.x, cam.y);
        },
      },
      more,
    );
  }
}
