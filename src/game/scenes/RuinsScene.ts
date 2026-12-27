import { AREA_NAMES } from '../../art/places';
import { FALLEN_TALK, RUINS_LABEL, RUINS_TALK } from '../../art/ruinsScript';
import { HOW_TO, type Port } from '../../art/yuraiScript';
import { audio } from '../../audio/AudioDirector';
import { mood, showView, type View } from '../../pixel/draw';
import { villageFlow } from '../../pixel/village';
import {
  RUINS_LAND,
  RUINS_LIGHTS,
  RUINS_PROPS,
  RUINS_SOLID,
  RUINS_START,
  TRACES,
  ruinsAir,
  ruinsMap,
  wounds,
  type Trace,
} from '../../pixel/ruins';
import { HOME_GONE, game, traceKey, tracesLeft, type Origin } from '../../state/game';
import { saveAt } from '../../state/save';
import type { Spot } from '../blows';
import { wait, type Script } from '../stage';
import type { Land } from '../terrain';
import { walk } from '../walk';
import { ask, mineFront } from '../warp';
import { warmFirst } from '../warm';
import { HighScene, bumps, type Item, type Offer } from './HighScene';

/** já esteve aqui: nome guardado no jogo salvo */
const SEEN = 'ruins-seen';
/** a noite nunca foi embora daqui */
const GLOOM = 0.62;
/** até onde a tela se enche de ar, em pontos */
const AIR = { w: 760, h: 460 };
/** para onde olhar em cada lugar */
const LOOK: Record<Trace, Spot> = {
  casa: { x: 218, y: 250 },
  anciao: { x: 592, y: 548 },
  bosque: { x: 636, y: 976 },
};
/** quem se pode olhar de perto, além do Ancião */
const FACES: [keyof typeof FALLEN_TALK, number, number][] = [
  ['hostess', 808, 366],
  ['farmer', 426, 696],
  ['couple', 930, 580],
  ['merchant', 756, 760],
];

/** A vila natal depois do ataque: procurar a mãe, e não encontrar nada. */
export class RuinsScene extends HighScene {
  protected readonly place = 'ruins';

  constructor() {
    super('ruins');
  }

  init({ at, warp }: { at?: Spot; warp?: Origin } = {}): void {
    const spot = warp ? RUINS_START : (at ?? RUINS_START);
    this.enter(spot.x, spot.y, warp ? 'down' : 'up');
    warmFirst('peak');
    this.tune('ruins', warp);
    this.act(this.appear(warp));
  }
  private *appear(from: Origin | undefined): Script {
    if (from) yield* this.emerge(from);
    else yield* this.veil(0, 1.2);
    this.store();
    if (!this.met(SEEN)) yield* this.arrival();
  }
  private *arrival(): Script {
    const h = this.player.body;
    yield* wait(0.5);
    this.face(h.x, h.y - 40);
    this.tell(AREA_NAMES.ruins, 4);
    /* a câmera sobe até a praça, e volta */
    this.aim = { x: 620, y: 540 };
    yield* wait(3.6);
    yield* this.voices.say(RUINS_TALK.chegada.slice(0, 2));
    this.aim = undefined;
    yield* wait(1);
    yield* this.voices.say(RUINS_TALK.chegada.slice(2, 3));
    yield* wait(1.8);
    yield* this.voices.say(RUINS_TALK.chegada.slice(3));
    this.meet(SEEN);
    this.store();
  }

  private *examine(id: Trace): Script {
    const { player } = this,
      { x, y } = TRACES[id];
    yield* this.lead(x, y, 58);
    this.face(LOOK[id].x, LOOK[id].y);
    this.aim = { x: (x + LOOK[id].x) / 2, y: (y + LOOK[id].y) / 2 };
    yield* wait(0.8);
    if (id === 'anciao') player.low = true;
    yield* this.voices.say(RUINS_TALK[id]);
    yield* wait(0.5);
    player.low = false;
    const before = tracesLeft().length;
    this.meet(traceKey(id));
    this.store();
    if (before && !tracesLeft().length) yield* this.nothing();
    this.aim = undefined;
  }
  /** olhou tudo: dela, não ficou nada */
  private *nothing(): Script {
    const { player } = this;
    yield* wait(0.9);
    player.low = true;
    this.aim = { x: player.body.x, y: player.body.y - 16 };
    yield* wait(1.4);
    yield* this.voices.say(RUINS_TALK.fim);
    yield* wait(0.8);
    player.low = false;
    yield* wait(0.5);
    this.meet(HOME_GONE);
    if (game.get().quest === 'mourn') {
      game.set({ quest: 'travel' });
      this.tell(HOW_TO, 6);
      this.store();
      /* para onde ir agora */
      ask('ruins');
    }
    this.store();
  }
  private *mourn(who: keyof typeof FALLEN_TALK, x: number, y: number): Script {
    this.face(x, y);
    yield* this.voices.say(FALLEN_TALK[who]);
  }
  /** na primeira noite, a volta é para a frente da mina, de onde se saiu */
  protected override *depart(to: Port): Script {
    if (to !== 'smiths' || game.get().quest !== 'travel') return yield* super.depart(to);
    const { x, y } = this.player.body;
    this.aim = { x, y: y - 40 };
    yield* this.warp.depart(this.player, to, (a, b, v) => this.lead(a, b, v), undefined, 'peak');
    saveAt('peak', mineFront());
    this.scene.start('peak', { warp: 'ruins' });
    for (;;) yield;
  }

  protected land(): Land {
    return RUINS_LAND;
  }
  protected blocked(x: number, y: number): boolean {
    return bumps(RUINS_SOLID, x, y);
  }
  protected items(): readonly Item[] {
    return [];
  }
  protected offers(): Offer[] {
    return [
      ...(Object.keys(TRACES) as Trace[]).map((id) => ({
        ...TRACES[id],
        reach: id === 'bosque' ? 34 : 40,
        label: RUINS_LABEL[id],
        act: () => this.examine(id),
      })),
      ...FACES.map(([who, x, y]) => ({
        x,
        y,
        reach: 34,
        label: 'Olhar de perto',
        act: () => this.mourn(who, x, y - 14),
      })),
    ];
  }
  protected play(): void {
    /* antes de procurar em todo lugar, não há para onde ir */
    if (walk.wants('portal') && game.get().quest === 'mourn') {
      walk.done('portal');
      audio.tired();
      this.tell('Ainda não. Eu preciso procurar por ela.', 2.6);
    }
  }
  protected stir(): void {}

  protected draw(): void {
    const { t, player } = this,
      { cam } = player,
      ox = cam.x - AIR.w / 2,
      oy = cam.y - AIR.h / 2;
    this.scenery(
      {
        map: ruinsMap(),
        props: RUINS_PROPS,
        lights: RUINS_LIGHTS,
        gloom: GLOOM,
        snow: 0,
        ground: (x) => {
          x.save();
          x.globalAlpha = 0.25;
          villageFlow(x, t * 0.5, oy, AIR.h);
          x.restore();
          wounds(x, t, ox, oy, AIR.w, AIR.h);
        },
        air: (x) => ruinsAir(x, t, ox, oy, AIR.w, AIR.h),
      },
      [],
    );
  }
  protected override close(v: View): void {
    mood(v, '26,4,16', 0.56, '#eadfe4');
    showView(v.scale, true);
  }
}
