import { fade } from '../../art/frame';
import { HEROES } from '../../art/homeScript';
import { FARMER_TALK } from '../../art/riceScript';
import { ELDER_TALK, LESSONS } from '../../art/trainingScript';
import { ss, type Ctx } from '../../art/util';
import type { Speech } from '../../art/villageScript';
import { audio } from '../../audio/AudioDirector';
import { shafts, skyShade } from '../../pixel/land';
import { R, mood, openView, pixelPetals, showView } from '../../pixel/draw';
import type { Prop } from '../../pixel/house';
import { DUSK, night, type Light } from '../../pixel/night';
import { person } from '../../pixel/people';
import {
  COLS,
  PADDIES,
  ROWS,
  beside,
  chaff,
  isRock,
  paintCut,
  spot,
  standing,
  startOf,
  total,
} from '../../pixel/rice';
import {
  HOME_DOOR,
  VILLAGE,
  VILLAGE_PROPS,
  VILLAGE_SOLID,
  river,
  villageAir,
  villageFlow,
  villageMap,
} from '../../pixel/village';
import { delivered, game, trained } from '../../state/game';
import { autosave, saveAt, saveNow } from '../../state/save';
import { PRACTICE, improved, learn, stats } from '../../state/stats';
import { refill } from '../../state/vitals';
import { Player } from '../Player';
import { BLOWS, BOOST, lessonOf, type Swing } from '../blows';
import { DOJO, WAY_BACK, people, type Npc } from '../crowd';
import { Flock } from '../hens';
import { Posts } from '../posts';
import { Siege } from '../siege';
import { walk } from '../walk';
import { blocks, look, steer, touches } from '../walker';
import { BED } from './GroveScene';
import { StageScene } from './StageScene';

/** quanto tempo a boca mexe por letra da fala */
const PER_LETTER = 0.03;
/** distância para conversar */
const REACH = 40;
/** duração do escurecer ao trocar de lugar */
const FADE = 0.35;

/**
 * NOCAUTE, em segundos desde a queda: a tela escurece, tudo volta ao normal no escuro, ela clareia,
 * os olhos se abrem e, por fim, quem joga se levanta.
 */
const KO = { dark: 2.6, reset: 3.4, light: 3.8, eyes: 5, rise: 5.5, over: 5.9 };

/** A AULA DO ANCIÃO: o golpe que cumpre cada parte, na ordem de LESSONS */
const PASSED: ((s: Swing) => boolean)[] = [
  (s) => s.blow === BLOWS[2] && s.boost !== BOOST.rush,
  (s) => s.strong,
  (s) => s.boost === BOOST.rush,
];
/** segundos entre o golpe certo e a fala do Ancião */
const PRAISE = 0.8;

/** velocidade dentro da plantação, com os pés na lama */
const WADE = 74;
/** de onde o agricultor assiste, em relação ao começo da plantação */
const BANK = { dx: -46, y: 747 };

/** A vila, em pixel e vista de cima: passear, conversar e voltar para casa. */
export class VillageScene extends StageScene {
  private t = 0;
  private player!: Player;
  private npcs: Npc[] = [];
  private flock!: Flock;
  private posts!: Posts;
  /** o ataque das criaturas, quando chega a hora dele */
  private siege: Siege | undefined;
  /** segundos desde que as galinhas venceram; -1 enquanto não */
  private ko = -1;
  /** segundos até o Ancião comentar o golpe certo; 0 quando não há o que comentar */
  private praise = 0;
  /** o Ancião está nos troncos? */
  private teaching = false;
  /** quanto já anoiteceu: 0 é dia, 1 é noite fechada */
  private dusk = 0;
  /** conversa em andamento */
  private chat: { with: Npc; lines: Speech[]; next: number; over: (() => void) | undefined } | undefined;
  /** lugares já colhidos em cada plantação */
  private cut: Set<number>[] = [];
  /** colheita em andamento: qual plantação, onde se está e para onde se vai */
  private field: { n: number; at: number; to: number | undefined } | undefined;
  /** último corte, para a palha voar */
  private chop = { x: 0, y: 0, at: -9 };
  /** a tela escurece, algo muda de lugar e ela clareia; t em segundos */
  private veil: { t: number; then: (() => void) | undefined } | undefined;
  /** até quando a boca de quem fala se mexe */
  private mouth = 0;
  /** segundos desde que se escolheu sair; -1 enquanto não */
  private leaving = -1;
  /** a porta só funciona depois de soltar a tecla com que se saiu de casa */
  private armed = false;
  /** há quanto tempo a tecla para cima está solta */
  private idle = 0;

  constructor() {
    super('village');
  }

  /** at: onde o jogo salvo parou */
  init({ at }: { at?: { x: number; y: number } } = {}): void {
    this.t = 0;
    this.chat = undefined;
    this.mouth = 0;
    this.leaving = -1;
    this.armed = false;
    this.idle = 0;
    this.field = this.veil = undefined;
    this.chop.at = -9;
    const { quest, reaped, met } = game.get(),
      ready = quest === 'carry' || delivered(quest);
    this.npcs = people(quest);
    this.teaching = quest === 'lesson' || quest === 'train';
    this.praise = 0;
    /* quem entra com a missão do treino cumprida já encontra o Ancião na praça, e a noite */
    if (trained(quest)) game.set({ night: true });
    this.dusk = game.get().night ? 1 : 0;
    this.cut = PADDIES.map((_, n) => new Set(ready || n < reaped ? this.crop(n) : []));
    walk.clear();
    this.player = new Player(HOME_DOOR.x, HOME_DOOR.y + 26, 'down', (x, y) => this.isFree(x, y));
    this.player.hard = (x, y) => this.isHard(x, y);
    this.ko = -1;
    this.flock = new Flock((x, y) => !this.solid(x, y));
    this.posts = new Posts((s) => this.practice(s));
    this.siege = undefined;
    this.player.swat = (s) => [...this.flock.struck(s), ...this.posts.struck(s)];
    this.player.targets = () => [...this.flock.hens, ...this.posts.all];
    this.player.marks = () => this.posts.marks;
    if (quest === 'told') game.set({ quest: 'attack' });
    if (game.get().quest === 'attack') this.besiege();
    if (!this.siege && at && touches(at.x, at.y, 0, 0, VILLAGE.w, VILLAGE.h) && !this.solid(at.x, at.y))
      this.player.place(at.x, at.y);
    this.npcs.forEach((n) => (n.met = met.includes(this.known(n))));
    game.set({ free: !this.siege, talk: undefined, near: undefined, captionOn: false });
  }

  /** o ataque: a vila em chamas, moradores correndo e criaturas no lugar das galinhas */
  private besiege(): void {
    const siege = (this.siege = new Siege(
      this.player,
      (x, y) => !this.solid(x, y),
      () => {
        game.set({ quest: 'lost' });
        saveAt('grove', BED);
        this.scene.start('grove', {});
      },
    ));
    this.npcs = siege.people;
    this.player.swat = (s) => [...siege.horde.struck(s), ...this.posts.struck(s)];
    this.player.targets = this.player.foes = () => siege.horde.standing;
    this.player.marks = () => [...siege.horde.marks, ...this.posts.marks];
    refill();
    audio.mood('siege');
    saveAt('village', this.player.body);
  }

  protected paint(dt: number): void {
    this.t += dt;
    audio.feed();
    if (this.siege) {
      this.siege.update(dt);
      this.npcs.forEach((n) => this.live(n, dt));
      this.player.update(dt, this.siege.control);
      this.posts.update(dt);
      this.player.follow(dt, this.siege.aim);
      this.draw();
      return;
    }
    /* com as galinhas furiosas, nada de conversa nem de porta */
    const trouble = this.flock.raging || this.ko >= 0,
      near = this.field || this.veil || trouble ? undefined : this.nearest();
    this.unveil(dt);
    if (this.teaching && game.get().quest === 'free') this.sendBack();
    if (game.get().night) this.dusk = Math.min(1, this.dusk + dt / DUSK);
    if (this.dusk === 1 && game.get().quest === 'free') {
      /* noite fechada: hora de voltar para casa */
      game.set({ quest: 'return' });
      saveNow();
      audio.success();
    }
    this.converse(near);
    this.npcs.forEach((n) => this.live(n, dt));
    if (this.field && !this.chat && !this.veil) this.harvest(dt);
    else this.player.update(dt, !this.field && !this.veil && !this.chat && this.leaving < 0 && this.ko < 0);
    this.brawl(dt);
    this.posts.update(dt);
    if (!trouble) this.teach(dt);
    const paddy = this.field && PADDIES[this.field.n];
    this.player.follow(dt, paddy && { x: paddy.x + paddy.w / 2, y: paddy.y + paddy.h / 2 });
    if (!trouble) this.door(dt);
    if (!this.chat && !this.veil && !this.field && this.leaving < 0)
      autosave(dt, 'village', this.player.body);
    const label =
      this.chat || this.veil || this.leaving >= 0 || trouble
        ? undefined
        : this.field
          ? this.restartLabel()
          : near
            ? `Conversar: ${near.voice!.name}`
            : this.atDoor()
              ? 'Entrar em casa'
              : undefined;
    if (game.get().near !== label) game.set({ near: label });
    this.draw();
  }

  /** as galinhas e, se elas vencerem, o desmaio e o despertar */
  private brawl(dt: number): void {
    const { player, flock, ko: before } = this;
    if (flock.update(dt, player.body, player.rolling)) {
      flock.calm();
      player.faint();
      this.ko = 0;
    }
    if (before < 0) return;
    const now = (this.ko += dt);
    if (before < KO.reset && now >= KO.reset) {
      flock.reset();
      refill();
    }
    player.lying = {
      fall: Math.min(1, now / 0.28) * (1 - ss(KO.rise, KO.over, now)),
      shut: now < KO.eyes,
    };
    if (now < KO.over) return;
    this.ko = -1;
    player.lying = undefined;
    player.body.facing = 'down';
    walk.clear();
  }

  /** todos os lugares de uma plantação que têm arroz */
  private crop(n: number): number[] {
    return Array.from({ length: COLS * ROWS }, (_, i) => i).filter((i) => !isRock(n, i));
  }

  private get farmer(): Npc {
    return this.npcs.find((n) => n.who === 'farmer')!;
  }

  private dim(then: () => void): void {
    this.veil = { t: 0, then };
  }

  private unveil(dt: number): void {
    const v = this.veil;
    if (!v) return;
    v.t += dt;
    if (v.t >= FADE && v.then) {
      const { then } = v;
      v.then = undefined;
      then();
    }
    if (v.t >= FADE * 2) this.veil = undefined;
  }

  /** começa (ou recomeça) uma plantação */
  private enterField(n: number): void {
    const start = startOf(n),
      { x, y } = spot(n, start),
      { body: h, cam } = this.player,
      f = this.farmer,
      p = PADDIES[n]!;
    this.cut[n] = new Set([start]);
    this.field = { n, at: start, to: undefined };
    Object.assign(h, { x, y, vx: 0, vy: 0, facing: 'down', turn: 0 });
    Object.assign(cam, { x: p.x + p.w / 2, y: p.y + p.h / 2, vx: 0, vy: 0 });
    /* o agricultor assiste da beirada */
    f.doing = undefined;
    f.rest = 'down';
    Object.assign(f.body, { x: x + BANK.dx, y: BANK.y, facing: 'down' });
    walk.clear();
  }

  private canStep(i: number | undefined): i is number {
    const f = this.field!;
    return i !== undefined && !isRock(f.n, i) && !this.cut[f.n]!.has(i);
  }

  private restartLabel(): string | undefined {
    const f = this.field!;
    if (this.cut[f.n]!.size < 2) return undefined;
    const open = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].some(([dx, dy]) => this.canStep(beside(f.at, dx!, dy!)));
    return f.to !== undefined || open ? 'Recomeçar' : 'Sem saída! Recomeçar';
  }

  /** a colheita: um lugar de cada vez, sem voltar para onde já se pisou */
  private harvest(dt: number): void {
    const f = this.field!,
      done = this.cut[f.n]!,
      { player } = this,
      h = player.body;
    if (walk.wants('talk') && done.size > 1) {
      walk.done('talk');
      this.dim(() => this.enterField(f.n));
      return;
    }
    if (f.to === undefined) {
      const { x, y } = walk,
        side = beside(f.at, x, 0),
        along = beside(f.at, 0, y);
      if (x && this.canStep(side)) f.to = side;
      else if (y && this.canStep(along)) f.to = along;
      else {
        player.update(dt, false);
        if (x || y) h.facing = x ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';
        return;
      }
    }
    const goal = spot(f.n, f.to),
      there = player.goTo(goal.x, goal.y, dt, WADE);
    if (!done.has(f.to) && Math.hypot(goal.x - h.x, goal.y - h.y) < 15) {
      done.add(f.to);
      this.chop = { ...goal, at: this.t };
      audio.cut();
    }
    if (!there) return;
    f.at = f.to;
    f.to = undefined;
    if (done.size === total(f.n)) this.reaped(f.n);
  }

  private reaped(n: number): void {
    audio.success();
    if (n + 1 < PADDIES.length) {
      game.set({ reaped: n + 1 });
      saveNow();
      this.begin(this.farmer, FARMER_TALK.metade, () => this.dim(() => this.enterField(n + 1)));
      return;
    }
    this.dim(() => {
      const { body: h, cam } = this.player,
        f = this.farmer.body;
      this.field = undefined;
      Object.assign(h, { x: f.x + 32, y: f.y, vx: 0, vy: 0 });
      Object.assign(cam, { x: h.x, y: h.y - 20, vx: 0, vy: 0 });
      this.begin(this.farmer, FARMER_TALK.fim, () => {
        game.set({ quest: 'carry' });
        audio.success();
      });
    });
  }

  private get elder(): Npc {
    return this.npcs.find((n) => n.who === 'elder')!;
  }

  /** um golpe pegou num tronco: devolve a experiência, que só vem depois que o Ancião começa a ensinar */
  private practice(s: Swing): number {
    const { quest, lesson } = game.get();
    if (this.siege) return 0;
    if (trained(quest)) return learn(lessonOf(s) * PRACTICE);
    if (quest !== 'lesson' && quest !== 'train') return 0;
    if (quest === 'lesson' && !this.praise && PASSED[lesson]!(s)) this.praise = PRAISE;
    return learn(lessonOf(s));
  }

  /** a tela escurece e os dois já estão nos troncos */
  private openDojo(): void {
    const { body: h, cam } = this.player,
      { elder, hero } = DOJO;
    game.set({ quest: 'lesson', lesson: 0 });
    this.teaching = true;
    Object.assign(this.elder.body, elder);
    Object.assign(h, { ...hero, vx: 0, vy: 0 });
    Object.assign(cam, { x: h.x, y: h.y - 20, vx: 0, vy: 0 });
    this.begin(this.elder, LESSONS[0]!.fala);
  }

  /** passa para a próxima parte da aula, ou termina */
  private teach(dt: number): void {
    if (!this.praise || this.chat || this.veil || this.leaving >= 0) return;
    this.praise = Math.max(0.001, this.praise - dt);
    if (this.praise > 0.001 || this.player.busy) return;
    this.praise = 0;
    const next = game.get().lesson + 1;
    audio.success();
    if (next < LESSONS.length) {
      game.set({ lesson: next });
      this.begin(this.elder, LESSONS[next]!.fala);
    } else
      this.begin(this.elder, ELDER_TALK.fim, () => {
        /* quem já melhorou um atributo durante a aula não precisa de mais nada */
        game.set({ quest: improved(stats.get()) ? 'free' : 'train' });
        saveNow();
      });
  }

  /** missão cumprida: ele volta andando para perto do poço */
  private sendBack(): void {
    this.teaching = false;
    audio.success();
    Object.assign(this.elder, { route: WAY_BACK, leg: 0, once: true, speed: 62 } satisfies Partial<Npc>);
  }

  private elderTalk(elder: Npc): void {
    const { quest, lesson } = game.get(),
      v = elder.voice!;
    if (quest === 'elder') this.begin(elder, ELDER_TALK.convite, () => this.dim(() => this.openDojo()));
    else if (quest === 'lesson') this.begin(elder, LESSONS[lesson]!.fala);
    else if (quest === 'train') this.begin(elder, ELDER_TALK.depois);
    else if (trained(quest)) this.begin(elder, ELDER_TALK.livre);
    else this.begin(elder, elder.met ? v.depois : v.primeira);
  }

  private farmerLines(): Speech[] {
    const { quest, reaped } = game.get();
    /* quem parou entre uma plantação e outra continua da segunda */
    if (quest === 'go' && reaped) return FARMER_TALK.metade;
    if (delivered(quest)) return FARMER_TALK.depois;
    return quest === 'carry' ? FARMER_TALK.lembrete : FARMER_TALK.pedido;
  }

  private atDoor(): boolean {
    const { x, y } = this.player.body;
    return Math.abs(x - HOME_DOOR.x) < 18 && y < HOME_DOOR.y + 24;
  }

  private door(dt: number): void {
    /* uma tecla que continua apertada volta a contar logo em seguida; soltar de verdade demora mais */
    this.idle = walk.y < 0 ? 0 : this.idle + dt;
    if (this.idle > 0.3) this.armed = true;
    if (this.leaving >= 0) {
      this.leaving += dt;
      if (this.leaving > FADE) this.scene.start('home', { back: true });
      return;
    }
    if (this.chat || this.veil || this.field || !this.atDoor()) return;
    const push = this.armed && walk.y < 0 && this.player.body.y < HOME_DOOR.y + 13;
    if (!push && !walk.wants('talk')) return;
    walk.done('talk');
    this.leaving = 0;
    audio.door();
  }

  /** quem está perto o bastante para conversar */
  private nearest(): Npc | undefined {
    const h = this.player.body,
      p = PADDIES[0]!,
      far = (n: Npc) => {
        const { x, y } = n.body;
        /* o agricultor no meio do arroz atende quem chega na beirada */
        if (n.who === 'farmer')
          return (
            8 + Math.hypot(Math.max(p.x - h.x, 0, h.x - p.x - p.w), Math.max(p.y - h.y, 0, h.y - p.y - p.h))
          );
        return Math.hypot(x - h.x, (y - h.y) * 1.2);
      };
    return this.npcs.filter((n) => n.voice && far(n) < REACH).sort((a, b) => far(a) - far(b))[0];
  }

  private begin(who: Npc, lines: Speech[], over?: () => void): void {
    this.chat = { with: who, lines, next: 0, over };
    who.met = true;
    const { met } = game.get(),
      key = this.known(who);
    if (!met.includes(key)) game.set({ met: [...met, key] });
    /* os dois se viram um para o outro */
    const h = this.player.body,
      dx = who.body.x - h.x,
      dy = who.body.y - h.y,
      wide = Math.abs(dx) > Math.abs(dy);
    h.facing = wide ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    who.body.facing = wide ? (dx > 0 ? 'left' : 'right') : dy > 0 ? 'up' : 'down';
    h.turn = who.body.turn = 0;
  }

  private converse(near: Npc | undefined): void {
    const { player } = this;
    if (!this.chat) {
      if (!near || this.leaving >= 0 || player.busy || !walk.wants('talk')) return;
      walk.done('talk');
      const v = near.voice!;
      if (near.who === 'farmer')
        this.begin(
          near,
          this.farmerLines(),
          game.get().quest === 'go' ? () => this.dim(() => this.enterField(game.get().reaped)) : undefined,
        );
      else if (near.who === 'elder') this.elderTalk(near);
      else this.begin(near, near.met ? v.depois : v.primeira);
    }
    const { chat } = this;
    if (!chat) return;
    if (game.get().talk) return;
    const line = chat.lines[chat.next++];
    if (!line) {
      chat.with.body.facing = chat.with.rest;
      this.chat = undefined;
      walk.clear();
      chat.over?.();
      return;
    }
    const { hero, night: late } = game.get(),
      { name } = HEROES[hero],
      text = (hero === 'atsu' && line.atsu ? line.atsu : line.fala)
        .replace('{nome}', name)
        .replace('Bom dia', late ? 'Boa noite' : 'Bom dia');
    this.mouth = this.t + text.length * PER_LETTER;
    const me = line.quem === 'heroi';
    game.set({
      talk: { who: me ? name : chat.with.voice!.name, face: me ? game.get().hero : chat.with.who, text },
    });
  }

  /** passeio de quem só enfeita a vila */
  private live(n: Npc, dt: number): void {
    const { body: b, route } = n;
    if (!route) return;
    if (n.once && n.leg >= route.length) {
      /* chegou: termina o passo e fica por ali */
      steer(b, 0, 0, dt, n.speed, n.pace);
      if (b.moving) return;
      n.route = undefined;
      /* o Ancião está de volta à praça: começa a anoitecer */
      game.set({ night: true });
      b.facing = n.rest;
      return;
    }
    if (this.chat?.with === n) {
      const { facing } = b;
      steer(b, 0, 0, dt, n.speed, n.pace);
      b.facing = facing;
      return;
    }
    const [gx, gy] = route[n.leg]!,
      dx = gx - b.x,
      dy = gy - b.y,
      left = Math.hypot(dx, dy),
      h = this.player.body,
      /* espera quem joga sair da frente, em vez de atravessar */
      hx = h.x - b.x,
      hy = h.y - b.y,
      inWay = Math.hypot(hx, hy) < 28 && hx * dx + hy * dy > 0;
    n.wait -= dt;
    if (left < 10) {
      n.leg = n.once ? n.leg + 1 : (n.leg + 1) % route.length;
      /* só para nas pontas do caminho */
      if (n.stop && n.leg % 4 === 1) n.wait = n.stop;
    }
    if (inWay || n.wait > 0 || left < 0.01) steer(b, 0, 0, dt, n.speed, n.pace);
    else steer(b, (dx / left) * n.speed, (dy / left) * n.speed, dt, n.speed, n.pace);
  }

  /** como cada pessoa fica anotada em "com quem já se conversou" */
  private known(n: Npc): string {
    return `dia-${n.voice?.name ?? ''}`;
  }

  private solid(x: number, y: number): boolean {
    return VILLAGE_SOLID.some((b) => touches(x, y, b.x, b.y, b.w, b.h));
  }

  /** dá para bater em paredes, árvores e barracas; na água e no arroz, não */
  private isHard(x: number, y: number): boolean {
    return (
      this.solid(x, y) &&
      Math.abs(x - river(y)) > 48 &&
      !PADDIES.some((b) => touches(x, y, b.x, b.y, b.w, b.h))
    );
  }

  private isFree(x: number, y: number): boolean {
    return (
      !this.solid(x, y) &&
      /* quem passeia dá passagem, para ninguém ficar preso */ !this.npcs.some(
        (n) => !n.route && blocks(n.body, this.player.body, x, y),
      )
    );
  }

  private drawNpc(n: Npc, speaking: boolean): Prop {
    const { body: b, who, doing } = n;
    return {
      base: b.y,
      draw: (x, t) => {
        const beat = doing === 'hoe' ? (t * 0.7) % 1 : (t * 0.8) % 1,
          swing = Math.sin(beat * Math.PI * 2),
          s = b.facing === 'left' ? -1 : 1,
          chatting = doing === 'chat' && Math.floor(t / 2.4 + (who === 'weaver' ? 1 : 0)) % 2 === 0,
          talking = Math.floor(t * 7) % 2 === 0 && (speaking || chatting);
        person(x, who, b.x, b.y, {
          ...look(b),
          t,
          talking,
          /* os braços acompanham a ferramenta */
          punch: doing === 'hoe' || doing === 'sweep' ? { n: 0, k: 0.36 + 0.02 * swing } : undefined,
        });
        /* cabo da enxada, da vassoura ou da bengala, em pontos soltos do punho até o chão */
        const stick = (x0: number, y0: number, x1: number, y1: number, c: string) => {
          for (let i = 0; i <= 26; i++) {
            const k = i / 26;
            R(x, '#23131f', b.x + (x0 + (x1 - x0) * k) * s, b.y + y0 + (y1 - y0) * k, 3, 2);
          }
          for (let i = 0; i <= 26; i++) {
            const k = i / 26;
            R(x, c, b.x + (x0 + (x1 - x0) * k) * s, b.y + y0 + (y1 - y0) * k, 2, 1);
          }
        };
        if (doing === 'cane' && !b.moving) stick(11, -20, 12, 0, '#8f684a');
        if (doing === 'sweep') {
          const a = 20 + swing * 7;
          stick(9, -34, a, -5, '#a87a48');
          for (let i = 0; i < 5; i++)
            R(x, i % 2 ? '#8c6c3c' : '#c9ad74', b.x + (a - 4 + i * 2) * s, b.y - 5, 2, 6);
          for (let i = 0; i < 4; i++)
            R(
              x,
              '#e3bcb8',
              b.x + (a + 6 + i * 4 + swing * 3) * s,
              b.y - 1 - ((i * 3 + Math.floor(t * 6)) % 5),
              2,
              1,
            );
        }
        if (doing === 'hoe') {
          const up = Math.max(0, swing) * 30;
          stick(8, -30, 24, -4 - up, '#8f684a');
          R(x, '#23131f', b.x + 21 * s, b.y - 5 - up, 9, 5);
          R(x, '#8d8998', b.x + 22 * s, b.y - 4 - up, 7, 3);
          if (swing < 0 && swing > -0.6)
            for (let i = 0; i < 5; i++)
              R(x, '#c6d8d0', b.x + (20 + i * 3) * s, b.y - 4 + swing * 14 * ((i % 3) + 1) * 0.4, 1, 2);
        }
      },
    };
  }

  /** balãozinho sobre quem conversa */
  private balloon(x: Ctx, n: Npc, t: number, q: (n: number) => number): void {
    const { body: b, who } = n;
    if (!n.voice || this.chat || this.field) return;
    const { quest: now } = game.get(),
      quest = (who === 'farmer' && now === 'go') || (who === 'elder' && now === 'elder');
    const Y = b.y - 66 + q(Math.sin(t * 2.6) * 1.6);
    R(x, '#23131f', b.x - 9, Y, 18, 11);
    R(x, '#23131f', b.x - 2, Y + 11, 5, 3);
    R(x, n.met ? '#b8ab90' : '#f0e2c0', b.x - 8, Y + 1, 16, 9);
    R(x, n.met ? '#b8ab90' : '#f0e2c0', b.x - 1, Y + 10, 3, 2);
    if (quest) {
      /* ponto de exclamação: é com ele que a missão continua */
      R(x, '#a8412f', b.x - 1, Y + 2, 2, 4);
      R(x, '#a8412f', b.x - 1, Y + 7, 2, 2);
    } else for (let i = 0; i < 3; i++) R(x, '#5e1c1b', b.x - 5 + i * 4, Y + 5, 2, 2);
  }

  private draw(): void {
    const { t, player, siege } = this,
      v = openView(180, 228, true),
      { x } = v,
      q = (n: number) => Math.round(n * v.scale) / v.scale,
      { ox, oy } = player.frame(v, VILLAGE),
      seen = (X: number, Y: number, w: number, h: number) =>
        X < ox + v.w && X + w > ox && Y < oy + v.h && Y + h > oy,
      speaker = t < this.mouth ? game.get().talk?.who : undefined,
      hero = HEROES[game.get().hero].name;
    x.fillStyle = '#101c1c';
    x.fillRect(0, 0, v.w, v.h);
    x.save();
    x.translate(-ox, -oy);
    x.drawImage(villageMap(), 0, 0);
    villageFlow(x, t, oy, v.h);
    siege?.ground(x, seen);
    const things: Prop[] = siege ? siege.props(seen) : VILLAGE_PROPS.filter((p) => seen(...p.area));
    PADDIES.forEach((p, n) => {
      if (!seen(p.x - 10, p.y - 30, p.w + 20, p.h + 40)) return;
      paintCut(x, n, this.cut[n]!);
      things.push(...standing(n, this.cut[n]!));
    });
    for (const n of this.npcs)
      if (seen(n.body.x - 40, n.body.y - 80, 80, 90))
        things.push(this.drawNpc(n, !!speaker && speaker !== hero && this.chat?.with === n));
    if (!siege) things.push(...this.flock.props());
    things.push(...this.posts.props());
    things.push({
      base: player.body.y,
      draw: () => player.draw(x, siege ? siege.heroTalks : Math.floor(t * 7) % 2 === 0 && speaker === hero),
    });
    things.sort((a, b) => a.base - b.base).forEach((p) => p.draw(x, t));
    const chip = (t - this.chop.at) / 0.5;
    if (chip < 1) chaff(x, this.chop.x, this.chop.y, chip);
    if (!siege) villageAir(x, t);
    if (!siege && this.dusk < 1) {
      x.restore();
      skyShade(v, t, ox, oy, 1 - this.dusk);
      x.save();
      x.translate(-ox, -oy);
    }
    if (this.dusk) {
      const h = player.body,
        lights: Light[] = [[h.x, h.y - 18, 84, 0.7]];
      if (this.flock.raging) for (const c of this.flock.hens) lights.push([c.x, c.y - 8 - c.z, 26, 0.5]);
      if (siege) lights.push(...siege.lights());
      /* a noite cobre a tela toda; números e balões vêm por cima dela */
      x.restore();
      night(v, ox, oy, t, this.dusk, lights);
      x.save();
      x.translate(-ox, -oy);
    }
    if (siege) siege.above(x, seen);
    else this.flock.over(x);
    this.posts.over(x);
    this.npcs.forEach((n) => this.balloon(x, n, t, q));
    x.restore();
    if (siege) {
      mood(v, '34,4,8', 0.6, '#ffc2a8');
      siege.screen(v, ox, oy);
    } else {
      shafts(v, t, ox, 0.16 * (1 - this.dusk));
      pixelPetals(x, v.w, v.h, t, 22);
      mood(v, '20,10,24', 0.42, '#fff2dc');
    }
    showView(v.scale, true);
    const dark = Math.max(
      1 - ss(0.05, 0.5, t),
      this.leaving >= 0 ? ss(0, FADE, this.leaving) : 0,
      this.veil ? 1 - Math.min(1, Math.abs(this.veil.t - FADE) / FADE) : 0,
      this.ko >= 0 ? ss(KO.dark, KO.dark + 0.7, this.ko) * (1 - ss(KO.light, KO.light + 0.8, this.ko)) : 0,
    );
    if (dark > 0) fade(0x050103, Math.ceil(dark * 8) / 8);
  }
}
