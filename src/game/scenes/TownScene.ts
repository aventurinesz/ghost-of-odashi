import { PAY } from '../../art/arsenal';
import { HEROES } from '../../art/homeScript';
import {
  CRASH,
  FOLK,
  NEXT_MORNING,
  PASS,
  PLACE_NAME,
  SMITH_TALK,
  TASKS,
  type FolkId,
} from '../../art/smithScript';
import { sin, type Ctx } from '../../art/util';
import { LEADING, MIDNIGHT, WHISPERS, YURAI_TALK } from '../../art/yuraiScript';
import { audio } from '../../audio/AudioDirector';
import { CUT, CUT_BACK, PALM } from '../../pixel/moves';
import {
  DEN,
  DEN_BED,
  DEN_EXIT,
  DEN_FIRE,
  DEN_PROPS,
  DEN_SEAT,
  DEN_SOLID,
  denAir,
  denFire,
  denMap,
} from '../../pixel/den';
import { R, glow, mood, openView, showView } from '../../pixel/draw';
import { END } from '../../pixel/foothill';
import {
  ANVILS,
  CAT_HOME,
  CAT_SPOT,
  COACH,
  COACH_BACK,
  DEN_DOOR,
  FALL_SPOT,
  GATE,
  SMITH_ANVIL,
  TOWN_ARCH,
  TOWN_BACK,
  TOWN_FOLK,
  TOWN_LAND,
  TOWN_LIGHTS,
  TOWN_LINE,
  TOWN_POSTS,
  TOWN_PROPS,
  TOWN_ROUND,
  TOWN_SOLID,
  TOWN_START,
  TOWN_TOP,
  townAir,
  townGate,
  townMap,
} from '../../pixel/forgetown';
import { kitten } from '../../pixel/highland';
import type { Prop } from '../../pixel/house';
import { night } from '../../pixel/night';
import { person, sleeper, type Facing } from '../../pixel/people';
import { game, since, travels, type Origin } from '../../state/game';
import { FOR_SALE, arsenal, earn } from '../../state/purse';
import { PRACTICE, learn } from '../../state/stats';
import { tasks } from '../../state/tasks';
import { refill } from '../../state/vitals';
import { BLOWS, lessonOf, type Swing } from '../blows';
import { Posts } from '../posts';
import { Forge, hammer } from '../forge';
import { stroll, wait, type Script } from '../stage';
import type { Land } from '../terrain';
import { blocks, look, steer, walker, type Walker } from '../walker';
import { landing } from '../warp';
import { Wisp } from '../wisp';
import { HighScene, bumps, type Item, type Offer } from './HighScene';

/** quantos combos completos o ferreiro quer ver, e quantos javalis a chefe pede */
const COMBOS = 3;
const BOARS = 3;
/** experiência das missões principais */
const LEARNT = 30;
const HIRED = 60;
/** quanto escurece: no fim da tarde, na chegada, e de dia */
const DUSK = 0.42;
const DAY = 0.08;
/** a noite em que a luz chama: ao mandar para casa, e depois que todos dormem */
const EVENING = 0.6;
const NIGHT = 0.86;
/** a mesma noite, já quase no fim, depois de voltar da vila natal */
const LATE = 0.74;
/** por onde a luz sai de casa e sobe até o portão da montanha */
const OUT: [number, number][] = [
  [226, 152],
  [196, 212],
  [160, 222],
];
const UPHILL: [number, number][] = [
  [DEN_DOOR.x, DEN_DOOR.y + 38],
  [1010, 822],
  [985, 700],
  [985, 540],
  [GATE.x, 380],
  [GATE.x, 180],
  [GATE.x, 96],
];
/** a cama em que quem joga dorme */
const BED = { x: 267, y: 186 };

interface Local {
  who: FolkId | 'striker';
  body: Walker;
  rest: Facing;
  /** malhando o ferro; o número atrasa o compasso */
  beat?: number;
  /** pontos por onde anda, em volta */
  route?: readonly [number, number][];
  leg: number;
  pause: number;
  /** até onde se conversa com ele */
  reach: number;
}
const local = (who: Local['who'], x: number, y: number, rest: Facing, more: Partial<Local> = {}): Local => ({
  who,
  body: walker(x, y, rest),
  rest,
  leg: 0,
  pause: 0,
  reach: 40,
  ...more,
});
const { master, hunter, healer, miner, girl, refugee, trader } = TOWN_FOLK;

/** A vila dos ferreiros: a chegada saltando as fendas, o ferreiro desastrado, a katana, o trabalho e os vizinhos. */
export class TownScene extends HighScene {
  protected readonly place = 'smiths';
  private folk: Local[] = [];
  private posts!: Posts;
  /** já amanheceu, dentro de casa? */
  private morning = false;
  /** o ferreiro está caído no meio dos baldes */
  private fallen = false;
  /** antes do tombo, ele ainda não apareceu; à noite, está em casa com quem joga */
  private away = false;
  private hosting = false;
  private said = 0;
  /** golpes seguidos do combo que já acertaram um tronco */
  private chain = 0;
  /** forjando com o ferreiro */
  private forge: Forge | undefined;
  /** quando os baldes saíram voando */
  private mess: number | undefined;
  private gloom = DAY;
  /** a luz que guia, na noite do chamado, e quanto ela já entrou pelo furo do telhado */
  private wisp: Wisp | undefined;
  private lure = 0;
  /** deitado na cama; shut: de olhos fechados */
  private abed: { shut: boolean } | undefined;

  constructor() {
    super('smiths');
  }

  init({ at, top, warp }: { at?: { x: number; y: number }; top?: boolean; warp?: Origin } = {}): void {
    if (game.get().quest === 'climb') game.set({ quest: 'cross' });
    const { quest } = game.get();
    this.inside = this.morning = this.hosting = false;
    this.away = quest === 'cross';
    this.fallen = quest === 'smith';
    this.chain = 0;
    this.mess = this.abed = this.forge = undefined;
    this.lure = 0;
    this.gloom =
      quest === 'cross' || quest === 'smith'
        ? DUSK
        : quest === 'hunter'
          ? EVENING
          : quest === 'called'
            ? NIGHT
            : quest === 'travel'
              ? LATE
              : DAY;
    this.people();
    this.posts = new Posts((s) => learn(lessonOf(s) * PRACTICE), TOWN_POSTS);
    const spot = warp ? landing('smiths') : top ? { x: GATE.x, y: TOWN_TOP + 34 } : (at ?? TOWN_START);
    this.enter(spot.x, spot.y, top || warp ? 'down' : 'up');
    this.wisp = quest === 'called' ? new Wisp(UPHILL, spot) : undefined;
    this.said = PASS.filter(([y]) => spot.y < y - 40).length;
    this.player.swat = (s) => {
      if (this.inside) return [];
      const hits = this.posts.struck(s);
      if (hits.length) this.combo(s);
      return hits;
    };
    this.player.targets = () => (this.inside ? [] : this.posts.all);
    this.player.marks = () => (this.inside ? [] : this.posts.marks);
    this.tune(
      quest === 'cross' ? 'road' : quest === 'called' || quest === 'travel' ? 'dream' : 'forge',
      warp,
    );
    this.act(warp ? this.appear(warp) : this.veil(0, 1.1));
  }

  private *appear(from: Origin): Script {
    yield* this.emerge(from);
    this.store();
  }

  /* ---------- as pessoas ---------- */
  /** está à vista? na noite do chamado, todos dormem; antes de amanhecer, só a forja e o ferreiro, preocupado */
  private present(n: Local): boolean {
    const { quest } = game.get();
    if (quest === 'travel') return n === this.smith || n.who === 'master' || n.beat !== undefined;
    return quest !== 'called' && !(n === this.smith && this.away);
  }
  private people(): void {
    const { quest } = game.get(),
      [a, b] = ANVILS as [[number, number], [number, number]];
    this.folk = [
      quest === 'blade'
        ? local('smith', COACH.x, COACH.y, 'left')
        : local('smith', FALL_SPOT.x, FALL_SPOT.y, 'down'),
      local('master', master.x, master.y, 'down'),
      local('hunter', hunter.x, hunter.y, 'down'),
      local('healer', healer.x, healer.y, 'down'),
      local('miner', miner.x, miner.y, 'down'),
      local('girl', girl.x, girl.y, 'left'),
      local('refugee', refugee.x, refugee.y, 'left'),
      local('trader', trader.x, trader.y, 'down', { reach: 64 }),
      local('striker', a[0] - 22, a[1] + 1, 'right', { beat: 0 }),
      local('striker', b[0] + 22, b[1] + 1, 'left', { beat: 0.5 }),
      local('striker', ...TOWN_ROUND[0]!, 'right', { route: TOWN_ROUND }),
    ];
  }
  private get smith(): Local {
    return this.folk[0]!;
  }

  /** quem fala o quê, conforme a história */
  private *chat(n: Local): Script {
    const { voices } = this,
      { quest } = game.get(),
      who = n.who as FolkId,
      T = SMITH_TALK,
      first = !this.met(`high-${who}`);
    if (who === 'smith' && quest === 'smith') return yield* this.arrival();
    this.face(n.body.x, n.body.y);
    const { x, y } = this.player.body,
      dx = x - n.body.x,
      dy = y - n.body.y;
    n.body.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    if (who !== 'smith' && who !== 'hunter') this.meet(`high-${who}`);

    switch (who) {
      case 'smith':
        if (quest === 'blade') return yield* voices.say(T.lembrete);
        if (tasks.ready('hammers')) {
          yield* voices.say(T.martelosFim);
          return this.deliver('hammers');
        }
        if (quest === 'hunter' && !this.met('high-proud')) {
          this.meet('high-proud');
          yield* voices.say(T.cacador);
        } else if (travels(quest) && !this.met('high-trip')) {
          this.meet('high-trip');
          yield* voices.say(T.viagem);
        } else yield* voices.say(tasks.open('hammers') ? T.martelosEspera : T.depois);
        if (since(quest, 'job') && !tasks.asked('hammers')) {
          yield* voices.say(T.martelos);
          this.take('hammers');
        }
        return;
      case 'master':
        return yield* voices.say(first ? T.mestre : T.mestreAtaques);
      case 'hunter':
        return yield* this.boss();
      case 'trader':
        if (first) yield* voices.say(T.vendedora);
        /* ela só mostra as armas a quem já aprendeu a usar a katana */
        if (!since(quest, 'job')) {
          if (first) return;
          return yield* voices.say(since(quest, 'blade') ? T.vendedoraDepois : T.vendedoraCedo);
        }
        if (!FOR_SALE.some((id) => !arsenal(game.get()).includes(id))) return yield* voices.say(T.lojaVazia);
        yield* voices.say(this.met('high-shop') ? T.lojaVolta : T.loja);
        this.meet('high-shop');
        game.set({ shop: true });
        return;
      case 'refugee':
        return yield* voices.say(first ? T.viajante : T.viajanteDepois);
      case 'girl':
        if (tasks.ready('cat')) {
          yield* voices.say(T.meninaFim);
          audio.meow();
          return this.deliver('cat');
        }
        if (tasks.over('cat')) return yield* voices.say(T.meninaDepois);
        if (tasks.open('cat')) return yield* voices.say(T.meninaEspera);
        yield* voices.say(T.menina);
        return this.take('cat');
      case 'healer':
        if (tasks.ready('herbs')) {
          yield* voices.say(T.curandeiraFim);
          return this.deliver('herbs');
        }
        if (tasks.over('herbs')) return yield* voices.say(T.curandeiraDepois);
        if (tasks.open('herbs')) return yield* voices.say(T.curandeiraEspera);
        yield* voices.say(T.curandeira);
        return this.take('herbs');
      case 'miner':
        if (tasks.ready('beasts')) {
          yield* voices.say(T.mineiroFim);
          return this.deliver('beasts');
        }
        if (tasks.over('beasts')) return yield* voices.say(T.mineiroDepois);
        if (tasks.open('beasts')) return yield* voices.say(T.mineiroEspera);
        yield* voices.say(T.mineiro);
        return this.take('beasts');
    }
  }
  private take(id: 'cat' | 'hammers' | 'herbs' | 'beasts' | 'bounty'): void {
    tasks.accept(id);
    audio.pick();
    this.store();
  }

  /** três lâminas a dois, na bigorna da frente de casa */
  private *forging(): Script {
    const { smith, player } = this,
      { x, y } = SMITH_ANVIL,
      forge = (this.forge = new Forge());
    this.aim = { x, y: y - 14 };
    const mine = this.lead(x - 26, y + 14, 70),
      his = stroll(smith.body, x + 24, y + 2, 60);
    for (let dt = 0, a = false, b = false; !a || !b; dt = yield) {
      if (!a) a = mine.next(dt).done === true;
      if (!b) b = his.next(dt).done === true;
    }
    yield* this.lead(x - 24, y + 2, 50);
    player.body.facing = 'right';
    player.body.turn = 0;
    smith.body.facing = 'left';
    game.set({ forging: true });
    yield* wait(0.5);
    while (game.get().forging && !tasks.ready('hammers')) {
      const n = game.get().tasks.hammers ?? 0;
      yield* forge.blade(n, (text, s) => this.tell(text, s));
      if (!forge.done) break;
      tasks.advance('hammers');
      audio.unsheathe();
      this.tell(`${n + 1} de ${TASKS.hammers.total}`, 1.6);
      this.store();
      yield* wait(1.3);
    }
    game.set({ forging: false });
    this.forge = undefined;
    if (tasks.ready('hammers')) {
      yield* this.voices.say(SMITH_TALK.martelosFim);
      this.deliver('hammers');
    }
    yield* stroll(smith.body, FALL_SPOT.x, FALL_SPOT.y, 60);
  }

  /** a chefe dos caçadores: o trabalho, a primeira caçada e as próximas */
  private *boss(): Script {
    const { voices } = this,
      { quest, count } = game.get(),
      T = SMITH_TALK;
    if (!since(quest, 'job')) return yield* voices.say(T.chefeCedo);
    if (quest === 'job') {
      yield* voices.say(T.chefe);
      game.set({ quest: 'hunt', count: 0 });
      audio.door();
      this.aim = { x: GATE.x, y: GATE.y };
      this.player.jolt(1.5, 0.4);
      yield* wait(1.4);
      this.store();
      return audio.success();
    }
    if (quest === 'hunt') {
      if (count < BOARS) return yield* voices.say(T.chefeEspera);
      yield* voices.say(T.contratado);
      game.set({ quest: 'hunter', count: 0 });
      learn(HIRED);
      earn(PAY.hired);
      audio.success();
      this.store();
      return;
    }
    if (tasks.ready('bounty')) {
      yield* voices.say(T.caçadaFim);
      return this.deliver('bounty');
    }
    /* a noite está caindo: nada de caçada hoje */
    if (quest === 'hunter') return yield* voices.say(T.descanse);
    /* a caçada do cais acabou, na cidade: ela já sabe dos onze */
    if (tasks.over('docks') && !this.met('high-eleven')) {
      this.meet('high-eleven');
      return yield* voices.say(T.onze);
    }
    yield* voices.say(T.caçada);
    if (!tasks.open('bounty')) this.take('bounty');
  }

  /* ---------- a história ---------- */
  /** passou pelo portal: o nome da vila e, logo depois, um estrondo */
  private *welcome(): Script {
    game.set({ quest: 'smith' });
    audio.mood('forge');
    audio.arrive();
    this.tell(PLACE_NAME, 3);
    this.aim = { x: TOWN_ARCH.x, y: TOWN_ARCH.y - 250 };
    yield* wait(3.2);
    this.fallen = true;
    this.away = false;
    this.mess = this.t;
    audio.crash();
    this.player.jolt(5, 0.7);
    this.aim = { x: FALL_SPOT.x - 20, y: FALL_SPOT.y - 30 };
    this.tell(CRASH, 2.6);
    yield* wait(2.8);
    this.store();
  }

  /** ajuda o ferreiro a se levantar; ele oferece a casa, e a noite passa junto do fogo */
  private *arrival(): Script {
    const { player, voices, smith } = this,
      h = player.body,
      T = SMITH_TALK;
    /* fica ao lado dele, do lado em que já estava */
    const side = h.x < FALL_SPOT.x ? -1 : 1;
    yield* this.lead(FALL_SPOT.x + side * 30, FALL_SPOT.y + 8, 60);
    h.facing = side < 0 ? 'right' : 'left';
    this.aim = { x: FALL_SPOT.x, y: FALL_SPOT.y - 14 };
    yield* voices.say(T.encontro);
    yield* wait(0.5);
    this.fallen = false;
    audio.land();
    smith.body.facing = smith.rest = side < 0 ? 'left' : 'right';
    yield* wait(0.5);
    yield* voices.say(T.braco);
    yield* this.veil(1);

    this.inside = this.hosting = true;
    this.seat();
    audio.mood('hearth');
    yield* wait(0.6);
    yield* this.veil(0, 1.2);
    yield* wait(0.8);
    yield* voices.say(T.abrigo);
    yield* voices.say(T.historia);
    yield* wait(0.5);
    yield* voices.say(T.ataque);
    yield* this.veil(1, 1.2);
    this.tell(NEXT_MORNING, 2.4);
    yield* wait(2.8);
    this.morning = true;
    refill();
    /* de pé, um de frente para o outro */
    this.aim = { x: DEN_FIRE.x, y: 208 };
    player.place(186, 214);
    h.facing = 'left';
    Object.assign(smith.body, walker(142, 214, 'right'));
    Object.assign(player.cam, this.aim);
    audio.mood('forge');
    yield* this.veil(0, 1.2);
    yield* voices.say(T.katana.slice(0, 1));
    game.set({ quest: 'blade', count: 0 });
    player.armed = true;
    audio.slice(true);
    audio.awaken();
    yield* wait(0.7);
    yield* voices.say(T.katana.slice(1));
    yield* this.veil(1);

    this.inside = this.hosting = false;
    this.gloom = DAY;
    this.aim = undefined;
    smith.rest = 'left';
    Object.assign(smith.body, walker(COACH.x, COACH.y, 'left'));
    this.move(COACH.x - 36, COACH.y + 2);
    h.facing = 'right';
    this.store();
    yield* wait(0.3);
    yield* this.veil(0);
    yield* voices.say(T.treino);
  }
  private seat(): void {
    const { hero, host } = DEN_SEAT;
    this.player.place(hero.x, hero.y);
    this.player.body.facing = 'left';
    Object.assign(this.smith.body, walker(host.x, host.y, 'right'));
    this.aim = { x: DEN_FIRE.x, y: DEN_FIRE.y - 16 };
    Object.assign(this.player.cam, this.aim);
  }

  /** corte, corte e soco de luz, um depois do outro, nos troncos */
  private combo(s: Swing): void {
    if (game.get().quest !== 'blade') return;
    const n = BLOWS.indexOf(s.blow);
    if (n === CUT) this.chain = 1;
    else if (n === CUT_BACK) this.chain = this.chain === 1 ? 2 : 0;
    else if (n === PALM) {
      if (this.chain === 2 && game.get().count < COMBOS) {
        game.set({ count: game.get().count + 1 });
        audio.pick();
      }
      this.chain = 0;
    }
  }
  private *passed(): Script {
    yield* wait(0.5);
    this.face(this.smith.body.x, this.smith.body.y);
    yield* this.voices.say(SMITH_TALK.aprovado);
    game.set({ quest: 'job', count: 0 });
    learn(LEARNT);
    audio.success();
    this.store();
    this.home();
  }
  /** o ferreiro volta para a frente de casa */
  private home(): void {
    const { smith } = this;
    smith.route = [
      [COACH_BACK.x, COACH_BACK.y],
      [FALL_SPOT.x, FALL_SPOT.y],
    ];
    smith.leg = 0;
    smith.rest = 'down';
  }

  /* ---------- dentro e fora de casa ---------- */
  private *goIn(): Script {
    audio.door();
    yield* this.veil(1, 0.4);
    this.inside = true;
    this.morning = this.gloom < 0.3;
    this.player.place(DEN_EXIT.x, DEN_EXIT.y - 12);
    this.player.body.facing = 'up';
    yield* this.veil(0, 0.4);
  }
  private *goOut(): Script {
    audio.door();
    yield* this.veil(1, 0.4);
    this.inside = false;
    this.move(DEN_DOOR.x, DEN_DOOR.y + 14);
    this.player.body.facing = 'down';
    if (game.get().quest === 'called') this.wisp = new Wisp(UPHILL);
    yield* this.veil(0, 0.4);
    if (this.wisp && !this.met('high-wisp')) {
      this.meet('high-wisp');
      this.tell(LEADING);
    }
  }
  private *rest(): Script {
    yield* this.veil(1, 0.9);
    refill();
    audio.mend();
    yield* wait(1);
    yield* this.veil(0, 0.9);
  }

  /** dorme; no meio da noite, uma voz e uma luz azul que entra pelo furo do telhado */
  private *sleep(): Script {
    const { player } = this,
      h = player.body,
      { name } = HEROES[game.get().hero],
      [first, second] = WHISPERS as [string, string];
    yield* this.veil(1, 1);
    refill();
    this.gloom = NIGHT;
    this.abed = { shut: true };
    player.place(BED.x, BED.y + 20);
    this.aim = { x: 226, y: 186 };
    Object.assign(player.cam, this.aim);
    yield* wait(0.8);
    this.tell(MIDNIGHT, 2.6);
    yield* wait(3);
    audio.mood('dream');
    yield* this.veil(0, 1.8);
    yield* wait(1);
    this.tell(first.replace('{nome}', name), 2.8);
    yield* wait(2, (u) => (this.lure = 0.5 * u));
    yield* wait(1.4);
    audio.arrive();
    this.tell(second.replace('{nome}', name), 3);
    yield* wait(1.6, (u) => (this.lure = 0.5 + 0.5 * u));
    this.abed.shut = false;
    yield* wait(1.8);
    this.abed = undefined;
    player.place(236, 216);
    h.facing = 'left';
    this.wisp = new Wisp(OUT);
    yield* this.voices.say(YURAI_TALK.acordar);
    game.set({ quest: 'called', count: 0 });
    this.store();
  }

  /* ---------- o que se pode fazer ---------- */
  protected land(): Land {
    return TOWN_LAND;
  }
  protected blocked(x: number, y: number): boolean {
    if (this.inside) return bumps(DEN_SOLID, x, y);
    const open = since(game.get().quest, 'hunt');
    return (
      bumps(TOWN_SOLID, x, y) ||
      (!open && y < GATE.y && y > GATE.y - 30 && Math.abs(x - GATE.x) < 30) ||
      this.folk.some(
        (n) =>
          this.present(n) && !(n === this.smith && this.fallen) && blocks(n.body, this.player.body, x, y),
      )
    );
  }
  protected override free(x: number, y: number): boolean {
    return this.inside
      ? x > 26 && x < DEN.w - 26 && y > 98 && y < 231 && !this.blocked(x, y)
      : super.free(x, y);
  }
  protected items(): readonly Item[] {
    return [];
  }

  protected override barred(): string | undefined {
    return this.inside ? 'Preciso sair de casa para abrir um portal.' : undefined;
  }
  protected offers(): Offer[] {
    const { quest } = game.get();
    if (this.inside) {
      const late = quest === 'hunter';
      return [
        {
          ...DEN_BED,
          reach: 40,
          label: late ? 'Dormir' : 'Descansar',
          act: () => (late ? this.sleep() : this.rest()),
        },
      ];
    }
    const out: Offer[] = [];
    for (const n of this.folk) {
      if (n.who === 'striker') continue;
      const { who } = n;
      if (!this.present(n)) continue;
      out.push({
        x: n.body.x,
        y: n.body.y,
        reach: n.reach,
        label: n === this.smith && this.fallen ? 'Ajudar' : `Conversar: ${FOLK[who]}`,
        act: () => this.chat(n),
      });
    }
    if (since(quest, 'blade'))
      out.push({
        x: DEN_DOOR.x,
        y: DEN_DOOR.y + 6,
        reach: 26,
        label: 'Entrar em casa',
        act: () => this.goIn(),
      });
    if (!since(quest, 'hunt'))
      out.push({
        x: GATE.x,
        y: GATE.y + 8,
        reach: 28,
        label: 'Abrir o portão',
        act: () => this.voices.say(SMITH_TALK.portao),
      });
    if (tasks.open('hammers') && !tasks.ready('hammers') && this.present(this.smith))
      out.push({ ...SMITH_ANVIL, reach: 36, label: 'Forjar uma lâmina', act: () => this.forging() });
    if (tasks.open('cat') && !tasks.ready('cat'))
      out.push({ ...CAT_SPOT, reach: 26, label: 'Pegar o gatinho', act: () => this.rescue() });
    return out;
  }
  private *rescue(): Script {
    audio.meow();
    tasks.advance('cat');
    this.tell('Peguei você, gatinho! Vamos descer.');
    this.store();
    yield* wait(0.5);
  }
  private *turnBack(): Script {
    const { quest } = game.get();
    if (travels(quest)) {
      /* o pé da montanha fica logo ali embaixo */
      yield* this.veil(1, 0.6);
      this.scene.start('foot', { at: { x: 470, y: END + 50 } });
      for (;;) yield;
    }
    yield* this.voices.say(quest === 'called' ? YURAI_TALK.chamado : SMITH_TALK.sul);
    yield* this.lead(this.player.body.x, TOWN_BACK - 34, 80);
  }
  private *tired(): Script {
    yield* this.voices.say(YURAI_TALK.cansado);
    yield* this.lead(GATE.x, TOWN_TOP + 44, 80);
  }
  private *leave(): Script {
    yield* this.veil(1, 0.6);
    this.scene.start('peak', {});
    for (;;) yield;
  }

  protected play(dt: number): void {
    const { player } = this,
      h = player.body,
      { quest, count } = game.get();
    if (this.inside) {
      if (h.y > DEN_EXIT.y && Math.abs(h.x - DEN_EXIT.x) < 20 && !player.busy) this.act(this.goOut());
      return;
    }
    this.posts.update(dt);
    if (player.busy) return;
    if (h.y < TOWN_TOP) return this.act(quest === 'hunter' ? this.tired() : this.leave());
    if (h.y > TOWN_BACK) return this.act(this.turnBack());
    if (quest === 'cross') {
      const next = PASS[this.said];
      if (next && h.y < next[0]) {
        this.said++;
        this.tell(next[1], 5);
      }
      if (h.y < TOWN_LINE) this.act(this.welcome());
    }
    if (quest === 'blade' && count >= COMBOS) this.act(this.passed());
  }

  protected stir(dt: number): void {
    const { quest } = game.get();
    this.wisp?.update(dt, this.player.body);
    this.forge?.update(dt);
    /* a noite cai devagar, a caminho de casa */
    if (quest === 'hunter' && this.gloom < EVENING) this.gloom += dt * 0.045;
    for (const n of this.folk) {
      const { body: b, route } = n;
      if (n === this.smith && this.forge) continue;
      if (!route) {
        steer(b, 0, 0, dt, 50, 1.35);
        /* numa conversa, continua olhando para quem fala com ele */
        if (!this.staged) b.facing = n.rest;
        continue;
      }
      const [X, Y] = route[n.leg]!,
        dx = X - b.x,
        dy = Y - b.y,
        far = Math.hypot(dx, dy),
        h = this.player.body,
        /* espera quem estiver no caminho */
        stuck = Math.hypot(h.x - b.x, h.y - b.y) < 26 && (h.x - b.x) * dx + (h.y - b.y) * dy > 0;
      if (far < 5) {
        if (n === this.smith && n.leg === route.length - 1) {
          delete n.route;
          continue;
        }
        n.leg = (n.leg + 1) % route.length;
        n.pause = n.leg % 4 ? 0 : 2.4;
      }
      n.pause -= dt;
      if (n.pause > 0 || stuck || far < 5) steer(b, 0, 0, dt, 50, 1.35);
      else steer(b, (dx / far) * 50, (dy / far) * 50, dt, 50, 1.35);
    }
    /* o som das bigornas, mais forte de perto */
    const beat = Math.floor((this.t + 0.36) / 0.75);
    if (beat !== this.lastBeat) {
      this.lastBeat = beat;
      const { x, y } = this.player.body,
        near = 1 - Math.min(1, Math.hypot(x - ANVIL.x, y - ANVIL.y) / 330);
      if (near > 0.05 && !this.inside && quest !== 'called') audio.anvil(near * near);
    }
  }
  private lastBeat = 0;

  /* ---------- o desenho ---------- */
  private drawn(n: Local): Prop {
    const { t, voices } = this,
      { body: b, who } = n,
      flap = Math.floor(t * 7) % 2 === 0 && voices.speaker === who;
    return {
      base: b.y,
      draw: (x) => {
        if (n === this.smith && this.fallen) return this.tumbled(x, flap);
        const u = n.beat === undefined ? 0 : ((t + n.beat * 0.75) / 0.75) % 1,
          /* sobe devagar e desce de uma vez */
          work = n === this.smith && game.get().forging ? this.forge : undefined,
          up = u < 0.7 ? sin((u / 0.7) * 1.57) : 1 - (u - 0.7) / 0.3;
        person(x, who, b.x, b.y, {
          ...look(b),
          t: t + b.x,
          talking: flap,
          punch: n.beat === undefined && !work ? undefined : { n: 0, k: 0.36 + 0.03 * (work?.his ?? up) },
        });
        const s = b.facing === 'left' ? -1 : 1;
        if (work) {
          /* a mão dele treme, menos a cada lâmina */
          if (work.lost === undefined)
            hammer(x, b.x + sin(t * 47) * 1.6 * work.shake, b.y + sin(t * 39) * work.shake, s, work.his);
          return;
        }
        if (n.beat === undefined) return;
        hammer(x, b.x, b.y, s, up);
        if (u > 0.94 || u < 0.16) {
          const k = (u + 0.06) % 1;
          for (let i = 0; i < 9; i++) {
            const a = i * 0.7 + 3.1;
            R(
              x,
              i % 2 ? '#ffd070' : '#ff8a3c',
              b.x + s * 24 + Math.cos(a) * k * 110,
              b.y - 24 + sin(a) * k * 70,
              2,
              1,
            );
          }
        }
      },
    };
  }
  /** caído de costas, com as pernas para o ar e um balde na cabeça */
  private tumbled(x: Ctx, talking: boolean): void {
    const { t } = this,
      { x: X, y: Y } = FALL_SPOT;
    for (let i = -2; i <= 2; i++)
      R(x, 'rgba(16,10,24,.28)', X - 26 + Math.abs(i) * 3, Y - 1 + i * 2, 54 - Math.abs(i) * 6, 2);
    x.save();
    x.translate(X - 24, Y - 6 + Math.round(sin(t * 9) * 0.6));
    x.transform(0, 1, -1, 0, 0, 0);
    person(x, 'smith', 0, 0, { facing: 'down', t, talking, ghost: true });
    x.restore();
    /* balde rolando de um lado para o outro */
    const r = Math.round(sin(t * 1.6) * 5);
    R(x, '#1a1014', X - 40 + r, Y + 3, 15, 12);
    R(x, '#b48a58', X - 39 + r, Y + 4, 13, 10);
    R(x, '#d8b480', X - 39 + r, Y + 4, 13, 2);
    R(x, '#53525f', X - 36 + r, Y + 4, 2, 10);
    R(x, '#53525f', X - 30 + r, Y + 4, 2, 10);
  }
  /** baldes e lâminas voando na hora do tombo */
  private flying(x: Ctx): void {
    if (this.mess === undefined) return;
    const u = this.t - this.mess;
    if (u > 1.6) return;
    for (let i = 0; i < 12; i++) {
      const s = i % 2 ? 1 : -1,
        X = FALL_SPOT.x + s * (8 + (i % 6) * 13) * Math.min(1.4, u * 1.4),
        up = (60 + (i % 5) * 26) * u * 2 - 190 * u * u,
        Y = FALL_SPOT.y - 12 - Math.max(-12, up);
      if (up < -12) continue;
      if (i % 3) {
        R(x, '#1a1014', X - 5, Y - 5, 11, 10);
        R(x, '#b48a58', X - 4, Y - 4, 9, 8);
        R(x, '#53525f', X - 4, Y - 1, 9, 2);
      } else
        for (let k = 0; k < 14; k++) {
          const a = u * 9 + i;
          R(x, k < 4 ? '#7a2a2c' : '#dce5ec', X + Math.cos(a) * k, Y + sin(a) * k, 2, 2);
        }
    }
    for (let i = 0; i < 16; i++) {
      const a = i * 0.8,
        k = Math.min(1, u * 1.6);
      R(
        x,
        `rgba(240,244,248,${(0.7 * Math.max(0, 1 - u)).toFixed(2)})`,
        FALL_SPOT.x + Math.cos(a) * k * 46,
        FALL_SPOT.y - 4 + sin(a) * k * 18,
        5,
        5,
      );
    }
  }

  protected draw(): void {
    const { t } = this,
      { quest } = game.get();
    if (this.inside) return this.drawDen();
    const { gloom, wisp } = this,
      more: Prop[] = [townGate(since(quest, 'hunt')), ...this.posts.props()];
    for (const n of this.folk) {
      if (this.present(n)) more.push(this.drawn(n));
    }
    const { forge } = this,
      h = this.player.body;
    if (forge && game.get().forging) {
      more.push({ base: SMITH_ANVIL.y + 1, draw: (x) => forge.iron(x, SMITH_ANVIL.x, SMITH_ANVIL.y) });
      more.push({ base: h.y + 1, draw: (x) => hammer(x, h.x, h.y, 1, forge.mine) });
    }
    if (!tasks.ready('cat')) {
      const back = tasks.over('cat'),
        { x: X, y: Y } = back ? CAT_HOME : CAT_SPOT;
      more.push({ base: Y, draw: (x) => kitten(x, X, Y, t, 1) });
    }
    this.scenery(
      {
        map: townMap(),
        props: TOWN_PROPS,
        lights: wisp ? [...TOWN_LIGHTS, wisp.light()] : TOWN_LIGHTS,
        gloom,
        snow: 60,
        air: (x) => {
          townAir(x, t, gloom);
          this.posts.over(x);
          this.flying(x);
          if (forge && game.get().forging) {
            forge.air(x, SMITH_ANVIL.x, SMITH_ANVIL.y);
            forge.flying(x, this.smith.body.x, this.smith.body.y);
          }
          wisp?.draw(x, t);
        },
      },
      more,
    );
  }

  private drawDen(): void {
    const { t, player, morning, abed, lure, wisp } = this,
      v = openView(180, 228, true),
      { x } = v,
      { ox, oy } = player.frame(v, DEN),
      things: Prop[] = [...DEN_PROPS];
    if (!abed) things.push({ base: player.body.y, draw: () => this.hero(x) });
    if (this.hosting) things.push(this.drawn(this.smith));
    x.fillStyle = '#0c080b';
    x.fillRect(0, 0, v.w, v.h);
    x.save();
    x.translate(-ox, -oy);
    x.drawImage(denMap(), 0, 0);
    denFire(x, t);
    if (abed) {
      sleeper(x, game.get().hero, BED.x, BED.y, abed.shut);
      /* o cobertor, por cima dele */
      x.drawImage(denMap(), 245, 192, 45, 38, 245, 192, 45, 38);
    }
    things.sort((a, b) => a.base - b.base).forEach((p) => p.draw(x, t));
    x.restore();
    night(
      v,
      ox,
      oy,
      t,
      morning ? 0.24 : 0.6,
      [[DEN_FIRE.x, DEN_FIRE.y, 175, 0.95]],
      [[226, 90, 70, 0.4]],
      false,
    );
    x.save();
    x.translate(-ox, -oy);
    denAir(x, t, morning);
    if (lure > 0) {
      glow(x, 226, 70, 150, '70,150,255', 0.5 * lure);
      glow(x, 226, 142, 90, '90,180,255', (0.5 + 0.08 * sin(t * 3)) * lure);
    }
    wisp?.draw(x, t);
    if (!abed) player.shine(x);
    x.restore();
    mood(v, '10,5,8', 0.45, '#fff4ea');
    showView(v.scale, true);
  }
}
/** o meio das duas bigornas, de onde vem o som */
const ANVIL = { x: (ANVILS[0]![0] + ANVILS[1]![0]) / 2, y: ANVILS[0]![1] };
