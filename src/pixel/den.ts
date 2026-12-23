import { abs, cl, ctxOf, floor, hash, sheet, sin, type Ctx } from '../art/util';
import {
  DARK,
  INK,
  OAK,
  PALE,
  R,
  cloud,
  form,
  glow,
  rim,
  shadow,
  tone,
  turned,
  wood,
  type Tones,
} from './draw';
import { STONE } from './dream';
import { anvil } from './forgetown';
import { houseMap, type Box } from './house';
import { roomFire } from './hut';
import { still, type VillageProp } from './village';

/*
 * A CASA DO FERREIRO DESASTRADO por dentro: espadas tortas na parede, um furo no teto por onde entra a
 * neve, um balde embaixo dele e, no meio, o fogo.
 */
const FLOOR = 234;
export const DEN = { w: 320, h: 336 };
export const DEN_FIRE = { x: 160, y: 176 };
/** onde cada um se senta, por onde se sai e onde se dorme */
export const DEN_SEAT = { hero: { x: 226, y: 190 }, host: { x: 96, y: 190 } };
export const DEN_EXIT = { x: 160, y: 226 };
export const DEN_BED = { x: 266, y: 206 };
/** o furo do teto: a luz e a neve caem aqui */
const HOLE = { x: 226, y: 140 };

const CLAY: Tones = ['#33262a', '#48363a', '#5f4a48', '#785f58', '#907468'];
const PATCH: Tones = ['#4a3a2a', '#6e583e', '#94785a', '#b89a74'];

function* build(): Generator<void> {
  const { w } = DEN,
    c = sheet(DEN.w, DEN.h),
    x = ctxOf(c);
  R(x, '#0c080b', 0, 0, w, DEN.h);
  for (let j = 0; j < 9; j++) {
    let X = 16 - floor(hash(j, 8) * 50);
    for (let i = 0; X < w - 16; i++) {
      const long = 46 + floor(hash(i, j + 13) * 60),
        a = Math.max(16, X),
        b = Math.min(w - 16, X + long);
      if (b > a) {
        wood(x, a, 90 + j * 16, b - a, 16, hash(i, j) > 0.86 ? PALE : i % 2 ? OAK : DARK, i + j * 5);
        R(x, '#1c100e', b - 1, 90 + j * 16, 1, 16);
      }
      X += long;
    }
    yield;
  }
  /* queimados e marteladas no chão */
  for (let i = 0; i < 16; i++) {
    const X = 30 + hash(i, 1) * 250,
      Y = 104 + hash(i, 2) * 116;
    shadow(x, X, Y, 3 + hash(i, 3) * 7, 2 + hash(i, 4) * 3, 0.3);
  }
  x.drawImage(houseMap(), 574, 250, 100, 68, 110, 134, 100, 68);
  yield;
  for (let j = 14; j < 90; j++) {
    if (j % 8 === 0) yield;
    for (let i = 16; i < w - 16; i++) {
      const crack = abs(sin(i * 0.05 + cloud(i, j, 14, 2) * 7)) < 0.03;
      R(
        x,
        tone(
          CLAY,
          cl(
            0.54 +
              (cloud(i, j, 15, 4) - 0.5) * 0.5 +
              (hash(i, j) - 0.5) * 0.12 -
              (j < 32 ? (32 - j) * 0.02 : 0) -
              (crack ? 0.3 : 0),
            0,
            0.99,
          ),
          i,
          j,
        ),
        i,
        j,
        1,
        1,
      );
    }
  }
  for (let i = 0; i < 24; i++) wood(x, 16 + i * 12, 72, 12, 18, DARK, i);
  wood(x, 16, 68, w - 32, 5, OAK, 2);
  /* remendos de tábua pregados tortos */
  for (const [a, b, l, s] of [
    [206, 34, 44, 0.16],
    [210, 46, 38, -0.12],
    [98, 56, 30, 0.1],
  ] as const)
    for (let i = 0; i < l; i++) {
      R(x, INK, a + i, b + i * s - 1, 1, 9);
      R(x, PATCH[i % 9 === 4 ? 1 : 2]!, a + i, b + i * s, 1, 7);
      R(x, PATCH[3]!, a + i, b + i * s, 1, 1);
      if (i === 3 || i === l - 4) R(x, INK, a + i, b + i * s + 3, 2, 2);
    }
  yield;
  /* janela com a noite e a lua */
  R(x, INK, 131, 24, 58, 38);
  for (let j = 0; j < 34; j++)
    for (let i = 0; i < 54; i++) {
      const hill = 24 - sin(i * 0.1 + 1.4) * 7 - sin(i * 0.33) * 2,
        moon = Math.hypot(i - 38, j - 10) < 5;
      R(
        x,
        moon
          ? '#f4f0dc'
          : j > hill
            ? tone(['#4a5a78', '#7a8ca8', '#b4c2d4'], 1 - (j - hill) / 16, i, j)
            : hash(i, j) > 0.985
              ? '#e8ecf4'
              : tone(['#101a34', '#1a2848', '#2a3c62'], j / 34, i, j),
        133 + i,
        26 + j,
        1,
        1,
      );
    }
  for (let i = 0; i < 5; i++) wood(x, 133 + i * 13, 26, 3, 34, DARK, i);
  wood(x, 127, 60, 66, 5, OAK, 5);
  rim(x, 127, 60, 66, 5);
  /* as espadas do estilo dele: nenhuma reta */
  for (let k = 0; k < 4; k++) {
    const Y = 28 + k * 11;
    for (let i = 0; i < 66; i++) {
      const s = sin(i * (0.08 + k * 0.05) + k * 2) * (1.6 + k * 0.7);
      R(x, INK, 30 + i, Y + s - 1, 1, 5);
      R(
        x,
        i < 16 ? (i % 4 < 2 ? '#7a2a2c' : '#c9b48a') : i < 18 ? '#d8a848' : '#b9c6d2',
        30 + i,
        Y + s,
        1,
        3,
      );
      if (i > 17) R(x, '#ffffff', 30 + i, Y + s, 1, 1);
    }
    for (const a of [38, 82]) R(x, OAK[3]!, a, Y + 4, 3, 4);
  }
  for (const X of [16, 114, 198, 296]) {
    wood(x, X, 14, 8, 78, OAK, X);
    rim(x, X, 14, 8, 77);
  }
  wood(x, 0, 0, w, 14, DARK, 1);
  R(x, INK, 0, 14, w, 1);
  for (let j = 0; j < 14; j++)
    R(x, `rgba(22,8,20,${(0.44 * (1 - j / 14)).toFixed(2)})`, 16, 90 + j, w - 32, 1);
  yield;
  for (const X of [0, w - 16]) {
    wood(x, X, 0, 16, FLOOR + 16, DARK, X + 1);
    rim(x, X, 0, 16, FLOOR + 16);
  }
  wood(x, 0, FLOOR, 142, 16, DARK, 8);
  wood(x, 178, FLOOR, 142, 16, DARK, 9);
  for (const X of [0, 178]) rim(x, X, FLOOR, 142, 16);
  wood(x, 142, FLOOR, 36, 16, PALE, 3);
  /* as duas camas no chão */
  for (const [X, T] of [
    [246, ['#1f2c44', '#34486a', '#506a90', '#7c96b8']],
    [30, ['#4a2418', '#74402a', '#9c6444', '#c49470']],
  ] as [number, Tones][]) {
    form(x, X, 172, 42, 56, ['#8a8478', '#b4ac9c', '#d8d0be', '#efe9da'], (u, v) =>
      abs(u) ** 8 + abs(v * 2 - 1) ** 10 > 1 ? -1 : cl(0.86 - v * 0.2 - u * 0.1, 0, 0.99),
    );
    form(x, X + 11, 175, 20, 9, ['#8a7a5a', '#b8a680', '#dccda8'], (u, v) =>
      abs(u) ** 4 + abs(v * 2 - 1) ** 4 > 1 ? -1 : 0.9 - v * 0.5,
    );
    form(x, X - 1, 190, 44, 39, T, (u, v, i, j) =>
      cl(
        0.66 -
          u * 0.2 -
          v * 0.16 +
          ((floor(i / 8) + floor(j / 8)) % 2) * 0.12 +
          (cloud(i, j, 9, 3) - 0.5) * 0.4 +
          (j < 4 ? 0.3 : 0),
        0,
        0.99,
      ),
    );
  }
  base = c;
}
let base: HTMLCanvasElement | undefined;
let building: Generator<void> | undefined;
export function stepDen(): boolean {
  if (!base) (building ??= build()).next();
  return !!base;
}
export function denMap(): HTMLCanvasElement {
  while (!stepDen());
  return base!;
}

export const DEN_SOLID: Box[] = [
  { x: 118, y: 150, w: 84, h: 46 },
  { x: 24, y: 96, w: 62, h: 26 },
  { x: 214, y: 134, w: 24, h: 10 },
  { x: 254, y: 96, w: 42, h: 24 },
  { x: 30, y: 176, w: 40, h: 50 },
];
export const DEN_PROPS: VillageProp[] = [
  still(122, [20, 78, 78, 50], (x) => {
    anvil(x, 44, 120);
    /* barril com lâminas que deram errado */
    shadow(x, 76, 121, 13, 4);
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 22; j++) {
        const s = sin(j * 0.3 + i) * 1.6;
        R(x, INK, 66 + i * 5 + s, 82 + j + (i % 2) * 4, 4, 1);
        R(x, j > 14 ? '#7a2a2c' : '#c4d0da', 67 + i * 5 + s, 82 + j + (i % 2) * 4, 2, 1);
      }
    turned(x, 77, 100, 24, 21, OAK, (v) => 0.86 + 0.14 * sin(v * 3.14));
    for (const j of [104, 115]) R(x, '#53525f', 66, j, 23, 2);
  }),
  still(120, [248, 66, 54, 60], (x) => {
    /* armário com louça lascada */
    shadow(x, 276, 119, 26, 4);
    wood(x, 254, 78, 42, 41, OAK, 6);
    rim(x, 254, 78, 42, 41);
    for (const [a, b] of [
      [258, 84],
      [277, 84],
      [258, 101],
      [277, 101],
    ] as const) {
      R(x, INK, a - 1, b - 1, 17, 14);
      R(x, DARK[2]!, a, b, 15, 12);
      R(x, '#d8a848', a + 6, b + 5, 3, 2);
    }
    [STONE, PATCH, ['#263a48', '#3b5563', '#5d7a85', '#93a9ab']].forEach((T, i) =>
      turned(x, 262 + i * 13, 69, 11, 9, T as Tones, (v) => 1 - v * v * 0.5),
    );
  }),
  still(144, [208, 118, 36, 30], (x) => {
    /* o balde embaixo do furo, com um montinho de neve */
    shadow(x, HOLE.x + 1, 143, 13, 4);
    turned(x, HOLE.x, 126, 22, 17, PALE, (v) => 0.96 - v * 0.16);
    for (const j of [131, 138]) R(x, '#53525f', HOLE.x - 10, j, 20, 2);
    form(x, HOLE.x - 9, 121, 18, 9, ['#a9b8cb', '#d3dee6', '#f4f8fa'], (u, v) =>
      u * u + (1 - v) ** 2 > 1 ? -1 : 0.95 - u * 0.2,
    );
  }),
];

/** as brasas, por baixo das pessoas */
export const denFire = roomFire;
/** o luar, a neve que entra pelo furo e o clarão do fogo; day: já é de manhã? */
export function denAir(x: Ctx, t: number, day: boolean): void {
  const f = 0.05 * sin(t * 9) + 0.04 * sin(t * 15.3);
  glow(x, DEN_FIRE.x, DEN_FIRE.y - 4, 112, '255,126,48', (day ? 0.16 : 0.34) + f);
  x.save();
  x.globalCompositeOperation = 'screen';
  x.fillStyle = day ? 'rgba(255,232,190,.26)' : 'rgba(150,190,255,.17)';
  x.beginPath();
  for (const [X, Y] of [
    [HOLE.x - 9, 0],
    [HOLE.x + 9, 0],
    [HOLE.x + 15, 144],
    [HOLE.x - 15, 144],
  ] as const)
    x.lineTo(X, Y);
  x.fill();
  x.restore();
  for (let i = 0; i < 12; i++) {
    const u = (t * (0.12 + hash(i, 4) * 0.08) + hash(i, 1)) % 1;
    R(
      x,
      i % 2 ? '#ffffff' : '#cfdcec',
      HOLE.x + (hash(i, 2) - 0.5) * 20 + sin(t + i) * 3,
      u * 126,
      i % 4 ? 1 : 2,
      i % 4 ? 1 : 2,
    );
  }
  for (let i = 0; i < 12; i++) {
    const u = (t * (0.4 + hash(i, 5) * 0.4) + hash(i, 6)) % 1;
    x.globalAlpha = 1 - u;
    R(
      x,
      i % 3 ? '#ff9a4c' : '#ffe08a',
      DEN_FIRE.x + (hash(i, 7) - 0.5) * 30 + sin(u * 6 + i) * 5,
      DEN_FIRE.y - 6 - u * 50,
      1,
      1,
    );
  }
  x.globalAlpha = 1;
}
