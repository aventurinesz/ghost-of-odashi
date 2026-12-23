import type { Ctx } from '../art/util';
import { wisp } from '../pixel/fragment';
import type { Light } from '../pixel/night';
import type { Spot } from './blows';

/** até que distância ela se afasta de quem a segue, e a velocidade */
const LEASH = 104;
const SPEED = 168;
/** segundos entre os pontos do rastro, e quantos ele tem */
const TRAIL = 0.045;
const LENGTH = 24;

/** A LUZ QUE GUIA: vai na frente por um caminho e espera quem ficou para trás. */
export class Wisp {
  x: number;
  y: number;
  private leg: number;
  private t = 0;
  private v = 0;
  private trail: Spot[] = [];

  /** from: quem joga; ela aparece no ponto do caminho mais perto dele */
  constructor(
    private readonly path: readonly (readonly [number, number])[],
    from?: Spot,
  ) {
    const far = path.map(([a, b]) => (from ? Math.hypot(a - from.x, b - from.y) : 0));
    this.leg = far.indexOf(Math.min(...far));
    [this.x, this.y] = path[this.leg]!;
  }

  /** chegou ao fim do caminho? */
  get home(): boolean {
    const [a, b] = this.path.at(-1)!;
    return Math.hypot(a - this.x, b - this.y) < 5;
  }

  update(dt: number, h: Spot): void {
    this.t += dt;
    const [ex, ey] = this.path.at(-1)!,
      /* quem passou na frente dela também não a faz parar */
      near =
        Math.hypot(h.x - this.x, h.y - this.y) < LEASH ||
        Math.hypot(h.x - ex, h.y - ey) < Math.hypot(this.x - ex, this.y - ey),
      [a, b] = this.path[this.leg]!,
      dx = a - this.x,
      dy = b - this.y,
      far = Math.hypot(dx, dy);
    this.v += ((near ? SPEED : 0) - this.v) * (1 - Math.exp(-dt * 4));
    if (far < 4) {
      if (this.leg < this.path.length - 1) this.leg++;
    } else {
      const step = Math.min(far, this.v * dt);
      this.x += (dx / far) * step;
      this.y += (dy / far) * step;
    }
    if (this.t > TRAIL) {
      this.t -= TRAIL;
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > LENGTH) this.trail.shift();
    }
  }

  light(): Light {
    return [this.x, this.y - 18, 92, 0.85];
  }
  draw(x: Ctx, t: number): void {
    wisp(x, this.x, this.y, t, this.trail);
  }
}
