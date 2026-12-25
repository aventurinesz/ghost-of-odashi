import { TAU, abs, cl, cos, floor, hash, sin, type Ctx } from '../art/util';
import { INK, R, form, glow, shadow, turned, type Tones } from './draw';
import { STONE } from './dream';

/* COISAS DAS MISSÕES DA CIDADE: folhas de música, raízes vermelhas, lanternas do cemitério e os espíritos presos. */

/** uma folha de música; spark: com um lampejo de vez em quando */
export function songSheet(x: Ctx, X: number, Y: number, t: number, spark = true): void {
  if (spark) shadow(x, X + 1, Y, 9, 3);
  const up = spark ? floor(sin(t * 2 + X) * 1.5) : 0;
  form(x, X - 7, Y - 15 + up, 14, 14, ['#b8a478', '#dccba0', '#f4e8c8', '#fffaf0'], (u, v) =>
    abs(u) > 0.94 - 0.06 * sin(v * 6) ? -1 : cl(0.86 - v * 0.25 - u * 0.15, 0, 0.99),
  );
  for (let i = 0; i < 4; i++) {
    R(x, '#6e5638', X - 5 + i * 3, Y - 13 + up, 1, 10);
    R(x, '#a8342c', X - 5 + i * 3, Y - 12 + up + ((i * 5) % 7), 2, 2);
  }
  const s = (t + X) % 2.2;
  if (!spark || s > 0.3) return;
  const r = floor(5 * sin((s / 0.3) * Math.PI));
  R(x, '#ffffff', X + 6 - r, Y - 14 + up, r * 2 + 1, 1);
  R(x, '#ffffff', X + 6, Y - 14 + up - r, 1, r * 2 + 1);
}

/** raízes vermelhas que saem do chão e se retorcem; k: quanto ainda resta delas; white: acabou de apanhar */
export function thorns(x: Ctx, X: number, Y: number, t: number, k: number, white: boolean): void {
  shadow(x, X, Y, 22, 7, 0.45);
  for (let i = -15; i <= 15; i++) R(x, abs(i) < 9 ? '#5a1016' : '#2a080e', X + i, Y - 2 + abs(i) * 0.1, 1, 4);
  for (let n = 0; n < 7; n++) {
    const s = n % 2 ? 1 : -1,
      long = (18 + hash(n, 3) * 16) * (0.45 + 0.55 * k),
      from = (n - 3) * 4;
    for (let i = 0; i < long; i++) {
      const u = i / long,
        a = X + from + s * sin(u * 3.4 + n) * 9 * u + sin(t * 1.6 + n + u * 3) * 2.4 * u,
        w = 5 - u * 4;
      R(x, INK, a - w / 2 - 1, Y - i, w + 2, 2);
      R(x, white ? '#ffe9d2' : u > 0.7 ? '#e0502c' : i % 5 ? '#981a20' : '#cc3428', a - w / 2, Y - i, w, 1);
      if (i % 7 === 4) {
        /* espinhos */
        R(x, white ? '#fff' : '#d9bc9a', a + (i % 2 ? w / 2 : -w / 2 - 2), Y - i, 2, 1);
      }
    }
  }
  form(
    x,
    X - 7,
    Y - 15,
    14,
    13,
    white ? ['#ffe9d2'] : ['#4a0a10', '#a81c1c', '#ff7a3c', '#ffe27a'],
    (u, v) =>
      Math.hypot(u, v * 2 - 1) > 1 ? -1 : cl(1 - Math.hypot(u, v * 2 - 1) * 0.9 + 0.1 * sin(t * 5), 0, 0.99),
  );
}
export const thornsAir = (x: Ctx, X: number, Y: number, t: number): void =>
  glow(x, X, Y - 9, 34, '255,80,50', 0.4 + 0.08 * sin(t * 4 + X));

/** lanterna do cemitério: apagada, ou acesa pela luz azul */
export function soulLamp(x: Ctx, X: number, Y: number, t: number, lit: boolean): void {
  shadow(x, X + 3, Y - 1, 13, 4);
  turned(x, X, Y - 5, 20, 5, STONE, () => 0.95);
  turned(x, X, Y - 21, 8, 16, STONE, () => 0.95);
  turned(x, X, Y - 25, 18, 4, STONE, (v) => 1 - v * 0.3);
  R(x, INK, X - 7, Y - 37, 14, 12);
  if (lit) {
    R(x, '#2f7fe0', X - 5, Y - 36, 10, 10);
    R(x, floor(t * 7) % 3 ? '#a8e4ff' : '#e6faff', X - 3, Y - 34, 6, 7);
  } else R(x, '#15131c', X - 5, Y - 36, 10, 10);
  for (const a of [-6, -1, 5]) R(x, STONE[1]!, X + a, Y - 37, 2, 12);
  turned(x, X, Y - 45, 28, 8, STONE, (v) => 0.16 + v ** 1.6 * 0.84);
  turned(x, X, Y - 49, 6, 5, STONE, (v) => 0.5 + v * 0.4);
  /* musgo */
  for (let i = 0; i < 6; i++) R(x, i % 2 ? '#4f6e43' : '#6b8c52', X - 11 + i * 4, Y - 41 + (i % 3), 3, 1);
}

const ROBE: Tones = ['#4a2a10', '#8a5a1c'];
/** tigela de lámen nas mãos de quem recebe */
export function smallBowl(x: Ctx, X: number, Y: number, t: number): void {
  R(x, INK, X - 5, Y - 5, 11, 6);
  R(x, '#c04a34', X - 4, Y - 4, 9, 4);
  R(x, '#f0bc64', X - 4, Y - 5, 9, 1);
  R(x, ROBE[1]!, X - 2, Y, 5, 1);
  for (let i = 0; i < 4; i++) {
    const u = (t * 0.7 + i / 4) % 1;
    R(
      x,
      `rgba(255,255,255,${(0.6 * (1 - u)).toFixed(2)})`,
      X - 3 + i * 2 + sin(u * 5 + i),
      Y - 6 - u * 11,
      1,
      2,
    );
  }
}

/** a lança dos guardas, em pé ao lado de quem a segura */
export function spear(x: Ctx, b: { x: number; y: number; facing: string }): void {
  const s = b.facing === 'left' || b.facing === 'up' ? -1 : 1,
    X = Math.round(b.x + s * 12),
    Y = Math.round(b.y);
  R(x, '#1a1014', X - 1, Y - 62, 4, 61);
  R(x, '#7a4a2c', X, Y - 61, 2, 59);
  R(x, '#a86c40', X, Y - 61, 1, 59);
  R(x, '#b8392c', X - 1, Y - 60, 4, 4);
  for (let i = 0; i < 11; i++) {
    const w = i < 5 ? 1 + (i >> 1) : 3;
    R(x, '#1a1014', X + 1 - w / 2 - 1, Y - 72 + i, w + 2, 1);
    R(x, i % 11 < 6 ? '#ffffff' : '#a8b0c0', X + 1 - w / 2, Y - 72 + i, w, 1);
  }
}

/** um Yurai aprisionado: sai vermelho, fica azul e entra no braço de luz; u de 0 a 1 */
export function soul(x: Ctx, X: number, Y: number, u: number, t: number): void {
  const blue = cl(u * 1.6 - 0.3),
    c = (a: number, b: number) => Math.round(a + (b - a) * blue);
  glow(x, X, Y, 24, `${c(255, 90)},${c(80, 180)},${c(50, 255)}`, 0.7);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + t * 6,
      r = 6 + 3 * sin(t * 9 + i);
    R(x, blue > 0.5 ? '#9fe2ff' : '#ff7a3c', X + cos(a) * r, Y + sin(a) * r, 1, 1);
  }
  R(x, blue > 0.5 ? '#4aa8ff' : '#cc3428', X - 3, Y - 3, 6, 6);
  R(x, blue > 0.5 ? '#ffffff' : '#ffe27a', X - 1, Y - 2, 3, 3);
}
