import { cl, hash, type Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import { PUPIL, abyss, arm, doomMark, gaze, impactDust, stare, thorn } from '../pixel/abyss';
import { R } from '../pixel/draw';
import type { Prop } from '../pixel/house';
import type { Light } from '../pixel/night';
import { caught, damageOf, type Spot, type Swing } from './blows';
import type { Mark } from './cursor';
import type { Horde } from './horde';

/*
 * A LUTA CONTRA A CRIATURA SEM FORMA: ela não pode ser vencida. As mãos presas no chão apanham, mas o corpo se fecha
 * outra vez, e os golpes ficam cada vez mais rápidos. Mude aqui a força e o ritmo dela.
 */
const LIFE = 3000;
/** nunca cai abaixo desta parte da vida, e quanto recupera por segundo */
const FLOOR = 0.7;
const HEAL = 45;
/** que parte da vida de quem joga cada golpe tira */
const DAMAGE = { hand: 0.24, thorn: 0.14, ray: 0.2 };
/** o aviso antes de cada golpe, em segundos */
const WARN = { hand: 0.95, thorn: 0.9, ray: 1.1 };
/** a mão fica presa no chão, e depois volta */
const STUCK = 1.25;
const BACK = 0.45;
const FALL = 0.16;
const THORN = 0.6;
const RAY = 1.35;
const HAND_WIDE = 36;
const THORN_WIDE = 23;
const RAY_WIDE = 25;
/** segundos entre dois ataques, no começo e no fim */
const PACE = [2.3, 1.15] as const;
const WORST = 34;

interface Hand extends Spot {
  t: number;
  size: number;
  /** de que lado do corpo ela sai */
  side: number;
  hit: boolean;
}
interface Thorn extends Spot {
  /** negativo durante o aviso */
  t: number;
  hit: boolean;
}

export class Abyss {
  /** quanto já se levantou, quantos olhos se abriram e quanto o do meio está aceso */
  up = 0;
  shown = 0;
  heat = 0;
  /** ataca por conta própria? */
  awake = false;
  /** há quanto tempo luta */
  spent = 0;
  private t = 0;
  private hp = LIFE;
  private ache = 0;
  private rest = 1.2;
  private count = 0;
  private hands: Hand[] = [];
  private thorns: Thorn[] = [];
  private ray: { t: number; x0: number; x1: number; y: number; hit: boolean } | undefined;
  private prey: Spot = { x: 0, y: 0 };

  /** (x, y): o pé do corpo; inside: onde os golpes podem cair */
  constructor(
    readonly x: number,
    readonly y: number,
    private readonly horde: Horde,
    private readonly inside: (x: number, y: number) => boolean,
    private readonly jolt: (power: number, seconds: number) => void,
  ) {}

  private planted(h: Hand): boolean {
    return h.t > WARN.hand && h.t < WARN.hand + STUCK;
  }
  get standing(): Spot[] {
    return this.hands.filter((h) => this.planted(h));
  }
  get marks(): Mark[] {
    return this.standing.map((h) => [h.x, h.y, 40, 30]);
  }
  struck(s: Swing): Spot[] {
    return caught(s, this.standing).map((h) => {
      const n = damageOf(s);
      this.hp = Math.max(LIFE * FLOOR, this.hp - n);
      this.ache = 0.12;
      this.horde.burst(h.x, h.y - 12, s.strong ? 12 : 7, 110);
      this.horde.tag(h.x, h.y - 34, n, s);
      return { x: h.x, y: h.y - 12 };
    });
  }

  /** uma mão cai neste ponto */
  slam(x: number, y: number, size = 1): void {
    this.hands.push({ x, y, t: 0, size, side: x < this.x ? -1 : 1, hit: false });
  }
  /** todos os golpes somem */
  settle(): void {
    this.hands = this.hands.filter((h) => h.t > WARN.hand);
    this.thorns = [];
    this.ray = undefined;
    this.awake = false;
  }
  /** leva um susto: uma flecha acertou um olho */
  flinch(): void {
    this.ache = 0.35;
  }

  /** wound recebe a parte da vida que o golpe leva, e de onde ele veio */
  update(dt: number, prey: Spot, safe: boolean, wound: (share: number, from: Spot) => void): void {
    this.t += dt;
    this.prey = prey;
    this.ache -= dt;
    this.hp = Math.min(LIFE, this.hp + HEAL * dt);
    if (this.awake) {
      this.spent += dt;
      if ((this.rest -= dt) <= 0) this.attack(prey);
    }
    const near = (o: Spot, r: number) => Math.hypot(prey.x - o.x, (prey.y - o.y) * 1.5) < r;
    for (const h of this.hands) {
      const before = h.t;
      h.t += dt;
      if (before < WARN.hand && h.t >= WARN.hand) {
        audio.boom(0.85);
        this.jolt(5 * h.size, 0.45);
        if (!safe && near(h, HAND_WIDE * h.size)) wound(DAMAGE.hand, h);
      }
    }
    this.hands = this.hands.filter((h) => h.t < WARN.hand + STUCK + BACK);
    for (const s of this.thorns) {
      const before = s.t;
      s.t += dt;
      if (before < 0 && s.t >= 0) {
        audio.knock(true);
        this.jolt(2, 0.15);
      }
      if (s.t > 0 && s.t < THORN * 0.6 && !s.hit && !safe && near(s, THORN_WIDE)) {
        s.hit = true;
        wound(DAMAGE.thorn, s);
      }
    }
    this.thorns = this.thorns.filter((s) => s.t < THORN);
    const { ray } = this;
    if (ray) {
      const before = ray.t;
      ray.t += dt;
      this.heat = ray.t < WARN.ray ? ray.t / WARN.ray : 1;
      if (before < WARN.ray && ray.t >= WARN.ray) {
        audio.ray();
        this.jolt(3, RAY);
      }
      if (ray.t > WARN.ray && !ray.hit && !safe && near(this.aimed(), RAY_WIDE)) {
        ray.hit = true;
        wound(DAMAGE.ray, this.aimed());
      }
      if (ray.t > WARN.ray + RAY) this.ray = undefined;
    } else if (this.awake) this.heat = Math.max(0, this.heat - dt * 2);
  }
  /** onde o olhar toca o chão agora */
  private aimed(): Spot {
    const { t, x0, x1, y } = this.ray!,
      u = cl((t - WARN.ray) / RAY);
    return { x: x0 + (x1 - x0) * u, y: y + 9 * Math.sin(u * 7) };
  }

  private attack(prey: Spot): void {
    const worse = cl(this.spent / WORST),
      kind = this.count++ % 4;
    this.rest = PACE[0] + (PACE[1] - PACE[0]) * worse;
    if (kind === 1) {
      /* um caminho de espinhos que persegue quem joga */
      const n = 5 + Math.round(4 * worse);
      for (let i = 0; i < n; i++) {
        const a = hash(this.count, i) * Math.PI * 2,
          r = i ? 26 + 78 * hash(i, this.count) : 0,
          x = prey.x + Math.cos(a) * r,
          y = prey.y + Math.sin(a) * r * 0.6;
        if (this.inside(x, y)) this.thorns.push({ x, y, t: -WARN.thorn - i * 0.07, hit: false });
      }
      audio.gather();
    } else if (kind === 3) {
      const s = prey.x < this.x ? 1 : -1;
      this.ray = { t: 0, x0: this.x - s * 170, x1: this.x + s * 170, y: prey.y, hit: false };
      audio.growl(true);
      this.rest += 1.2;
    } else {
      this.slam(prey.x, prey.y);
      const more = worse > 0.55 ? 2 : worse > 0.2 ? 1 : 0;
      for (let i = 0; i < more; i++) {
        const x = prey.x + (i ? -1 : 1) * (62 + 20 * hash(this.count, 3)),
          y = prey.y + (hash(this.count, i + 7) - 0.5) * 50;
        if (this.inside(x, y)) this.slam(x, y);
      }
      audio.roar(0.4);
    }
  }

  /* ---------- o desenho ---------- */
  ground(x: Ctx): void {
    for (const h of this.hands)
      if (h.t < WARN.hand) doomMark(x, h.x, h.y, HAND_WIDE * h.size, h.t / WARN.hand, this.t);
  }
  props(): Prop[] {
    const { x: X, y: Y, t, up } = this,
      out: Prop[] = [{ base: Y, draw: (x) => abyss(x, X, Y, up, t, this.ache) }];
    for (const h of this.hands) {
      const down = cl((h.t - WARN.hand + FALL) / FALL) ** 2,
        back = cl((h.t - WARN.hand - STUCK) / BACK),
        k = back ? 1 - back : cl(h.t / (WARN.hand * 0.6));
      out.push({
        base: h.y + 4,
        draw: (x) =>
          arm(x, { x: X + h.side * 64, y: Y - 62 * up }, h.x, h.y, back ? 1 - back : down, k, t, h.size),
      });
    }
    for (const s of this.thorns)
      if (s.t > 0) out.push({ base: s.y, draw: (x) => thorn(x, s.x, s.y, s.t / THORN, Math.floor(s.x)) });
    return out;
  }
  lights(): Light[] {
    const { up, shown } = this,
      out: Light[] = up > 0.2 ? [[this.x, this.y - 70 * up, 150, 0.35 * shown]] : [];
    for (const h of this.hands) out.push([h.x, h.y - 6, 70, 0.6]);
    if (this.ray && this.ray.t > WARN.ray) out.push([this.aimed().x, this.aimed().y, 110, 1]);
    return out;
  }
  /** por cima da noite; bar: mostra a vida dela, no alto da tela */
  over(x: Ctx, cam: Spot, bar: boolean): void {
    const { x: X, y: Y, t, up, shown, heat, prey, ache, ray } = this;
    gaze(x, X, Y, up, t, { shown, heat, prey, ache });
    for (const s of this.thorns)
      if (s.t < 0 && s.t > -WARN.thorn) doomMark(x, s.x, s.y, THORN_WIDE, 1 + s.t / WARN.thorn, t);
    for (const h of this.hands) impactDust(x, h.x, h.y, (h.t - WARN.hand) / 0.7, h.size);
    if (ray) {
      const p = this.aimed();
      if (ray.t < WARN.ray) {
        /* o rastro que o olhar vai seguir */
        const u = ray.t / WARN.ray;
        for (let i = 0; i < 44 * u; i++)
          R(
            x,
            i % 2 ? '#b45cff' : '#f0d8ff',
            ray.x0 + ((ray.x1 - ray.x0) * i) / 44,
            ray.y + 9 * Math.sin((i / 44) * 7),
            4,
            2,
          );
      } else stare(x, X + PUPIL.x, Y + PUPIL.y * up, p.x, p.y, cl((WARN.ray + RAY - ray.t) * 5), t);
    }
    if (!bar) return;
    const w = 150,
      A = cam.x - w / 2,
      B = cam.y - 101;
    R(x, '#08040f', A - 2, B - 2, w + 4, 8);
    R(x, '#6a3aa0', A - 1, B - 1, w + 2, 6);
    R(x, '#150a26', A, B, w, 4);
    R(x, ache > 0 ? '#ffffff' : '#a04cf0', A, B, (w * this.hp) / LIFE, 4);
    R(x, '#e0b8ff', A, B, (w * this.hp) / LIFE, 1);
  }
}
