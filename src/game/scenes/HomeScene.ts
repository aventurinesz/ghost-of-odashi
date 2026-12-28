import { HEROES, MOTHER_NAME, WAKE_NARRATION, WAKE_TALK } from '../../art/homeScript';
import { ATTACK_TALK } from '../../art/attackScript';
import { GODDESS_TALK } from '../../art/goddessScript';
import { MOTHER_TALK } from '../../art/riceScript';
import { hash, ss, type Ctx } from '../../art/util';
import type { Speech } from '../../art/villageScript';
import { audio } from '../../audio/AudioDirector';
import { fade } from '../../art/frame';
import { R, glow, mood, openView, shadow, showView } from '../../pixel/draw';
import { eyelids } from '../../pixel/dream';
import {
  FUTON,
  MAP,
  PROPS,
  SOLID,
  STOVE,
  embers,
  futon,
  garden,
  houseMap,
  airLight,
  floorLight,
  quilt,
  steam,
  type Prop,
} from '../../pixel/house';
import { person, sleeper } from '../../pixel/people';
import { sack } from '../../pixel/rice';
import { delivered, game } from '../../state/game';
import { autosave, saveNow } from '../../state/save';
import { DIM, light } from '../../state/light';
import { BEGINNER, stats } from '../../state/stats';
import { refill } from '../../state/vitals';
import { HERO_PACE, HERO_SPEED, Player } from '../Player';
import { walk } from '../walk';
import { blocks, look, steer, touches, walker, type Walker } from '../walker';
import { StageScene } from './StageScene';

/* TEMPOS do despertar, em segundos */
const SIT = 8;
const TALK = 9;
/** quanto tempo a boca mexe por letra da fala */
const PER_LETTER = 0.03;
/** depois da conversa: a mãe se levanta, a criança também, e o controle passa a quem joga */
const MOTHER_GOES = 0.6;
const STAND = 1.5;
/** pausa de pé antes de começar a andar */
const RISE = 0.25;
/** onde a criança para, já fora da cama */
const BESIDE = { x: 254, y: 226 };

const MOTHER_SPEED = 72;
const MOTHER_PACE = 1.35;
/** a porta para a vila: basta andar até ela */
const EXIT = { x: 224, y: 107 };
/** onde fica a sacola entregue, ao lado do fogão */
const SACK = { x: STOVE.x - 40, y: STOVE.y - 6 };
/** distância para conversar com a mãe */
const REACH = 44;
/** duração do escurecer ao trocar de lugar */
const FADE = 0.35;

/** caminho da mãe, do futon até o fogão */
const ROUTE: [number, number][] = [
  [STOVE.x, 228],
  [STOVE.x, STOVE.y],
];
/** A manhã em casa, em pixel e vista de cima: acordar, o bom-dia e a casa livre para andar. */
export class HomeScene extends StageScene {
  private t = 0;
  /** segundos desde o fim da conversa; -1 enquanto ela não acabou */
  private after = -1;
  /** conversa em andamento, e o que acontece quando ela acaba */
  private lines: Speech[] | undefined;
  private over = () => {};
  /** próxima fala da conversa, e até quando a boca de quem fala se mexe */
  private line = 0;
  private mouth = 0;
  private leg = 0;
  /** segundos desde que a cena abriu */
  private entered = 0;
  /** segundos desde que se escolheu sair; -1 enquanto não */
  private leaving = -1;
  /** a porta só funciona depois de soltar a tecla com que se entrou */
  private armed = false;
  /** há quanto tempo a tecla para cima está solta */
  private idle = 0;
  private player!: Player;
  private mother!: Walker;
  /** segundos até o primeiro estrondo do ataque e depois dele; undefined quando nada vai acontecer */
  private doom: number | undefined;
  /** a vila já está sendo atacada? */
  private siege = false;
  /** quando a casa tremeu pela última vez */
  private shaken = -9;

  constructor() {
    super('home');
  }

  /** back: voltando da vila, com a conversa da manhã já terminada; at: onde o jogo salvo parou */
  init({ back = false, at }: { back?: boolean; at?: { x: number; y: number } } = {}): void {
    /* história nova: apaga a anterior antes de criar o herói, que nasce com o braço e a arma da missão atual */
    if (!back) {
      game.set({ quest: 'none', reaped: 0, lesson: 0, count: 0, tasks: {}, night: false, met: [] });
      game.set({ coins: 0, weapons: [], weapon: 'katana', shop: false });
      stats.set(BEGINNER);
      light.set({ ...DIM, rest: 0 });
      refill();
    }
    this.t = back ? 100 : 0;
    this.after = back ? 99 : -1;
    this.leaving = -1;
    this.lines = undefined;
    if (!back)
      this.begin(
        WAKE_TALK.map(({ quem, ...line }) => ({ quem: quem === 'mae' ? 'morador' : 'heroi', ...line })),
        () => (this.after = 0),
      );
    this.armed = false;
    this.idle = 0;
    this.line = 0;
    this.mouth = 0;
    this.leg = back ? ROUTE.length : 0;
    this.entered = 0;
    /* a história já foi contada: o ataque começa logo */
    this.doom = back && game.get().quest === 'told' ? -1.4 : undefined;
    this.siege = back && game.get().quest === 'attack';
    if (this.siege) audio.mood('siege');
    walk.clear();
    const free = (x: number, y: number) => this.isFree(x, y);
    this.player = back
      ? new Player(EXIT.x, EXIT.y + 12, 'down', free)
      : new Player(FUTON.x + 32, FUTON.y + 64, 'down', free, { x: 232, y: 196 });
    this.player.hard = (x, y) => SOLID.some((b) => touches(x, y, b.x, b.y, b.w, b.h));
    if (at && touches(at.x, at.y, 0, 0, MAP.w, MAP.h) && !this.player.hard(at.x, at.y))
      this.player.place(at.x, at.y);
    this.mother = back ? walker(STOVE.x, STOVE.y, 'up') : walker(262, 214, 'left');
    game.set({ near: undefined, free: back });
    /* quem entrou antes de escurecer de vez já encontra a missão da noite */
    if (back && game.get().night && game.get().quest === 'free') game.set({ quest: 'return' });
  }

  protected paint(dt: number): void {
    this.t += dt;
    audio.feed();
    this.speak();
    if (this.after >= 0) {
      this.after += dt;
      this.moveMother(dt);
      this.moveHero(dt);
    }
    if (this.after >= STAND) this.player.follow(dt);
    this.entered += dt;
    this.menace(dt);
    this.door(dt);
    if (game.get().free && !this.lines && this.leaving < 0) autosave(dt, 'home', this.player.body);
    this.draw();
  }

  /** a terra treme e, passado o susto, os dois falam */
  private menace(dt: number): void {
    if (this.doom === undefined || this.leaving >= 0) return;
    const before = this.doom,
      now = (this.doom = before + dt);
    if (before < 0 && now >= 0) {
      this.quake(10, 1.4);
      this.siege = true;
      audio.mood('siege');
      this.player.body.facing = this.mother.facing = 'up';
    }
    if (now < 1.5) return;
    this.doom = undefined;
    this.begin(ATTACK_TALK.estrondo, () => {
      game.set({ quest: 'attack', near: undefined });
      saveNow();
    });
  }

  private quake(power: number, time: number): void {
    this.player.jolt(power, time);
    this.shaken = this.t;
    audio.boom();
  }

  /** abre um pouco, pisca e abre de vez; pisca de novo quando a criança se senta */
  private lids(): number {
    const t = this.t;
    if (t < 3) return 0.5 * ss(1, 2.2, t) * (1 - ss(2.4, 2.9, t));
    if (t < SIT - 0.4) return 2 * ss(3, 4.8, t);
    return 2 * Math.max(1 - ss(SIT - 0.4, SIT - 0.05, t), ss(SIT + 0.05, SIT + 0.7, t));
  }

  private begin(lines: Speech[], over: () => void): void {
    this.lines = lines;
    this.over = over;
    this.line = 0;
  }

  private speak(): void {
    const { t } = this,
      s = game.get();
    game.set({ caption: WAKE_NARRATION, captionOn: t > 2 && t < SIT - 1 });
    if (t < TALK || s.talk || !this.lines) return;
    /* a caixa fechou: vem a próxima fala, ou a conversa terminou */
    const next = this.lines[this.line++];
    if (!next) {
      this.lines = undefined;
      walk.clear();
      this.over();
      return;
    }
    if (next.estrondo) this.quake(6, 0.9);
    const { name } = HEROES[s.hero],
      text = (s.hero === 'atsu' && next.atsu ? next.atsu : next.fala).replace('{nome}', name);
    this.mouth = t + text.length * PER_LETTER;
    const mother = next.quem === 'morador';
    game.set({ talk: { who: mother ? MOTHER_NAME : name, face: mother ? 'mother' : s.hero, text } });
  }

  private moveMother(dt: number): void {
    const m = this.mother,
      goal = ROUTE[this.leg],
      go = (x: number, y: number) => steer(m, x, y, dt, MOTHER_SPEED, MOTHER_PACE);
    if (this.after < MOTHER_GOES + RISE) return;
    if (this.doom !== undefined && this.doom > 0) {
      go(0, 0);
      return;
    }
    if (this.lines) {
      /* para onde estiver e olha para a criança */
      const h = this.player.body,
        dx = h.x - m.x,
        dy = h.y - m.y;
      go(0, 0);
      m.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      return;
    }
    if (!goal) {
      go(0, 0);
      m.facing = 'up';
      return;
    }
    const dx = goal[0] - m.x,
      dy = goal[1] - m.y,
      left = Math.hypot(dx, dy),
      last = this.leg === ROUTE.length - 1;
    /* faz a curva antes de chegar na esquina e diminui o passo no fim */
    if (left < (last ? 1.5 : 16)) {
      this.leg++;
      return;
    }
    const speed = last ? Math.min(MOTHER_SPEED, 14 + left * 3) : MOTHER_SPEED;
    go((dx / left) * speed, (dy / left) * speed);
  }

  private moveHero(dt: number): void {
    const h = this.player.body;
    if (this.after < STAND) return;
    if (this.after < STAND + RISE) {
      h.facing = 'right';
      return;
    }
    if (!game.get().free) {
      if (this.lines) {
        this.player.update(dt, false);
        return;
      }
      /* sai da cama andando, e só então o controle passa a quem joga */
      const dx = BESIDE.x - h.x,
        dy = BESIDE.y - h.y,
        left = Math.hypot(dx, dy);
      if (left > 3) {
        const speed = Math.min(HERO_SPEED * 0.8, 24 + left * 4);
        steer(h, (dx / left) * speed, (dy / left) * speed, dt, HERO_SPEED, HERO_PACE);
        return;
      }
      /* a caminho da cozinha, a mãe se vira e pede o arroz */
      this.begin(MOTHER_TALK.pedido, () => game.set({ free: true, quest: 'go' }));
      return;
    }
    this.player.update(dt, this.leaving < 0 && !this.lines && this.doom === undefined);
  }

  private atDoor(): boolean {
    const { x, y } = this.player.body;
    return game.get().free && Math.abs(x - EXIT.x) < 36 && y < EXIT.y + 14;
  }

  private nearMother(): boolean {
    const { mother: m } = this,
      h = this.player.body;
    return game.get().free && this.leg >= ROUTE.length && Math.hypot(m.x - h.x, (m.y - h.y) * 1.2) < REACH;
  }

  /** conversa com a mãe na cozinha, conforme o ponto da missão */
  private greet(): void {
    const { quest } = game.get();
    if (this.player.busy || !walk.wants('talk')) return;
    walk.done('talk');
    const h = this.player.body,
      dx = this.mother.x - h.x,
      dy = this.mother.y - h.y;
    h.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    h.turn = 0;
    if (quest === 'carry')
      this.begin(MOTHER_TALK.entrega, () => {
        game.set({ quest: 'elder', near: undefined });
        saveNow();
        audio.success();
      });
    else if (quest === 'return')
      this.begin(GODDESS_TALK.historia, () => {
        game.set({ quest: 'told', near: undefined });
        saveNow();
        this.doom = -0.9;
      });
    else if (quest === 'attack') this.begin(ATTACK_TALK.cuidado, () => {});
    else
      this.begin(
        quest === 'elder' ? MOTHER_TALK.depois : delivered(quest) ? MOTHER_TALK.treino : MOTHER_TALK.lembrete,
        () => {},
      );
  }

  private door(dt: number): void {
    /* uma tecla que continua apertada volta a contar logo em seguida; soltar de verdade demora mais */
    this.idle = walk.y < 0 ? 0 : this.idle + dt;
    if (this.idle > 0.3) this.armed = true;
    if (this.leaving >= 0) {
      this.leaving += dt;
      if (this.leaving > FADE) this.scene.start('village', {});
      return;
    }
    const calm = !this.lines && this.doom === undefined,
      at = calm && this.atDoor(),
      mother = calm && this.nearMother(),
      near = at
        ? 'Sair para a vila'
        : mother
          ? game.get().quest === 'carry'
            ? 'Entregar o arroz'
            : `Conversar: ${MOTHER_NAME}`
          : undefined;
    if (game.get().near !== near) game.set({ near });
    if (mother) this.greet();
    if (!at) return;
    const push = this.armed && walk.y < 0 && this.player.body.y < EXIT.y + 3;
    if (!push && !walk.wants('talk')) return;
    walk.done('talk');
    this.leaving = 0;
    audio.door();
    game.set({ near: undefined });
  }

  /** só os pés contam na colisão */
  private isFree(x: number, y: number): boolean {
    const h = this.player.body,
      onSack = (a: number, b: number) =>
        delivered(game.get().quest) && touches(a, b, SACK.x - 11, SACK.y - 8, 22, 8);
    if (onSack(x, y) && !onSack(h.x, h.y)) return false;
    return (
      !SOLID.some((b) => touches(x, y, b.x, b.y, b.w, b.h)) && !blocks(this.mother, this.player.body, x, y)
    );
  }

  /** poeira e lascas que caem do teto quando a casa treme */
  private crumbs(x: Ctx): void {
    const u = (this.t - this.shaken) / 1.8;
    if (u > 1) return;
    for (let i = 0; i < 70; i++) {
      const late = hash(i, 3) * 0.35,
        k = (u - late) / 0.65;
      if (k < 0 || k > 1) continue;
      R(
        x,
        `rgba(${i % 3 ? '214,190,158' : '120,92,70'},${(0.8 * (1 - k)).toFixed(2)})`,
        hash(i, 1) * MAP.w,
        hash(i, 2) * MAP.h - 40 + k * k * 70,
        1 + (i % 3),
        i % 4 ? 1 : 3,
      );
    }
  }

  private draw(): void {
    const { t, mother: m, after } = this,
      h = this.player.body,
      who = game.get().hero,
      v = openView(180, 228, true),
      { x } = v,
      q = (n: number) => Math.round(n * v.scale) / v.scale,
      { ox, oy } = this.player.frame(v, MAP);
    x.fillStyle = '#120a10';
    x.fillRect(0, 0, v.w, v.h);
    x.save();
    x.translate(-ox, -oy);
    x.drawImage(houseMap(), 0, 0);
    garden(x, t);
    if (game.get().night) {
      /* o jardim visto da porta também anoiteceu */
      x.save();
      x.globalCompositeOperation = 'multiply';
      x.fillStyle = this.siege ? '#a8402c' : '#4a5490';
      x.fillRect(176, 18, 96, 64);
      x.restore();
    }
    if (this.siege)
      /* o clarão do incêndio entra pela porta */
      glow(x, EXIT.x, 70, 150, '255,84,36', 0.34 + 0.06 * Math.sin(t * 7) + 0.04 * Math.sin(t * 17));
    floorLight(x, t);
    embers(x, t);

    futon(x);
    const up = after >= STAND,
      sitting = !up && t >= SIT;
    if (!up && !sitting) sleeper(x, who, h.x, FUTON.y + 22, !(t > 5 && t % 3.4 > 0.15));
    if (!up && !sitting) {
      /* a coberta sobe e desce com a respiração */
      x.save();
      x.translate(0, q(-0.6 - 0.6 * Math.sin(t * 1.8)));
      quilt(x, false, 0);
      x.restore();
    }

    const flap = Math.floor(t * 7) % 2 === 0,
      speaker = t < this.mouth ? game.get().talk?.who : undefined,
      motherTalks = flap && ((t > 2 && t < SIT - 1) || speaker === MOTHER_NAME),
      heroTalks = flap && !!speaker && speaker !== MOTHER_NAME,
      things: Prop[] = [
        ...PROPS,
        {
          base: m.y,
          draw: () =>
            person(x, 'mother', m.x, m.y, {
              ...look(m),
              t,
              cooking: this.leg >= ROUTE.length && !this.lines,
              low: after < MOTHER_GOES,
              talking: motherTalks,
            }),
        },
      ];
    if (sitting)
      things.push({
        base: h.y,
        draw: () => {
          person(x, who, h.x, h.y, {
            facing: t > SIT + 0.8 ? 'right' : 'down',
            low: true,
            t,
            talking: heroTalks,
          });
          quilt(x, true, 0);
        },
      });
    if (up) {
      quilt(x, true, 0);
      things.push({
        base: h.y,
        draw: () => {
          this.player.draw(x);
        },
      });
    }
    if (delivered(game.get().quest))
      things.push({
        base: SACK.y,
        draw: () => {
          shadow(x, SACK.x + 2, SACK.y - 1, 13, 4);
          sack(x, SACK.x, SACK.y - 11, 24, 22);
        },
      });
    things.sort((a, b) => a.base - b.base).forEach((p) => p.draw(x, t));
    steam(x, t);
    airLight(x, t);
    this.crumbs(x);
    x.restore();
    /* de noite, a luz que entra é a da lua */
    mood(v, '8,5,14', 0.55, this.siege ? '#c88c94' : game.get().night ? '#7478b4' : '#ffffff');
    eyelids(this.lids(), v.w, v.h, x);
    showView(v.scale, true);
    /* clareia ao voltar da vila e escurece ao sair */
    const dark = Math.max(
      after > 90 && this.entered < 0.5 ? 1 - ss(0.05, 0.5, this.entered) : 0,
      this.leaving >= 0 ? ss(0, FADE, this.leaving) : 0,
    );
    if (dark > 0) fade(0x050103, Math.ceil(dark * 8) / 8);
  }
}
