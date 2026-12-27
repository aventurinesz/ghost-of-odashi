import type { Port } from '../art/yuraiScript';
import { abs, cl, floor, hash, sin, type Ctx } from '../art/util';
import { INK, R, form, sakuraTree, tone, turned, type Tones } from './draw';

/** AS PAISAGENS da tela de viagem: 96 por 60 pontos cada uma. */
export const VIEW = { w: 96, h: 60 };
/** o que um portal pode mostrar: os lugares da tela de viagem, o campo de Matsumai e as termas */
export type Vista = Port | 'field' | 'springs' | 'nokori';
const SKY: Record<Vista, Tones> = {
  nokori: ['#17163c', '#46306e', '#9c5688', '#c87c8c'],
  field: ['#4a2a5c', '#8a4a7c', '#d0809c', '#f8c8c8'],
  springs: ['#33305c', '#6e4a74', '#c0706c', '#f4b87c'],
  ruins: ['#120a14', '#2c121e', '#5a1c26', '#98362c'],
  foot: ['#5a6f96', '#7f97b8', '#b3c3d4', '#ecdcd0'],
  smiths: ['#1f2a4c', '#3a4470', '#6e5a80', '#c07a70'],
  city: ['#2a2550', '#5a3f78', '#a85c86', '#f0a08a'],
};
const ROCK: Tones = ['#20242e', '#3a404c', '#5a616b', '#8a8c8b'];
const TILE: Tones = ['#1f2530', '#2e3745', '#414d5d', '#596777', '#7d8b97'];

/** uma serra: altura em cada coluna, com neve no alto */
function ridge(x: Ctx, high: (i: number) => number, T: Tones, snow: number): void {
  for (let i = 0; i < VIEW.w; i++) {
    const top = floor(high(i));
    for (let j = top; j < VIEW.h; j++) {
      const face = high(i + 2) - high(i) > 0 ? 0.28 : 0.72;
      R(
        x,
        j - top < snow + hash(i, 3) * 4
          ? tone(['#a9b8cb', '#d3dee6', '#f4f8fa'], face + 0.2, i, j)
          : tone(T, cl(face - (j - top) * 0.006, 0, 0.99), i, j),
        i,
        j,
        1,
        1,
      );
    }
  }
}
const roof = (x: Ctx, X: number, Y: number, w: number, h: number, T: Tones): void =>
  form(x, X - w / 2, Y, w, h, T, (u, v, i) =>
    abs(u) > 0.5 + v * 0.5 ? -1 : cl(0.92 - v * 0.6 - (i % 4 ? 0 : 0.22), 0, 0.99),
  );

export function paintPort(x: Ctx, id: Vista): void {
  const { w, h } = VIEW;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) R(x, tone(SKY[id], cl((j / h) * 1.2, 0, 0.99), i, j), i, j, 1, 1);
  if (id === 'field') {
    /* sakuras até onde a vista alcança, maiores quanto mais perto */
    ridge(x, (i) => 38 + sin(i * 0.07) * 3, ['#5c3c5c', '#8a5a74', '#b87c8c'], 0);
    for (let n = 0; n < 26; n++) {
      const near = n / 26,
        k = 0.12 + near * near * 0.34,
        X = hash(n, 1) * 110 - 8;
      x.drawImage(sakuraTree(n % 4), X - 60 * k, 40 + near * 20 - 128 * k, 120 * k, 136 * k);
    }
    for (let i = 0; i < 40; i++) R(x, i % 3 ? '#f8c4d0' : '#fff0f4', hash(i, 5) * w, hash(i, 6) * h, 1, 1);
  } else if (id === 'nokori') {
    /* faixas de tinta no céu, a lua partida e ruínas numa ilha solta */
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++)
        if (abs(sin(j * 0.34 + sin(i * 0.09) * 2.6 + sin(i * 0.03) * 3)) < 0.14) R(x, '#e8a8a8', i, j, 1, 1);
    for (let j = -8; j <= 8; j++) {
      const half = Math.sqrt(64 - j * j) || 1;
      R(x, '#f4dcd4', 68 - half, 14 + j, half, 1);
      R(x, '#e0b8c4', 71, 11 + j, half, 1);
    }
    form(x, 10, 40, 72, 18, ['#0e0a1e', '#2a2144', '#54466e', '#8f80a0'], (u, v) =>
      abs(u) > 1 - v * v * 0.9 ? -1 : cl(v < 0.2 ? 0.95 : 0.6 - v * 0.5, 0, 0.99),
    );
    for (const [X, tall] of [
      [28, 16],
      [38, 22],
      [50, 12],
    ] as const)
      form(x, X, 42 - tall, 4, tall, ROCK, (u) => 0.8 - u * 0.3);
    for (let i = 0; i < 26; i++)
      R(x, '#140e1e', 64 + sin(i * 0.26) * 6 * (i / 26), 42 - i, i < 14 ? 3 : 2, 1);
    for (let i = 0; i < 14; i++)
      R(x, i % 2 ? '#3c8c88' : '#a83c80', 60 + hash(i, 7) * 16, 14 + hash(i, 8) * 9, 2, 2);
  } else if (id === 'ruins') {
    /* vigas queimadas contra o céu vermelho, uma cerejeira seca e as veias na terra */
    ridge(x, (i) => 34 + sin(i * 0.07 + 1) * 4, ['#1c0e18', '#2a1420', '#3a1a26'], -6);
    ridge(x, (i) => 46 + sin(i * 0.12) * 2, ['#0e080e', '#1c0f18', '#2e1822'], -6);
    for (const [X, w0, top] of [
      [16, 34, 24],
      [58, 30, 29],
    ] as const) {
      for (let i = 0; i < w0; i++) {
        const high = top + abs(i - w0 / 2) * 0.55 + hash(i >> 1, X) * 7;
        if (hash(i >> 2, X + 1) > 0.2) R(x, i % 5 ? '#0d080d' : '#241218', X + i, high, 1, 50 - high);
      }
      for (let i = 0; i < 9; i++)
        R(x, i % 2 ? '#c03a2c' : '#6e1c22', X + 4 + hash(i, X) * (w0 - 8), 40 + hash(i, 9) * 9, 2, 1);
    }
    for (let i = 0; i < 24; i++) R(x, '#0a060a', 50 + sin(i * 0.3) * 2, 48 - i, i < 12 ? 3 : 2, 1);
    for (let i = 0; i < 12; i++) {
      R(x, '#0a060a', 50 - i, 30 - i * 0.7, 2, 1);
      R(x, '#0a060a', 52 + i, 28 - i * 0.5, 2, 1);
    }
    for (let i = 0; i < 46; i++) R(x, i % 6 ? '#7c1826' : '#d84c40', 26 + i, 53 + sin(i * 0.4) * 2.4, 1, 1);
    for (let i = 0; i < 30; i++) R(x, i % 4 ? '#6a5c64' : '#d8644c', hash(i, 5) * w, hash(i, 6) * h, 1, 1);
  } else if (id === 'springs') {
    /* bordos vermelhos em volta da água quente, e a hospedaria com as janelas acesas */
    ridge(x, (i) => 16 + abs(i - 30) * 0.4 + sin(i * 0.5) * 2, ROCK, 0);
    for (let n = 0; n < 16; n++)
      turned(
        x,
        hash(n, 2) * 100 - 2,
        22 + (n % 4) * 5,
        20,
        15,
        n % 3 ? ['#6e1c1c', '#b83a24', '#ee8a40'] : ['#80501a', '#c89030', '#f8dc7a'],
        (v) => sin(0.2 + v * 2.7),
      );
    form(x, 56, 26, 32, 18, ['#2a1c16', '#4a3424', '#6a4c34'], (_, v) => 0.8 - v * 0.4);
    for (let i = 0; i < 4; i++) R(x, '#ffc060', 60 + i * 7, 32, 4, 6);
    roof(x, 72, 17, 44, 11, TILE);
    form(x, 6, 42, 74, 16, ['#1d5a66', '#4aa5a6', '#8ed6cc', '#d8f6ec'], (u, v, i, j) =>
      Math.hypot(u, v * 2 - 1) > 1 ? -1 : cl(0.8 - v * 0.5 + (hash(i >> 2, j) > 0.85 ? 0.3 : 0), 0, 0.99),
    );
    for (let i = 0; i < 26; i++)
      R(x, 'rgba(244,246,244,.4)', 14 + hash(i, 5) * 56, 46 - hash(i, 6) * 26, 4 + (i % 4), 2);
  } else if (id === 'foot') {
    ridge(x, (i) => 12 + abs(i - 62) * 0.75 + sin(i * 0.6) * 2, ROCK, 9);
    ridge(x, (i) => 45 + sin(i * 0.09) * 3, ['#28382f', '#4c6046', '#677650'], 0);
    form(x, 22, 38, 26, 12, ['#5a4632', '#8a6e4c', '#c0a074'], (u, v) =>
      cl(0.8 - u * 0.3 - v * 0.3, 0, 0.99),
    );
    R(x, INK, 32, 42, 6, 8);
    R(x, '#ffb45c', 33, 43, 4, 7);
    roof(x, 35, 27, 38, 13, ['#3a2a1c', '#705638', '#a88a5c']);
    for (let i = 0; i < 9; i++) R(x, 'rgba(240,240,240,.5)', 42 + sin(i) * 2 + i * 0.6, 26 - i * 2, 3, 2);
  } else if (id === 'smiths') {
    for (let i = 0; i < 24; i++) R(x, '#fff', hash(i, 1) * w, hash(i, 2) * 22, 1, 1);
    ridge(x, (i) => 8 + abs(i - 20) * 0.6 + sin(i * 0.7) * 2, ROCK, 12);
    ridge(x, (i) => 47 + sin(i * 0.11) * 2, ['#8d9ca6', '#b2c0cc', '#eef3f6'], 3);
    form(x, 28, 34, 42, 17, ['#2a1c16', '#4a3424', '#6a4c34'], (_, v, i) => (i % 6 ? 0.7 - v * 0.3 : 0.1));
    form(x, 41, 38, 16, 13, ['#c8401c', '#f5862c', '#ffc95c', '#fff3b8'], (u, v) =>
      v < 0.5 - Math.sqrt(1 - u * u) * 0.5 ? -1 : cl(0.4 + v * 0.55, 0, 0.99),
    );
    roof(x, 49, 21, 58, 15, TILE);
    for (let i = 0; i < 44; i++) R(x, '#f4f8fa', 27 + i, 20, 1, 3 + floor(hash(i >> 1, 4) * 4));
    for (let i = 0; i < 12; i++) R(x, '#ffb03c', 40 + hash(i, 5) * 20, 34 - hash(i, 6) * 26, 1, 1);
  } else {
    ridge(x, (i) => 34 + sin(i * 0.08 + 2) * 5, ['#2c2448', '#3e3058', '#54406a'], 0);
    form(x, 22, 42, 52, 14, ROCK, (u, v, i, j) =>
      abs(u) > 0.82 + v * 0.18
        ? -1
        : cl(0.7 - u * 0.2 - ((i + (j >> 2) * 3) % 7 && j % 4 ? 0 : 0.3), 0, 0.99),
    );
    for (const [Y, a] of [
      [34, 40],
      [23, 30],
      [12, 20],
    ] as const) {
      form(x, 48 - a * 0.36, Y + 3, a * 0.72, 9, ['#a89a88', '#dcd2c0', '#f6f0e4'], (u) =>
        cl(0.8 - u * 0.4, 0, 0.99),
      );
      for (let i = -1; i <= 1; i++) R(x, '#ffc060', 47 + i * a * 0.2, Y + 7, 2, 3);
      roof(x, 48, Y - 2, a, 7, TILE);
    }
    for (const s of [-5, 5]) R(x, '#f0cf6a', 47 + s, 8, 2, 3);
    for (const [X, Y, r] of [
      [10, 46, 13],
      [88, 48, 12],
    ] as const) {
      R(x, '#3a2420', X - 1, Y, 3, 14);
      turned(x, X, Y - r * 0.7, r * 2, r * 1.4, ['#8a4a5c', '#c98a93', '#f2c4cc', '#fff0f2'], (v) =>
        sin(0.2 + v * 2.7),
      );
    }
  }
}
