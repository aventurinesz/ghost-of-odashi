import { ATTACK_TALK, TOO_MANY } from '../art/attackScript';
import { cl, ctxOf, lerp, mk, ss, type Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import { SIZE } from '../pixel/beasts';
import { R, glow, shadow, type View } from '../pixel/draw';
import { eyelids } from '../pixel/dream';
import type { Prop } from '../pixel/house';
import { overlord, overlordAir, type Move, type Stance } from '../pixel/overlord';
import type { Light } from '../pixel/night';
import { person } from '../pixel/people';
import { blaze, cinders, scorch, smoke } from '../pixel/ruin';
import { VILLAGE, VILLAGE_PROPS, type VillageProp } from '../pixel/village';
import { BURNT, EMBERS, GONE, HOME, NEIGHBOR, WRECKS, burning, remains, type Wreck } from '../pixel/wrecks';
import { game } from '../state/game';
import { toll } from '../state/settings';
import { hurt, vitals } from '../state/vitals';
import type { Player } from './Player';
import { npc, type Npc } from './crowd';
import { Horde, type Foe } from './horde';
import { Voices, wait, type Script } from './stage';
import { look, steer, walker, type IsFree, type Walker } from './walker';

/*
 * O ATAQUE À VILA, do momento em que se sai de casa até a mãe levar quem joga embora.
 * Mude aqui o tamanho da luta.
 */
/** quantas criaturas derrubar até Kurogane aparecer, e o tempo máximo de luta, em segundos */
const ENOUGH = 13;
const LONGEST = 95;
/** quantas atacam juntas, no começo e no fim */
const FEW = 3;
const MANY = 6;
/** abaixo desta vida não se cai mais: Kurogane chega antes da hora */
const LAST_BREATH = 6;
/** quanto dura a imagem parada do golpe, em segundos */
const IMPACT = 0.62;
/** quanto Kurogane leva para chegar a cada pose, em segundos */
const POSE = 0.16;

/** KUROGANE, o mesmo que se reencontra na cidade do grande shogunato */
interface Boss {
  x: number;
  y: number;
  z: number;
  s: number;
  move: Move;
  /** quando essa pose começou, e quanto leva para chegar nela */
  since: number;
  time: number;
  white: boolean;
}

interface Mother {
  body: Walker;
  kneel: boolean;
  lantern: boolean;
}

/** moradores correndo sem parar, cada um com o seu caminho */
const panic = (): Npc[] => {
  const run = (who: Npc['who'], route: [number, number][], speed = 98) =>
    npc(who, ...route[0]!, 'down', { route, speed });
  return [
    run('neighbor', [
      [330, 420],
      [510, 484],
      [576, 588],
      [622, 712],
      [628, 890],
      [622, 712],
      [576, 588],
      [510, 484],
    ]),
    run('hostess', [
      [794, 512],
      [1000, 518],
      [1146, 520],
      [1000, 518],
      [794, 512],
      [812, 350],
    ]),
    run('merchant', [
      [640, 740],
      [740, 736],
      [640, 740],
      [626, 640],
      [560, 560],
      [626, 640],
    ]),
    run(
      'kid',
      [
        [540, 470],
        [470, 440],
        [300, 404],
        [470, 440],
        [540, 470],
        [600, 440],
      ],
      106,
    ),
    run('weaver', [
      [203, 712],
      [420, 720],
      [600, 722],
      [420, 720],
    ]),
  ];
};

export class Siege {
  readonly horde: Horde;
  readonly people = panic();
  /** quem joga está no comando? */
  control = false;
  /** para onde a câmera olha, quando não é para quem joga */
  aim: { x: number; y: number } | undefined;
  private readonly voices: Voices;
  private readonly script: Script;
  private readonly fallen = new Map<Wreck, number>();
  private t = 0;
  /** desde quando a casa de quem joga queima */
  private homeAt = Infinity;
  private broken = false;
  private boss: Boss | undefined;
  /** segundos desde o golpe de Kurogane; -1 antes dele */
  private impact = -1;
  private mother: Mother | undefined;
  /** a lanterna no ar */
  private thrown: { x: number; y: number } | undefined;
  /** fogo que separa a mãe das criaturas: x, pé e quando acendeu */
  private wall: [number, number, number][] = [];
  /** pálpebras: 2 abertas, 0 fechadas */
  private lids = 2;
  private flash = 0;

  /** over: chamada quando a tela já está escura e a mãe levou quem joga embora */
  constructor(
    private readonly player: Player,
    private readonly isFree: IsFree,
    private readonly over: () => void,
  ) {
    this.horde = new Horde(isFree);
    this.voices = new Voices(() => this.quake(7, 0.7));
    for (const w of WRECKS) if (w.at === 0) this.fallen.set(w, -9);
    this.script = this.story();
    /* os moradores fogem, e as criaturas vão atrás */
    this.people.forEach((p, i) => {
      if (p.who !== 'kid') this.horde.spawn(i % 2 ? 'imp' : 'oni', p.body.x - 60, p.body.y, p.body);
    });
  }

  update(dt: number): void {
    this.t += dt;
    this.flash = Math.max(0, this.flash - dt);
    if (this.impact >= 0) this.impact += dt;
    for (const w of WRECKS) if (!this.fallen.has(w) && this.t >= w.at) this.topple(w);
    this.script.next(dt);
    const { player } = this,
      safe = !this.control || player.rolling || player.pain > 0;
    /* na imagem parada do golpe, o mundo inteiro para */
    if (this.impact < 0 || this.impact > IMPACT)
      this.horde.update(dt, player.body, safe, (n, from) => this.wound(n, from));
  }

  /** muda a pose de Kurogane */
  private act(move: Move, time = POSE): void {
    Object.assign(this.boss!, { move, time, since: this.t });
  }
  private stance({ s, z, move, since, time, white }: Boss): Stance {
    return { s, z, white, move, phase: 1, u: move === 'walk' ? 0.25 : (this.t - since) / time };
  }

  private quake(power: number, time: number): void {
    this.player.jolt(power, time);
    audio.boom();
  }

  /** desaba uma construção */
  private topple(w: Wreck): void {
    this.fallen.set(w, this.t);
    const [X, , wide] = w.prop.area,
      cx = X + wide / 2,
      far = Math.hypot(cx - this.player.body.x, w.prop.base - this.player.body.y);
    for (let i = 0; i < 6; i++) this.horde.burst(X + (wide * (i + 0.5)) / 6, w.prop.base - 50, 8, 130);
    if (far < 520) this.quake(far < 260 ? 5 : 3, 0.6);
  }

  private wound(damage: number, from: Foe): void {
    const { player } = this,
      n = toll(damage),
      h = player.body,
      far = Math.hypot(h.x - from.x, h.y - from.y) || 1;
    player.hit((h.x - from.x) / far, (h.y - from.y) / far);
    this.horde.burst(h.x, h.y - 20, 6, 70);
    if (vitals.get().life - n <= LAST_BREATH) {
      vitals.set({ life: LAST_BREATH });
      this.broken = true;
    } else hurt(n);
  }

  /** um lugar perto de quem joga por onde uma criatura possa sair */
  private burrow(): { x: number; y: number } | undefined {
    const { x, y } = this.player.body;
    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2,
        d = 62 + Math.random() * 60,
        X = x + Math.cos(a) * d,
        Y = y + Math.sin(a) * d * 0.75;
      if (X < 70 || X > VILLAGE.w - 60) continue;
      /* nas primeiras tentativas, só onde nada atrapalha o caminho dela */
      if ((i > 16 ? [1] : [0.35, 0.7, 1]).every((u) => this.isFree(lerp(x, X, u), lerp(y, Y, u))))
        return { x: X, y: Y };
    }
    return undefined;
  }

  private get speaking(): boolean {
    return Math.floor(this.t * 7) % 2 === 0;
  }
  get heroTalks(): boolean {
    return this.voices.speaker === 'hero' && this.speaking;
  }

  /** a mãe corre até um ponto */
  private *run(x: number, y: number, speed: number): Script {
    const m = this.mother!.body;
    for (;;) {
      const dt = yield,
        left = Math.hypot(x - m.x, y - m.y);
      if (left < 5) break;
      steer(m, ((x - m.x) / left) * speed, ((y - m.y) / left) * speed, dt, speed, 1.6);
    }
    for (let i = 0; i < 8; i++) steer(m, 0, 0, yield, speed, 1.6);
  }

  /* ---------- o roteiro ---------- */
  private *story(): Script {
    const { voices } = this;
    game.set({ free: false });
    yield* wait(0.9);
    this.aim = { x: 512, y: 262 };
    yield* wait(1.5);
    this.topple(NEIGHBOR);
    audio.roar(0.5);
    yield* wait(1.7);
    this.aim = undefined;
    yield* wait(1);
    yield* voices.say(ATTACK_TALK.vila);
    game.set({ free: true });
    this.control = true;
    yield* this.fight();
    this.control = false;
    game.set({ free: false, captionOn: false });
    yield* this.fall();
    yield* this.rescue();
    this.over();
  }

  private *fight(): Script {
    const { horde } = this;
    let t = 0,
      next = 0.3,
      caption = 0;
    while (!this.broken && horde.fallen < ENOUGH && t < LONGEST) {
      const dt = yield;
      t += dt;
      next -= dt;
      const crowd = horde.hunters.length;
      if (next <= 0 && crowd < Math.min(MANY, FEW + Math.floor(t / 11))) {
        const at = this.burrow(),
          tall =
            horde.fallen > 2 &&
            Math.random() < 0.4 &&
            horde.hunters.filter((f) => f.kind === 'oni').length < 2;
        if (at) horde.spawn(tall ? 'oni' : 'imp', at.x, at.y);
        next = lerp(1.5, 0.6, cl(t / 40));
      }
      if (!caption && horde.fallen >= 4) {
        caption = t;
        game.set({ caption: TOO_MANY, captionOn: true });
      }
      if (caption && t > caption + 3.4) game.set({ captionOn: false });
    }
  }

  /** Kurogane cai do céu e, com um golpe só, acaba a luta */
  private *fall(): Script {
    const { horde, player } = this,
      h = player.body;
    horde.awed = true;
    this.homeAt = this.t;
    yield* wait(0.7);
    for (let i = 0; i < 4; i++) {
      const at = this.burrow();
      if (at) horde.spawn(i % 2 ? 'oni' : 'imp', at.x, at.y);
      yield* wait(0.16);
    }
    yield* this.voices.say(ATTACK_TALK.cercado);

    /* a sombra cresce no chão antes de ele cair do céu */
    const s = this.isFree(h.x + 50, h.y) ? 1 : -1,
      boss: Boss = (this.boss = {
        ...{ x: h.x + s * 76, y: h.y + 1, z: 420, s: -s, white: false },
        ...{ move: 'air', since: this.t, time: 0.3 },
      });
    h.facing = s > 0 ? 'right' : 'left';
    this.aim = { x: h.x + s * 34, y: h.y - 56 };
    yield* wait(0.85, (u) => (boss.z = 420 * (1 - u * u)));
    boss.z = 0;
    this.act('land', 0.1);
    this.quake(11, 0.8);
    horde.scatter(boss.x, boss.y, 190);
    horde.burst(boss.x, boss.y - 4, 26, 190);
    yield* wait(0.8);
    this.act('roar', 0.3);
    audio.roar(1);
    player.jolt(4, 1);
    yield* wait(1.25);
    this.act('wind', 0.4);
    yield* wait(0.75);

    /* o golpe */
    this.act('cut', 0.12);
    boss.x -= s * 16;
    audio.slash();
    audio.loop('numb');
    this.impact = 0;
    yield* wait(IMPACT);
    player.maimed = true;
    player.jolt(12, 0.7);
    vitals.set({ life: 1 });
    horde.burst(h.x, h.y - 26, 46, 210);
    player.faint();
    yield* wait(0.3, (u) => (player.lying = { fall: u, shut: false }));
    yield* wait(0.9);
    this.act('walk');
    yield* wait(0.7, (u) => (this.lids = 2 - 1.55 * ss(0, 1, u)));
    yield* wait(0.5);
    yield* wait(0.8, (u) => (this.lids = 0.45 + 0.75 * ss(0, 1, u)));
    yield* this.voices.say(ATTACK_TALK.queda);
    /* ele se aproxima para acabar com tudo */
    const from = boss.x;
    yield* wait(0.6, (u) => (boss.x = from + -s * 6 * u));
    this.act('wind', 0.4);
    yield* wait(0.5);
  }

  /** de onde a mãe pode vir correndo sem atravessar uma parede */
  private approach(s: number): { x: number; y: number } {
    const { x, y } = this.player.body;
    for (const [dx, dy] of [
      [-s * 200, 0],
      [-s * 170, -90],
      [-s * 170, 90],
      [0, 190],
      [0, -190],
    ] as const)
      if ([0.2, 0.4, 0.6, 0.8, 1].every((u) => this.isFree(x + dx * u, y + dy * u)))
        return { x: x + dx, y: y + dy };
    return { x: x - s * 200, y: y + 14 };
  }

  private *rescue(): Script {
    const { horde, player } = this,
      h = player.body,
      boss = this.boss!,
      s = -boss.s,
      start = this.approach(s),
      m: Mother = (this.mother = { body: walker(start.x, start.y, 'down'), kneel: false, lantern: true });
    yield* this.voices.say(ATTACK_TALK.grito);
    this.lids = 2;
    yield* this.run(h.x + s * 10, h.y + 9, 215);
    m.body.facing = s > 0 ? 'right' : 'left';
    m.body.turn = 0;

    /* a lanterna voa e o fogo toma conta */
    m.lantern = false;
    audio.swipe();
    const x0 = m.body.x + s * 10,
      y0 = m.body.y - 26,
      x1 = boss.x,
      y1 = boss.y - 78;
    yield* wait(
      0.32,
      (u) => (this.thrown = { x: lerp(x0, x1, u), y: lerp(y0, y1, u) - Math.sin(u * Math.PI) * 26 }),
    );
    this.thrown = undefined;
    this.flash = 0.35;
    audio.ignite();
    player.jolt(8, 0.6);
    horde.burst(x1, y1, 40, 240);
    horde.scatter(h.x, h.y, 330);
    this.act('hurt', 0.12);
    boss.white = true;
    for (let i = 0; i < 9; i++)
      this.wall.push([h.x + s * (36 + (i % 3) * 7), h.y - 34 + i * 8, this.t + i * 0.03]);
    yield* wait(0.12);
    boss.white = false;
    yield* wait(0.55, (u) => (boss.x = x1 + s * 66 * (1 - (1 - u) ** 2)));
    audio.roar(0.7);
    this.act('roar', 0.2);
    yield* wait(0.7);
    this.act('walk');

    yield* this.run(h.x + s * 3, h.y - 9, 130);
    m.body.facing = 'down';
    m.body.turn = 0;
    m.kneel = true;
    this.aim = { x: h.x, y: h.y - 30 };
    yield* wait(0.4);
    yield* this.voices.say(ATTACK_TALK.resgate);
    yield* wait(1.5, (u) => (this.lids = 2 * (1 - ss(0, 1, u))));
    yield* wait(0.7);
  }

  /* ---------- o desenho ---------- */
  ground(x: Ctx, seen: (X: number, Y: number, w: number, h: number) => boolean): void {
    for (const [X, Y, n] of BURNT) if (seen(X - 52, Y - 25, 104, 50)) scorch(x, X, Y, n, this.t);
    this.horde.ground(x);
  }

  props(seen: (X: number, Y: number, w: number, h: number) => boolean): Prop[] {
    const { t } = this,
      out: Prop[] = [];
    for (const p of VILLAGE_PROPS) {
      if (GONE.has(p) || !seen(...p.area)) continue;
      out.push(this.standing(p));
    }
    for (const [X, Y, size] of EMBERS)
      if (seen(X - 17, Y - 54, 34, 54)) out.push({ base: Y, draw: (x) => blaze(x, X, Y, size, t) });
    for (const [X, Y, at] of this.wall)
      if (t > at) out.push({ base: Y, draw: (x) => blaze(x, X, Y, t < at + 0.12 ? 1 : 2, t) });
    out.push(...this.horde.props());
    const { boss, mother } = this;
    if (boss)
      out.push({
        base: boss.y,
        draw: (x) => {
          if (boss.z) shadow(x, boss.x, boss.y - 1, 34 * (1 - boss.z / 460), 10 * (1 - boss.z / 460), 0.55);
          overlord(x, boss.x, boss.y, this.stance(boss));
        },
      });
    if (mother) out.push({ base: mother.body.y, draw: (x) => this.drawMother(x) });
    return out;
  }

  /** quanto o fogo já tomou uma construção, de 0 a 1 */
  private taken(w: Wreck): number {
    if (this.fallen.has(w)) return 1;
    return w === HOME ? cl((this.t - this.homeAt) / 8) : cl((this.t + 6) / 12);
  }

  private standing(p: VillageProp): Prop {
    const w = WRECKS.find((o) => o.prop === p);
    if (!w) return p;
    const { t } = this,
      down = this.fallen.get(w),
      k = this.taken(w);
    return {
      base: p.base,
      draw: (x) => {
        if (down === undefined) p.draw(x, t);
        else x.drawImage(remains(w), p.area[0], p.area[1]);
        burning(x, w, k, down !== undefined, t);
        if (down === undefined || t - down > 1.1) return;
        /* poeira do desabamento */
        const u = (t - down) / 1.1,
          [X, , wide] = p.area;
        for (let i = 0; i < 16; i++) {
          const r = 5 + u * 13 + (i % 4) * 2;
          R(
            x,
            `rgba(${i % 2 ? '96,72,66' : '60,42,42'},${(0.75 * (1 - u)).toFixed(2)})`,
            X + (wide * (i + 0.5)) / 16 - r / 2 + (i - 8) * u * 3,
            p.base - 14 - (i % 5) * 9 - u * 26 - r / 2,
            r,
            r * 0.8,
          );
        }
      },
    };
  }

  private drawMother(x: Ctx): void {
    const { body: b, kneel, lantern } = this.mother!;
    person(x, 'mother', b.x, b.y, {
      ...look(b),
      t: this.t,
      low: kneel,
      talking: this.voices.speaker === 'mother' && this.speaking,
    });
    if (lantern) this.lantern(x, b.x + (b.facing === 'left' ? -13 : 13), b.y - 16);
  }

  private lantern(x: Ctx, X: number, Y: number): void {
    R(x, '#23131f', X - 4, Y - 6, 9, 12);
    R(x, '#f29038', X - 3, Y - 5, 7, 10);
    R(x, '#ffe08a', X - 2, Y - 3, 4, 6);
    R(x, '#5e1c1b', X - 3, Y - 6, 7, 1);
    R(x, '#5e1c1b', X - 3, Y + 5, 7, 1);
  }

  lights(): Light[] {
    const out: Light[] = this.horde.lights();
    for (const w of WRECKS) {
      const [X, , wide] = w.prop.area,
        k = this.taken(w);
      if (k) out.push([X + wide / 2, w.prop.base - 34, wide * 0.8, 0.95 * k]);
    }
    for (const [X, Y, size] of EMBERS) if (size) out.push([X, Y - 12, 56, 0.8]);
    if (this.wall.length) out.push([this.wall[4]![0], this.wall[4]![1] - 20, 120, 1]);
    if (this.thrown) out.push([this.thrown.x, this.thrown.y, 70, 1]);
    if (this.boss) out.push([this.boss.x, this.boss.y - 60 - this.boss.z, 100, 0.8]);
    if (this.mother) out.push([this.mother.body.x, this.mother.body.y - 18, 66, 0.8]);
    return out;
  }

  /** por cima da noite, ainda no mapa */
  above(x: Ctx, seen: (X: number, Y: number, w: number, h: number) => boolean): void {
    const { t, boss, thrown } = this,
      /* quem pode estar na frente do fogo: x, pé, meia largura e altura */
      bodies: number[][] = this.horde.foes.map((f) => [f.x, f.y, 18 * SIZE[f.kind], 34 * SIZE[f.kind]]);
    if (boss) bodies.push([boss.x, boss.y, 46, 145]);
    for (const p of [this.player.body, this.mother?.body]) if (p) bodies.push([p.x, p.y, 12, 46]);
    x.save();
    x.globalCompositeOperation = 'lighten';
    x.globalAlpha = 0.8;
    for (const w of WRECKS)
      if (seen(...w.prop.area))
        burning(
          x,
          w,
          this.taken(w),
          this.fallen.has(w),
          t,
          (X, Y) =>
            Y <= w.prop.base - 30 &&
            !bodies.some(
              ([bx, by, half, tall]) =>
                by! > w.prop.base && Math.abs(bx! - X) < half! + 14 && by! - tall! < Y && by! > Y - 50,
            ),
        );
    for (const [X, Y, at] of this.wall) if (t > at) blaze(x, X, Y, 2, t);
    x.restore();
    for (const w of WRECKS) {
      const [X, , wide] = w.prop.area,
        house = wide > 160;
      if (
        house &&
        t > (w === HOME ? this.homeAt + 1 : -1) &&
        seen(X - 60, w.prop.base - 280, wide + 120, 300)
      )
        for (const u of [0.35, 0.68]) smoke(x, X + wide * u, w.prop.base - 74, t + u * 3, 1);
    }
    if (boss && !boss.white) overlordAir(x, boss.x, boss.y, this.stance(boss), t);
    if (thrown) {
      this.lantern(x, thrown.x, thrown.y);
      glow(x, thrown.x, thrown.y, 30, '255,190,90', 0.7);
    }
    this.horde.over(x);
  }

  /** o que cobre a tela inteira */
  screen(v: View, ox: number, oy: number): void {
    const { x, w, h } = v,
      { player } = this;
    cinders(x, w, h, this.t, 46, ox, oy);
    /* dor: as bordas da tela ficam vermelhas */
    const ache = Math.max(cl(player.pain / 0.75), this.impact >= 0 || this.broken ? 0.7 : 0);
    if (ache > 0) {
      const q = x.createRadialGradient(
        w / 2,
        h / 2,
        Math.min(w, h) * 0.3,
        w / 2,
        h / 2,
        Math.hypot(w, h) * 0.55,
      );
      q.addColorStop(0, 'rgba(150,10,20,0)');
      q.addColorStop(1, `rgba(150,10,20,${(0.62 * ache).toFixed(2)})`);
      x.fillStyle = q;
      x.fillRect(0, 0, w, h);
    }
    if (this.flash > 0) {
      x.fillStyle = `rgba(255,226,160,${(this.flash / 0.35).toFixed(2)})`;
      x.fillRect(0, 0, w, h);
    }
    if (this.impact >= 0 && this.impact < IMPACT) this.still(v, ox, oy);
    if (this.lids < 2) eyelids(this.lids, w, h, x);
  }

  /** O GOLPE: a imagem para e só sobram as duas silhuetas e o risco da espada. */
  private still({ x, w, h }: View, ox: number, oy: number): void {
    const u = this.impact / IMPACT,
      pale = this.impact < 0.09,
      cast = mk(w, h),
      c = ctxOf(cast),
      { boss, player } = this;
    c.translate(-ox, -oy);
    /* os dois um pouco afastados, para cada silhueta se ler sozinha */
    if (boss) overlord(c, boss.x - boss.s * 44, boss.y, { s: boss.s, phase: 1, move: 'cut', u: 1 });
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = pale ? '#a81420' : '#0c0206';
    c.fillRect(0, 0, w, h);
    x.fillStyle = pale ? '#fff4e4' : '#a81420';
    x.fillRect(0, 0, w, h);
    const X = Math.round(player.body.x - ox),
      Y = Math.round(player.body.y - oy - 26);
    /* riscos de velocidade que se fecham no ponto do golpe */
    for (let i = 0; i < 46; i++) {
      const a = i * 2.399,
        near = 74 + ((i * 37) % 50) + u * 16;
      for (let r = near; r < near + 90; r += 2)
        R(x, pale ? '#e8c8b0' : '#7c0c18', X + Math.cos(a) * r, Y + Math.sin(a) * r, 2, 2);
    }
    x.drawImage(cast, 0, 0);
    /* quem joga é jogado para trás, com um contorno claro */
    const s = boss?.s ?? 1,
      back = 10 + 12 * (1 - (1 - u) ** 3);
    for (const [dx, dy, color] of [
      [-1, 0, '#fff4e4'],
      [1, 0, '#fff4e4'],
      [0, -1, '#fff4e4'],
      [0, 1, '#fff4e4'],
      [0, 0, pale ? '#a81420' : '#0c0206'],
    ] as const) {
      c.globalCompositeOperation = 'source-over';
      c.clearRect(0, 0, w, h);
      c.save();
      c.translate(X + s * back, Y + 26);
      c.rotate(s * 0.34);
      person(c, game.get().hero, 0, 0, { facing: player.body.facing, ghost: true, z: 6, falling: true });
      c.restore();
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = color;
      c.fillRect(0, 0, w, h);
      x.drawImage(cast, dx, dy);
    }
    /* o rasgo da espada: um corte só, com um fio ao lado */
    const cut = Math.min(1, u * 4);
    for (let n = 0; n < 2; n++)
      for (let i = 0; i < 90 * cut; i++) {
        const k = i / 90,
          thick = Math.round((n ? 3 : 10) * Math.sin(k * Math.PI) * (1 - u * 0.5));
        if (thick < 1) continue;
        R(
          x,
          '#fff4e4',
          X + (boss?.s ?? 1) * (50 - k * 104) + n * 3,
          Y - 40 + k * 78 + n * 17 + Math.sin(k * Math.PI) * 8,
          2,
          thick,
        );
      }
  }
}
