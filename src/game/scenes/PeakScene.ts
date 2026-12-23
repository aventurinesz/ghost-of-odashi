import { PAY } from '../../art/arsenal';
import { PEAK_NAME, SMITH_TALK, TASKS } from '../../art/smithScript';
import { audio } from '../../audio/AudioDirector';
import { snowFlower } from '../../pixel/highland';
import {
  BOAR_SPOTS,
  HERBS,
  MINE,
  PEAK_BACK,
  PEAK_HAMMERS,
  PEAK_LAND,
  PEAK_LIGHTS,
  PEAK_PROPS,
  PEAK_SOLID,
  PEAK_START,
  peakAir,
  peakMap,
} from '../../pixel/peak';
import { game } from '../../state/game';
import { tasks } from '../../state/tasks';
import { hurt, refill } from '../../state/vitals';
import { Boars } from '../boars';
import type { Spot } from '../blows';
import { Coins } from '../coins';
import { Horde } from '../horde';
import { wait, type Script } from '../stage';
import { footing, type Land } from '../terrain';
import { HighScene, bumps, hammersAt, type Item, type Offer } from './HighScene';

/** quantos javalis a chefe pede na primeira caçada */
const BOARS = 3;
const DAY = 0.12;
/** quantas criaturas ficam de pé ao mesmo tempo na mina */
const AT_ONCE = 2;
/** de onde elas saem, em volta do pátio */
const RIFTS: [number, number][] = [
  [754, 770],
  [836, 800],
  [776, 850],
  [828, 846],
];

/** A montanha dos caçadores: javalis, pedras altas, a mina do outro lado da fenda e as criaturas que a tomaram. */
export class PeakScene extends HighScene {
  protected readonly place = 'peak';
  private boars!: Boars;
  private horde!: Horde;
  private coins = new Coins();
  /** as criaturas já saíram do chão, e quantas já surgiram e já contaram como derrotadas */
  private ambush = false;
  private risen = 0;
  private counted = 0;
  private gap = 0;

  constructor() {
    super('peak');
  }

  init({ at }: { at?: { x: number; y: number } } = {}): void {
    const open = (x: number, y: number) => footing(PEAK_LAND, x, y).kind === 'land' && !this.blocked(x, y);
    this.boars = new Boars(
      BOAR_SPOTS,
      (x, y) => footing(PEAK_LAND, x, y).lv === 0 && open(x, y),
      (at) => {
        this.coins.drop(at, PAY.boar);
        this.hunted();
      },
    );
    this.horde = new Horde(open, (f) => this.coins.drop(f, PAY[f.kind]));
    this.coins = new Coins();
    this.calmDown();
    const { x, y } = at ?? PEAK_START;
    this.enter(x, y, 'up');
    this.player.swat = (s) => [...this.boars.struck(s), ...this.horde.struck(s)];
    this.player.targets = () => [...this.boars.standing, ...this.horde.standing];
    audio.mood('hunt');
    if (!at) this.tell(PEAK_NAME, 3);
    this.act(this.veil(0, 1));
  }

  protected land(): Land {
    return PEAK_LAND;
  }
  protected blocked(x: number, y: number): boolean {
    return bumps(PEAK_SOLID, x, y);
  }
  protected items(): readonly Item[] {
    return ITEMS;
  }
  protected offers(): Offer[] {
    return [];
  }
  protected override stir(): void {}

  /* ---------- a caçada ---------- */
  private hunted(): void {
    const { quest, count } = game.get();
    if (quest === 'hunt' && count < BOARS) {
      game.set({ count: count + 1 });
      if (count + 1 === BOARS) audio.success();
      else audio.pick();
      this.store();
    } else if (tasks.open('bounty') && !tasks.ready('bounty')) {
      if (tasks.advance('bounty')) audio.success();
      else audio.pick();
      this.store();
    }
  }

  /** apanhou; true quando não aguenta mais */
  private wound(n: number, from: Spot): void {
    const { player } = this,
      h = player.body;
    if (player.pain > 0 || this.staged) return;
    const far = Math.hypot(h.x - from.x, h.y - from.y) || 1;
    player.hit((h.x - from.x) / far, (h.y - from.y) / far);
    if (hurt(n)) this.act(this.fainted());
  }
  /** desmaia e acorda na entrada da trilha, com tudo calmo outra vez */
  private *fainted(): Script {
    const { player } = this;
    player.faint();
    yield* wait(0.45, (u) => (player.lying = { fall: u, shut: true }));
    player.jolt(3, 0.3);
    yield* wait(1.5);
    yield* this.veil(1, 1);
    player.lying = undefined;
    this.move(PEAK_START.x, PEAK_START.y - 20);
    player.body.facing = 'up';
    player.pain = 0;
    this.boars.reset();
    this.calmDown();
    audio.mood('hunt');
    refill();
    yield* wait(0.6);
    yield* this.veil(0, 1);
  }

  /* ---------- a mina ---------- */
  private calmDown(): void {
    this.horde.foes = [];
    this.horde.fallen = 0;
    this.ambush = false;
    this.risen = this.counted = 0;
    this.gap = 0;
  }
  private get hunting(): boolean {
    return tasks.open('beasts') && !tasks.ready('beasts');
  }
  private *surprise(): Script {
    this.player.jolt(4, 1.2);
    audio.boom(0.7);
    this.aim = { x: MINE.x, y: MINE.y };
    yield* this.voices.say(SMITH_TALK.mina);
    audio.mood('siege');
    this.ambush = true;
  }
  private *won(): Script {
    yield* wait(1);
    audio.mood('hunt');
    yield* this.voices.say(SMITH_TALK.minaFim);
    audio.success();
    this.store();
    this.calmDown();
  }
  /** uma nova sai do chão sempre que há lugar, até se completar a conta */
  private rifts(dt: number): void {
    const { horde } = this;
    while (this.counted < horde.fallen) {
      this.counted++;
      tasks.advance('beasts');
    }
    this.gap -= dt;
    const left = TASKS.beasts.total - (game.get().tasks.beasts ?? 0) - horde.hunters.length;
    if (left <= 0 || this.gap > 0 || horde.hunters.length >= AT_ONCE) return;
    const { x, y } = this.player.body,
      /* longe o bastante para dar tempo de reagir */
      spots = RIFTS.filter(([a, b]) => Math.hypot(a - x, b - y) > 38);
    const [X, Y] = spots[Math.floor(Math.random() * spots.length)]!;
    horde.spawn(this.risen % 3 === 2 ? 'oni' : 'imp', X, Y);
    this.risen++;
    this.gap = 0.8;
  }

  protected play(): void {
    const { player } = this,
      h = player.body;
    if (this.ambush && !this.hunting && !player.busy) return this.act(this.won());
    if (this.hunting && !this.ambush && !player.busy && Math.hypot(h.x - MINE.x, h.y - MINE.y) < 70)
      return this.act(this.surprise());
    if (h.y > PEAK_BACK && !player.busy) this.act(this.leave());
  }
  private *leave(): Script {
    yield* this.veil(1, 0.6);
    this.scene.start('smiths', { top: true });
    for (;;) yield;
  }

  protected override live(dt: number): void {
    const { player } = this;
    if (!player.lying) this.coins.update(dt, player.body);
    const safe = player.rolling || player.tier > 0 || player.pain > 0 || this.staged,
      wound = (n: number, from: Spot) => this.wound(n, from);
    /* durante um roteiro, ninguém ataca */
    if (this.staged && !player.lying) return;
    if (this.ambush && !this.staged) this.rifts(dt);
    this.boars.update(dt, player.lying ? { x: -999, y: -999 } : player.body, safe, wound);
    this.horde.awed = !!player.lying;
    this.horde.update(dt, player.body, safe, wound);
  }

  protected draw(): void {
    const { t, boars, horde, coins } = this;
    this.scenery(
      {
        map: peakMap(),
        props: PEAK_PROPS,
        lights: [...PEAK_LIGHTS, ...horde.lights()],
        gloom: DAY,
        snow: 110,
        ground: (x) => horde.ground(x),
        air: (x) => {
          peakAir(x, t);
          boars.over(x);
          horde.over(x);
          coins.over(x);
        },
      },
      [...boars.props(), ...horde.props(), ...coins.props()],
    );
  }
}
const ITEMS: Item[] = [
  ...hammersAt(PEAK_HAMMERS, 2),
  ...HERBS.map(([x, y], i): Item => ({ key: `item-herb-${i}`, task: 'herbs', x, y, draw: snowFlower })),
];
