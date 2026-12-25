import { cl, type Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import { rift } from '../pixel/beasts';
import { eruption } from '../pixel/bursts';
import { R } from '../pixel/draw';
import type { Prop } from '../pixel/house';
import type { Light } from '../pixel/night';
import {
  arc,
  crack,
  overlord,
  overlordAir,
  shock,
  target as mark,
  type Move,
  type Phase,
  type Stance,
} from '../pixel/overlord';
import { caught, damageOf, type Spot, type Swing } from './blows';
import type { Mark } from './cursor';
import type { Horde } from './horde';
import type { IsFree } from './walker';

/*
 * A LUTA COM O YURAI-CHEFE. Mude aqui a vida e a força dele em cada fase.
 */
const PHASES: Record<
  Phase,
  { hp: number; speed: number; damage: number; wind: number; rest: number; call: number }
> = {
  1: { hp: 220, speed: 46, damage: 22, wind: 0.95, rest: 1.1, call: 110 },
  /* um pouco mais rápido e mais forte, e com três golpes novos */
  2: { hp: 230, speed: 50, damage: 23, wind: 0.86, rest: 1.05, call: 110 },
};
/** alcance da espada */
const REACH = 74;
/** tempos, em segundos */
const RISE = 1.3;
const CUT = 0.3;
const REWIND = 0.5;
/** SALTO ESMAGADOR: tempo encolhido, no ar e parado depois de cair; altura e tamanho da onda */
const LEAP = { crouch: 0.6, air: 0.95, land: 0.75, high: 120, from: 230, r: 50, damage: 23 };
/** ESPADA CRAVADA: três caminhos de fogo que correm pelo chão */
const FIRE = {
  raise: 0.75,
  stay: 1.15,
  from: 190,
  damage: 17,
  warn: 0.5,
  gap: 0.12,
  first: 34,
  step: 27,
  many: 6,
  r: 19,
};
const FAN = [-0.5, 0, 0.5];
const BURN = 0.6;

type Blow = 'cut' | 'double' | 'leap' | 'fire';
type State = 'rise' | 'still' | 'hunt' | 'spent' | Exclude<Move, 'walk' | 'roar' | 'hurt'>;
interface Flame extends Spot {
  /** segundos até o fogo subir; negativo depois disso */
  wait: number;
}

export class Overlord {
  s = -1;
  z = 0;
  phase: Phase = 1;
  hp = PHASES[1].hp;
  /** quanto já se desfez, no fim */
  melt = 0;
  private vx = 0;
  private vy = 0;
  private state: State = 'rise';
  private t = 0;
  private step = 0;
  private rest = 0.6;
  private flash = 0;
  private hit = false;
  private next: Blow = 'cut';
  /** este corte ainda tem volta? */
  private again = false;
  private called = false;
  private from: Spot = { x: 0, y: 0 };
  private fall: Spot | undefined;
  private wave: (Spot & { t: number }) | undefined;
  private flames: Flame[] = [];
  private burned = false;
  private clock = 0;
  private prey: Spot = { x: 0, y: 0 };

  /** jolt: a terra treme */
  constructor(
    public x: number,
    public y: number,
    private readonly horde: Horde,
    private readonly isFree: IsFree,
    private readonly jolt: (power: number, time: number) => void,
  ) {
    audio.roar(1);
  }

  /** a vida desta fase acabou: ele espera o que a história manda */
  get spent(): boolean {
    return this.state === 'spent';
  }
  /** chama um Yurai menor, uma vez em cada fase */
  calls(): boolean {
    if (this.called || this.hp > PHASES[this.phase].call || this.spent) return false;
    return (this.called = true);
  }
  /** quem pode apanhar: no alto do salto, ninguém o alcança */
  get standing(): Overlord[] {
    return this.z > 20 || ['rise', 'spent', 'kneel'].includes(this.state) ? [] : [this];
  }

  /** onde o cursor o encontra */
  get marks(): Mark[] {
    return this.standing.map((o) => [o.x, o.y - o.z, 42, 116]);
  }

  struck(s: Swing): Spot[] {
    return caught(s, this.standing).map(() => {
      const at = { x: this.x, y: this.y - 47 },
        n = damageOf(s);
      this.hp = Math.max(0, this.hp - n);
      this.flash = 0.1;
      this.horde.burst(at.x, at.y, s.strong ? 14 : 8, 120);
      this.horde.tag(this.x, this.y - 96, n, s);
      if (this.hp <= 0) {
        this.turn('spent');
        this.flames = [];
        this.fall = undefined;
        this.z = 0;
      }
      return at;
    });
  }

  private turn(state: State): void {
    this.state = state;
    this.t = 0;
    this.hit = false;
  }
  /** a armadura se parte e a segunda fase começa */
  rage(): void {
    this.phase = 2;
    this.hp = PHASES[2].hp;
    this.called = false;
    this.next = 'leap';
    this.rest = 0.7;
    this.turn('still');
    this.horde.burst(this.x, this.y - 60, 60, 220);
  }
  kneel(): void {
    this.phase = 2;
    this.hp = 0;
    this.turn('kneel');
  }

  /** still: há uma conversa ou um roteiro, e ele só espera */
  update(
    dt: number,
    prey: Spot,
    safe: boolean,
    still: boolean,
    wound: (n: number, from: Spot) => void,
  ): void {
    this.clock += dt;
    this.t += dt;
    this.flash -= dt;
    this.prey = prey;
    if (this.wave && (this.wave.t += dt / 0.5) >= 1) this.wave = undefined;
    const dx = prey.x - this.x,
      dy = prey.y - this.y,
      far = Math.hypot(dx, dy) || 1,
      { speed, damage, wind, rest } = PHASES[this.phase],
      { state, t } = this;
    if (state === 'rise') {
      this.s = dx > 0 ? 1 : -1;
      if (t > RISE) this.turn('still');
      return;
    }
    if (state === 'spent' || state === 'kneel') return;
    if (still) {
      if (state !== 'still') this.turn('still');
      this.s = dx > 0 ? 1 : -1;
      this.z = Math.max(0, this.z - 400 * dt);
      this.fall = undefined;
      this.flames = [];
      return;
    }
    this.burning(dt, prey, safe, wound);
    const close = (): void => {
      if (this.hit || safe || t < 0.04 || far > REACH + 3 || dx * this.s < -10) return;
      this.hit = true;
      wound(damage, this);
    };
    switch (state) {
      case 'still':
        return this.turn('hunt');
      case 'wind':
        this.slide(dt, 9);
        if (t >= wind) this.swing('cut', dx / far, dy / far);
        return;
      case 'cut':
        this.slide(dt, 6);
        close();
        if (t < CUT) return;
        if (!this.again) return this.breathe(rest);
        /* a volta do corte: vira para quem fugiu para o outro lado */
        this.again = false;
        this.s = dx > 0 ? 1 : -1;
        return this.turn('rewind');
      case 'rewind':
        this.slide(dt, 9);
        if (t >= REWIND) this.swing('uncut', dx / far, dy / far);
        return;
      case 'uncut':
        this.slide(dt, 6);
        close();
        if (t >= CUT) this.breathe(rest * 1.2);
        return;
      case 'crouch':
        this.slide(dt, 9);
        if (t < LEAP.crouch) return;
        this.from = { x: this.x, y: this.y };
        this.fall = { x: prey.x, y: prey.y };
        audio.swipe();
        this.jolt(2, 0.2);
        return this.turn('air');
      case 'air': {
        const u = cl(t / LEAP.air),
          to = this.fall!;
        /* no começo do salto ainda corrige a mira */
        if (u < 0.3) Object.assign(to, { x: prey.x, y: prey.y });
        /* ele pousa ao lado, e é a espada que bate no meio do círculo */
        const beside = to.x - this.s * 46,
          x = this.isFree(beside, to.y) ? beside : to.x;
        this.x = this.from.x + (x - this.from.x) * u;
        this.y = this.from.y + (to.y - this.from.y) * u;
        this.z = LEAP.high * 4 * u * (1 - u);
        if (u < 1) return;
        this.z = 0;
        this.fall = undefined;
        this.wave = { x: to.x, y: to.y, t: 0 };
        this.jolt(8, 0.5);
        this.horde.burst(this.x, this.y - 6, 26, 190);
        audio.boom(1);
        if (!safe && Math.hypot(prey.x - to.x, (prey.y - to.y) / 0.68) < LEAP.r) wound(LEAP.damage, this);
        return this.turn('land');
      }
      case 'land':
        if (t >= LEAP.land) this.breathe(rest);
        return;
      case 'raise':
        this.slide(dt, 9);
        if (t < FIRE.raise) return;
        this.kindle(Math.atan2(dy, dx));
        return this.turn('plant');
      case 'plant':
        if (t >= FIRE.stay) this.breathe(rest);
        return;
    }
    /* caçando: procura ficar ao lado de quem joga, na mesma altura, para um não cobrir o outro */
    this.s = dx > 0 ? 1 : -1;
    this.rest -= dt;
    const gx = dx - this.s * (this.rest > 0 ? 54 : 44),
      left = Math.hypot(gx, dy) || 1,
      v = speed * cl(left / 16),
      k = 1 - Math.exp(-dt * 7);
    this.vx += ((gx / left) * v - this.vx) * k;
    this.vy += ((dy / left) * v - this.vy) * k;
    this.slide(dt, 0);
    this.step += (Math.hypot(this.vx, this.vy) * dt) / 68;
    if (this.rest > 0) return;
    if (this.next === 'leap' ? far < LEAP.from : this.next === 'fire' ? far < FIRE.from : far < REACH)
      this.begin();
  }

  private begin(): void {
    this.again = this.next === 'double';
    this.vx = this.vy = 0;
    audio.growl(true);
    this.turn(this.next === 'leap' ? 'crouch' : this.next === 'fire' ? 'raise' : 'wind');
  }
  private swing(state: 'cut' | 'uncut', dx: number, dy: number): void {
    this.turn(state);
    this.vx = dx * 170;
    this.vy = dy * 120;
    audio.slash();
  }
  /** descansa e escolhe o próximo golpe, sem repetir o último */
  private breathe(rest: number): void {
    this.rest = rest * (0.7 + Math.random() * 0.6);
    if (this.phase === 2) {
      const all = (['cut', 'double', 'leap', 'fire'] as const).filter((b) => b !== this.next);
      this.next = all[Math.floor(Math.random() * all.length)]!;
    }
    this.turn('hunt');
  }

  /** crava a espada: o fogo corre em três caminhos, com um aviso no chão antes de subir */
  private kindle(at: number): void {
    this.burned = false;
    audio.boom(0.8);
    this.jolt(4, 0.4);
    const x = this.x + this.s * 34;
    for (const turn of FAN)
      for (let i = 0; i < FIRE.many; i++) {
        const far = i * FIRE.step + (turn ? FIRE.first : 12),
          X = x + Math.cos(at + turn) * far,
          Y = this.y + Math.sin(at + turn) * far * 0.85;
        if (!this.isFree(X, Y)) break;
        this.flames.push({ x: X, y: Y, wait: FIRE.warn + i * FIRE.gap });
      }
  }
  private burning(dt: number, prey: Spot, safe: boolean, wound: (n: number, from: Spot) => void): void {
    this.flames = this.flames.filter((f) => {
      const before = f.wait;
      f.wait -= dt;
      if (before > 0 && f.wait <= 0) {
        audio.flame(1);
        this.jolt(2, 0.15);
      }
      if (f.wait <= 0 && f.wait > -0.25 && !safe && !this.burned) {
        if (Math.hypot(prey.x - f.x, (prey.y - f.y) / 0.68) < FIRE.r) {
          this.burned = true;
          wound(FIRE.damage, f);
        }
      }
      return f.wait > -BURN;
    });
  }
  private slide(dt: number, drag: number): void {
    if (this.isFree(this.x + this.vx * dt, this.y)) this.x += this.vx * dt;
    if (this.isFree(this.x, this.y + this.vy * dt)) this.y += this.vy * dt;
    const k = Math.exp(-dt * drag);
    this.vx *= k;
    this.vy *= k;
  }

  /* ---------- o desenho ---------- */
  /** urrando, durante um roteiro */
  roaring = false;
  private get stance(): Stance {
    const { state, t, s, phase, z } = this,
      { wind } = PHASES[phase],
      base = { s, phase, z, white: this.flash > 0, melt: this.melt };
    if (this.roaring) return { ...base, move: 'roar', u: 1 };
    switch (state) {
      case 'rise':
        return { ...base, move: 'roar', u: (t - 0.6) * 3, out: cl(t / (RISE * 0.7)) };
      case 'spent':
        return { ...base, move: 'hurt', u: t * 4 };
      case 'kneel':
        return { ...base, move: 'kneel', u: t * 1.4 };
      case 'still':
      case 'hunt':
        return {
          ...base,
          move: 'walk',
          u: Math.hypot(this.vx, this.vy) < 6 || state === 'still' ? 0.25 : this.step,
        };
      default: {
        const time = {
          wind: wind * 0.55,
          cut: CUT * 0.5,
          rewind: REWIND * 0.7,
          uncut: CUT * 0.5,
          crouch: LEAP.crouch * 0.6,
          air: 0.3,
          land: 0.12,
          raise: FIRE.raise * 0.6,
          plant: 0.12,
        }[state];
        return { ...base, move: state, u: t / time };
      }
    }
  }
  /** no chão, embaixo de todos */
  ground(x: Ctx): void {
    const { state, t, fall, wave } = this;
    if (state === 'rise') rift(x, this.x, this.y, 2.6, Math.min(1, t * 3) * cl((RISE - t) * 4), t);
    if (fall) mark(x, fall.x, fall.y, LEAP.r, cl(t / LEAP.air), this.clock);
    if (wave) shock(x, wave.x, wave.y, LEAP.r, wave.t);
    for (const f of this.flames)
      if (f.wait > 0 && f.wait < FIRE.warn) crack(x, f.x, f.y, 1 - f.wait / FIRE.warn);
  }
  props(): Prop[] {
    const { x: X, y: Y } = this.prey,
      hides = Y < this.y && Y > this.y - 135 && Math.abs(X - this.x) < 50;
    return [
      {
        base: this.y,
        draw: (x) => {
          x.globalAlpha = hides && !this.melt ? 0.62 : 1;
          overlord(x, this.x, this.y, this.stance);
          x.globalAlpha = 1;
          if (this.state === 'cut' || this.state === 'uncut')
            arc(x, this.x, this.y, this.s, this.t / CUT, this.state === 'uncut', this.phase === 2);
        },
      },
    ];
  }
  lights(): Light[] {
    const out: Light[] = [[this.x, this.y - 50 - this.z, this.phase === 2 ? 130 : 90, 0.7 * (1 - this.melt)]];
    for (const f of this.flames) if (f.wait < FIRE.warn) out.push([f.x, f.y - 8, 50, 0.6]);
    return out;
  }
  /** olhos, fogo e barra de vida, por cima da noite */
  over(x: Ctx): void {
    overlordAir(x, this.x, this.y, this.stance, this.clock);
    for (const f of this.flames) if (f.wait <= 0) eruption(x, f.x, f.y, -f.wait / BURN, 0.9);
    if (['rise', 'still', 'kneel'].includes(this.state) || this.roaring) return;
    const w = 104,
      X = this.x - w / 2,
      Y = this.y - this.z - 170,
      full = Math.max(0, (w * this.hp) / PHASES[this.phase].hp);
    R(x, '#1a0d14', X - 2, Y - 2, w + 4, 9);
    R(x, '#c4882c', X - 1, Y - 1, w + 2, 7);
    R(x, '#3c0c14', X, Y, w, 5);
    R(x, this.phase === 2 ? '#ff7a34' : '#d2452c', X, Y, full, 5);
    R(x, this.phase === 2 ? '#ffe08a' : '#ff9a6c', X, Y, full, 1);
    /* uma joia para cada fase; a que já se gastou fica apagada */
    for (const i of [0, 1]) {
      const a = this.x - 6 + i * 12;
      for (let j = -3; j <= 3; j++) {
        const k = 3 - Math.abs(j);
        R(x, '#1a0d14', a - k - 1, Y + 11 + j, k * 2 + 3, 1);
        if (k) R(x, i < 3 - this.phase ? '#ffc45c' : '#54303a', a - k + 1, Y + 11 + j, k * 2 - 1, 1);
      }
    }
  }
}
