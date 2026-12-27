import type { Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import { R } from '../pixel/draw';
import type { Prop } from '../pixel/house';
import { hen } from '../pixel/village';
import { toll } from '../state/settings';
import { hurt } from '../state/vitals';
import { caught, type Swing } from './blows';
import type { IsFree } from './walker';

/*
 * AS GALINHAS da vila. Ciscam em paz, mas quem bate demais nelas descobre que elas revidam.
 * Mude aqui os valores.
 */
/** onde cada uma cisca */
const HOMES = [
  [336, 692],
  [366, 680],
  [290, 696],
] as const;
/** golpes até perderem a paciência (o ataque forte vale dois) e segundos para esquecerem um golpe */
const PATIENCE = 8;
const FORGET = 5;
/** segundos se eriçando antes de atacar */
const WARNING = 0.9;
/** velocidade no ataque, dano de cada bicada e descanso entre elas, em segundos */
const RUSH = 170;
const PECK = 5;
const PECK_REST = 0.55;

interface Hen {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** altura do pulo e velocidade dele */
  z: number;
  vz: number;
  /** para que lado olha: 1 direita, -1 esquerda */
  s: number;
  /** segundos ainda tonta do golpe e, depois, fugindo */
  stun: number;
  fear: number;
  rest: number;
  running: boolean;
}
interface Feather {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: number;
  c: string;
}
type Spot = { x: number; y: number };

export class Flock {
  readonly hens: Hen[] = [];
  private feathers: Feather[] = [];
  private t = 0;
  private anger = 0;
  /** segundos desde que se enfureceram; -1 em paz */
  private rage = -1;

  constructor(private readonly isFree: IsFree) {
    this.reset();
  }

  /** tudo em paz outra vez, como se nada tivesse acontecido */
  reset(): void {
    this.anger = 0;
    this.rage = -1;
    this.feathers = [];
    this.hens.length = 0;
    HOMES.forEach((_, i) => {
      const { x, y } = this.home(i);
      this.hens.push({
        x,
        y,
        vx: 0,
        vy: 0,
        z: 0,
        vz: 0,
        s: 1,
        stun: 0,
        fear: 0,
        rest: i * 0.2,
        running: false,
      });
    });
  }

  get raging(): boolean {
    return this.rage >= 0;
  }

  /** quem atacava já venceu: param e olham */
  calm(): void {
    this.rage = -1;
    this.anger = 0;
  }

  /** anda um pouco em volta do seu canto */
  private home(i: number): Spot & { s: number } {
    const [X, Y] = HOMES[i]!,
      u = this.t * 0.35 + i * 1.7;
    return { x: X + Math.sin(u) * 14 + Math.sin(u * 2.3) * 5, y: Y, s: Math.cos(u) > 0 ? 1 : -1 };
  }

  private puff(h: Hen, i: number, n: number): void {
    for (let k = 0; k < n; k++)
      this.feathers.push({
        x: h.x,
        y: h.y - 8 - h.z,
        vx: (Math.random() - 0.5) * 90,
        vy: -20 - Math.random() * 50,
        t: 0,
        c: (i === 1 ? ['#a5693c', '#7a4a2c'] : ['#ddd4c0', '#a89e8c'])[k % 2]!,
      });
  }

  /** um golpe passou por elas; devolve onde pegou */
  struck(s: Swing): Spot[] {
    const hit = caught(s, this.hens);
    for (const h of hit) {
      const { push, lift, arc } = s.blow,
        far = Math.hypot(h.x - s.x, h.y - s.y) || 1,
        /* o golpe em volta joga cada uma para o seu lado */
        [dx, dy] = arc < 0 ? [(h.x - s.x) / far, (h.y - s.y) / far] : [s.dx, s.dy];
      h.vx = dx * push;
      h.vy = dy * push * 0.8;
      h.vz = lift;
      h.stun = 0.45;
      h.fear = 1.3;
      this.puff(h, this.hens.indexOf(h), s.strong ? 9 : 5);
    }
    const spots = hit.map((h) => ({ x: h.x, y: h.y - 9 }));
    if (!hit.length) return spots;
    audio.cluck();
    if (this.raging) return spots;
    this.anger += s.strong ? 2 : 1;
    if (this.anger >= PATIENCE) {
      this.rage = 0;
      audio.squawk();
    }
    return spots;
  }

  /** target: quem elas atacam; safe: bicadas não pegam agora. Devolve true quando a vida dele acaba */
  update(dt: number, target: Spot, safe: boolean): boolean {
    this.t += dt;
    this.feathers = this.feathers.filter((f) => (f.t += dt) < 0.9);
    for (const f of this.feathers) {
      f.vx *= 1 - 2.5 * dt;
      f.vy += (26 - f.vy) * 3 * dt;
      f.x += (f.vx + Math.sin(f.t * 9 + f.vx) * 14) * dt;
      f.y += f.vy * dt;
    }
    if (this.raging) this.rage += dt;
    else this.anger = Math.max(0, this.anger - dt / FORGET);

    let down = false;
    this.hens.forEach((h, i) => {
      h.z = Math.max(0, h.z + h.vz * dt);
      h.vz = h.z > 0 ? h.vz - 420 * dt : 0;
      h.rest -= dt;
      h.running = false;
      if (h.stun > 0) {
        h.stun -= dt;
        this.slide(h, dt);
        h.vx *= 1 - 4 * dt;
        h.vy *= 1 - 4 * dt;
        return;
      }
      const tx = target.x - h.x,
        ty = target.y - h.y,
        far = Math.hypot(tx, ty) || 1;
      if (this.raging) {
        h.s = tx > 0 ? 1 : -1;
        if (this.rage < WARNING) {
          /* pulinhos no lugar, eriçadas */
          if (h.z === 0) h.vz = 60;
          return;
        }
        h.running = true;
        /* cada uma vem por um lado, voando por cima do que estiver no caminho */
        const a = this.t * 1.6 + (i * Math.PI * 2) / HOMES.length,
          gx = tx + Math.cos(a) * 9,
          gy = ty + Math.sin(a) * 6,
          g = Math.hypot(gx, gy) || 1,
          k = 1 - Math.exp(-dt * 9);
        h.vx += ((gx / g) * RUSH - h.vx) * k;
        h.vy += ((gy / g) * RUSH - h.vy) * k;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        if (h.z === 0) h.vz = 75;
        if (down || safe || h.rest > 0 || far > 18) return;
        h.rest = PECK_REST;
        h.vx = (-tx / far) * 150;
        h.vy = (-ty / far) * 110;
        h.vz = 95;
        this.puff(h, i, 3);
        audio.peck();
        down = hurt(toll(PECK));
        return;
      }
      if (h.fear > 0) {
        /* foge de quem bateu */
        h.fear -= dt;
        h.running = true;
        h.vx = (-tx / far) * 84;
        h.vy = (-ty / far) * 60;
        h.s = h.vx > 0 ? 1 : -1;
        this.slide(h, dt);
        return;
      }
      const to = this.home(i),
        left = Math.hypot(to.x - h.x, to.y - h.y),
        step = 46 * dt;
      if (left <= step) {
        h.x = to.x;
        h.y = to.y;
        h.s = this.anger > PATIENCE / 2 ? (tx > 0 ? 1 : -1) : to.s;
      } else {
        h.running = true;
        h.s = to.x > h.x ? 1 : -1;
        h.x += ((to.x - h.x) / left) * step;
        h.y += ((to.y - h.y) / left) * step;
      }
    });
    return down;
  }

  private slide(h: Hen, dt: number): void {
    if (this.isFree(h.x + h.vx * dt, h.y)) h.x += h.vx * dt;
    if (this.isFree(h.x, h.y + h.vy * dt)) h.y += h.vy * dt;
  }

  props(): Prop[] {
    return this.hens.map((h, i) => ({
      base: h.y,
      draw: (x, t) => {
        const quiet = !h.running && h.stun <= 0 && !this.raging;
        hen(x, h.x, h.y, {
          brown: i === 1,
          s: h.s,
          t,
          z: h.z,
          peck: quiet && (t + i * 0.7) % 2.6 < 0.9 && Math.floor(t * 6) % 2 === 0,
          running: h.running,
          flap: h.z > 0 || this.raging,
          mad: this.raging,
        });
      },
    }));
  }

  /** penas soltas e sinais de irritação, por cima de tudo */
  over(x: Ctx): void {
    for (const f of this.feathers) {
      x.globalAlpha = Math.min(1, (0.9 - f.t) * 3);
      R(x, f.c, f.x, f.y, Math.sin(f.t * 12 + f.vx) > 0 ? 3 : 2, Math.sin(f.t * 12 + f.vx) > 0 ? 1 : 2);
    }
    x.globalAlpha = 1;
    const warn = this.raging && this.rage < WARNING;
    if (!warn && (this.raging || this.anger <= PATIENCE / 2)) return;
    for (const h of this.hens) {
      const Y = h.y - 30 - h.z;
      if (warn) {
        R(x, '#23131f', h.x - 2, Y - 1, 4, 10);
        R(x, '#f0604a', h.x - 1, Y, 2, 5);
        R(x, '#f0604a', h.x - 1, Y + 6, 2, 2);
      } else {
        /* bufando: duas fumacinhas que sobem */
        const u = (this.t * 1.6) % 1;
        x.globalAlpha = 1 - u;
        for (const s of [-1, 1]) R(x, '#f0c8b8', h.x + h.s * 5 + s * (3 + u * 4), Y + 11 - u * 7, 2, 2);
        x.globalAlpha = 1;
      }
    }
  }
}
