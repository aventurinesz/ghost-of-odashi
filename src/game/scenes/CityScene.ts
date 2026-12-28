import { PAY } from '../../art/arsenal';
import { CASTLE_TALK, DOORS } from '../../art/castleScript';
import {
  EMBER_WON,
  CITY_FOLK,
  CITY_NAME,
  CITY_TALK,
  CITY_TASKS,
  HUNTS,
  type CityId,
  type HuntId,
} from '../../art/cityScript';
import { cl, sin, ss, type Ctx } from '../../art/util';
import { audio } from '../../audio/AudioDirector';
import {
  CARPET,
  CASTLE,
  CITY_BACK,
  CITY_LAND,
  CITY_LIGHTS,
  CITY_PROPS,
  CITY_SOLID,
  HAUNTS,
  SOUL_LAMPS,
  THORNS,
  cityAir,
  cityFloor,
  cityMap,
  type Haunt,
} from '../../pixel/city';
import { HALL_DOOR } from '../../pixel/castle';
import { SPRINGS_START } from '../../pixel/springs';
import { smallBowl, soul, soulLamp, spear, thorns, thornsAir } from '../../pixel/cityBits';
import { R, glow } from '../../pixel/draw';
import { burst } from '../../pixel/matsumai';
import { bequest } from '../../pixel/overlord';
import type { Prop } from '../../pixel/house';
import type { Light } from '../../pixel/night';
import { person, type Facing, type Who } from '../../pixel/people';
import { EMBER, feared, game, since, type Origin } from '../../state/game';
import { saveAt } from '../../state/save';
import { tasks } from '../../state/tasks';
import { toll } from '../../state/settings';
import { hurt, refill } from '../../state/vitals';
import { caught, damageOf, type Spot, type Swing } from '../blows';
import { Coins } from '../coins';
import { Duet } from '../duet';
import { Horde, type Foe } from '../horde';
import { Overlord } from '../overlord';
import { stroll, wait, type Script } from '../stage';
import { footing, type Land } from '../terrain';
import { blocks, look, steer, walker, type Walker } from '../walker';
import type { Mark } from '../cursor';
import { warmFirst } from '../warm';
import { landing } from '../warp';
import { HighScene, bumps, type Item, type Offer } from './HighScene';

/** quanto escurece: de dia, e enquanto há uma caçada */
const DAY = 0.08;
const NIGHT = 0.78;
/** velocidade com que a noite cai e com que amanhece */
const FALL = 0.075;
/** a que distância do meio do lugar os Yurais percebem quem chega, e a que distância desistem */
const SENSE = 100;
const FLEE = 430;
/** quantos ficam de pé ao mesmo tempo, e a cada quantos vem um grande */
const PACK: Record<HuntId, { once: number; big: number }> = {
  graves: { once: 2, big: 3 },
  docks: { once: 3, big: 3 },
  giant: { once: 1, big: 9 },
  patrol: { once: 2, big: 3 },
};
/** onde se caça em cada missão */
const WHERE: Record<HuntId, readonly Haunt[]> = {
  graves: ['graves'],
  docks: ['docks'],
  giant: ['burnt'],
  patrol: ['graves', 'docks', 'burnt'],
};
/** o chefe já caiu, mas a conversa com ele ainda não acabou: nome guardado no jogo salvo */
const FALLEN = 'overlord-fallen';
/** força das raízes vermelhas */
const ROOT = 60;
/** segundos que um espírito leva para entrar no braço de luz */
const CAPTURE = 1.1;
/** de que distância o carteiro vem, e o passo dele */
const ERRAND = 230;
const HURRY = 104;

type Post = 'Ponte' | 'Portao' | 'Cais';
interface Citizen {
  who: Who;
  body: Walker;
  rest: Facing;
  reach: number;
  /** o guarda que espera uma tigela */
  post?: Post;
  /** pontos por onde anda, em volta */
  route?: readonly [number, number][];
  leg: number;
  pause: number;
  low?: boolean;
  /** foi para casa: à noite, só ficam a guarda e quem tem nome */
  gone?: boolean;
  /** está sendo levado por um roteiro */
  led?: boolean;
}
const citizen = (who: Who, x: number, y: number, rest: Facing, more: Partial<Citizen> = {}): Citizen => ({
  who,
  body: walker(x, y, rest),
  rest,
  reach: 40,
  leg: 0,
  pause: 0,
  ...more,
});
/** vai e volta entre os pontos, ou dá a volta por eles */
const strolling = (who: Who, ...route: [number, number][]): Citizen =>
  citizen(who, route[0]![0], route[0]![1], 'down', { route });
const isNamed = (who: Who): who is CityId => who in CITY_FOLK;

const crowd = (): Citizen[] => [
  citizen('captain', 1100, 694, 'down'),
  citizen('monk', 500, 676, 'down'),
  citizen('cook', 741, 1164, 'down', { reach: 64 }),
  citizen('bard', CARPET.x + 46, CARPET.y + 23, 'down', { low: true, reach: 46 }),
  citizen('gardener', 1424, 772, 'down'),
  citizen('guard', 838, 430, 'down', { post: 'Ponte' }),
  citizen('guard', 922, 430, 'down'),
  citizen('guard', 838, 1662, 'down', { post: 'Portao' }),
  citizen('guard', 922, 1662, 'down'),
  citizen('guard', 1362, 1062, 'down', { post: 'Cais' }),
  strolling('guard', [908, 500], [908, 900], [908, 1100], [908, 1600], [908, 1100], [908, 900]),
  /* quem só passa */
  strolling('lady', [110, 990], [430, 990], [720, 990], [430, 990]),
  strolling('merchant', [100, 1246], [420, 1246], [800, 1246], [1170, 1246], [800, 1246], [420, 1246]),
  strolling('carpenter', [90, 1486], [600, 1486], [1160, 1486], [600, 1486]),
  strolling('noble', [440, 780], [440, 1100], [440, 1400], [440, 1660], [440, 1400], [440, 1100]),
  strolling('sweeper', [390, 694], [452, 700], [390, 694], [382, 716]),
  strolling('kid', [812, 940], [820, 1022], [936, 1030], [958, 940], [900, 912]),
  strolling('neighbor', [1000, 994], [1180, 988], [1330, 988], [1600, 988], [1330, 988], [1180, 988]),
  strolling('striker', [1400, 1200], [1560, 1210], [1560, 1330], [1400, 1330]),
  citizen('merchant', 524, 1164, 'down'),
  citizen('hostess', 628, 1164, 'down'),
  citizen('weaver', 556, 1268, 'right'),
  citizen('farmer', 582, 1268, 'left'),
  citizen('lady', 1600, 530, 'right'),
  citizen('noble', 1626, 530, 'left'),
  citizen('carpenter', 1490, 1172, 'down'),
  citizen('neighbor', 170, 1666, 'down'),
  citizen('kid', 560, 1670, 'right'),
  citizen('kid', 584, 1672, 'left'),
];

/** o segundo alaúde, no carpete, e onde quem joga se senta */
const LUTE = { x: CARPET.x + 14, y: CARPET.y + 24 };

/** chão livre para os Yurais */
const open = (x: number, y: number): boolean =>
  footing(CITY_LAND, x, y).kind === 'land' && !bumps(CITY_SOLID, x, y);

/** A cidade do grande shogunato: o comandante e as caçadas aos Yurais, o monge, o cozinheiro, a musicista e a jardineira. */
export class CityScene extends HighScene {
  protected readonly place = 'city';
  private folk: Citizen[] = [];
  /** com quem se conversa agora */
  private partner: Citizen | undefined;
  private horde!: Horde;
  private boss: Overlord | undefined;
  /** o fogo dele a caminho do braço: força, e o clarão de quando chega */
  private gift = 0;
  private flare: (Spot & { t: number }) | undefined;
  private duet: Duet | undefined;
  private coins = new Coins();
  private gloom = DAY;
  /** de onde cada guarda assustado saiu */
  private posts = new Map<Citizen, Spot>();
  /** onde os Yurais estão atacando, quantos já surgiram ali e quanto falta para o próximo */
  private haunt: Haunt | undefined;
  private risen = 0;
  private gap = 0;
  /** os espíritos a caminho do braço de luz */
  private souls: { x: number; y: number; t: number }[] = [];
  private roots: { x: number; y: number; hp: number; flash: number; key: string }[] = [];

  constructor() {
    super('city');
  }

  init({ at, warp }: { at?: Spot; warp?: Origin } = {}): void {
    this.folk = crowd();
    this.posts.clear();
    this.partner = this.duet = undefined;
    this.horde = new Horde(open, (f) => this.fell(f));
    this.coins = new Coins();
    this.souls = [];
    this.calmDown();
    this.roots = THORNS.map(([x, y], i) => ({ x, y, hp: ROOT, flash: 0, key: `thorn-${i}` })).filter(
      (r) => !this.met(r.key),
    );
    /* na primeira vez, chega-se ainda de noite, e amanhece durante a conversa */
    this.gloom = this.hunt || game.get().quest === 'travel' ? NIGHT : DAY;
    const spot = at && !warp ? at : landing('city');
    /* quem volta das termas entra pelo portão sul */
    this.enter(spot.x, spot.y, spot.y > 1660 ? 'up' : 'down');
    this.player.swat = (s) => [...this.horde.struck(s), ...(this.boss?.struck(s) ?? []), ...this.uproot(s)];
    this.player.foes = () => [...this.horde.standing, ...(this.boss?.standing ?? [])];
    this.player.targets = () => [...this.player.foes(), ...(tasks.open('thorns') ? this.roots : [])];
    this.player.marks = () => [
      ...this.horde.marks,
      ...(this.boss?.marks ?? []),
      ...(tasks.open('thorns') ? this.roots.map((r): Mark => [r.x, r.y, 16, 26]) : []),
    ];
    if (this.invited) warmFirst('castle');
    if (since(game.get().quest, 'south')) warmFirst('springs');
    this.tune('city', warp);
    this.act(warp ? this.appear(warp) : this.veil(0, 1.1));
  }

  /** chega pelo portal; na primeira vez, olha para o castelo lá no alto */
  private *appear(from: Origin): Script {
    yield* this.emerge(from);
    if (game.get().quest !== 'travel') return;
    game.set({ quest: 'city' });
    this.player.body.facing = 'up';
    this.aim = { x: CASTLE.x, y: CASTLE.y - 30 };
    this.tell(CITY_NAME, 4);
    yield* wait(4.4);
    yield* this.voices.say(CITY_TALK.chegada.slice(0, 1));
    this.aim = undefined;
    yield* wait(1.2);
    this.player.body.facing = 'down';
    yield* this.voices.say(CITY_TALK.chegada.slice(1));
    this.store();
  }

  /* ---------- conversas e missões ---------- */
  private take(id: Exclude<Parameters<typeof tasks.accept>[0], undefined>): void {
    tasks.accept(id);
    audio.pick();
    this.store();
  }
  private *chat(n: Citizen): Script {
    const { x, y } = this.player.body,
      dx = x - n.body.x,
      dy = y - n.body.y;
    this.face(n.body.x, n.body.y);
    if (!n.low)
      n.body.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    this.partner = n;
    yield* this.speak(n);
    this.partner = undefined;
  }
  private *speak(n: Citizen): Script {
    const { voices } = this,
      T = CITY_TALK;
    switch (n.who) {
      case 'captain':
        return yield* this.orders();
      case 'monk':
        return yield* this.favor('lamps', T.monge, T.mongeEspera, T.mongeFim, T.mongeDepois);
      case 'cook':
        return yield* this.favor(
          'meals',
          T.cozinheiro,
          T.cozinheiroEspera,
          T.cozinheiroFim,
          T.cozinheiroDepois,
        );
      case 'bard':
        return yield* this.lesson();
      case 'gardener':
        return yield* this.favor(
          'thorns',
          T.jardineira,
          T.jardineiraEspera,
          T.jardineiraFim,
          T.jardineiraDepois,
        );
    }
    if (!this.hungry(n))
      return yield* voices.say(
        n.body.y < 500
          ? this.gateLine()
          : n.body.y > 1600 && since(game.get().quest, 'south')
            ? CASTLE_TALK.portaoSul
            : feared()
              ? T.guardaMedo
              : since(game.get().quest, 'nokori')
                ? T.guardaDepois
                : T.guarda,
      );
    /* a tigela que o cozinheiro mandou */
    this.meet(`meal-${n.post}`);
    audio.sip();
    yield* voices.say(T[`guarda${n.post!}`]);
    this.advance('meals');
  }
  private hungry(n: Citizen): boolean {
    return !!n.post && tasks.open('meals') && !this.met(`meal-${n.post}`);
  }
  /** uma missão de vizinho: pedir, esperar, agradecer e lembrar */
  private *favor(
    id: 'lamps' | 'meals' | 'thorns',
    ask: Parameters<typeof this.voices.say>[0],
    pending: typeof ask,
    thanks: typeof ask,
    after: typeof ask,
  ): Script {
    const { voices } = this;
    if (tasks.ready(id)) {
      yield* voices.say(thanks);
      return this.deliver(id);
    }
    if (tasks.over(id)) return yield* voices.say(after);
    if (tasks.open(id)) return yield* voices.say(pending);
    yield* voices.say(ask);
    this.take(id);
  }
  /** a canção para dois alaúdes: ela toca, quem joga repete */
  private *lesson(): Script {
    const { voices, player } = this,
      T = CITY_TALK;
    if (tasks.over('sheets')) return yield* voices.say(T.musicistaDepois);
    if (!tasks.asked('sheets')) {
      yield* voices.say(T.musicista);
      this.take('sheets');
    } else if (!tasks.ready('sheets')) yield* voices.say(T.musicistaEspera);
    if (!tasks.ready('sheets')) {
      const duet = (this.duet = new Duet());
      yield* this.lead(LUTE.x, LUTE.y + 14, 70);
      yield* this.lead(LUTE.x, LUTE.y, 50);
      player.body.facing = 'down';
      player.body.turn = 0;
      player.low = true;
      this.aim = { x: CARPET.x + 34, y: CARPET.y + 4 };
      audio.mood('calm');
      game.set({ song: { turn: false, lit: undefined, wrong: false } });
      yield* wait(0.5);
      while (game.get().song && !tasks.ready('sheets')) {
        yield* duet.part(game.get().tasks.sheets ?? 0);
        if (!game.get().song) break;
        tasks.advance('sheets');
        this.store();
        yield* wait(0.7);
      }
      if (game.get().song) yield* duet.whole();
      game.set({ song: undefined });
      yield* wait(0.6);
      player.low = false;
      this.duet = undefined;
      audio.mood('city');
      yield* this.lead(LUTE.x + 10, LUTE.y + 20, 60);
      if (!tasks.ready('sheets')) return;
      this.face(CARPET.x + 46, CARPET.y + 23);
    }
    yield* voices.say(T.musicistaFim);
    this.deliver('sheets');
  }
  /** mais uma parte de uma missão, com o aviso na tela */
  private advance(id: 'lamps' | 'meals' | 'thorns'): void {
    const all = tasks.advance(id),
      { total, back } = CITY_TASKS[id];
    audio.pick();
    this.tell(all ? back : `${game.get().tasks[id] ?? 0} de ${total}`, all ? 3.6 : 1.8);
    this.store();
  }

  /** o comandante: uma caçada depois da outra e, no fim, as rondas */
  private *orders(): Script {
    const { voices } = this,
      T = CITY_TALK,
      open = ([...HUNTS, 'patrol'] as HuntId[]).find((id) => tasks.open(id));
    if (!since(game.get().quest, 'yurai')) {
      yield* voices.say(T.comandante);
      game.set({ quest: 'yurai' });
      return this.take('graves');
    }
    if (open) {
      if (!tasks.ready(open)) return yield* voices.say(T[`${open}Espera`]);
      yield* voices.say(T[`${open}Fim`]);
      this.deliver(open);
      refill();
      /* logo depois, o carteiro do castelo chega: ver play */
      if (open === 'giant') yield* wait(3.2);
      return;
    }
    const next = HUNTS.find((id) => !tasks.over(id)) ?? 'patrol';
    yield* voices.say(next === 'graves' ? T.comandante.slice(-1) : T[next]);
    this.take(next);
  }

  /* ---------- o chamado do castelo ---------- */
  /** todas as caçadas entregues: o carteiro oficial traz a carta do shogun */
  private *courier(): Script {
    const h = this.player.body,
      /* vem pelo lado em que o caminho está livre */
      side = [
        [-1, 0],
        [1, 0],
        [0, 1],
        [0, -1],
      ].find((d) =>
        Array.from({ length: 12 }, (_, i) => (i + 1) * 20).every((r) =>
          open(h.x + d[0]! * r, h.y + d[1]! * r),
        ),
      ) ?? [-1, 0],
      from = { x: h.x + side[0]! * ERRAND, y: h.y + side[1]! * ERRAND },
      n = citizen('courier', from.x, from.y, 'down', { led: true });
    warmFirst('castle');
    this.folk.push(n);
    this.partner = n;
    yield* stroll(n.body, h.x + side[0]! * 32, h.y + side[1]! * 32, HURRY);
    this.face(n.body.x, n.body.y);
    yield* wait(0.3);
    yield* this.voices.say(CASTLE_TALK.carteiro);
    game.set({ quest: 'summoned' });
    audio.success();
    this.store();
    yield* stroll(n.body, from.x, from.y, HURRY);
    this.folk = this.folk.filter((o) => o !== n);
    this.partner = undefined;
  }
  /** o shogun espera por quem joga? */
  private get invited(): boolean {
    return ['summoned', 'report'].includes(game.get().quest);
  }
  private gateLine() {
    const { quest } = game.get();
    return this.invited
      ? CASTLE_TALK.portao
      : since(quest, 'woken')
        ? CASTLE_TALK.portaoDepois
        : CITY_TALK.castelo;
  }
  private *enterCastle(): Script {
    yield* this.voices.say(CASTLE_TALK.portao);
    this.tell(DOORS, 3);
    audio.door();
    yield* this.veil(1, 1.2);
    saveAt('castle', HALL_DOOR);
    this.scene.start('castle', {});
    for (;;) yield;
  }

  private *kindleLamp(i: number): Script {
    const [x, y] = SOUL_LAMPS[i]!;
    this.face(x, y);
    audio.mend();
    yield* wait(0.7);
    this.meet(`lamp-${i}`);
    audio.ignite();
    this.player.jolt(1.5, 0.2);
    yield* wait(0.5);
    this.advance('lamps');
  }

  /** golpes nas raízes vermelhas */
  private uproot(s: Swing): Spot[] {
    if (!tasks.open('thorns')) return [];
    return caught(s, this.roots).map((r) => {
      r.hp -= damageOf(s);
      r.flash = 0.1;
      this.horde.burst(r.x, r.y - 14, r.hp > 0 ? 8 : 22, 110);
      if (r.hp <= 0) {
        audio.dissolve();
        this.roots = this.roots.filter((o) => o !== r);
        this.meet(r.key);
        this.advance('thorns');
      }
      return { x: r.x, y: r.y - 14 };
    });
  }

  /* ---------- as caçadas ---------- */
  /** a caçada em andamento, até ser entregue ao comandante */
  private get hunt(): HuntId | undefined {
    return ([...HUNTS, 'patrol'] as HuntId[]).find((id) => tasks.open(id));
  }
  private calmDown(): void {
    this.horde.foes = [];
    this.boss = undefined;
    this.gift = 0;
    this.haunt = undefined;
    this.risen = 0;
    this.gap = 0;
  }
  private *surprise(id: HuntId, haunt: Haunt): Script {
    audio.boom(0.7);
    this.player.jolt(4, 1.2);
    const { x, y } = HAUNTS[haunt],
      h = this.player.body;
    this.aim = { x: (x + h.x) / 2, y: (y + h.y) / 2 };
    if (id === 'giant') {
      yield* wait(0.5);
      /* ao lado de quem chega, para não o cobrir */
      const near = h.x < x ? 78 : -78,
        spot = [near, -near].map((d) => ({ x: h.x + d, y: h.y + 12 })).find((p) => open(p.x, p.y)) ?? {
          x,
          y: y + (h.y < y ? 26 : -26),
        };
      const boss = (this.boss = new Overlord(spot.x, spot.y, this.horde, open, (power, time) =>
        this.player.jolt(power, time),
      ));
      /* o jogo foi fechado no meio da última conversa: ela recomeça */
      if (this.met(FALLEN)) return yield* this.legacy(boss);
      audio.mood('siege');
      this.watch(boss);
      yield* wait(1.9);
      yield* this.voices.say(this.met('overlord-met') ? CITY_TALK.chefeVolta : CITY_TALK.chefeSurge);
      this.meet('overlord-met');
    } else {
      yield* this.voices.say(CITY_TALK.surgem);
      audio.mood('siege');
    }
    this.haunt = haunt;
  }
  /** um Yurai caiu: o espírito dele voa para o braço, e as moedas ficam */
  private fell(f: Foe): void {
    const id = this.hunt;
    this.coins.drop(f, PAY[f.kind]);
    this.souls.push({ x: f.x, y: f.y - 20, t: 0 });
    if (!id || id === 'giant') return;
    tasks.advance(id);
    this.store();
  }
  /** os que sobraram somem com o último */
  private scattered(): void {
    for (const f of this.horde.hunters) this.horde.burst(f.x, f.y - 16, 14, 90);
    this.horde.foes = this.horde.foes.filter((f) => f.state === 'melt');
  }
  private *won(): Script {
    this.scattered();
    yield* wait(1.8);
    this.calmDown();
    audio.mood('city');
    yield* this.voices.say(CITY_TALK.acabou);
    audio.success();
    this.store();
  }
  private watch(boss: Overlord): void {
    const h = this.player.body;
    this.aim = { x: (boss.x + h.x) / 2, y: (boss.y + h.y) / 2 - 34 };
    this.face(boss.x, boss.y);
  }
  /** a primeira fase acabou: a armadura se parte, e o fogo toma conta dele */
  private *enraged(boss: Overlord): Script {
    const first = !this.met('overlord-torn');
    this.watch(boss);
    this.player.jolt(4, 0.7);
    audio.boom(0.7);
    yield* wait(0.9);
    if (first) yield* this.voices.say(CITY_TALK.chefeParte);
    boss.roaring = true;
    audio.roar(1);
    this.player.jolt(7, 1.6);
    yield* wait(0.5);
    boss.rage();
    audio.crash();
    audio.mood('overlord');
    yield* wait(1.2);
    boss.roaring = false;
    if (first) yield* this.voices.say(CITY_TALK.chefeFogo);
    this.meet('overlord-torn');
  }
  /** derrotado: ele conta o que sabe, e o fogo dele passa para o braço de luz */
  private *legacy(boss: Overlord): Script {
    const { player } = this,
      h = player.body;
    this.scattered();
    this.watch(boss);
    player.jolt(6, 0.9);
    this.meet(FALLEN);
    this.store();
    yield* wait(1);
    boss.kneel();
    audio.mood('grove');
    yield* wait(1.6);
    yield* this.voices.say(CITY_TALK.chefeCai);
    audio.mend();
    yield* wait(1.4, (u) => {
      player.casting = ss(0, 0.6, u);
      this.gift = u;
    });
    yield* this.voices.say(CITY_TALK.chefeAdeus);
    audio.dissolve();
    yield* wait(2.6, (u) => (boss.melt = 0.001 + 0.998 * u));
    this.boss = undefined;
    yield* wait(0.5, (u) => (this.gift = 1 - u));
    this.flare = { x: h.x, y: h.y - 24, t: 0 };
    this.coins.drop(boss, PAY.overlord);
    this.meet(EMBER);
    tasks.advance('giant');
    this.store();
    audio.awaken();
    player.jolt(5, 0.8);
    this.tell(EMBER_WON, 5.5);
    yield* wait(1.4, (u) => (player.casting = 1 - ss(0.6, 1, u)));
    player.casting = undefined;
    this.calmDown();
    yield* wait(1);
    yield* this.voices.say(CITY_TALK.giganteFim);
    audio.mood('city');
    audio.success();
  }
  /** novos saem do chão sempre que há lugar, até se completar a conta */
  private rifts(dt: number, id: HuntId, haunt: Haunt): void {
    const { horde } = this,
      up = horde.hunters,
      { once, big } = PACK[id];
    this.gap -= dt;
    if (this.gap > 0) return;
    if (id === 'giant') {
      if (!this.boss?.calls()) return;
    } else if (CITY_TASKS[id].total - (game.get().tasks[id] ?? 0) <= up.length || up.length >= once) return;
    const { x, y } = this.player.body,
      { x: X, y: Y } = HAUNTS[haunt];
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2,
        r = 40 + Math.random() * 55,
        p = { x: X + Math.cos(a) * r, y: Y + Math.sin(a) * r * 0.75 };
      /* longe o bastante para dar tempo de reagir */
      if (Math.hypot(p.x - x, p.y - y) < 46) continue;
      if (!open(p.x, p.y)) continue;
      horde.spawn(this.risen % big === big - 1 ? 'oni' : 'imp', p.x, p.y);
      this.risen++;
      this.gap = 0.8;
      return;
    }
  }
  private wound(n: number, from: Spot): void {
    const { player } = this,
      h = player.body;
    if (player.pain > 0 || this.staged || player.arts.guard(from)) return;
    const far = Math.hypot(h.x - from.x, h.y - from.y) || 1;
    player.hit((h.x - from.x) / far, (h.y - from.y) / far);
    if (hurt(toll(n))) this.act(this.collapse(this.fainted()));
  }
  /** desmaia e acorda na praça; o que já foi derrotado continua contado */
  private *fainted(): Script {
    const { player } = this;
    player.faint();
    yield* wait(0.45, (u) => (player.lying = { fall: u, shut: true }));
    player.jolt(3, 0.3);
    yield* wait(1.5);
    yield* this.veil(1, 1);
    player.lying = undefined;
    const { x, y } = landing('city');
    this.move(x, y);
    player.body.facing = 'down';
    player.pain = 0;
    this.calmDown();
    audio.mood('city');
    refill();
    this.store();
    yield* wait(0.6);
    yield* this.veil(0, 1);
  }

  /* ---------- o que se pode fazer ---------- */
  protected land(): Land {
    return CITY_LAND;
  }
  protected blocked(x: number, y: number): boolean {
    return (
      bumps(CITY_SOLID, x, y) ||
      this.roots.some((r) => Math.abs(x - r.x) < 22 && y > r.y - 9 && y < r.y + 9) ||
      this.folk.some((n) => !n.gone && blocks(n.body, this.player.body, x, y))
    );
  }
  protected items(): readonly Item[] {
    return [];
  }
  protected override barred(): string | undefined {
    return this.haunt && 'Não dá para abrir um portal no meio de uma luta!';
  }
  protected offers(): Offer[] {
    const out: Offer[] = [];
    /* no meio de um ataque, ninguém para para conversar */
    if (this.haunt) return [];
    for (const n of this.folk) {
      if (!isNamed(n.who) || n.route || n.led) continue;
      out.push({
        x: n.body.x,
        y: n.body.y,
        reach: n.reach,
        label: this.hungry(n) ? 'Entregar o lámen' : `Conversar: ${CITY_FOLK[n.who]}`,
        act: () => this.chat(n),
      });
    }
    if (tasks.open('lamps'))
      SOUL_LAMPS.forEach(([x, y], i) => {
        if (!this.met(`lamp-${i}`))
          out.push({ x, y: y + 6, reach: 32, label: 'Acender a lanterna', act: () => this.kindleLamp(i) });
      });
    const { invited } = this;
    out.push({
      x: CASTLE.x,
      y: 350,
      reach: 34,
      label: invited ? 'Entrar no castelo' : 'Bater no portão',
      act: () => (invited ? this.enterCastle() : this.voices.say(this.gateLine())),
    });
    return out;
  }
  private *turnBack(): Script {
    if (since(game.get().quest, 'south')) return yield* this.goSouth();
    yield* this.voices.say(CITY_TALK.saida);
    yield* this.lead(880, 1690, 80);
  }

  /** a estrada das termas, depois do portão sul */
  private *goSouth(): Script {
    const h = this.player.body;
    yield* this.lead(880, Math.max(h.y, 1728), 90);
    this.aim = { x: 880, y: 1640 };
    const steps = this.lead(880, 1790, 90);
    for (let u = 0; u < 1;) {
      const dt = yield;
      steps.next(dt);
      u += dt / 0.8;
      this.dark = Math.min(1, u);
    }
    saveAt('springs', SPRINGS_START);
    this.scene.start('springs', {});
    for (;;) yield;
  }

  protected play(): void {
    const { player, hunt, haunt, boss } = this,
      h = player.body,
      /* perto do castelo, a câmera sobe para mostrá-lo */
      up = cl((560 - h.y) / 110) * cl((190 - Math.abs(h.x - CASTLE.x)) / 60);
    this.aim = up > 0 ? { x: h.x, y: h.y - 20 - up * 74 } : undefined;
    if (player.busy) return;
    if (haunt) {
      if (hunt && tasks.ready(hunt)) return this.act(this.won());
      if (boss?.spent) return this.act(boss.phase === 1 ? this.enraged(boss) : this.legacy(boss));
      const { x, y } = HAUNTS[haunt];
      /* fugiu: eles voltam para baixo do chão */
      if (Math.hypot(h.x - x, h.y - y) > FLEE) {
        this.calmDown();
        audio.mood('city');
      }
    } else if (game.get().quest === 'yurai' && HUNTS.every(tasks.over)) return this.act(this.courier());
    else if (hunt && !tasks.ready(hunt)) {
      const here = WHERE[hunt].find((k) => Math.hypot(h.x - HAUNTS[k].x, h.y - HAUNTS[k].y) < SENSE);
      if (here) return this.act(this.surprise(hunt, here));
    }
    if (h.y > CITY_BACK) this.act(this.turnBack());
  }

  /** com medo do braço, o guarda recua de quem chega perto, tremendo, e depois volta para o posto */
  private shies(n: Citizen, dt: number): boolean {
    const { body: b } = n,
      h = this.player.body,
      dx = b.x - h.x,
      dy = b.y - h.y,
      far = Math.hypot(dx, dy) || 1,
      home = this.posts.get(n),
      scared = feared() && !this.haunt && n !== this.partner && far < 62;
    if (!scared) {
      if (!home) return false;
      /* volta devagar */
      const back = Math.hypot(home.x - b.x, home.y - b.y);
      if (far < 84) return true;
      if (back < 2) {
        this.posts.delete(n);
        return false;
      }
      steer(b, ((home.x - b.x) / back) * 30, ((home.y - b.y) / back) * 30, dt, 40, 1.35);
      return true;
    }
    const from = home ?? { x: b.x, y: b.y };
    if (!home) this.posts.set(n, from);
    const X = b.x + (dx / far) * 34 * dt,
      Y = b.y + (dy / far) * 34 * dt;
    if (Math.hypot(X - from.x, Y - from.y) < 20 && !bumps(CITY_SOLID, X, Y)) {
      b.x = X;
      b.y = Y;
    }
    b.x += Math.sin(this.t * 46) * 0.35;
    b.vx = b.vy = 0;
    b.moving = false;
    b.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'left' : 'right') : dy > 0 ? 'up' : 'down';
    return true;
  }
  protected stir(dt: number): void {
    const goal = this.hunt ? NIGHT : DAY,
      late = this.gloom > 0.4,
      h = this.player.body;
    this.gloom += cl(goal - this.gloom, -dt * FALL, dt * FALL);
    this.duet?.update(dt);
    for (const r of this.roots) r.flash -= dt;
    this.souls = this.souls.filter((s) => {
      if ((s.t += dt) < CAPTURE) return true;
      audio.ready();
      return false;
    });
    for (const n of this.folk) {
      const { body: b, route } = n;
      if (n.led) continue;
      /* vão para casa, e voltam dela, longe dos olhos de quem joga */
      if (!isNamed(n.who) && !!n.gone !== late && Math.hypot(b.x - h.x, b.y - h.y) > 330) n.gone = late;
      if (n.gone) continue;
      if (n.who === 'guard' && this.shies(n, dt)) continue;
      if (!route) {
        steer(b, 0, 0, dt, 50, 1.35);
        if (n !== this.partner) b.facing = n.rest;
        continue;
      }
      const [X, Y] = route[n.leg]!,
        dx = X - b.x,
        dy = Y - b.y,
        far = Math.hypot(dx, dy),
        top = n.who === 'kid' ? 84 : n.who === 'guard' ? 42 : 48,
        /* espera quem estiver no caminho */
        stuck = Math.hypot(h.x - b.x, h.y - b.y) < 26 && (h.x - b.x) * dx + (h.y - b.y) * dy > 0;
      if (far < 5) {
        n.leg = (n.leg + 1) % route.length;
        n.pause = n.leg % 3 || n.who === 'kid' ? 0 : 2.2;
      }
      n.pause -= dt;
      if (n.pause > 0 || stuck || far < 5) steer(b, 0, 0, dt, top, 1.35);
      else steer(b, (dx / far) * top, (dy / far) * top, dt, top, 1.35);
    }
  }

  protected override live(dt: number): void {
    const { player, hunt, haunt, horde } = this;
    if (!player.lying) this.coins.update(dt, player.body);
    const safe = player.rolling || player.tier > 0 || player.pain > 0 || this.staged;
    /* durante um roteiro ninguém ataca; mas eles terminam de sair do chão ou de se desfazer */
    horde.awed = this.staged;
    if (haunt && hunt && !this.staged && !tasks.ready(hunt)) this.rifts(dt, hunt, haunt);
    const wound = (n: number, from: Spot) => this.wound(n, from);
    horde.update(dt, player.body, safe, wound);
    this.boss?.update(dt, player.body, safe, this.staged, wound);
    if (this.flare && (this.flare.t += dt / 1.3) >= 1) this.flare = undefined;
  }

  /* ---------- o desenho ---------- */
  private drawn(n: Citizen): Prop {
    const { t, voices } = this,
      { body: b, who, low, post } = n;
    return {
      base: b.y,
      draw: (x) => {
        person(x, who, b.x, b.y, {
          ...look(b),
          t: t + b.x,
          low: !!low,
          talking: Math.floor(t * 7) % 2 === 0 && this.partner === n && voices.speaker === who,
        });
        if (who === 'guard') spear(x, b);
        if (who === 'bard') this.lute(x, b.x, b.y);
        if (post && this.met(`meal-${post}`)) smallBowl(x, b.x, b.y - 24, t);
      },
    };
  }
  /** o instrumento no colo da musicista, com as cordas tremendo */
  private lute(x: Ctx, X: number, Y: number): void {
    const { t } = this;
    for (let i = 0; i < 26; i++) {
      const a = X - 9 + i,
        b = Y - 9 - i * 0.55;
      R(x, '#1a1014', a, b - 2, 2, 5);
      R(x, i % 5 ? '#7a3c20' : '#e8d8b4', a, b - 1, 2, 3);
    }
    R(x, '#1a1014', X - 13, Y - 14, 12, 12);
    R(x, '#a85c30', X - 12, Y - 13, 10, 10);
    R(x, '#e0a468', X - 12, Y - 13, 9, 3);
    R(x, '#3c1a10', X - 9, Y - 9, 4, 4);
    R(x, '#fff4d8', X - 11, Y - 8 + Math.round(sin(t * 22) * 0.6), 9, 1);
  }
  /** as notas que saem do instrumento */
  private notes(x: Ctx): void {
    const { t } = this;
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.28 + i / 5) % 1,
        X = Math.round(CARPET.x + 40 + sin(u * 5 + i * 2) * 10 + u * 12),
        Y = Math.round(CARPET.y - 14 - u * 44);
      x.globalAlpha = sin(u * Math.PI);
      const c = i % 2 ? '#ffd0dc' : '#ffe8a0';
      R(x, '#4a2040', X - 1, Y - 1, 5, 4);
      R(x, c, X, Y, 3, 2);
      R(x, c, X + 3, Y - 6, 1, 8);
      if (i % 2) R(x, c, X + 4, Y - 6, 2, 2);
    }
    x.globalAlpha = 1;
  }

  protected draw(): void {
    const { t, player, horde, boss, coins, gloom, roots } = this,
      h = player.body,
      { cam } = player,
      seen = (X: number, Y: number, r: number) =>
        Math.abs(X - cam.x) < 400 + r && Math.abs(Y - cam.y) < 280 + r,
      lit = SOUL_LAMPS.map((_, i) => this.met(`lamp-${i}`)),
      lights: Light[] = [...CITY_LIGHTS, ...horde.lights(), ...(boss?.lights() ?? [])],
      more: Prop[] = [...horde.props(), ...(boss?.props() ?? []), ...coins.props()];
    SOUL_LAMPS.forEach(([X, Y], i) => {
      if (lit[i]) lights.push([X, Y - 28, 84, 0.85]);
      if (seen(X, Y, 40)) more.push({ base: Y, draw: (x) => soulLamp(x, X, Y, t, lit[i]!) });
    });
    for (const r of roots) {
      lights.push([r.x, r.y - 10, 46, 0.6]);
      if (seen(r.x, r.y, 40))
        more.push({
          base: r.y,
          draw: (x) => thorns(x, r.x, r.y, t, Math.max(0, r.hp / ROOT), r.flash > 0),
        });
    }
    for (const n of this.folk) if (!n.gone && seen(n.body.x, n.body.y, 40)) more.push(this.drawn(n));
    if (seen(LUTE.x, LUTE.y, 40)) more.push({ base: LUTE.y + 1, draw: (x) => this.lute(x, LUTE.x, LUTE.y) });
    for (const s of this.souls) lights.push([s.x, s.y, 60, 0.7]);
    this.scenery(
      {
        map: cityMap(),
        props: CITY_PROPS,
        lights,
        gloom,
        snow: 0,
        petals: 26,
        ground: (x) => {
          cityFloor(x, t, seen);
          horde.ground(x);
          boss?.ground(x);
        },
        air: (x) => {
          cityAir(x, t, cl(gloom / NIGHT), seen);
          for (const r of roots) if (seen(r.x, r.y, 40)) thornsAir(x, r.x, r.y, t);
          SOUL_LAMPS.forEach(([X, Y], i) => {
            if (lit[i] && seen(X, Y, 50))
              glow(x, X, Y - 31, 44, '90,180,255', 0.4 + gloom * 0.4 + 0.05 * sin(t * 4 + i));
          });
          boss?.over(x);
          horde.over(x);
          const hand = { x: h.x - (h.facing === 'left' ? 20 : -20), y: h.y - 28 };
          if (this.gift)
            bequest(x, boss ? { x: boss.x + boss.s * 12, y: boss.y - 46 } : hand, hand, this.gift, t);
          if (this.flare) burst(x, this.flare.x, this.flare.y, this.flare.t);
          coins.over(x);
          if (seen(CARPET.x, CARPET.y, 80) && !this.duet) this.notes(x);
          this.duet?.draw(x, LUTE, { x: CARPET.x + 46, y: CARPET.y + 23 });
          for (const s of this.souls) {
            /* sobe, faz uma curva e mergulha no braço */
            const u = s.t / CAPTURE,
              k = u * u * (3 - 2 * u);
            soul(
              x,
              s.x + (h.x - s.x) * k + sin(u * 6) * 16 * (1 - k),
              s.y + (h.y - 22 - s.y) * k - sin(u * Math.PI) * 30,
              u,
              t,
            );
          }
        },
      },
      more,
    );
  }
}
