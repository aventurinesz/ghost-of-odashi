import { CITY_FOLK } from '../../art/cityScript';
import { ART_TEXT, LIGHT_TEXT } from '../../art/lightScript';
import { AID_TEXT } from '../../art/mateScript';
import { SPRINGS_NAME, SPRINGS_TALK } from '../../art/springsScript';
import { hash, type Ctx } from '../../art/util';
import { audio } from '../../audio/AudioDirector';
import { R } from '../../pixel/draw';
import type { Prop } from '../../pixel/house';
import { CUT, MOON } from '../../pixel/moves';
import { person, type Facing, type Who } from '../../pixel/people';
import {
  ARENA,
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
import { curtain } from '../../pixel/windblade';
import { allied, game, mastered, since } from '../../state/game';
import { ARTS, attune, light } from '../../state/light';
import { AIDS } from '../../state/mate';
import { saveAt } from '../../state/save';
import { TOP, worth } from '../../state/stats';
import { hurt, refill, vitals } from '../../state/vitals';
import type { Spot } from '../blows';
import { Horde } from '../horde';
import { HALF, Master } from '../master';
import { readyMate } from '../mate';
import { Meditation } from '../meditation';
import { readyArts } from '../radiance';
import { wait, type Script } from '../stage';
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
  /** quanto a técnica final escurece o mundo, e o clarão dela */
  private shade = 0;
  private flare = 0;

  constructor() {
    super('springs');
  }

  init({ at }: { at?: Spot } = {}): void {
    this.folk = crowd();
    /* jogo salvo que já tinha a luz no nível máximo */
    if (game.get().quest === 'focus' && light.get().level >= TOP) game.set({ quest: 'trial' });
    const { quest } = game.get(),
      down = since(quest, 'duel'),
      [X, Y] = since(quest, 'calm') ? WATCH[0]! : DESCENT.at(-1)!;
    this.hunter = down
      ? guest('veteran', X, Y, 'down')
      : guest('veteran', SPRINGS_DEN.x, SPRINGS_DEN.y, 'left', { low: true });
    this.route = [];
    this.fight = this.pack = this.stood = false;
    this.shade = this.flare = 0;
    this.calm = new Meditation();
    game.set({ breathing: false });
    const spot = at ?? SPRINGS_START;
    this.enter(spot.x, spot.y, 'down');
    const { player } = this,
      inside = (x: number, y: number) =>
        clearing(x, y) < -8 && footing(SPRINGS_LAND, x, y).kind === 'land' && !bumps(SPRINGS_SOLID, x, y);
    this.horde = new Horde(inside);
    this.master = new Master(this.hunter.body, this.horde, inside, (p, s) => player.jolt(p, s));
    player.hard = (x, y) => bumps(SPRINGS_SOLID, x, y);
    player.swat = (s) => (this.pack ? this.horde.struck(s) : this.fight ? this.master.struck(s) : []);
    player.targets = player.foes = () =>
      this.pack ? this.horde.standing : this.fight ? this.master.standing : [];
    player.marks = () => (this.pack ? this.horde.marks : this.fight ? this.master.marks : []);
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
    yield* wait(1.2);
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
    this.tell('Hayate entrou no grupo!', 3.4);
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
    refill();
    this.store();
  }
  /** no aperto da primeira luta em grupo, Hayate não deixa ninguém cair */
  private bite(n: number, from: Spot): void {
    const { player } = this,
      h = player.body;
    if (player.pain > 0 || this.staged || player.arts.guard(from)) return;
    const far = Math.hypot(h.x - from.x, h.y - from.y) || 1,
      { life } = vitals.get();
    player.hit((h.x - from.x) / far, (h.y - from.y) / far);
    if (n < life) return void hurt(n);
    refill();
    readyMate();
    this.tell('Hayate: Eu seguro! Respire e volte!', 2.6);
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
      yield* this.voices.say(T.derrota.slice(2, 7));
      this.aim = { x: SEATS[0].x - 20, y: SEATS[0].y - 14 };
      yield* wait(0.8);
      yield* this.voices.say(T.derrota.slice(7));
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
      n = Math.round(worth('life') * share),
      { life } = vitals.get();
    player.hit((h.x - from.x) / far, (h.y - from.y) / far);
    hurt(Math.min(n, life - 1));
    if (n < life) return;
    if (this.master.phase === 1) this.act(this.retry());
    if (this.master.phase === 3) this.act(this.again());
  }
  protected override live(dt: number): void {
    const { player, master, fight } = this,
      h = player.body;
    this.calm.update(dt);
    if (this.pack && !this.staged && !this.horde.hunters.length) return this.act(this.paired());
    master.led = !fight && (this.route.length > 0 || this.staged);
    const safe = player.rolling || player.tier > 0 || player.pain > 0 || this.staged;
    this.horde.update(dt, h, safe || !this.pack, (n, from) => this.bite(n, from));
    master.update(dt, h, safe, !fight || this.pack || this.staged, (n, from) => this.wound(n, from));
    if (!fight || this.pack || this.staged) return;
    if (master.spent) return this.act(master.phase === 3 ? this.joins() : this.second());
    if (master.phase === 3 && !this.stood && master.part <= HALF) return this.act(this.storm());
    if (master.phase === 2 && (master.spentTime > PATIENCE || vitals.get().life < worth('life') * WEAK))
      this.act(this.storm());
  }
  protected override barred(): string | undefined {
    return this.fight ? 'Não dá para abrir um portal no meio de uma luta!' : undefined;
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
      [...this.folk, ...(this.fight || this.joined ? [] : [this.hunter])].some((n) =>
        blocks(n.body, this.player.body, x, y),
      )
    );
  }
  /** Hayate já anda com quem joga: não espera mais na clareira */
  private get joined(): boolean {
    return allied(game.get().quest);
  }
  protected items(): readonly Item[] {
    return [];
  }
  protected offers(): Offer[] {
    const { x, y } = this.hunter.body,
      { quest } = game.get(),
      out: Offer[] = [];
    if (this.fight) return out;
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
          weapon: n === this.hunter && !low ? 'katana' : undefined,
          talking: Math.floor(t * 7) % 2 === 0 && voices.speaker === who,
        });
        /* ao lado do fogo, a espada descansa no chão */
        if (n === this.hunter && low) this.blade(x, b);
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
      { master, fight } = this,
      dusk = since(game.get().quest, 'duel') ? NIGHT : GLOOM,
      seen = (X: number, Y: number, r: number) =>
        Math.abs(X - cam.x) < 400 + r && Math.abs(Y - cam.y) < 280 + r,
      more: Prop[] = [];
    if (fight) more.push(...master.props(Math.floor(t * 7) % 2 === 0 && this.voices.speaker === 'veteran'));
    more.push(...this.horde.props());
    for (const n of fight || this.joined ? this.folk : [...this.folk, this.hunter])
      if (seen(n.body.x, n.body.y, 40)) more.push(this.drawn(n));
    for (const [who, X, Y, facing] of BATHERS)
      if (seen(X, Y, 40)) more.push({ base: Y, draw: (x) => bather(x, who, X, Y, t, facing) });
    this.scenery(
      {
        map: springsMap(),
        props: SPRINGS_PROPS,
        lights: fight ? [...SPRINGS_LIGHTS, ...master.lights(), ...this.horde.lights()] : SPRINGS_LIGHTS,
        gloom: dusk,
        snow: 0,
        ground: (x) => {
          springsFloor(x, t, seen);
          if (fight) master.ground(x);
          this.horde.ground(x);
        },
        air: (x) => {
          springsAir(x, t, dusk, seen);
          leaves(x, t, cam.x, cam.y);
          const cover = (rgb: string, a: number) => {
            if (a <= 0.01) return;
            x.fillStyle = `rgba(${rgb},${a.toFixed(3)})`;
            x.fillRect(cam.x - 700, cam.y - 500, 1400, 1000);
          };
          cover('3,10,14', this.shade);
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
