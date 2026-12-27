import { CITY_FOLK } from '../../art/cityScript';
import { ART_TEXT, LIGHT_TEXT } from '../../art/lightScript';
import { WHISPERED } from '../../art/cityScript';
import { AID_TEXT, MATE_NAME } from '../../art/mateScript';
import { PETALS } from '../../art/spiritScript';
import { bowl } from '../../pixel/hut';
import { DREAD_TALK } from '../../art/nokoriScript';
import { SPRINGS_NAME, SPRINGS_TALK } from '../../art/springsScript';
import { hash, type Ctx } from '../../art/util';
import { audio } from '../../audio/AudioDirector';
import { shroud } from '../../pixel/abyss';
import { spear } from '../../pixel/cityBits';
import { R } from '../../pixel/draw';
import type { Prop } from '../../pixel/house';
import { CUT, MOON } from '../../pixel/moves';
import { NOKORI_START } from '../../pixel/nokori';
import { person, type Facing, type Who } from '../../pixel/people';
import {
  ARENA,
  PORCH,
  SEATS,
  SPRINGS_BACK,
  SPRINGS_DEN,
  SPRINGS_LAND,
  SPRINGS_LIGHTS,
  SPRINGS_PROPS,
  SPRINGS_SOLID,
  SPRINGS_START,
  clearing,
  springsAir,
  springsFloor,
  springsMap,
} from '../../pixel/springs';
import { bather, leaves } from '../../pixel/springsArt';
import { curtain, leafBurst } from '../../pixel/windblade';
import { NOKORI_CAMP, allied, game, mastered, since, type Origin } from '../../state/game';
import { ARTS, PETALS_MAX, attune, light, revive } from '../../state/light';
import { AIDS } from '../../state/mate';
import { saveAt } from '../../state/save';
import { toll } from '../../state/settings';
import { TOP, worth } from '../../state/stats';
import { hurt, refill, vitals } from '../../state/vitals';
import { Abyss } from '../abyss';
import type { Spot } from '../blows';
import { Horde } from '../horde';
import type { Light } from '../../pixel/night';
import { HALF, Master } from '../master';
import { readyMate } from '../mate';
import { Meditation } from '../meditation';
import { readyArts } from '../radiance';
import { stroll, wait, type Script } from '../stage';
import { footing, type Land } from '../terrain';
import { blocks, look, steer, walker, type Walker } from '../walker';
import { warmFirst } from '../warm';
import { HighScene, bumps, type Item, type Offer } from './HighScene';

/** fim de tarde, com as lanternas já acesas; e a noite, depois de horas de conversa com o caçador */
const GLOOM = 0.34;
const NIGHT = 0.52;
/** A SEGUNDA FASE termina na técnica final: depois deste tempo, em segundos, ou com esta parte da vida */
const PATIENCE = 34;
const WEAK = 0.3;
/** o caminho do caçador do fogo até a clareira, e onde ele fica depois da luta */
const DESCENT: [number, number][] = [
  [388, 1348],
  [348, 1420],
  [352, 1500],
  [360, 1630],
  [ARENA.x, ARENA.y - 4],
];
const WATCH: [number, number][] = [[388, 1664]];
/** na cidade, logo depois do portão sul */
const CITY_GATE = { x: 880, y: 1688 };
/** A NOITE SEM LUA: até onde se luta, na frente da casa, e de onde a criatura se levanta */
const YARD = { x: 316, y: 1338, a: 152, b: 62 };
const LAIR = { x: 372, y: 1262 };
const yard = (x: number, y: number): boolean =>
  ((x - YARD.x) / YARD.a) ** 2 + ((y - YARD.y) / YARD.b) ** 2 < 1;
/** os Yurais atraídos pela luz: tipo e lugar, em volta do meio */
const WAVES = [
  [
    ['imp', -110, 6],
    ['imp', 112, -14],
    ['imp', 84, 34],
    ['oni', -40, -42],
  ],
  [
    ['oni', 116, 4],
    ['imp', -104, -14],
    ['imp', 52, -44],
    ['oni', -118, 14],
    ['imp', 70, 38],
  ],
] as const;
/** quanto a luta contra a criatura dura, no máximo, em segundos */
const ENDURE = 38;
/** a linha dos lanceiros */
const LINE = [196, 240, 284, 344, 388, 430].map((x, i) => ({ x, y: 1304 + (i % 2) * 5 }));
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
  /** para onde o caçador ainda está andando */
  private route: [number, number][] = [];
  private master!: Master;
  /** só para as faíscas e os números do dano */
  private horde!: Horde;
  private fight = false;
  /** a primeira luta em grupo, contra os Yurais do bambuzal */
  private pack = false;
  /** já aguentou a técnica final no último combate */
  private stood = false;
  private calm = new Meditation();
  /** Arashi está à vista, fora do vento? */
  private present = false;
  /** o ataque na frente da casa: os Yurais, e depois a criatura */
  private siege: 'swarm' | 'titan' | undefined;
  private wave = 0;
  /** as duas xícaras, na varanda dele */
  private tea: Spot | undefined;
  /** quantas vezes a voz de Kurogane já falou nesta luta */
  private heard = 0;
  private abyss: Abyss | undefined;
  /** quanto a noite está mais escura do que devia, de 0 a 1 */
  private dread = 0;
  private guards: Guest[] = [];
  private bursts: (Spot & { t: number })[] = [];
  private arrows: { from: Spot; to: Spot; t: number }[] = [];
  /** quanto a técnica final escurece o mundo, e o clarão dela */
  private shade = 0;
  private flare = 0;

  constructor() {
    super('springs');
  }

  init({ at, warp }: { at?: Spot; warp?: Origin } = {}): void {
    this.folk = crowd();
    /* jogo salvo que já tinha a luz no nível máximo */
    if (game.get().quest === 'focus' && light.get().level >= TOP) game.set({ quest: 'trial' });
    const { quest } = game.get(),
      down = since(quest, 'duel'),
      [X, Y] = allied(quest) ? [PORCH.x, PORCH.y] : since(quest, 'calm') ? WATCH[0]! : DESCENT.at(-1)!;
    this.hunter = down
      ? guest('veteran', X, Y, 'down')
      : guest('veteran', SPRINGS_DEN.x, SPRINGS_DEN.y, 'left', { low: true });
    this.route = [];
    this.fight = this.pack = this.stood = false;
    this.shade = this.flare = this.dread = this.wave = 0;
    this.present = quest === 'bond';
    this.siege = this.abyss = this.tea = undefined;
    this.heard = 0;
    this.bursts = [];
    this.arrows = [];
    this.guards = since(quest, 'nokori')
      ? [guest('guard', 250, 1322, 'down'), guest('guard', 384, 1322, 'down')]
      : [];
    this.calm = new Meditation();
    game.set({ breathing: false });
    const spot = at ?? SPRINGS_START;
    this.enter(spot.x, spot.y, 'down');
    const { player } = this,
      inside = (x: number, y: number) =>
        (this.siege ? yard(x, y) : clearing(x, y) < -8) &&
        footing(SPRINGS_LAND, x, y).kind === 'land' &&
        !bumps(SPRINGS_SOLID, x, y);
    this.horde = new Horde(inside);
    this.master = new Master(this.hunter.body, this.horde, inside, (p, s) => player.jolt(p, s));
    player.hard = (x, y) => bumps(SPRINGS_SOLID, x, y);
    player.swat = (s) =>
      this.abyss
        ? [...this.abyss.struck(s), ...this.horde.struck(s)]
        : this.pack
          ? this.horde.struck(s)
          : this.fight
            ? this.master.struck(s)
            : [];
    player.targets = player.foes = () =>
      this.abyss
        ? [...this.abyss.standing, ...this.horde.standing]
        : this.pack
          ? this.horde.standing
          : this.fight
            ? this.master.standing
            : [];
    player.marks = () =>
      this.abyss
        ? [...this.abyss.marks, ...this.horde.marks]
        : this.pack
          ? this.horde.marks
          : this.fight
            ? this.master.marks
            : [];
    warmFirst(since(quest, 'bond') ? 'nokori' : 'city');
    this.tune('springs', warp);
    this.act(quest === 'dread' ? this.resumed() : warp ? this.emerge(warp) : this.arrive());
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

  /** o caçador, ao lado do fogo */
  private *meeting(): Script {
    const { hunter, player } = this,
      { x, y } = hunter.body,
      T = SPRINGS_TALK;
    this.face(x, y);
    /* a conversa já tinha acontecido: retoma dali */
    if (since(game.get().quest, 'ally')) return yield* this.evening();
    yield* this.lead(x + 2, y + 34, 70);
    player.body.facing = 'up';
    player.body.turn = 0;
    this.aim = { x: x - 10, y: y + 2 };
    yield* wait(0.5);
    yield* this.voices.say(T.encontro.slice(0, 2));
    /* só então ele tira os olhos do fogo */
    hunter.body.facing = 'down';
    yield* wait(0.5);
    yield* this.voices.say(T.encontro.slice(2, -2));
    hunter.body.facing = hunter.rest;
    yield* wait(1.4);
    yield* this.voices.say(T.encontro.slice(-2, -1));
    yield* wait(0.8);
    hunter.body.facing = 'down';
    yield* this.voices.say(T.encontro.slice(-1));
    game.set({ quest: 'ally' });
    this.store();
    audio.success();
    /* ainda não confia: continua de pé, de olho na saída */
    yield* wait(0.7);
    player.body.facing = 'down';
    this.tell('Você continua de pé. O chá da segunda xícara esfria.', 3.4);
    yield* wait(3.2);
    yield* this.evening();
  }

  /** as horas passam, a noite cai, e ele quer ver quem joga lutar */
  private *evening(): Script {
    const { hunter, player } = this;
    yield* this.veil(1, 1.6);
    this.tell('Horas de conversa depois...', 3);
    game.set({ quest: 'duel' });
    this.move(SPRINGS_DEN.x + 2, SPRINGS_DEN.y + 34);
    this.store();
    player.low = hunter.low = false;
    player.body.facing = 'up';
    hunter.body.facing = 'down';
    yield* wait(3.2);
    yield* this.veil(0, 1.6);
    yield* this.voices.say(SPRINGS_TALK.convite);
    this.route = [...DESCENT];
    yield* wait(1.6);
  }

  /* ---------- a luta ---------- */
  private *duel(): Script {
    const { hunter, player, master } = this,
      again = mastered(game.get().quest),
      last = game.get().quest === 'trial',
      { x, y } = ARENA;
    this.route = [];
    this.face(hunter.body.x, hunter.body.y);
    master.face(player.body);
    yield* this.voices.say(last ? SPRINGS_TALK.desafio : again ? SPRINGS_TALK.revanche : SPRINGS_TALK.antes);
    /* cada um toma a sua distância */
    this.aim = { x, y: y - 8 };
    const steps = this.lead(x - 62, y + 6, 92);
    for (let dt = 0, a = false, b = false; !a || !b; dt = yield) {
      if (!a) a = steps.next(dt).done === true;
      const h = hunter.body,
        far = Math.hypot(x + 62 - h.x, y + 6 - h.y);
      b = far < 4;
      steer(h, b ? 0 : ((x + 62 - h.x) / far) * 80, b ? 0 : ((y + 6 - h.y) / far) * 80, dt, 80, 1.6);
    }
    hunter.body.moving = false;
    this.face(hunter.body.x, hunter.body.y);
    master.face(player.body);
    refill();
    readyArts();
    this.stood = false;
    master.begin(last ? 3 : 1);
    master.aura = 0;
    audio.mood(last ? 'gale' : 'duel');
    this.fight = true;
    if (last) yield* this.draws();
    else yield* wait(0.8);
  }
  /** caiu ainda na primeira fase: ele espera, e recomeça */
  private *retry(): Script {
    const { player } = this;
    player.low = true;
    yield* wait(0.7);
    yield* this.voices.say(SPRINGS_TALK.denovo);
    player.low = false;
    player.pain = 0;
    refill();
    this.master.begin(1);
    yield* wait(0.4);
  }
  /** ele se levanta e tira a espada */
  private *second(): Script {
    const { master, player } = this,
      h = master.body;
    player.arts.settle();
    this.aim = { x: h.x, y: h.y - 24 };
    yield* wait(0.9);
    yield* this.voices.say(SPRINGS_TALK.segunda.slice(0, 1));
    master.begin(2);
    master.face(player.body);
    yield* this.voices.say(SPRINGS_TALK.segunda.slice(1));
    audio.mood('gale');
    yield* this.draws();
    refill();
  }
  /** tira a espada, e o vento se levanta */
  private *draws(): Script {
    const { master, player } = this,
      h = master.body;
    this.aim = { x: h.x, y: h.y - 24 };
    audio.unsheathe();
    /* o vento chega antes da lâmina */
    yield* wait(1.1, (u) => (master.aura = u * 0.6));
    master.posed = { n: CUT, k: 0 };
    master.puff();
    master.slash(h.x - 60, h.y - 40, h.x + 60, h.y - 6);
    audio.gust();
    player.jolt(6, 0.6);
    this.flare = 0.5;
    yield* wait(0.9, (u) => {
      master.aura = 0.6 + 0.4 * u;
      this.flare = 0.5 * Math.max(0, 1 - u * 3);
    });
    master.posed = undefined;
  }

  /** MIL FOLHAS: a técnica final. Ninguém escapa dela, até o último combate */
  private *storm(): Script {
    const { master: m, player } = this,
      h = player.body,
      last = m.phase === 3,
      cut = (i: number) => {
        const a = i * 2.4 + 0.35,
          off = (hash(i, 5) - 0.5) * 80,
          X = h.x - Math.sin(a) * off,
          Y = h.y - 20 + Math.cos(a) * off * 0.7;
        m.slash(X - Math.cos(a) * 165, Y - Math.sin(a) * 105, X + Math.cos(a) * 165, Y + Math.sin(a) * 105);
      };
    player.arts.settle();
    player.pain = 0;
    this.aim = { x: h.x, y: h.y - 22 };
    m.face(h);
    m.posed = { n: MOON, k: 0 };
    this.tell('Arte do vento: Mil Folhas', 3.2);
    audio.gather();
    yield* wait(1.2, (u) => (this.shade = 0.76 * u));
    m.puff();
    m.gone = true;
    audio.leaves();
    yield* wait(0.4);
    for (let i = 0; i < 14; i++) {
      cut(i);
      audio.slice(i % 2 === 0);
      player.jolt(2.5, 0.12);
      yield* wait(0.15 - i * 0.006);
    }
    /* tudo para; ele já está do outro lado, guardando a espada */
    yield* wait(0.5);
    const s = h.x > ARENA.x ? -1 : 1;
    Object.assign(m.body, { x: h.x + s * 56, y: h.y + 6, vx: 0, vy: 0, turn: 0, moving: false });
    m.body.facing = s > 0 ? 'right' : 'left';
    m.gone = false;
    m.posed = undefined;
    m.puff();
    yield* wait(last ? 0.35 : 0.9);
    if (last) {
      /* no escuro, a luz do braço se abre em volta de quem joga */
      player.arts.release('veil');
      this.shade = 0.5;
      yield* wait(0.75);
    }
    audio.sheathe();
    yield* wait(0.3);
    for (let i = 0; i < 9; i++) cut(i * 3 + 1);
    this.flare = 1;
    audio.storm();
    player.jolt(10, 0.9);
    if (last) return yield* this.stands();
    player.hit(0, 0.4);
    hurt(vitals.get().life - 1);
    m.puff();
    player.low = true;
    yield* wait(1.8, (u) => {
      this.shade = 0.76 * (1 - u);
      this.flare = Math.max(0, 1 - u * 2.4);
      m.aura = 1 - u;
    });
    yield* this.after();
  }
  /** desta vez, os cortes se quebram no véu */
  private *stands(): Script {
    const { master: m, player } = this,
      { life } = vitals.get();
    this.stood = true;
    player.arts.settle();
    audio.shatter();
    player.jolt(10, 0.9);
    hurt(Math.min(life - 1, Math.round(worth('life') * 0.15)));
    m.puff();
    yield* wait(1.2, (u) => {
      this.shade = 0.5 * (1 - u);
      this.flare = Math.max(0, 1 - u * 2.4);
    });
    m.face(player.body);
    this.face(m.x, m.y);
    yield* this.voices.say(SPRINGS_TALK.resiste);
    m.begin(3, HALF);
    readyArts();
  }
  /** caiu no último combate: levanta, e ele também recupera o fôlego */
  private *again(): Script {
    const { player, master } = this;
    player.arts.settle();
    player.low = true;
    yield* wait(0.7);
    yield* this.voices.say(SPRINGS_TALK.de_pe);
    player.low = false;
    player.pain = 0;
    refill();
    readyArts();
    master.begin(3, this.stood ? HALF : 1);
    yield* wait(0.4);
  }
  /** 10% de vida: ele para a luta, diz o nome e vai junto */
  private *joins(): Script {
    const { master: m, player } = this,
      T = SPRINGS_TALK;
    player.arts.settle();
    player.pain = 0;
    player.jolt(4, 0.4);
    audio.parry();
    audio.mood('springs');
    yield* wait(0.5, (u) => (m.aura = 1 - u));
    m.aura = 0;
    m.face(player.body);
    this.face(m.x, m.y);
    this.aim = { x: (m.x + player.body.x) / 2, y: (m.y + player.body.y) / 2 - 20 };
    audio.sheathe();
    yield* wait(0.6);
    yield* this.voices.say(T.basta);
    yield* wait(0.5);
    yield* this.voices.say(T.nome.slice(0, 1));
    game.set({ quest: 'bond' });
    audio.success();
    this.tell(`${MATE_NAME} entrou no grupo!`, 3.4);
    refill();
    this.store();
    yield* wait(1.6);
    yield* this.voices.say(T.nome.slice(1));
    yield* this.ambush();
  }

  /* ---------- a primeira luta em grupo ---------- */
  private *ambush(): Script {
    const { master: m, player, horde } = this,
      spots = [
        ['imp', -112, -34],
        ['imp', 116, -26],
        ['imp', -96, 44],
        ['imp', 104, 46],
        ['oni', 0, -62],
        ['imp', 30, 60],
      ] as const;
    horde.awed = true;
    audio.mood('gale');
    player.jolt(5, 0.8);
    this.aim = { x: ARENA.x, y: ARENA.y - 10 };
    for (const [kind, x, y] of spots) {
      horde.burst(ARENA.x + x, ARENA.y + y, 14, 90);
      horde.spawn(kind, ARENA.x + x, ARENA.y + y);
      yield* wait(0.16);
    }
    /* só saem do chão; esperam a conversa acabar */
    yield* this.voices.say(SPRINGS_TALK.cercados);
    m.puff();
    m.gone = true;
    audio.leaves();
    yield* wait(0.7);
    horde.awed = false;
    this.pack = true;
    readyArts();
    readyMate();
    this.tell(AIDS.map((a) => `${AID_TEXT[a].key}: ${AID_TEXT[a].name}`).join('   '), 6);
  }
  private *paired(): Script {
    this.pack = this.fight = false;
    audio.success();
    audio.mood('springs');
    yield* wait(0.9);
    yield* this.voices.say(SPRINGS_TALK.dupla);
    this.showUp(PORCH.x, PORCH.y, 'down', true);
    refill();
    this.store();
  }
  /** no aperto da primeira luta em grupo, Arashi não deixa ninguém cair */
  private bite(damage: number, from: Spot): void {
    const { player } = this,
      n = toll(damage),
      h = player.body;
    if (player.pain > 0 || this.staged || player.arts.guard(from)) return;
    const far = Math.hypot(h.x - from.x, h.y - from.y) || 1,
      { life } = vitals.get();
    player.hit((h.x - from.x) / far, (h.y - from.y) / far);
    if (n < life) return void hurt(n);
    refill();
    readyMate();
    this.tell(`${MATE_NAME}: Eu seguro! Respire e volte!`, 2.6);
  }
  /* ---------- a noite sem lua ---------- */
  /** Arashi sai do vento neste ponto; quiet: ninguém está vendo */
  private showUp(x: number, y: number, facing: Facing, quiet = false): void {
    Object.assign(this.hunter.body, { x, y, vx: 0, vy: 0, turn: 0, facing, moving: false });
    this.hunter.rest = facing;
    this.present = true;
    if (quiet) return;
    this.bursts.push({ x, y, t: 0 });
    audio.leaves();
  }
  private slipAway(): void {
    const { x, y } = this.hunter.body;
    this.present = false;
    this.bursts.push({ x, y, t: 0 });
    audio.leaves();
  }
  /** ele avisa do perigo, e quem joga tenta abrir a passagem */
  private *warning(): Script {
    const { hunter, player } = this,
      T = DREAD_TALK,
      { x, y } = hunter.body;
    yield* this.lead(x - 20, y + 30, 70);
    yield* this.lead(x - 44, y + 4, 60);
    player.body.facing = 'right';
    player.body.turn = 0;
    hunter.body.facing = 'down';
    this.aim = { x: x - 20, y: y - 6 };
    yield* wait(0.4);
    /* os dois se sentam, com as duas xícaras entre eles */
    hunter.low = true;
    this.tea = { x: x - 22, y: y + 12 };
    yield* wait(0.5);
    yield* this.voices.say(T.aviso);
    yield* wait(0.7);
    player.low = true;
    yield* wait(0.9);
    yield* this.voices.say(T.conta);
    audio.sip();
    this.tell('Desta vez, você bebe o chá.', 2.6);
    yield* wait(2.6);
    player.low = hunter.low = false;
    yield* this.voices.say(T.pronto);
    this.tell(`Confiança: as técnicas de ${MATE_NAME} descansam mais rápido`, 4.6);
    audio.success();
    this.tea = undefined;
    this.aim = { x: NOKORI_CAMP.x - 10, y: NOKORI_CAMP.y - 44 };
    const steps = this.lead(NOKORI_CAMP.x, NOKORI_CAMP.y, 78),
      walk = stroll(hunter.body, NOKORI_CAMP.x - 46, NOKORI_CAMP.y - 6, 78);
    for (let dt = 0, a = false, b = false; !a || !b; dt = yield) {
      if (!a) a = steps.next(dt).done === true;
      if (!b) b = walk.next(dt).done === true;
    }
    hunter.body.facing = 'up';
    yield* wait(0.4);
    audio.mood('portal');
    let near = 0;
    yield* this.warp.strain(player, 'nokori', 5, (u) => {
      this.dread = 0.75 * Math.max(0, (u - 0.35) / 0.65);
      if (u > 0.45 + near * 0.2) {
        near++;
        audio.boom(0.3);
      }
    });
    audio.mood('dread');
    hunter.body.facing = 'right';
    yield* this.voices.say(T.escurece);
    this.horde.awed = true;
    this.siege = 'swarm';
    this.summon();
    yield* wait(0.9, (u) => (this.dread = 0.75 + 0.25 * u));
    yield* this.voices.say(T.atraidos);
    yield* this.warp.snuff(player);
    game.set({ quest: 'dread' });
    saveAt('springs', NOKORI_CAMP);
    this.slipAway();
    yield* wait(0.4);
    this.swarm();
  }
  /** o jogo foi fechado no meio do ataque: recomeça dos Yurais */
  private *resumed(): Script {
    this.dread = 1;
    this.siege = 'swarm';
    this.horde.awed = true;
    this.move(NOKORI_CAMP.x, NOKORI_CAMP.y);
    audio.mood('dread');
    yield* this.veil(0, 1.2);
    this.summon();
    yield* this.voices.say(DREAD_TALK.retoma);
    this.swarm();
  }
  private summon(): void {
    for (const [kind, x, y] of WAVES[this.wave]!) {
      this.horde.burst(YARD.x + x, YARD.y + y, 12, 90);
      this.horde.spawn(kind, YARD.x + x, YARD.y + y);
    }
    this.wave++;
    this.player.jolt(4, 0.5);
  }
  private swarm(): void {
    this.horde.awed = false;
    this.pack = true;
    refill();
    readyArts();
    readyMate();
    this.tell(AIDS.map((a) => `${AID_TEXT[a].key}: ${AID_TEXT[a].name}`).join('   '), 5);
  }
  /** o chão se levanta, e se enche de olhos */
  private *rises(): Script {
    const { player } = this,
      h = player.body,
      T = DREAD_TALK;
    this.pack = false;
    player.arts.settle();
    player.pain = 0;
    yield* wait(0.8);
    this.showUp(h.x + (h.x > YARD.x ? -34 : 34), h.y + 2, 'up');
    yield* wait(0.5);
    yield* this.voices.say(T.silencio);
    const beast = (this.abyss = new Abyss(
      LAIR.x,
      LAIR.y,
      this.horde,
      (x, y) => yard(x, y),
      (p, s) => player.jolt(p, s),
    ));
    this.siege = 'titan';
    h.facing = 'up';
    h.turn = 0;
    this.aim = { x: LAIR.x - 40, y: LAIR.y - 52 };
    let beat = 0;
    yield* wait(3.6, (u) => {
      beast.up = u * u * (3 - 2 * u);
      if (u < beat * 0.16) return;
      beat++;
      audio.boom(0.6);
      player.jolt(3 + 4 * u, 0.7);
    });
    yield* wait(0.7);
    audio.growl(true);
    yield* wait(1.9, (u) => (beast.shown = u));
    audio.roar(1);
    player.jolt(8, 1);
    yield* wait(0.8);
    yield* this.voices.say(T.olhos);
    this.slipAway();
    refill();
    readyArts();
    readyMate();
    beast.awake = true;
    this.tell('Esquive quando a sombra crescer no chão!', 5);
  }
  /** no limite: o último golpe, e a guarda do shogunato */
  private *rescued(): Script {
    const { player } = this,
      beast = this.abyss!,
      h = player.body,
      T = DREAD_TALK,
      x0 = h.x,
      y0 = h.y,
      X = Math.max(290, Math.min(372, h.x));
    beast.settle();
    player.arts.settle();
    this.aim = { x: X, y: 1312 };
    beast.slam(h.x, h.y, 1.3);
    yield* wait(0.95);
    player.hit(0, 1);
    hurt(vitals.get().life - 1);
    this.flare = 0.25;
    yield* wait(0.45, (u) => {
      const k = 1 - (1 - u) ** 3;
      h.x = x0 + (X - x0) * k;
      h.y = y0 + (1372 - y0) * k;
      this.flare = 0.25 * (1 - u);
    });
    h.vx = h.vy = 0;
    player.pain = 0;
    player.low = true;
    h.facing = 'up';
    h.turn = 0;
    audio.heart(1);
    yield* wait(1.3);
    this.showUp(X - 30, 1352, 'up');
    yield* wait(0.5);
    yield* this.voices.say(T.caido);
    /* o olho se acende para terminar, e as flechas chegam antes */
    audio.roar(1);
    yield* wait(1.1, (u) => (beast.heat = u));
    for (let i = 0; i < 7; i++)
      this.arrows.push({
        from: { x: LAIR.x + 190 + i * 16, y: 1390 - i * 9 },
        to: { x: LAIR.x - 60 + i * 20, y: LAIR.y - 92 + (i % 3) * 18 },
        t: -i * 0.05,
      });
    audio.swipe();
    yield* wait(0.5);
    beast.flinch();
    beast.heat = 0;
    audio.roar(0.8);
    player.jolt(6, 0.6);
    /* os lanceiros entram correndo e fecham a linha */
    this.guards = LINE.map(({ y }, i) => guest('guard', 560 + (5 - i) * 26, y + 24, 'up'));
    const captain = guest('captain', 610, 1372, 'left'),
      runs = [
        ...this.guards.map((g, i) => stroll(g.body, LINE[i]!.x, LINE[i]!.y, 190)),
        stroll(captain.body, X + 40, 1356, 170),
      ];
    this.guards.push(captain);
    for (let dt = 0, left = runs; left.length; dt = yield) left = left.filter((r) => !r.next(dt).done);
    for (const g of this.guards) g.body.facing = 'up';
    audio.unsheathe();
    yield* wait(0.3);
    yield* this.voices.say(T.guarda.slice(0, 1));
    beast.slam(LINE[0]!.x - 24, 1292);
    yield* wait(1.05);
    audio.parry();
    captain.rest = captain.body.facing = 'left';
    this.face(captain.body.x, captain.body.y);
    yield* this.voices.say(T.guarda.slice(1));
    player.low = false;
    refill();
    yield* this.voices.say(T.ordem);
    game.set({ quest: 'nokori' });
    saveAt('springs', NOKORI_CAMP);
    audio.success();
    beast.slam(LINE[5]!.x + 20, 1296);
    yield* this.enterNokori();
  }
  /** a passagem se abre de verdade */
  private *enterNokori(): Script {
    yield* this.lead(NOKORI_CAMP.x, NOKORI_CAMP.y, 80);
    this.aim = { x: NOKORI_CAMP.x, y: NOKORI_CAMP.y - 40 };
    yield* this.warp.depart(this.player, 'nokori', (a, b, v) => this.lead(a, b, v));
    saveAt('nokori', NOKORI_START);
    this.scene.start('nokori', { warp: 'springs' });
    for (;;) yield;
  }
  private *watch(): Script {
    const g = this.guards[0]!;
    this.face(g.body.x, g.body.y);
    yield* this.voices.say(DREAD_TALK.vigia);
  }
  private *after(): Script {
    const { master, player } = this,
      again = mastered(game.get().quest),
      T = SPRINGS_TALK;
    this.fight = false;
    player.pain = 0;
    audio.mood('springs');
    yield* wait(0.6);
    master.face(player.body);
    if (!again) {
      yield* this.voices.say(T.derrota.slice(0, 2));
      player.low = false;
      this.face(master.x, master.y);
      yield* this.voices.say(T.derrota.slice(2, -1));
      this.aim = { x: SEATS[0].x - 20, y: SEATS[0].y - 14 };
      yield* wait(0.8);
      yield* this.voices.say(T.derrota.slice(-1));
      game.set({ quest: 'calm' });
    } else {
      yield* this.voices.say(T.revanche_fim);
      player.low = false;
    }
    refill();
    this.store();
    this.route = [...WATCH];
  }
  /** o golpe leva uma parte da vida máxima */
  private wound(share: number, from: Spot): void {
    const { player } = this,
      h = player.body;
    if (player.pain > 0 || this.staged || player.arts.guard(from)) return;
    const far = Math.hypot(h.x - from.x, h.y - from.y) || 1,
      n = toll(worth('life') * share),
      { life } = vitals.get();
    player.hit((h.x - from.x) / far, (h.y - from.y) / far);
    hurt(Math.min(n, life - 1));
    if (n < life) return;
    if (this.abyss) return this.act(this.rescued());
    if (this.master.phase === 1) this.act(this.retry());
    if (this.master.phase === 3) this.act(this.again());
  }
  protected override live(dt: number): void {
    const { player, master, fight } = this,
      h = player.body;
    this.calm.update(dt);
    if (this.pack && !this.staged && !this.horde.hunters.length) {
      if (!this.siege) return this.act(this.paired());
      if (this.wave < WAVES.length) this.summon();
      else return this.act(this.rises());
    }
    master.led = !fight && (this.route.length > 0 || this.staged);
    const safe = player.rolling || player.tier > 0 || player.pain > 0 || this.staged;
    this.horde.update(dt, h, safe || !this.pack, (n, from) => this.bite(n, from));
    master.update(dt, h, safe, !fight || this.pack || this.staged, (n, from) => this.wound(n, from));
    if (this.abyss) {
      this.abyss.update(dt, h, safe, (n, from) => this.wound(n, from));
      if (!this.staged) {
        /* a câmera sobe para mostrar a criatura */
        this.aim = { x: h.x * 0.65 + LAIR.x * 0.35, y: Math.max(LAIR.y + 4, h.y - 80) };
        const whisper = WHISPERED.dread[this.heard];
        if (whisper && this.abyss.spent > whisper[0]) {
          this.heard++;
          audio.growl(true);
          this.tell(whisper[1], 4.4);
        }
        if (this.abyss.spent > ENDURE) this.act(this.rescued());
      }
    }
    if (!fight || this.pack || this.staged) return;
    if (master.spent) return this.act(master.phase === 3 ? this.joins() : this.second());
    if (master.phase === 3 && !this.stood && master.part <= HALF) return this.act(this.storm());
    if (master.phase === 2 && (master.spentTime > PATIENCE || vitals.get().life < worth('life') * WEAK))
      this.act(this.storm());
  }
  protected override barred(): string | undefined {
    return this.fight || this.siege ? 'Não dá para abrir um portal no meio de uma luta!' : undefined;
  }

  /* ---------- a meditação ---------- */
  private *meditate(seat: Spot): Script {
    const { calm, player } = this,
      first = !mastered(game.get().quest);
    yield* this.lead(seat.x, seat.y + 16, 70);
    yield* this.lead(seat.x, seat.y - 1, 46);
    player.body.facing = 'down';
    player.body.turn = 0;
    player.low = true;
    this.aim = { x: seat.x, y: seat.y - 6 };
    audio.mood('calm');
    game.set({ breathing: true });
    yield* calm.run((text, s) => this.tell(text, s));
    game.set({ breathing: false });
    if (calm.whole || (!first && calm.score)) {
      /* a primeira meditação sempre desperta a luz */
      const got = first ? Math.max(calm.score, 10) : calm.score,
        up = attune(got),
        { level } = light.get();
      if (up) {
        calm.flourish();
        audio.awaken();
        player.jolt(5, 0.9);
        this.tell(`${LIGHT_TEXT.name}: nível ${level}`, 3.4);
      } else {
        audio.success();
        this.tell(`+${got} de harmonia`, 3);
      }
      yield* wait(up ? 2.2 : 1.4);
      if (calm.whole && light.get().bloom < PETALS_MAX) {
        /* o único jeito de devolver a ela um pouco do que ela dá */
        revive(1);
        audio.mend();
        this.tell(PETALS.back, 4);
        yield* wait(2.6);
      }
    }
    yield* calm.wake();
    player.low = false;
    if (first && calm.whole) yield* this.wakened(seat);
    else yield* this.lead(seat.x, seat.y + 20, 60);
    audio.mood('springs');
    if (game.get().quest === 'focus' && light.get().level >= TOP) {
      game.set({ quest: 'trial' });
      this.aim = undefined;
      if (seat === SEATS[0]) {
        this.face(this.hunter.body.x, this.hunter.body.y);
        this.master.face(this.player.body);
        yield* this.voices.say(SPRINGS_TALK.chamado);
      } else yield* this.voices.say(SPRINGS_TALK.chamado_longe);
    }
    this.store();
  }
  /** as três habilidades, uma por vez */
  private *wakened(seat: Spot): Script {
    const { player, hunter, master } = this;
    game.set({ quest: 'focus' });
    yield* this.lead(seat.x - 34, seat.y + 40, 70);
    this.aim = { x: seat.x - 34, y: seat.y + 20 };
    master.face(player.body);
    for (const art of ARTS) {
      player.body.facing = art === 'lance' ? 'left' : 'down';
      player.arts.release(art);
      this.tell(`Nova habilidade: ${ART_TEXT[art].name}`, 2.2);
      yield* wait(2.3);
      player.arts.settle();
    }
    this.store();
    this.face(hunter.body.x, hunter.body.y);
    this.aim = undefined;
    yield* this.voices.say(SPRINGS_TALK.desperta);
    this.tell('F usa a luz. 1, 2 e 3 trocam a habilidade.', 7);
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
      (this.fight && clearing(x, y) > -8) ||
      (!!this.siege && !yard(x, y)) ||
      [...this.folk, ...this.guards, ...(this.around ? [this.hunter] : [])].some((n) =>
        blocks(n.body, this.player.body, x, y),
      )
    );
  }
  /** Arashi já anda com quem joga: não espera mais na clareira */
  private get joined(): boolean {
    return allied(game.get().quest);
  }
  /** o caçador está no mapa, como qualquer outra pessoa? */
  private get around(): boolean {
    return !this.fight && (!this.joined || (this.present && !this.player.mate.out));
  }
  protected items(): readonly Item[] {
    return [];
  }
  protected offers(): Offer[] {
    const { x, y } = this.hunter.body,
      { quest } = game.get(),
      out: Offer[] = [];
    if (this.fight || this.siege) return out;
    if (quest === 'bond' && this.around)
      out.push({ x, y, reach: 46, label: `Conversar: ${MATE_NAME}`, act: () => this.warning() });
    if (since(quest, 'nokori')) {
      out.push({
        ...NOKORI_CAMP,
        reach: 40,
        label: 'Entrar na Dimensão Nokori',
        act: () => this.enterNokori(),
      });
      for (const { body } of this.guards)
        out.push({
          x: body.x,
          y: body.y,
          reach: 34,
          label: `Conversar: ${CITY_FOLK.guard}`,
          act: () => this.watch(),
        });
    }
    if (since(quest, 'calm'))
      for (const s of SEATS)
        out.push({ x: s.x, y: s.y, reach: 38, label: 'Meditar', act: () => this.meditate(s) });
    /* andando, ele não para para conversar */
    if (!this.route.length && !this.joined)
      out.push({
        ...{ x, y, reach: 46 },
        label:
          quest === 'duel'
            ? 'Começar a luta'
            : quest === 'trial'
              ? 'Aceitar o desafio'
              : mastered(quest)
                ? 'Lutar de novo'
                : `Conversar: ${CITY_FOLK.veteran}`,
        act: () => (quest === 'calm' ? this.waiting() : since(quest, 'duel') ? this.duel() : this.meeting()),
      });
    return out;
  }
  private *waiting(): Script {
    this.face(this.hunter.body.x, this.hunter.body.y);
    this.master.face(this.player.body);
    yield* this.voices.say(SPRINGS_TALK.espera);
  }
  protected play(): void {
    const { player } = this;
    if (!player.busy && player.body.y < SPRINGS_BACK) this.act(this.leave());
  }

  protected stir(dt: number): void {
    const h = this.player.body,
      to = this.route[0];
    this.bursts = this.bursts.filter((b) => (b.t += dt / 0.55) < 1);
    this.arrows = this.arrows.filter((a) => (a.t += dt / 0.42) < 1);
    if (to) {
      const b = this.hunter.body,
        far = Math.hypot(to[0] - b.x, to[1] - b.y);
      if (far < 5) {
        this.route.shift();
        if (!this.route.length) this.master.face(h);
      } else steer(b, ((to[0] - b.x) / far) * 88, ((to[1] - b.y) / far) * 88, dt, 88, 1.6);
    }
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
          weapon: (n === this.hunter && !low) || who === 'captain' ? 'katana' : undefined,
          talking: Math.floor(t * 7) % 2 === 0 && voices.speaker === who,
        });
        if (who === 'guard') spear(x, b);
        /* ao lado do fogo, a espada descansa no chão */
        if (n === this.hunter && low) this.blade(x, b);
      },
    };
  }
  /** uma flecha da guarda, em arco */
  private arrow(x: Ctx, { from, to, t }: { from: Spot; to: Spot; t: number }): void {
    if (t < 0) return;
    for (let i = 0; i < 16; i++) {
      const u = Math.max(0, t - i * 0.012),
        X = from.x + (to.x - from.x) * u,
        Y = from.y + (to.y - from.y) * u - 46 * Math.sin(u * Math.PI);
      R(x, i < 2 ? '#ffffff' : i < 12 ? '#c89a64' : '#e8dcc8', X, Y, 2, i < 2 ? 2 : 1);
    }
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
      { master, fight } = this,
      { dread, abyss } = this,
      base = since(game.get().quest, 'duel') ? NIGHT : GLOOM,
      dusk = base + (0.96 - base) * dread,
      /* as lanternas perdem a força */
      lamps = 1 - 0.62 * dread,
      fixed = dread ? SPRINGS_LIGHTS.map(([X, Y, r, a]): Light => [X, Y, r, a * lamps]) : SPRINGS_LIGHTS,
      seen = (X: number, Y: number, r: number) =>
        Math.abs(X - cam.x) < 400 + r && Math.abs(Y - cam.y) < 280 + r,
      more: Prop[] = [];
    if (fight) more.push(...master.props(Math.floor(t * 7) % 2 === 0 && this.voices.speaker === 'veteran'));
    more.push(...this.horde.props());
    const { tea } = this;
    if (tea)
      more.push({
        base: tea.y,
        draw: (x) => {
          bowl(x, tea.x - 9, tea.y, t, true);
          bowl(x, tea.x + 9, tea.y + 3, t + 1, true);
        },
      });
    if (abyss) more.push(...abyss.props());
    for (const n of [...this.folk, ...this.guards, ...(this.around ? [this.hunter] : [])])
      if (seen(n.body.x, n.body.y, 40)) more.push(this.drawn(n));
    for (const [who, X, Y, facing] of BATHERS)
      if (seen(X, Y, 40)) more.push({ base: Y, draw: (x) => bather(x, who, X, Y, t, facing) });
    this.scenery(
      {
        map: springsMap(),
        props: SPRINGS_PROPS,
        lights:
          fight || this.siege
            ? [
                ...fixed,
                ...(fight ? master.lights() : []),
                ...this.horde.lights(),
                ...(abyss?.lights() ?? []),
              ]
            : fixed,
        gloom: dusk,
        snow: 0,
        ground: (x) => {
          springsFloor(x, t, seen);
          if (fight) master.ground(x);
          this.horde.ground(x);
          abyss?.ground(x);
        },
        air: (x) => {
          springsAir(x, t, base * lamps, seen);
          leaves(x, t, cam.x, cam.y);
          const cover = (rgb: string, a: number) => {
            if (a <= 0.01) return;
            x.fillStyle = `rgba(${rgb},${a.toFixed(3)})`;
            x.fillRect(cam.x - 700, cam.y - 500, 1400, 1000);
          };
          cover('3,10,14', this.shade);
          cover('10,2,26', dread * 0.34);
          if (this.siege) {
            shroud(x, YARD.x, YARD.y, YARD.a, YARD.b, dread, t);
            this.horde.over(x);
            abyss?.over(x, { x: cam.x, y: cam.y }, !this.staged);
          }
          for (const a of this.arrows) this.arrow(x, a);
          for (const b of this.bursts) leafBurst(x, b.x, b.y, b.t);
          if (fight) {
            curtain(x, 360, 1618, t);
            master.over(x, !this.staged && !this.pack);
            this.horde.over(x);
          }
          this.calm.draw(x, player.body.x, player.body.y, 700, 500);
          cover('224,255,240', this.flare * 0.85);
        },
      },
      more,
    );
  }
}
