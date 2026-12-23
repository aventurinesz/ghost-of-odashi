import { cl, hash, type Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import { SIZE, beast, eyes, rift } from '../pixel/beasts';
import { R } from '../pixel/draw';
import type { Prop } from '../pixel/house';
import type { Light } from '../pixel/night';
import { digits } from '../pixel/training';
import { caught, damageOf, type Spot, type Swing } from './blows';
import type { IsFree } from './walker';

/*
 * A HORDA: as criaturas que saem do chão e atacam. Mude aqui a força delas.
 */
export type Kind = 'imp' | 'oni' | 'brute';
const KINDS: Record<
  Kind,
  { hp: number; speed: number; damage: number; reach: number; wind: number; weight: number }
> = {
  /* rastejante: rápida e fraca */
  imp: { hp: 26, speed: 78, damage: 7, reach: 27, wind: 0.42, weight: 1 },
  /* alta: lenta, aguenta mais e bate mais forte */
  oni: { hp: 54, speed: 58, damage: 12, reach: 37, wind: 0.62, weight: 0.55 },
  /* gigante: não se abala, e avisa bem antes de bater */
  brute: { hp: 420, speed: 46, damage: 22, reach: 74, wind: 0.95, weight: 0.04 },
};
/** tempos, em segundos: sair do chão, bater, descansar entre dois golpes e se desfazer */
const RISE = 0.9;
const CLAW = 0.3;
const REST = 1.1;
const MELT = 0.6;
/** quantas podem armar o golpe ao mesmo tempo */
const AT_ONCE = 2;
/** a que distância ficam quando apenas cercam */
const RING = 116;

type State = 'rise' | 'hunt' | 'wind' | 'claw' | 'stun' | 'melt';
export interface Foe {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;
  vz: number;
  s: number;
  hp: number;
  state: State;
  /** segundos neste estado */
  t: number;
  step: number;
  rest: number;
  flash: number;
  /** o golpe atual já acertou? */
  hit: boolean;
  /** persegue outra pessoa, até apanhar */
  prey: Spot | undefined;
}
interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
  c: string;
}
interface Tag {
  x: number;
  y: number;
  n: number;
  strong: boolean;
  boosted: boolean;
  side: number;
  t: number;
}

export class Horde {
  foes: Foe[] = [];
  /** quantas já caíram */
  fallen = 0;
  /** só cercam, sem atacar */
  awed = false;
  private bits: Bit[] = [];
  private tags: Tag[] = [];
  private count = 0;
  private t = 0;
  /** onde está quem joga, para o gigante não o esconder */
  private target: Spot = { x: 0, y: 0 };

  /** onFell: chamada quando uma cai */
  constructor(
    private readonly isFree: IsFree,
    private readonly onFell: (f: Foe) => void = () => {},
  ) {}

  /** as que estão de pé e atrás de quem joga */
  get hunters(): Foe[] {
    return this.foes.filter((f) => f.state !== 'melt' && !f.prey);
  }
  /** as que podem apanhar */
  get standing(): Foe[] {
    return this.foes.filter((f) => f.state !== 'melt' && (f.state !== 'rise' || f.t > RISE * 0.6));
  }

  spawn(kind: Kind, x: number, y: number, prey?: Spot): void {
    this.foes.push({
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      z: 0,
      vz: 0,
      s: 1,
      hp: KINDS[kind].hp,
      state: 'rise',
      t: 0,
      step: Math.random(),
      rest: 0.3 + Math.random() * 0.5,
      flash: 0,
      hit: false,
      prey,
    });
    if (!prey) {
      if (kind === 'brute') audio.roar(1);
      else audio.growl(kind === 'oni');
    }
  }

  /** um golpe passou por elas; devolve onde pegou */
  struck(s: Swing): Spot[] {
    return caught(s, this.standing).map((f) => {
      const { push, lift, arc } = s.blow,
        far = Math.hypot(f.x - s.x, f.y - s.y) || 1,
        [dx, dy] = arc < 0 ? [(f.x - s.x) / far, (f.y - s.y) / far] : [s.dx, s.dy],
        { weight } = KINDS[f.kind],
        n = damageOf(s),
        tall = SIZE[f.kind] * 20;
      f.prey = undefined;
      f.hp -= n;
      f.vx = dx * push * weight;
      f.vy = dy * push * 0.8 * weight;
      f.vz = lift * weight;
      f.flash = 0.1;
      /* a alta só perde o equilíbrio com golpe forte */
      if (f.hp <= 0) this.fell(f);
      else if (f.kind === 'imp' || (f.kind === 'oni' && (s.strong || s.boost > 1))) this.turn(f, 'stun');
      this.burst(f.x, f.y - tall, s.strong ? 12 : 7, 110);
      this.tags.push({
        x: f.x,
        y: f.y - tall * 1.9,
        n,
        strong: s.strong,
        boosted: s.boost > 1,
        side: [0, 15, -15][this.count++ % 3]!,
        t: 0,
      });
      return { x: f.x, y: f.y - tall };
    });
  }

  private turn(f: Foe, state: State): void {
    f.state = state;
    f.t = 0;
    f.hit = false;
  }

  private fell(f: Foe): void {
    this.fallen++;
    this.onFell(f);
    this.turn(f, 'melt');
    this.burst(f.x, f.y - 16, 16, 80);
    audio.dissolve();
  }

  /** brasas que se espalham */
  burst(x: number, y: number, n: number, force: number): void {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2,
        v = force * (0.3 + Math.random() * 0.7);
      this.bits.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v * 0.7 - 30,
        t: Math.random() * 0.2,
        c: ['#ff7a3c', '#cc3428', '#7a1418', '#ffd070'][i % 4]!,
      });
    }
  }

  /** assusta todas para longe de um ponto */
  scatter(x: number, y: number, force: number): void {
    for (const f of this.hunters) {
      const far = Math.hypot(f.x - x, f.y - y) || 1;
      f.vx = ((f.x - x) / far) * force;
      f.vy = ((f.y - y) / far) * force * 0.8;
      f.vz = 70;
      if (f.state !== 'rise') this.turn(f, 'stun');
    }
  }

  /** target: quem elas atacam; safe: golpes não pegam agora; wound recebe o dano e de onde ele veio */
  update(dt: number, target: Spot, safe: boolean, wound: (n: number, from: Foe) => void): void {
    this.t += dt;
    this.target = target;
    this.tags = this.tags.filter((h) => (h.t += dt) < 0.9);
    this.bits = this.bits.filter((b) => (b.t += dt) < 0.8);
    for (const b of this.bits) {
      b.vx *= 1 - 2 * dt;
      b.vy += 60 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
    this.foes = this.foes.filter((f) => f.state !== 'melt' || f.t < MELT);
    let busy = this.foes.filter((f) => f.state === 'wind' || f.state === 'claw').length;
    this.foes.forEach((f, i) => {
      const { speed, damage, reach, wind } = KINDS[f.kind],
        goal = f.prey ?? target;
      f.t += dt;
      f.rest -= dt;
      f.flash -= dt;
      f.z = Math.max(0, f.z + f.vz * dt);
      f.vz = f.z > 0 ? f.vz - 420 * dt : 0;
      const tx = goal.x - f.x,
        ty = goal.y - f.y,
        far = Math.hypot(tx, ty) || 1;
      if (f.state === 'rise') {
        f.s = tx > 0 ? 1 : -1;
        if (f.t > RISE) this.turn(f, 'hunt');
        return;
      }
      if (f.state === 'melt' || f.state === 'stun') {
        this.slide(f, dt, 5);
        if (f.state === 'stun' && f.t > 0.42) this.turn(f, 'hunt');
        return;
      }
      if (f.state === 'wind') {
        this.slide(f, dt, 9);
        if (f.t < wind) return;
        /* salta na direção de quem ataca */
        this.turn(f, 'claw');
        f.vx = (tx / far) * 170;
        f.vy = (ty / far) * 120;
        audio.swipe();
        return;
      }
      if (f.state === 'claw') {
        this.slide(f, dt, 6);
        if (!f.hit && !safe && !f.prey && f.t > 0.04 && far < reach + 3 && tx * f.s > -10) {
          f.hit = true;
          wound(damage, f);
        }
        if (f.t > CLAW) {
          f.rest = REST * (0.7 + Math.random() * 0.6);
          this.turn(f, 'hunt');
        }
        return;
      }
      /* caçando: cada uma procura o seu lado, sem se amontoar */
      f.s = tx > 0 ? 1 : -1;
      const a = (i * 2.4 + this.t * (this.awed ? 0.25 : 0.12)) % (Math.PI * 2),
        gap = this.awed ? RING : f.rest > 0 ? 44 : 14;
      let gx = tx,
        gy = ty;
      if (!f.prey) {
        gx = tx + Math.cos(a) * gap;
        gy = ty + Math.sin(a) * gap * (this.awed ? 0.9 : 0.7);
        /* cercando, dá a volta por fora, sem passar por cima de quem está no meio */
        if (this.awed && far < RING * 0.72) {
          gx = -tx;
          gy = -ty;
        }
      }
      for (const o of this.foes) {
        if (o === f || o.state === 'melt') continue;
        const px = f.x - o.x,
          py = f.y - o.y,
          d = Math.hypot(px, py) || 1;
        if (d < 24) {
          gx += (px / d) * (24 - d) * 5;
          gy += (py / d) * (24 - d) * 5;
        }
      }
      const g = Math.hypot(gx, gy) || 1,
        v = f.prey ? 92 : speed * cl(g / 16),
        near = f.prey && far < 40,
        k = 1 - Math.exp(-dt * 7);
      f.vx += ((near ? 0 : (gx / g) * v) - f.vx) * k;
      f.vy += ((near ? 0 : (gy / g) * v) - f.vy) * k;
      if (f.prey) {
        f.x += f.vx * dt;
        f.y += f.vy * dt;
      } else this.slide(f, dt, 0);
      f.step += (Math.hypot(f.vx, f.vy) * dt) / (34 * SIZE[f.kind]);
      if (!this.awed && !f.prey && f.rest <= 0 && far < reach && busy < AT_ONCE) {
        busy++;
        this.turn(f, 'wind');
      }
    });
  }

  private slide(f: Foe, dt: number, drag: number): void {
    if (this.isFree(f.x + f.vx * dt, f.y)) f.x += f.vx * dt;
    if (this.isFree(f.x, f.y + f.vy * dt)) f.y += f.vy * dt;
    const k = Math.exp(-dt * drag);
    f.vx *= k;
    f.vy *= k;
  }

  /** as fendas no chão, embaixo de tudo */
  ground(x: Ctx): void {
    for (const f of this.foes)
      if (f.state === 'rise') {
        const u = f.t / RISE;
        rift(x, f.x, f.y, SIZE[f.kind], Math.min(1, u * 4) * cl((1 - u) * 5), this.t);
      }
  }

  props(): Prop[] {
    return this.foes.map((f) => ({
      base: f.y,
      draw: (x) => {
        const idle = Math.hypot(f.vx, f.vy) < 8,
          { x: X, y: Y } = this.target,
          hides = f.kind === 'brute' && Y < f.y && Y > f.y - 110 && Math.abs(X - f.x) < 56;
        x.globalAlpha = hides ? 0.62 : 1;
        beast(x, f.kind, f.x, f.y, {
          s: f.s,
          mode:
            f.state === 'wind'
              ? 'wind'
              : f.state === 'claw'
                ? 'claw'
                : f.state === 'stun' || f.state === 'melt'
                  ? 'hurt'
                  : f.state === 'rise' && f.t > RISE * 0.6
                    ? 'roar'
                    : 'walk',
          step: idle ? 0.25 : f.step,
          z: f.z,
          white: f.flash > 0,
          out: f.state === 'rise' ? cl((f.t - 0.15) / (RISE * 0.7)) : 1,
          melt: f.state === 'melt' ? f.t / MELT : 0,
        });
        x.globalAlpha = 1;
        if (f.state === 'claw' && f.t < 0.2) this.slash(x, f);
      },
    }));
  }

  /** três riscos no ar, no caminho das garras */
  private slash(x: Ctx, f: Foe): void {
    const k = SIZE[f.kind],
      u = f.t / 0.2;
    for (let n = 0; n < 3; n++)
      for (let i = 0; i < 16; i++) {
        const a = -1.5 + (i / 16) * 2.3 * Math.min(1, u * 1.8),
          r = (19 + n * 3.4) * k;
        if (i / 16 < u - 0.35) continue;
        R(
          x,
          n === 1 ? '#fff0d8' : '#ff8a5c',
          f.x + f.s * (4 * k + Math.cos(a) * r),
          f.y - 19 * k + Math.sin(a) * r,
          2,
          n === 1 ? 2 : 1,
        );
      }
  }

  lights(): Light[] {
    return this.foes
      .filter((f) => f.state !== 'melt')
      .map((f) => [f.x, f.y - 16 * SIZE[f.kind], 34 * SIZE[f.kind], 0.55]);
  }

  /** olhos, brasas e números, por cima da noite */
  over(x: Ctx): void {
    for (const f of this.foes)
      if (f.state === 'hunt') eyes(x, f.kind, f.x, f.y - f.z, f.s, this.t + hash(f.hp, 1));
    for (const f of this.foes) {
      if (f.kind !== 'brute' || f.state === 'melt') continue;
      const w = 86,
        Y = f.y - 122;
      R(x, '#1a0d14', f.x - w / 2 - 1, Y - 1, w + 2, 6);
      R(x, '#4a1218', f.x - w / 2, Y, w, 4);
      R(x, '#e0452c', f.x - w / 2, Y, Math.max(1, (w * f.hp) / KINDS.brute.hp), 4);
      R(x, '#ff9a6c', f.x - w / 2, Y, Math.max(1, (w * f.hp) / KINDS.brute.hp), 1);
    }
    for (const b of this.bits) R(x, b.c, b.x, b.y, b.t < 0.4 ? 2 : 1, b.t < 0.4 ? 2 : 1);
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
