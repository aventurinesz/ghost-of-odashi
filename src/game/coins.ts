import type { Ctx } from '../art/util';
import { audio } from '../audio/AudioDirector';
import { coin } from '../pixel/coin';
import { R, shadow } from '../pixel/draw';
import type { Prop } from '../pixel/house';
import { earn } from '../state/purse';
import type { Spot } from './blows';

/** até onde as moedas são puxadas por quem joga, e a que distância entram na bolsa */
const PULL = 74;
const TAKE = 12;
/** segundos até poderem ser recolhidas, e até virem sozinhas de qualquer lugar */
const WAIT = 0.45;
const COME = 2.4;

interface Coin {
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;
  vz: number;
  t: number;
  /** quanto vale */
  n: number;
}

/** AS MOEDAS que saltam de quem é derrotado: caem, quicam e correm para quem joga. */
export class Coins {
  private all: Coin[] = [];
  private shine: { x: number; y: number; t: number }[] = [];

  drop(at: Spot, total: number): void {
    const count = Math.min(6, total);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random(),
        v = 30 + Math.random() * 44;
      this.all.push({
        x: at.x,
        y: at.y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v * 0.6,
        z: 10,
        vz: 90 + Math.random() * 60,
        t: 0,
        n: Math.floor(total / count) + (i < total % count ? 1 : 0),
      });
    }
  }

  update(dt: number, to: Spot): void {
    this.shine = this.shine.filter((s) => (s.t += dt) < 0.3);
    this.all = this.all.filter((c) => {
      c.t += dt;
      c.vz -= 420 * dt;
      c.z += c.vz * dt;
      if (c.z < 0) {
        c.z = 0;
        c.vz = Math.abs(c.vz) > 40 ? -c.vz * 0.45 : 0;
        c.vx *= 0.6;
        c.vy *= 0.6;
      }
      const dx = to.x - c.x,
        dy = to.y - c.y,
        far = Math.hypot(dx, dy) || 1;
      if (c.t > WAIT && (far < PULL || c.t > COME)) {
        const v = 130 + c.t * 90;
        c.vx = (dx / far) * v;
        c.vy = (dy / far) * v;
      }
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      if (c.t < WAIT || far > TAKE) return true;
      earn(c.n);
      audio.coin();
      this.shine.push({ x: c.x, y: c.y - 14, t: 0 });
      return false;
    });
  }

  props(): Prop[] {
    return this.all.map((c) => ({
      base: c.y,
      draw: (x) => {
        shadow(x, c.x, c.y, 4, 1.6);
        coin(x, c.x, c.y - 5 - c.z, c.t * 9 + c.x);
      },
    }));
  }

  /** o brilho de cada moeda recolhida */
  over(x: Ctx): void {
    for (const s of this.shine) {
      const r = 3 + s.t * 26;
      for (let i = 0; i < 4; i++)
        R(x, i % 2 ? '#ffffff' : '#ffe08a', s.x + [r, 0, -r, 0][i]!, s.y + [0, r, 0, -r][i]!, 2, 2);
    }
  }
}
