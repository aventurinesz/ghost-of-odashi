import { cl, type Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import { boar, type Gait } from '../pixel/boar';
import { R } from '../pixel/draw';
import type { Prop } from '../pixel/house';
import { digits } from '../pixel/training';
import { caught, damageOf, type Spot, type Swing } from './blows';
import type { IsFree } from './walker';

/*
 * OS JAVALIS: pastam até alguém chegar perto. Aí raspam o chão, avisando, e correm em linha reta.
 * Mude aqui a força deles.
 */
const LIFE = 62;
const DAMAGE = 11;
const SIGHT = 128;
/** tempos, em segundos: aviso, corrida, tontura depois dela, dor, sumir e voltar a pastar */
const WARN = 0.8;
const DASH = 0.85;
const DAZE = 0.9;
const PAIN = 0.32;
const FADE = 1.3;
const BACK = 28;
const FAST = 250;

type State = 'graze' | 'warn' | 'dash' | 'daze' | 'hurt' | 'down' | 'gone';
interface Boar {
  home: Spot;
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;
  vz: number;
  s: number;
  hp: number;
  state: State;
  t: number;
  step: number;
  flash: number;
  /** direção da corrida, e se ela já acertou alguém */
  dx: number;
  dy: number;
  hit: boolean;
  /** para onde passeia enquanto pasta */
  goal: Spot;
}
interface Tag {
  x: number;
  y: number;
  n: number;
  boosted: boolean;
  strong: boolean;
  side: number;
  t: number;
}

export class Boars {
  readonly all: Boar[];
  /** todos dormindo: não veem ninguém e ninguém os acorda */
  asleep = false;
  private tags: Tag[] = [];
  private dust: { x: number; y: number; vx: number; t: number }[] = [];
  private count = 0;

  /** fell: chamada quando um javali cai, com o lugar */
  constructor(
    spots: readonly [number, number][],
    private readonly isFree: IsFree,
    private readonly fell: (at: Spot) => void,
  ) {
    this.all = spots.map(([x, y], i) => ({
      home: { x, y },
      x,
      y,
      vx: 0,
      vy: 0,
      z: 0,
      vz: 0,
      s: i % 2 ? 1 : -1,
      hp: LIFE,
      state: 'graze',
      t: Math.random() * 3,
      step: 0,
      flash: 0,
      dx: 1,
      dy: 0,
      hit: false,
      goal: { x, y },
    }));
  }

  get standing(): Boar[] {
    if (this.asleep) return [];
    return this.all.filter((b) => b.state !== 'down' && b.state !== 'gone');
  }

  private turn(b: Boar, state: State): void {
    b.state = state;
    b.t = 0;
    b.hit = false;
  }

  /** todos voltam para casa, descansados */
  reset(): void {
    for (const b of this.all) {
      Object.assign(b, { ...b.home, vx: 0, vy: 0, z: 0, vz: 0, hp: LIFE });
      this.turn(b, 'graze');
    }
  }

  struck(s: Swing): Spot[] {
    return caught(s, this.standing).map((b) => {
      const { push, lift, arc } = s.blow,
        far = Math.hypot(b.x - s.x, b.y - s.y) || 1,
        [dx, dy] = arc < 0 ? [(b.x - s.x) / far, (b.y - s.y) / far] : [s.dx, s.dy],
        n = damageOf(s);
      b.hp -= n;
      b.flash = 0.1;
      b.vx = dx * push * 0.7;
      b.vy = dy * push * 0.55;
      b.vz = lift * 0.6;
      if (b.hp <= 0) {
        this.turn(b, 'down');
        audio.boom(0.25);
        this.fell(b);
      } else if (b.state !== 'dash' || s.strong || push >= 200) this.turn(b, 'hurt');
      this.tags.push({
        x: b.x,
        y: b.y - 40,
        n,
        strong: s.strong || push >= 200,
        boosted: s.boost > 1,
        side: [0, 16, -16][this.count++ % 3]!,
        t: 0,
      });
      return { x: b.x, y: b.y - 18 };
    });
  }

  /** target: quem joga; safe: não pode apanhar agora, como no ar ou rolando; wound recebe o dano e de onde veio */
  update(dt: number, target: Spot, safe: boolean, wound: (n: number, from: Spot) => void): void {
    this.tags = this.tags.filter((h) => (h.t += dt) < 0.9);
    this.dust = this.dust.filter((d) => (d.t += dt) < 0.5);
    for (const d of this.dust) d.x += d.vx * dt;
    for (const b of this.all) {
      b.t += dt;
      if (this.asleep) continue;
      b.flash -= dt;
      b.z = Math.max(0, b.z + b.vz * dt);
      b.vz = b.z > 0 ? b.vz - 420 * dt : 0;
      const tx = target.x - b.x,
        ty = target.y - b.y,
        far = Math.hypot(tx, ty) || 1;
      if (b.state === 'gone') {
        if (b.t > BACK && Math.hypot(target.x - b.home.x, target.y - b.home.y) > 240) {
          Object.assign(b, { ...b.home, vx: 0, vy: 0, hp: LIFE });
          this.turn(b, 'graze');
        }
        continue;
      }
      if (b.state === 'down' || b.state === 'hurt' || b.state === 'daze') {
        this.slide(b, dt, 5);
        const over = b.state === 'down' ? FADE : b.state === 'hurt' ? PAIN : DAZE;
        if (b.t <= over) continue;
        const again = b.state !== 'down' && far < SIGHT * 1.5;
        this.turn(b, b.state === 'down' ? 'gone' : again ? 'warn' : 'graze');
        if (again) audio.snort();
        continue;
      }
      if (b.state === 'warn') {
        this.slide(b, dt, 9);
        b.s = tx > 0 ? 1 : -1;
        b.step = b.t * 3;
        if (Math.random() < dt * 9) this.puff(b, -b.s * 30);
        if (b.t < WARN) continue;
        this.turn(b, 'dash');
        b.dx = tx / far;
        b.dy = ty / far;
        continue;
      }
      if (b.state === 'dash') {
        const v = FAST * cl(b.t * 6) * cl((DASH - b.t) * 6, 0.3, 1),
          { x, y } = b;
        b.vx = b.dx * v;
        b.vy = b.dy * v * 0.85;
        this.slide(b, dt, 0);
        b.step += dt * 3.4;
        if (Math.random() < dt * 24) this.puff(b, -b.dx * 40);
        if (!b.hit && !safe && far < 22) {
          b.hit = true;
          wound(DAMAGE, b);
        }
        /* bateu numa pedra ou chegou à beira de uma fenda: para, tonto */
        const stuck = b.t > 0.12 && Math.hypot(b.x - x, b.y - y) < v * dt * 0.35;
        if (stuck) audio.boom(0.2);
        if (b.t > DASH || stuck) this.turn(b, 'daze');
        continue;
      }
      if (far < SIGHT && Math.abs(ty) < 100) {
        this.turn(b, 'warn');
        audio.snort();
        continue;
      }
      if (b.t > 2.6) {
        b.t = Math.random();
        b.goal = { x: b.home.x + (Math.random() - 0.5) * 70, y: b.home.y + (Math.random() - 0.5) * 36 };
      }
      const gx = b.goal.x - b.x,
        gy = b.goal.y - b.y,
        left = Math.hypot(gx, gy);
      if (left > 5) {
        b.vx = (gx / left) * 26;
        b.vy = (gy / left) * 20;
        b.s = gx > 0 ? 1 : -1;
        b.step += dt * 1.1;
      } else b.vx = b.vy = 0;
      this.slide(b, dt, 0);
    }
  }

  private slide(b: Boar, dt: number, drag: number): void {
    if (this.isFree(b.x + b.vx * dt, b.y)) b.x += b.vx * dt;
    if (this.isFree(b.x, b.y + b.vy * dt)) b.y += b.vy * dt;
    const k = Math.exp(-dt * drag);
    b.vx *= k;
    b.vy *= k;
  }
  private puff(b: Boar, vx: number): void {
    this.dust.push({ x: b.x - b.s * 12 + (Math.random() - 0.5) * 12, y: b.y - 1, vx, t: 0 });
  }

  props(): Prop[] {
    return this.all
      .filter((b) => b.state !== 'gone')
      .map((b) => ({
        base: b.y,
        draw: (x) => {
          const gait: Gait =
            b.state === 'graze'
              ? this.asleep
                ? 'down'
                : 'walk'
              : b.state === 'daze'
                ? 'hurt'
                : (b.state as Exclude<State, 'gone' | 'graze' | 'daze'>);
          boar(x, b.x, b.y, {
            s: b.s,
            gait,
            step: b.step,
            z: b.z,
            white: b.flash > 0,
            fade: b.state === 'down' ? cl((b.t - 0.6) / 0.7) : 0,
            breath: this.asleep ? 1 + 0.045 * Math.sin(b.t * 1.7) : 1,
          });
        },
      }));
  }

  /** neve levantada, aviso da corrida, vida e números */
  over(x: Ctx): void {
    for (const d of this.dust) {
      const u = d.t / 0.5;
      R(x, `rgba(240,246,250,${(0.8 * (1 - u)).toFixed(2)})`, d.x, d.y - u * 9, 3 - u, 3 - u);
    }
    if (this.asleep)
      for (const b of this.all)
        for (let i = 0; i < 2; i++) {
          /* zzz */
          const u = (b.t * 0.32 + i / 2) % 1,
            k = u < 0.45 ? 4 : 6,
            X = Math.floor(b.x + b.s * (22 + u * 14)),
            Y = Math.floor(b.y - 20 - u * 26);
          x.globalAlpha = Math.sin(u * Math.PI);
          R(x, '#dce8f8', X, Y, k, 1);
          for (let j = 1; j < k - 1; j++) R(x, '#dce8f8', X + k - 1 - j, Y + j, 1, 1);
          R(x, '#dce8f8', X, Y + k - 1, k, 1);
          x.globalAlpha = 1;
        }
    for (const b of this.all) {
      if (b.state === 'warn') {
        const Y = b.y - 52 - (b.t < 0.15 ? b.t * 30 : 4);
        R(x, '#23131f', b.x - 3, Y - 1, 6, 15);
        R(x, '#ff6a3c', b.x - 2, Y, 4, 8);
        R(x, '#ff6a3c', b.x - 2, Y + 10, 4, 3);
      }
      if (b.state === 'daze')
        for (let i = 0; i < 3; i++) {
          const a = b.t * 6 + i * 2.1;
          R(x, '#ffe08a', b.x + b.s * 16 + Math.cos(a) * 11, b.y - 36 + Math.sin(a) * 4, 2, 2);
        }
      if (b.hp < LIFE && b.hp > 0) {
        R(x, '#1a0d14', b.x - 15, b.y - 42, 30, 4);
        R(x, '#c8432c', b.x - 14, b.y - 41, Math.max(1, (28 * b.hp) / LIFE), 2);
      }
    }
    for (const h of this.tags) {
      const up = 1 - (1 - Math.min(1, h.t / 0.35)) ** 3;
      x.globalAlpha = Math.min(1, (0.9 - h.t) * 4);
      digits(
        x,
        h.n,
        h.x + h.side * up,
        Math.round(h.y - up * 14),
        h.boosted ? '#ff7048' : h.strong ? '#ffb43c' : '#fff4d6',
      );
    }
    x.globalAlpha = 1;
  }
}
