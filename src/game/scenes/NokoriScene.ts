import { NOKORI_MOTTO, NOKORI_NAME, NOKORI_TALK } from '../../art/nokoriScript';
import { audio } from '../../audio/AudioDirector';
import { mood, showView, type View } from '../../pixel/draw';
import type { Prop } from '../../pixel/house';
import {
  NOKORI_LAND,
  NOKORI_LIGHTS,
  NOKORI_PROPS,
  NOKORI_SOLID,
  NOKORI_START,
  RELICS,
  nokoriAir,
  nokoriMap,
  nokoriSky,
  scar,
  type Relic,
} from '../../pixel/nokori';
import { person } from '../../pixel/people';
import { leafBurst } from '../../pixel/windblade';
import { NOKORI_CAMP, relicKey, relicsLeft, type Origin } from '../../state/game';
import { saveAt } from '../../state/save';
import type { Spot } from '../blows';
import { wait, type Script } from '../stage';
import type { Land } from '../terrain';
import { look, walker, type Walker } from '../walker';
import { warmFirst } from '../warm';
import { HighScene, bumps, type Item, type Offer } from './HighScene';

/** já esteve aqui: nome guardado no jogo salvo */
const SEEN = 'nokori-seen';
const LABELS: Record<Relic, string> = {
  sino: 'Olhar o sino',
  barco: 'Olhar o barco',
  pedra: 'Olhar a pedra',
};
/** onde quem joga para, para olhar cada coisa */
const VIEW: Record<Relic, Spot> = {
  sino: { x: 214, y: 340 },
  barco: { x: 540, y: 378 },
  pedra: { x: 600, y: 198 },
};
/** até onde a tela se enche de ar, em pontos */
const AIR = { w: 760, h: 460 };

/** A Dimensão Nokori: por enquanto, um pedaço de terra com ruínas, solto no céu. */
export class NokoriScene extends HighScene {
  protected readonly place = 'nokori';
  /** Arashi, quando aparece para conversar */
  private friend: Walker | undefined;
  private bursts: (Spot & { t: number })[] = [];

  constructor() {
    super('nokori');
  }

  init({ at, warp }: { at?: Spot; warp?: Origin } = {}): void {
    this.friend = undefined;
    this.bursts = [];
    const spot = at ?? NOKORI_START;
    this.enter(spot.x, spot.y, warp ? 'down' : 'up');
    warmFirst('springs');
    this.tune('nokori', warp);
    this.act(this.appear(warp));
  }
  private *appear(from: Origin | undefined): Script {
    if (from) yield* this.emerge(from);
    else yield* this.veil(0, 1.1);
    this.store();
    if (!this.met(SEEN)) yield* this.arrival();
  }
  /** os dois olham em volta */
  private *arrival(): Script {
    const h = this.player.body,
      T = NOKORI_TALK.chegada;
    this.aim = { x: h.x + 10, y: h.y - 20 };
    yield* this.joined();
    this.face(h.x, h.y - 40);
    yield* wait(0.5);
    /* a câmera sobe para mostrar o céu e as ruínas */
    this.aim = { x: 380, y: 250 };
    this.tell(NOKORI_NAME, 4.4);
    yield* wait(3);
    yield* this.voices.say(T.slice(0, 2));
    this.tell(NOKORI_MOTTO, 4);
    yield* this.voices.say(T.slice(2));
    this.meet(SEEN);
    this.aim = undefined;
    yield* this.gone();
    this.store();
  }
  /** Arashi chega ao lado, em folhas */
  private *joined(): Script {
    const h = this.player.body,
      s = !this.blocked(h.x + 32, h.y) && NOKORI_LAND.ground(h.x + 32, h.y) === 'land' ? 1 : -1;
    this.friend = walker(h.x + s * 32, h.y + 2, s > 0 ? 'left' : 'right');
    this.bursts.push({ x: this.friend.x, y: this.friend.y, t: 0 });
    audio.leaves();
    yield* wait(0.6);
  }
  private *gone(): Script {
    if (this.friend) this.bursts.push({ x: this.friend.x, y: this.friend.y, t: 0 });
    this.friend = undefined;
    audio.leaves();
    yield* wait(0.4);
  }

  /** olha de perto uma das coisas que restaram */
  private *examine(id: Relic): Script {
    const { x, y } = RELICS[id],
      to = VIEW[id];
    yield* this.lead(to.x, to.y, 70);
    this.face(x, y - 30);
    this.aim = { x, y: y - 16 };
    if (id === 'sino') audio.chime(2, true);
    yield* this.joined();
    yield* this.voices.say(NOKORI_TALK[id]);
    const before = relicsLeft().length;
    this.meet(relicKey(id));
    if (before && !relicsLeft().length) {
      audio.growl(true);
      this.player.jolt(3, 1.4);
      yield* wait(1.2);
      yield* this.voices.say(NOKORI_TALK.fim);
      this.tell('Continua...', 5);
    }
    this.aim = undefined;
    yield* this.gone();
    this.store();
  }
  /** abre de novo a passagem para o vale */
  private *home(): Script {
    const { player } = this;
    yield* this.lead(NOKORI_START.x, NOKORI_START.y + 8, 70);
    this.aim = { x: NOKORI_START.x, y: NOKORI_START.y - 30 };
    yield* this.warp.depart(player, 'springs', (a, b, v) => this.lead(a, b, v));
    saveAt('springs', NOKORI_CAMP);
    this.scene.start('springs', { at: NOKORI_CAMP, warp: 'nokori' });
    for (;;) yield;
  }

  protected override barred(): string {
    return 'Aqui, a luz só alcança a passagem por onde você veio.';
  }
  protected land(): Land {
    return NOKORI_LAND;
  }
  protected blocked(x: number, y: number): boolean {
    return bumps(NOKORI_SOLID, x, y);
  }
  protected items(): readonly Item[] {
    return [];
  }
  protected offers(): Offer[] {
    return [
      { ...NOKORI_START, reach: 34, label: 'Voltar para o vale', act: () => this.home() },
      ...(Object.keys(RELICS) as Relic[]).map((id) => ({
        ...VIEW[id],
        reach: 44,
        label: LABELS[id],
        act: () => this.examine(id),
      })),
    ];
  }
  protected play(): void {}
  protected stir(dt: number): void {
    this.bursts = this.bursts.filter((b) => (b.t += dt / 0.55) < 1);
  }

  protected draw(): void {
    const { t, player, friend, voices } = this,
      { cam } = player,
      more: Prop[] = [
        { base: NOKORI_START.y - 12, draw: (x) => scar(x, NOKORI_START.x, NOKORI_START.y - 12, t) },
      ];
    if (friend)
      more.push({
        base: friend.y,
        draw: (x) =>
          person(x, 'veteran', friend.x, friend.y, {
            ...look(friend),
            t,
            weapon: 'katana',
            talking: Math.floor(t * 7) % 2 === 0 && voices.speaker === 'veteran',
          }),
      });
    this.scenery(
      {
        map: nokoriMap(),
        props: NOKORI_PROPS,
        lights: NOKORI_LIGHTS,
        gloom: 0.3,
        snow: 0,
        sky: (v, ox, oy) => nokoriSky(v, t, ox, oy),
        air: (x) => {
          nokoriAir(x, t, cam.x - AIR.w / 2, cam.y - AIR.h / 2, AIR.w, AIR.h);
          for (const b of this.bursts) leafBurst(x, b.x, b.y, b.t);
        },
      },
      more,
    );
  }
  protected override close(v: View): void {
    mood(v, '14,4,36', 0.5, '#e2d8ff');
    showView(v.scale, true);
  }
}
