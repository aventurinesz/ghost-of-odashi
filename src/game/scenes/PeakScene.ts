import { PAY } from '../../art/arsenal';
import { PEAK_NAME, SMITH_TALK, TASKS } from '../../art/smithScript';
import { cl, ss } from '../../art/util';
import { ASLEEP, HOW_TO, YURAI_TALK, type Port } from '../../art/yuraiScript';
import { audio } from '../../audio/AudioDirector';
import { glow } from '../../pixel/draw';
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
import { burst, healing, matsumai, type Spirit } from '../../pixel/matsumai';
import { game, type Origin } from '../../state/game';
import { toll } from '../../state/settings';
import { learn } from '../../state/stats';
import { tasks } from '../../state/tasks';
import { hurt, refill } from '../../state/vitals';
import { Boars } from '../boars';
import type { Spot } from '../blows';
import { Coins } from '../coins';
import { Horde } from '../horde';
import { wait, type Script } from '../stage';
import { footing, type Land } from '../terrain';
import { walk } from '../walk';
import { ask, mineFront } from '../warp';
import { Wisp } from '../wisp';
import { HighScene, bumps, hammersAt, type Item, type Offer } from './HighScene';

/** quantos javalis a chefe pede na primeira caçada */
const BOARS = 3;
const DAY = 0.12;
const NIGHT = 0.88;
/** por onde a luz leva, da entrada da trilha até o pátio da mina */
const TO_MINE: [number, number][] = [
  [450, 1160],
  [450, 1060],
  [430, 960],
  [425, 900],
  [400, 800],
  [660, 780],
  [726, 784],
  [768, 800],
];
/** experiência por se tornar caçador de Yurais */
const SWORN = 60;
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
  /** a noite do chamado: a luz que guia, a deusa, a energia que ela dá, os clarões, e se já se pode abrir o primeiro portal */
  private called = false;
  /** a mesma noite, também depois de voltar da vila natal */
  private night = false;
  private wisp: Wisp | undefined;
  private spirit: Spirit | undefined;
  private energy = { k: 0, bind: 0 };
  private blasts: { x: number; y: number; t: number; size: number }[] = [];
  private taught = false;

  constructor() {
    super('peak');
  }

  init({ at, warp }: { at?: { x: number; y: number }; warp?: Origin } = {}): void {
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
    this.called = game.get().quest === 'called';
    this.night = this.boars.asleep = this.called || game.get().quest === 'travel';
    this.taught = false;
    this.spirit = undefined;
    this.energy = { k: 0, bind: 0 };
    this.blasts = [];
    const { x, y } = warp ? mineFront() : (at ?? PEAK_START);
    this.enter(x, y, warp ? 'down' : 'up');
    this.wisp = this.called ? new Wisp(TO_MINE, { x, y }) : undefined;
    this.player.swat = (s) => [...this.boars.struck(s), ...this.horde.struck(s)];
    this.player.targets = this.player.foes = () => [...this.boars.standing, ...this.horde.standing];
    this.player.marks = () => [...this.boars.marks, ...this.horde.marks];
    this.tune(this.night ? 'dream' : 'hunt', warp);
    if (!at && !warp) this.tell(this.night ? ASLEEP : PEAK_NAME, this.night ? 5 : 3);
    this.act(warp ? this.appear(warp) : this.veil(0, 1));
  }
  /** de volta da vila natal, na mesma noite */
  private *appear(from: Origin): Script {
    yield* this.emerge(from);
    if (game.get().quest === 'travel') {
      yield* this.voices.say(YURAI_TALK.volta_mina);
      this.tell(HOW_TO, 6);
    }
    this.store();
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
  protected override barred(): string | undefined {
    return this.ambush ? 'Não dá para abrir um portal no meio de uma luta!' : undefined;
  }
  protected offers(): Offer[] {
    const { spirit } = this,
      { x, y } = this.player.body;
    if (!this.taught || !spirit) return [];
    return [
      /* em qualquer lugar; de perto dela, a conversa vem primeiro */
      { x, y: y + 32, reach: 60, label: 'Abrir o portal', act: () => this.choose() },
      {
        x: spirit.x,
        y: spirit.y,
        reach: 44,
        label: 'Conversar: Matsumai',
        act: () => this.voices.say(YURAI_TALK.espera),
      },
    ];
  }

  /* ---------- o chamado de Matsumai ---------- */
  private flash(x: number, y: number, size: number): void {
    this.blasts.push({ x, y, t: 0, size });
  }
  private *meeting(): Script {
    const { player, voices } = this,
      h = player.body,
      T = YURAI_TALK;
    game.set({ captionOn: false });
    this.aim = { x: MINE.x - 2, y: MINE.y - 14 };
    yield* this.lead(814, 806, 62);
    h.facing = 'left';
    yield* wait(0.5);
    yield* voices.say(T.encontro);

    /* a chama vira a deusa */
    const g: Spirit = (this.spirit = { x: 766, y: 802, here: 0, cast: false });
    this.wisp = undefined;
    audio.mood('spirit');
    audio.arrive();
    this.flash(g.x, g.y - 34, 1.2);
    player.jolt(3, 0.5);
    yield* wait(2.4, (u) => (g.here = ss(0, 1, u)));
    yield* wait(0.3);
    yield* voices.say(T.feliz);
    yield* voices.say(T.yurais);
    yield* voices.say(T.poder);

    /* a energia corre para o braço, que responde */
    g.cast = true;
    yield* wait(0.5);
    audio.mend();
    yield* wait(1.4, (u) => (this.energy.k = cl(u * 2)));
    yield* wait(1.8, (u) => {
      this.energy.bind = ss(0, 1, u);
      /* o que ela ensina, ela perde */
      g.weak = 0.4 * u;
    });
    audio.awaken();
    player.jolt(6, 0.8);
    this.flash(h.x, h.y - 22, 1.5);
    yield* wait(0.9, (u) => (this.energy.k = 1 - u));
    this.energy = { k: 0, bind: 0 };
    g.cast = false;
    yield* wait(0.4);
    yield* voices.say(T.portal);
    yield* voices.say(T.cacador);
    learn(SWORN);
    audio.success();
    yield* wait(0.7);

    yield* voices.say(T.adeus);
    this.taught = true;
  }
  /** abre a escolha do destino */
  private *choose(): Script {
    ask('peak');
  }
  /** o primeiro portal: de todos os lugares, casa */
  protected override *depart(to: Port): Script {
    if (!this.called) return yield* super.depart(to);
    const { spirit } = this;
    yield* this.voices.say(YURAI_TALK.casa);
    if (spirit) this.face(spirit.x, spirit.y);
    yield* wait(0.8, (u) => {
      if (spirit) spirit.here = 1 - u;
    });
    this.spirit = undefined;
    game.set({ quest: 'mourn' });
    yield* super.depart('ruins');
  }
  private *stay(): Script {
    yield* this.voices.say(YURAI_TALK.chamado);
    yield* this.lead(this.player.body.x, PEAK_BACK - 40, 80);
  }
  protected override stir(dt: number): void {
    this.wisp?.update(dt, this.player.body);
    this.blasts = this.blasts.filter((b) => (b.t += dt) < 1.4);
  }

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
    if (player.pain > 0 || this.staged || player.arts.guard(from)) return;
    const far = Math.hypot(h.x - from.x, h.y - from.y) || 1;
    player.hit((h.x - from.x) / far, (h.y - from.y) / far);
    if (hurt(toll(n))) this.act(this.collapse(this.fainted()));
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
    if (this.called) {
      if (player.busy) return;
      if (h.y > PEAK_BACK) return this.act(this.stay());
      if (this.taught && walk.wants('portal')) return this.act(this.choose());
      if (!this.spirit && Math.hypot(h.x - MINE.x, h.y - MINE.y) < 58) this.act(this.meeting());
      return;
    }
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
    const { t, boars, horde, coins, night, wisp, spirit, energy } = this,
      h = this.player.body,
      lights = [...PEAK_LIGHTS, ...horde.lights()];
    if (wisp) lights.push(wisp.light());
    if (spirit) lights.push([spirit.x + 10, spirit.y - 24, 130, 0.9 * spirit.here]);
    if (night) for (const b of boars.all) lights.push([b.x, b.y - 10, 44, 0.42]);
    this.scenery(
      {
        map: peakMap(),
        props: PEAK_PROPS,
        lights,
        gloom: night ? NIGHT : DAY,
        snow: night ? 50 : 110,
        ground: (x) => horde.ground(x),
        air: (x) => {
          peakAir(x, t);
          boars.over(x);
          horde.over(x);
          coins.over(x);
          wisp?.draw(x, t);
          if (spirit) {
            glow(x, spirit.x + 18, spirit.y - 6, 120, '60,130,230', 0.34 * spirit.here);
            matsumai(x, spirit, t, Math.floor(t * 7) % 2 === 0 && this.voices.speaker === 'matsumai');
            healing(x, { x: spirit.x + 19, y: spirit.y - 48 }, h, energy.k, energy.bind, t);
          }
          for (const b of this.blasts) burst(x, b.x, b.y, b.t / 1.4, b.size);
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
