import { cl, type Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import { R } from '../pixel/draw';
import type { Prop } from '../pixel/house';
import { CUT, CUT_BACK, MOON } from '../pixel/moves';
import type { Light } from '../pixel/night';
import { person, type Pose } from '../pixel/people';
import { clash, gale, leafBurst, omenLine, omenRing, windAura, windCut, windMoon } from '../pixel/windblade';
import { caught, damageOf, type Spot, type Swing } from './blows';
import type { Mark } from './cursor';
import type { Horde } from './horde';
import { look, steer, type IsFree, type Walker } from './walker';

/*
 * A LUTA COM O CAÇADOR EXPERIENTE. Na primeira fase ele luta de mãos vazias e perde; na segunda, tira a espada, e
 * ninguém o vence. A terceira é o último combate, com a luz no nível máximo: vale tudo, e acaba nos 10% de vida.
 * O dano dele é uma parte da vida máxima de quem joga: assim, atributos altos não mudam o final.
 */
const LIFE = { 1: 420, 2: 1000, 3: 1300 };
/** no último combate: com quanto da vida ele para, e com quanto usa a técnica final */
const ENOUGH = 0.1;
export const HALF = 0.5;
/** a chance de ele aparar um golpe, se já puder sumir de novo */
const PARRY = 0.4;
/** na segunda fase, a vida dele nunca desce daqui, e volta sozinha */
const FLOOR = 0.72;
const HEAL = 26;
const SPEED = { 1: 62, 2: 84, 3: 88 };
const REST = { 1: 0.95, 2: 0.5, 3: 0.7 };
const DAMAGE = { jab: 0.05, kick: 0.09, ambush: 0.17, dash: 0.22, moon: 0.13, gale: 0.19 };
/** tempos de aviso antes de cada golpe, em segundos */
const WIND = { jab: 0.46, kick: 0.62, iai: 0.66, again: 0.36, fan: 0.5, gale: 0.95, ambush: 0.4 };
const JAB = 0.3;
const KICK = 0.34;
const DASH = 0.12;
const DASH_LONG = 240;
const CUT_SHOWN = 0.42;
const GALE = 0.75;
const GALE_WIDE = 84;
const VANISH = 0.3;
const MOONS = { speed: 235, life: 1.05, first: [-0.38, 0, 0.38], second: [-0.19, 0.19] };
/** depois de sumir para escapar de um golpe, só some de novo após este tempo */
const SLIP = 2.2;

type State =
  | 'still'
  | 'hunt'
  | 'jab'
  | 'kick'
  | 'hurt'
  | 'spent'
  | 'iai'
  | 'dash'
  | 'fan'
  | 'gale'
  | 'whirl'
  | 'vanish'
  | 'ambush';
type Wound = (share: number, from: Spot) => void;
interface Slash {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  t: number;
  seed: number;
}
interface Flying extends Spot {
  dx: number;
  dy: number;
  t: number;
  hit: boolean;
}

/** distância de um ponto até um trecho de reta */
function apart(p: Spot, s: { x0: number; y0: number; x1: number; y1: number }): number {
  const u = s.x1 - s.x0,
    v = s.y1 - s.y0,
    k = cl(((p.x - s.x0) * u + (p.y - s.y0) * v) / (u * u + v * v || 1));
  return Math.hypot(p.x - s.x0 - u * k, p.y - s.y0 - v * k);
}

export class Master {
  phase: 1 | 2 | 3 = 1;
  hp = LIFE[1];
  /** segundos de luta nesta fase */
  spentTime = 0;
  /** o vento em volta dele, de 0 a 1 */
  aura = 0;
  /** escondido durante a técnica final */
  gone = false;
  /** fora da luta, a história é que move o corpo dele */
  led = false;
  /** pose escolhida por um roteiro, no lugar da luta */
  posed: Pose['punch'];
  private state: State = 'still';
  private t = 0;
  private clock = 0;
  private rest = 0.8;
  private flash = 0;
  private hit = false;
  private count = 0;
  private slip = 0;
  private last: State = 'still';
  private line: { x0: number; y0: number; x1: number; y1: number } | undefined;
  private cuts: Slash[] = [];
  private moons: Flying[] = [];
  private bursts: (Spot & { t: number })[] = [];
  private clashes: (Spot & { t: number })[] = [];
  private aimed: [number, number] = [0, 1];

  constructor(
    readonly body: Walker,
    private readonly horde: Horde,
    private readonly isFree: IsFree,
    private readonly jolt: (power: number, time: number) => void,
  ) {}

  get x(): number {
    return this.body.x;
  }
  get y(): number {
    return this.body.y;
  }
  /** perdeu a primeira fase: espera o que a história manda */
  get spent(): boolean {
    return this.state === 'spent';
  }
  get standing(): Master[] {
    return this.gone || ['spent', 'vanish'].includes(this.state) ? [] : [this];
  }
  get marks(): Mark[] {
    return this.standing.map((o) => [o.x, o.y, 22, 46]);
  }

  /** quanto da vida ainda resta, de 0 a 1 */
  get part(): number {
    return this.hp / LIFE[this.phase];
  }
  /** começa ou recomeça uma fase; part: com quanto da vida */
  begin(phase: 1 | 2 | 3, part = 1): void {
    this.phase = phase;
    this.hp = LIFE[phase] * part;
    this.spentTime = 0;
    this.rest = 0.7;
    this.last = 'still';
    this.moons = [];
    this.turn('still');
  }

  struck(s: Swing): Spot[] {
    return caught(s, this.standing).map(() => {
      const at = { x: this.x, y: this.y - 24 },
        n = damageOf(s);
      const parried = this.state === 'hunt' && this.slip <= 0 && Math.random() < PARRY;
      if (this.phase === 1 || (this.phase === 3 && !parried)) {
        const last = this.phase === 3 ? LIFE[3] * ENOUGH : 0;
        this.hp = Math.max(last, this.hp - n);
        this.flash = 0.1;
        this.horde.tag(this.x, this.y - 54, n, s);
        const far = Math.hypot(this.x - s.x, this.y - s.y) || 1,
          push = s.blow.push * (s.strong ? 0.6 : 0.25) * (this.phase === 1 ? 1 : 0.5);
        this.body.vx += ((this.x - s.x) / far) * push;
        this.body.vy += ((this.y - s.y) / far) * push * 0.8;
        if (this.hp <= last) this.turn('spent');
        /* no meio de um golpe, ele não se abala */
        else if (s.strong && (this.phase === 1 || this.state === 'hunt')) this.turn('hurt');
        return at;
      }
      /* com a espada na mão, quase tudo para na lâmina dele */
      const little = Math.max(1, Math.round(n * 0.12));
      if (this.phase === 2) this.hp = Math.max(LIFE[2] * FLOOR, this.hp - little);
      this.horde.tag(this.x, this.y - 54, little, s);
      this.clashes.push({ x: (this.x + s.x) / 2, y: this.y - 24, t: 0 });
      audio.parry();
      if (this.slip <= 0 && !['dash', 'whirl', 'ambush'].includes(this.state)) this.leave();
      return at;
    });
  }

  private turn(state: State): void {
    this.state = state;
    this.t = 0;
    this.hit = false;
  }
  /** vira folhas e some */
  private leave(): void {
    this.slip = SLIP;
    this.puff();
    this.line = undefined;
    audio.leaves();
    this.turn('vanish');
  }
  puff(): void {
    this.bursts.push({ x: this.x, y: this.y, t: 0 });
  }
  /** um corte no ar, desenhado de um ponto a outro */
  slash(x0: number, y0: number, x1: number, y1: number): void {
    this.cuts.push({ x0, y0, x1, y1, t: 0, seed: this.cuts.length * 7 + Math.floor(this.clock * 10) });
  }
  /** olha para um ponto */
  face(p: Spot): void {
    const dx = p.x - this.x,
      dy = p.y - this.y;
    this.body.facing =
      Math.abs(dx) > Math.abs(dy) * 0.8 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    this.body.turn = 0;
  }

  /** still: há uma conversa ou um roteiro; pull: puxa quem joga na direção de um ponto */
  update(dt: number, prey: Walker, safe: boolean, still: boolean, wound: Wound): void {
    this.clock += dt;
    this.t += dt;
    this.flash -= dt;
    this.slip -= dt;
    this.cuts = this.cuts.filter((c) => (c.t += dt / CUT_SHOWN) < 1);
    this.bursts = this.bursts.filter((b) => (b.t += dt / 0.6) < 1);
    this.clashes = this.clashes.filter((c) => (c.t += dt / 0.26) < 1);
    const { body: b, state, t, phase } = this;
    if (still || state === 'spent') {
      this.moons = [];
      this.line = undefined;
      if (state !== 'spent' && state !== 'still') this.turn('still');
      if (!this.led) steer(b, 0, 0, dt, 60, 1.6, this.isFree);
      return;
    }
    this.spentTime += dt;
    if (phase === 2) this.hp = Math.min(LIFE[2], this.hp + HEAL * dt);
    this.flying(dt, prey, safe, wound);
    const dx = prey.x - b.x,
      dy = prey.y - b.y,
      far = Math.hypot(dx, dy) || 1,
      touch = (reach: number, share: number) => {
        if (this.hit || safe || far > reach) return;
        this.hit = true;
        wound(share, this);
      },
      halt = () => steer(b, 0, 0, dt, 60, 1.6, this.isFree);
    switch (state) {
      case 'still':
        return this.turn('hunt');
      case 'hurt':
        halt();
        this.face(prey);
        if (t > 0.34) this.breathe(0.4);
        return;
      case 'jab': {
        halt();
        this.face(prey);
        const k = t - WIND.jab;
        if (k < 0) return;
        /* direita e esquerda, com um passo à frente em cada uma */
        const n = Math.floor(k / JAB);
        if (n !== this.count) {
          this.count = n;
          this.hit = false;
          if (n > 1) return this.breathe();
          b.vx += (dx / far) * 90;
          b.vy += (dy / far) * 80;
          audio.punch(n);
        }
        if ((k % JAB) / JAB > 0.3) touch(36, DAMAGE.jab);
        return;
      }
      case 'kick': {
        const k = t - WIND.kick;
        if (k < 0) {
          halt();
          this.face(prey);
          this.aimed = [dx / far, dy / far];
          return;
        }
        if (k - dt < 0) audio.strong(1);
        this.glide(this.aimed[0] * 330, this.aimed[1] * 290, dt);
        touch(32, DAMAGE.kick);
        if (k > KICK) this.breathe(1.25);
        return;
      }
      case 'iai': {
        halt();
        const wait = this.count ? WIND.again : WIND.iai;
        if (t < wait * 0.62) {
          /* ainda corrige a mira; depois disso, a linha não muda mais */
          this.face(prey);
          this.line = this.path(dx / far, dy / far);
        }
        if (t < wait) return;
        const { x0, y0, x1, y1 } = this.line!;
        this.slash(x0, y0 - 18, x1, y1 - 18);
        audio.iai();
        this.jolt(4, 0.2);
        return this.turn('dash');
      }
      case 'dash': {
        const l = this.line!,
          u = cl(t / DASH);
        b.x = l.x0 + (l.x1 - l.x0) * u;
        b.y = l.y0 + (l.y1 - l.y0) * u;
        b.vx = b.vy = 0;
        if (!this.hit && !safe && apart(prey, l) < 17) {
          this.hit = true;
          wound(DAMAGE.dash, { x: l.x0, y: l.y0 });
        }
        if (t < DASH + 0.14) return;
        this.line = undefined;
        /* até três riscos seguidos */
        if (++this.count < 3 && Math.random() < 0.7) return this.turn('iai');
        return this.breathe(1.3);
      }
      case 'fan': {
        halt();
        this.face(prey);
        if (t < WIND.fan) return;
        if (this.count === 0) this.loose(MOONS.first, dx, dy);
        if (this.count === 1 && t > WIND.fan + 0.36) this.loose(MOONS.second, dx, dy);
        if (t > WIND.fan + 0.75) this.breathe();
        return;
      }
      case 'gale': {
        halt();
        /* o vento puxa quem está perto para dentro do círculo */
        if (far < GALE_WIDE * 1.9 && far > 16 && !safe) {
          prey.vx -= (dx / far) * 420 * dt;
          prey.vy -= (dy / far) * 380 * dt;
        }
        if (t < WIND.gale) return;
        audio.gust();
        this.jolt(7, 0.45);
        if (!safe && Math.hypot(dx, dy / 0.7) < GALE_WIDE) wound(DAMAGE.gale, this);
        return this.turn('whirl');
      }
      case 'whirl':
        if (t > GALE) this.breathe(1.4);
        return;
      case 'vanish': {
        if (t < VANISH) return;
        this.behind(prey);
        this.puff();
        this.face(prey);
        audio.leaves();
        return this.turn('ambush');
      }
      case 'ambush': {
        halt();
        this.face(prey);
        if (t < WIND.ambush) return;
        if (t - dt < WIND.ambush) {
          b.vx += (dx / far) * 200;
          b.vy += (dy / far) * 170;
          audio.slice(true);
        }
        touch(44, DAMAGE.ambush);
        if (t > WIND.ambush + 0.27) this.breathe();
        return;
      }
    }
    this.hunting(dt, dx, dy, far);
  }

  /** chega perto, dando a volta, até escolher o próximo golpe */
  private hunting(dt: number, dx: number, dy: number, far: number): void {
    const { phase, body: b } = this;
    this.rest -= dt;
    const near = this.rest > 0 ? 62 : 30,
      round = this.rest > 0 ? 0.8 * Math.sin(this.clock * 0.9) : 0,
      go = cl((far - near) / 14, -0.8, 1),
      v = SPEED[phase];
    steer(
      b,
      ((dx / far) * go - (dy / far) * round) * v,
      ((dy / far) * go + (dx / far) * round) * v,
      dt,
      v,
      1.6,
      this.isFree,
    );
    this.face({ x: b.x + dx, y: b.y + dy });
    if (this.rest > 0) return;
    if (phase === 1) {
      if (far > 58 && far < 130 && this.last !== 'kick') this.start('kick');
      else if (far < 38) this.start('jab');
      return;
    }
    const all = (['iai', 'fan', 'gale'] as const).filter(
      (s) => s !== this.last && (s !== 'gale' || far < GALE_WIDE * 1.3),
    );
    this.start(all[Math.floor(Math.random() * all.length)]!);
  }
  private start(state: State): void {
    this.last = state;
    this.count = state === 'jab' ? -1 : 0;
    if (state === 'iai' || state === 'gale') audio.gather();
    this.turn(state);
  }
  private breathe(k = 1): void {
    this.rest = REST[this.phase] * k * (0.75 + Math.random() * 0.5);
    this.turn('hunt');
  }
  /** anda de uma vez só, sem atravessar o que é duro */
  private glide(vx: number, vy: number, dt: number): void {
    const { body: b } = this;
    if (this.isFree(b.x + vx * dt, b.y)) b.x += vx * dt;
    if (this.isFree(b.x, b.y + vy * dt)) b.y += vy * dt;
    b.vx = b.vy = 0;
  }
  /** a linha do risco: passa por quem joga e vai até onde há chão */
  private path(dx: number, dy: number): NonNullable<Master['line']> {
    const { x, y } = this;
    let r = 0;
    while (r < DASH_LONG && this.isFree(x + dx * (r + 8), y + dy * (r + 8))) r += 8;
    return { x0: x, y0: y, x1: x + dx * r, y1: y + dy * r };
  }
  /** reaparece nas costas de quem joga */
  private behind(prey: Walker): void {
    const f = prey.facing,
      back = f === 'right' ? Math.PI : f === 'left' ? 0 : f === 'down' ? -Math.PI / 2 : Math.PI / 2;
    for (const turn of [0, 0.7, -0.7, 1.5, -1.5, 2.4, -2.4]) {
      const x = prey.x + Math.cos(back + turn) * 36,
        y = prey.y + Math.sin(back + turn) * 32;
      if (!this.isFree(x, y)) continue;
      Object.assign(this.body, { x, y, vx: 0, vy: 0 });
      return;
    }
  }
  private loose(turns: readonly number[], dx: number, dy: number): void {
    this.count++;
    const at = Math.atan2(dy, dx);
    for (const a of turns)
      this.moons.push({
        ...{ x: this.x, y: this.y, dx: Math.cos(at + a), dy: Math.sin(at + a), t: 0, hit: false },
      });
    audio.moon();
  }
  private flying(dt: number, prey: Spot, safe: boolean, wound: Wound): void {
    this.moons = this.moons.filter((m) => {
      m.t += dt;
      m.x += m.dx * MOONS.speed * dt;
      m.y += m.dy * MOONS.speed * 0.9 * dt;
      if (!m.hit && !safe && m.t < MOONS.life * 0.8 && Math.hypot(prey.x - m.x, prey.y - m.y) < 18) {
        m.hit = true;
        wound(DAMAGE.moon, { x: m.x - m.dx * 20, y: m.y - m.dy * 20 });
      }
      return m.t < MOONS.life;
    });
  }

  /* ---------- o desenho ---------- */
  private get punch(): Pose['punch'] {
    const { state, t, posed } = this;
    if (posed) return posed;
    switch (state) {
      case 'jab': {
        const k = t - WIND.jab;
        return k < 0 ? { n: 0, k: 0.09 } : { n: Math.floor(k / JAB) % 2, k: (k % JAB) / JAB };
      }
      case 'kick':
        return { n: 4, k: t < WIND.kick ? 0.3 : 0.46 };
      case 'iai':
        return { n: CUT, k: 0 };
      case 'dash':
        return { n: CUT, k: 0.2 + cl(t / DASH) * 0.4 };
      case 'fan':
        return { n: MOON, k: t < WIND.fan ? 0 : cl((t - WIND.fan) / 0.3) };
      case 'gale':
        return { n: CUT_BACK, k: 0 };
      case 'whirl':
        return { n: CUT_BACK, k: 0.14 + (((t / GALE) * 3) % 1) * 0.4 };
      case 'ambush':
        return { n: CUT_BACK, k: t < WIND.ambush ? 0 : 0.14 + cl((t - WIND.ambush) / 0.27) * 0.6 };
    }
    return undefined;
  }
  /** no chão, embaixo de todos: os avisos */
  ground(x: Ctx): void {
    const { state, t, line } = this;
    if (state === 'iai' && line)
      omenLine(x, line.x0, line.y0, line.x1, line.y1, cl(t / (this.count ? WIND.again : WIND.iai)));
    if (state === 'kick' && t < WIND.kick) {
      const l = this.path(...this.aimed),
        k = Math.min(1, 116 / (Math.hypot(l.x1 - l.x0, l.y1 - l.y0) || 1));
      omenLine(x, l.x0, l.y0, l.x0 + (l.x1 - l.x0) * k, l.y0 + (l.y1 - l.y0) * k, cl(t / WIND.kick));
    }
    if (state === 'gale') omenRing(x, this.x, this.y, GALE_WIDE, cl(t / WIND.gale), this.clock);
  }
  props(talking: boolean): Prop[] {
    if (this.gone || this.state === 'vanish') return [];
    return [
      {
        base: this.y,
        draw: (x) => {
          if (this.state === 'ambush' && this.t < 0.16) x.globalAlpha = this.t / 0.16;
          person(x, 'veteran', this.x, this.y, {
            ...look(this.body),
            t: this.clock,
            low: this.state === 'spent' && this.phase === 1,
            talking,
            weapon: 'katana',
            punch: this.punch,
          });
          x.globalAlpha = 1;
          if (this.flash > 0) {
            x.save();
            x.globalCompositeOperation = 'lighter';
            x.globalAlpha = 0.7;
            person(x, 'veteran', this.x, this.y, { ...look(this.body), t: this.clock, ghost: true });
            x.restore();
          }
        },
      },
    ];
  }
  lights(): Light[] {
    const out: Light[] = [];
    if (this.phase > 1 && !this.gone) out.push([this.x, this.y - 20, 84, 0.6 * Math.max(0.4, this.aura)]);
    for (const c of this.cuts) out.push([(c.x0 + c.x1) / 2, (c.y0 + c.y1) / 2, 130, 0.8 * (1 - c.t)]);
    for (const m of this.moons) out.push([m.x, m.y - 14, 60, 0.7]);
    if (this.state === 'gale' || this.state === 'whirl') out.push([this.x, this.y - 10, 150, 0.8]);
    return out;
  }
  /** vento, cortes e barra de vida, por cima da noite */
  over(x: Ctx, fighting: boolean): void {
    const { state, t, clock } = this;
    if (!this.gone && state !== 'vanish') windAura(x, this.x, this.y, clock, this.aura);
    if (state === 'whirl') gale(x, this.x, this.y, GALE_WIDE, t / GALE, clock);
    for (const m of this.moons) windMoon(x, m.x, m.y - 16, m.dx, m.dy, m.t / MOONS.life, clock);
    for (const c of this.cuts) windCut(x, c.x0, c.y0, c.x1, c.y1, c.t + 0.01, c.seed);
    for (const b of this.bursts) leafBurst(x, b.x, b.y, b.t);
    for (const c of this.clashes) clash(x, c.x, c.y, c.t);
    /* o brilho que avisa o soco */
    if (state === 'jab' && t < WIND.jab) clash(x, this.x, this.y - 26, 0.3 + (t / WIND.jab) * 0.5);
    if (!fighting || this.gone || state === 'vanish') return;
    const w = 88,
      X = this.x - w / 2,
      Y = this.y - 76,
      full = Math.max(0, (w * this.hp) / LIFE[this.phase]),
      wind = this.phase > 1;
    R(x, '#0c1614', X - 2, Y - 2, w + 4, 9);
    R(x, '#a98a4a', X - 1, Y - 1, w + 2, 7);
    R(x, '#16282a', X, Y, w, 5);
    R(x, wind ? '#3fd0a0' : '#d2452c', X, Y, full, 5);
    R(x, wind ? '#c8ffe4' : '#ff9a6c', X, Y, full, 1);
    for (const i of [0, 1]) {
      const a = this.x - 6 + i * 12;
      for (let j = -3; j <= 3; j++) {
        const k = 3 - Math.abs(j);
        R(x, '#0c1614', a - k - 1, Y + 11 + j, k * 2 + 3, 1);
        if (k)
          R(x, i < (this.phase === 1 ? 2 : 1) ? '#f0cf8a' : '#3a4644', a - k + 1, Y + 11 + j, k * 2 - 1, 1);
      }
    }
  }
}
