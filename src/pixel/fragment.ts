import type { Port } from '../art/yuraiScript';
import { TAU, abs, cl, cos, ctxOf, floor, hash, sheet, sin, type Ctx } from '../art/util';
import { R, form, glow, shadow, type Tones } from './draw';
import { STONE } from './dream';
import type { Box } from './house';
import type { VillageProp } from './village';

/*
 * OS FRAGMENTOS DE LUZ de Matsumai: cristais azuis que flutuam sobre um anel de pedra. Também ficam aqui a
 * luz que guia quem joga até a mina e a coluna de luz da viagem.
 */
/** onde fica o fragmento de cada lugar */
export const FRAGMENTS: Record<Port, { x: number; y: number }> = {
  foot: { x: 222, y: 470 },
  smiths: { x: 578, y: 556 },
  city: { x: 880, y: 948 },
};
/** o que ele abriu na mina, só por uma noite */
export const MINE_FRAGMENT = { x: 784, y: 850 };
/** onde se chega: logo à frente dele */
export const ARRIVE = 26;
export const shardBox = ({ x, y }: { x: number; y: number }): Box => ({ x: x - 13, y: y - 9, w: 26, h: 12 });

const CRYSTAL: Tones = ['#173a8c', '#2a6fd4', '#4aa8ff', '#9fe2ff', '#e6faff'];
const W = 46,
  H = 52;
let shard: HTMLCanvasElement | undefined;
/** um cristal grande e dois menores, com as faces lapidadas */
function crystal(): HTMLCanvasElement {
  if (shard) return shard;
  shard = sheet(W, H);
  const x = ctxOf(shard);
  for (const [X, Y, w, h, lean] of [
    [4, 22, 11, 22, -0.5],
    [30, 18, 12, 25, 0.5],
    [14, 2, 18, 46, 0],
  ] as const)
    form(
      x,
      X,
      Y,
      w,
      h,
      CRYSTAL,
      (u, v) => {
        const q = u - lean * (0.5 - v),
          half = v < 0.3 ? 0.12 + (v / 0.3) * 0.82 : 0.94 * (1 - (v - 0.3) / 0.7) + 0.06;
        if (abs(q) > half) return -1;
        /* três faces: a da esquerda pega luz, a do meio brilha, a da direita fica na sombra */
        const face = q < -half * 0.3 ? 0.74 : q < half * 0.34 ? 0.95 : 0.3;
        return cl(face - v * 0.3 + (v < 0.3 && q > -half * 0.3 ? 0.08 : 0), 0, 0.99);
      },
      '#0c1c4a',
    );
  R(x, '#ffffff', 19, 12, 1, 9);
  R(x, '#ffffff', 20, 10, 1, 4);
  R(x, '#ffffff', 34, 26, 1, 4);
  return shard;
}

/** quanto o cristal sobe e desce */
const lift = (t: number): number => 13 + sin(t * 1.5) * 3;

/** o anel de pedra e o cristal */
export function fragment({ x: X, y: Y }: { x: number; y: number }): VillageProp {
  return {
    base: Y,
    area: [X - 34, Y - 76, 68, 92],
    draw: (x, t) => {
      shadow(x, X, Y, 23, 8, 0.4);
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU,
          px = X + cos(a) * 19,
          py = Y + sin(a) * 7,
          h = 5 + floor(hash(i, 4) * 4);
        form(x, px - 4, py - h, 8, h + 2, STONE, (u, v) =>
          abs(u) > 0.7 + v * 0.3 ? -1 : cl(0.86 - v * 0.6 - u * 0.2, 0, 0.99),
        );
        if (sin(a) > -0.2) R(x, sin(t * 2 + i) > 0 ? '#8fdcff' : '#3f8fe0', px - 1, py - h + 3, 2, 2);
      }
      x.drawImage(crystal(), floor(X - W / 2), floor(Y - 46 - lift(t)));
    },
  };
}
/** o brilho dele, por cima da noite */
export function fragmentAir(x: Ctx, { x: X, y: Y }: { x: number; y: number }, t: number): void {
  const pulse = 0.06 * sin(t * 2.2);
  glow(x, X, Y - 2, 46, '70,150,255', 0.42 + pulse);
  glow(x, X, Y - 34 - lift(t) * 0.5, 54, '110,190,255', 0.5 + pulse);
  for (let i = 0; i < 18; i++) {
    const u = (t * (0.16 + hash(i, 2) * 0.12) + hash(i, 1)) % 1,
      a = i * 2.4 + t * 0.8,
      r = 20 - u * 8;
    x.globalAlpha = sin(u * Math.PI);
    R(
      x,
      i % 3 ? '#8fdcff' : '#ffffff',
      X + cos(a) * r,
      Y - u * 76 + sin(a) * 5,
      i % 4 ? 1 : 2,
      i % 4 ? 1 : 2,
    );
  }
  x.globalAlpha = 1;
}

/** a luz que guia: uma chama azul com um rastro de pontos */
export function wisp(
  x: Ctx,
  X: number,
  Y: number,
  t: number,
  trail: readonly { x: number; y: number }[],
): void {
  trail.forEach((p, i) => {
    const u = i / trail.length;
    x.globalAlpha = u * 0.7;
    R(x, i % 3 ? '#5cb4ff' : '#d8f4ff', p.x + sin(i * 2.1 + t * 3) * 3, p.y - 26 + sin(i + t * 2) * 3, 2, 2);
  });
  x.globalAlpha = 1;
  const y = Y - 28 + sin(t * 2.4) * 4;
  glow(x, X, Y, 40, '60,140,255', 0.34);
  glow(x, X, y, 62, '90,170,255', 0.55 + 0.05 * sin(t * 7));
  glow(x, X, y, 20, '230,248,255', 0.9);
  for (let i = -5; i <= 5; i++) {
    const h = (11 - abs(i) * 1.7) * (0.8 + 0.2 * sin(t * 8 + i * 1.6));
    R(x, '#3f9dff', X + i, y - h, 1, h + 5 - abs(i) * 0.8);
    if (abs(i) < 4) R(x, '#9fe2ff', X + i, y - h * 0.62, 1, h * 0.62 + 3 - abs(i) * 0.6);
    if (abs(i) < 2) R(x, '#ffffff', X + i, y - h * 0.3, 1, h * 0.3 + 2);
  }
}

/** a coluna de luz que leva embora; u de 0 a 1 */
export function column(x: Ctx, X: number, Y: number, u: number, t: number): void {
  if (u <= 0) return;
  const half = 5 + 17 * u,
    top = 230 * cl(u * 1.6);
  glow(x, X, Y - 20, 60 + 90 * u, '110,190,255', 0.8 * u);
  x.save();
  x.globalCompositeOperation = 'screen';
  for (let i = -half; i <= half; i++) {
    const k = 1 - abs(i) / half;
    x.fillStyle = `rgba(${k > 0.6 ? '226,247,255' : '110,186,255'},${(u * (0.2 + k * 0.6)).toFixed(3)})`;
    x.fillRect(floor(X + i), floor(Y - top), 1, floor(top));
  }
  x.restore();
  for (let i = 0; i < 60; i++) {
    const v = (t * (0.8 + hash(i, 1)) + hash(i, 2)) % 1,
      a = i * 2.4 + t * 5;
    x.globalAlpha = u * (1 - v);
    R(x, i % 3 ? '#9fe2ff' : '#ffffff', X + cos(a) * (half + 7), Y - v * top + sin(a) * 6, 2, i % 2 ? 4 : 2);
  }
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * TAU;
    x.globalAlpha = u;
    R(x, i % 2 ? '#7cc8ff' : '#ffffff', X + cos(a) * (half + 14), Y + sin(a) * (half + 14) * 0.38, 2, 1);
  }
  x.globalAlpha = 1;
}
