import { abs, cl, ctxOf, floor, hash, min, sheet, sin, type Ctx } from '../art/util';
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
  sway,
  tone,
  wood,
  type Tones,
} from './draw';
import { DIRT, STONE, lantern } from './dream';
import { fern, rock, type GroveProp } from './grove';
import type { Box } from './house';
import { bank, dress, pebble, plume, tuft } from './land';
import { bush, cedar, chochin, house, still } from './village';

/*
 * O PÉ DA MONTANHA visto de cima: a trilha sai do bosque, ao sul, e chega a uma casinha encostada no
 * paredão de pedra. Ao lado dela começam os degraus que sobem a montanha.
 */
export const FOOT = { w: 640, h: 980 };
/** por onde se chega, vindo do bosque */
export const START = { x: 330, y: 925 };
/** a porta da casinha */
export const DOOR = { x: 290, y: 404 };
/** no alto dos degraus, a história continua em outra parte */
export const END = 112;
const BACK = 952;
export const HUT = { X: 214, base: 400, w: 152, thatch: true, door: 76 };
export const STAIR = 470;

/** trilhas: de (x, y) até (x, y), com a meia largura */
const PATHS: [number, number, number, number, number][] = [
  [330, 1000, 330, 890, 17],
  [330, 890, 262, 790, 16],
  [262, 790, 374, 660, 16],
  [374, 660, 300, 545, 17],
  [300, 545, 290, 404, 20],
  [290, 452, 420, 412, 15],
  [420, 412, 478, 310, 14],
  [478, 310, STAIR, 200, 15],
];
const YARD = { x: 290, y: 456, r: 84 };
/** distância até a beira do chão batido: negativa dentro dele */
export function edge(X: number, Y: number): number {
  let best = Math.hypot(X - YARD.x, (Y - YARD.y) * 1.3) - YARD.r;
  for (const [a, b, c, d, r] of PATHS) {
    const u = c - a,
      v = d - b,
      k = cl(((X - a) * u + (Y - b) * v) / (u * u + v * v));
    best = min(best, Math.hypot(X - a - u * k, Y - b - v * k) - r);
  }
  return best;
}
/** onde o paredão encontra o chão */
export const wall = (X: number): number => 212 + (cloud(X, 3, 46) - 0.5) * 46 + (cloud(X, 9, 13) - 0.5) * 12;

export const FIELD = { x: 104, y: 430, w: 74, h: 58 };
const PILE = { x: 158, base: 400 };
const STUMP = { x: 380, y: 506 };
const LAMP = { x: 232, y: 536 };

/** onde ninguém pisa */
export const FOOT_SOLID: Box[] = [
  { x: HUT.X - 2, y: HUT.base - 96, w: HUT.w + 4, h: 96 },
  { x: FIELD.x - 6, y: FIELD.y - 4, w: FIELD.w + 12, h: FIELD.h + 8 },
  { x: PILE.x, y: PILE.base - 16, w: 40, h: 16 },
  { x: STUMP.x - 10, y: STUMP.y - 9, w: 20, h: 9 },
  { x: LAMP.x - 9, y: LAMP.y - 8, w: 18, h: 8 },
];
export function footOpen(x: number, y: number): boolean {
  if (y > BACK) return false;
  if (y < wall(x) + 9 || y < 218) return abs(x - STAIR) < 9 && y > 60;
  return edge(x, y) < 22;
}
/** quem insiste em voltar para o bosque */
export const footBack = (y: number): boolean => y > BACK - 6;

const TURF: Tones = ['#28382f', '#37493a', '#4c6046', '#677650', '#8a9264'];
export const CLIFF: Tones = ['#20242e', '#333843', '#4b515b', '#686d73', '#8a8c8b', '#acaaa1'];
export const SNOW: Tones = ['#7c8ca6', '#a9b8cb', '#d3deE6', '#f4f8fa'];

/** altura da pedra em cada ponto, para calcular onde a luz bate */
export function crag(X: number, Y: number): number {
  const w = cloud(X, Y, 30, 1) * 24,
    ridge = (n: number) => 1 - abs(2 * n - 1);
  return (
    ridge(cloud(X + w, Y * 0.62, 46, 2)) +
    ridge(cloud(X + w, Y * 0.7 + w, 19, 3)) * 0.42 +
    cloud(X, Y, 6, 4) * 0.12
  );
}
export function cliffTone(X: number, Y: number, low: number): string {
  /* degraus naturais na rocha: beirada clara e sombra logo abaixo */
  const shelf = ((Y + cloud(X, 1, 58, 6) * 40 + cloud(X, 2, 11, 7) * 15 + cloud(X, Y, 5, 9) * 5) % 58) / 58,
    /* cada degrau só aparece em alguns trechos, e fendas estreitas cortam a pedra */
    worn = cl((cloud(X, Y, 38, 12) - 0.4) * 5),
    split = abs(2 * cloud(X + cloud(X, Y, 14, 13) * 16, Y * 0.42, 21, 14) - 1),
    lip = (shelf < 0.05 ? 0.16 : shelf < 0.2 ? -0.16 + shelf * 0.6 : 0) * worn - (split < 0.05 ? 0.26 : 0),
    n =
      0.5 +
      (crag(X + 3, Y + 3) - crag(X, Y)) * 1.5 +
      (cloud(X + 1, Y + 1, 5, 15) - cloud(X, Y, 5, 15)) * 0.7 +
      lip +
      (hash(X, Y) - 0.5) * 0.1 -
      (low - Y < 9 ? 0.26 : 0) +
      (90 - Y) * 0.0008;
  return n > 0.53 && Y < 58 + cloud(X, Y, 24, 8) * 76
    ? tone(SNOW, cl(n * 0.95, 0, 0.99), X, Y)
    : tone(CLIFF, cl(n, 0, 0.99), X, Y);
}

let ground: HTMLCanvasElement | undefined;
let painting: Generator<void> | undefined;
export function stepFoot(): boolean {
  if (!ground) (painting ??= paint()).next();
  return !!ground;
}
export function footMap(): HTMLCanvasElement {
  while (!stepFoot());
  return ground!;
}

function* paint(): Generator<void> {
  const { w, h } = FOOT,
    c = sheet(w, h),
    x = ctxOf(c),
    strip = sheet(w, 10),
    s = ctxOf(strip),
    lows = Array.from({ length: w }, (_, X) => wall(X));
  for (let top = 0; top < h; top += 10) {
    for (let j = 0; j < 10; j++)
      for (let X = 0; X < w; X++) {
        const Y = top + j,
          low = lows[X]!,
          side = abs(X - STAIR);
        let col: string;
        if (Y < low + 3 && side < 18)
          /* degraus talhados na pedra */
          col = tone(
            STONE,
            (side > 14 ? 0.16 : Y % 10 < 7 ? 0.74 - (Y % 10) * 0.03 : 0.18) +
              (cloud(X, Y, 5, floor(Y / 10)) - 0.5) * 0.3,
            X,
            Y,
          );
        else if (Y < low) col = cliffTone(X, Y, low);
        else {
          const d = edge(X, Y) + cloud(X, Y, 9, 3) * 12 - 6;
          col =
            d < 0
              ? tone(DIRT, cloud(X, Y, 9, 5) * 0.5 + hash(X, Y) * 0.2 + 0.2 - (d > -4 ? 0.24 : 0), X, Y)
              : tone(
                  TURF,
                  cloud(X, Y, 40) * 0.5 +
                    cloud(X, Y, 10, 2) * 0.4 +
                    hash(X, Y) * 0.14 -
                    (Y < low + 14 ? 0.3 * (1 - (Y - low) / 14) : 0),
                  X,
                  Y,
                );
        }
        s.fillStyle = col;
        s.fillRect(X, j, 1, 1);
      }
    x.drawImage(strip, 0, top);
    yield;
  }
  /* capim seco, pedrinhas e cascalho que rolou da montanha */
  for (let i = 0; i < 5200; i++) {
    const X = floor(hash(i, 21) * w),
      Y = floor(hash(i, 22) * h),
      low = lows[X]!;
    if (Y < low + 6) continue;
    const d = edge(X, Y);
    if (d < 0 && i % 6) continue;
    if (i % 9 === 0 || (Y < low + 60 && i % 3 === 0)) {
      R(x, '#23262a', X - 1, Y + 1, 5, 2);
      R(x, '#70747a', X, Y, 3, 2);
      R(x, '#a2a29c', X, Y, 2, 1);
    } else if (i % 4 === 0) tuft(x, X, Y, TURF, i);
    else R(x, ['#8a9264', '#a39a66', '#31443a'][i % 3]!, X, Y, 1, 2 + (i % 2));
  }
  for (let i = 0; i < 1400; i++) {
    const X = floor(hash(i, 41) * w),
      Y = floor(hash(i, 42) * h);
    if (Y > lows[X]! + 8 && edge(X, Y) < 0) pebble(x, X, Y, i, ['#3a2a22', '#8a7058', '#b59a78']);
  }
  yield;
  /* horta: canteiros com as folhas dos nabos */
  const f = FIELD;
  form(x, f.x, f.y, f.w, f.h, ['#33241c', '#4a3527', '#614834', '#7a5e44'], (_, v, i, j) =>
    cl(0.5 + (j % 14 < 9 ? 0.22 : -0.3) - v * 0.1 + (hash(i, j) - 0.5) * 0.3, 0, 0.99),
  );
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 6; i++) {
      const X = f.x + 8 + i * 12,
        Y = f.y + 8 + j * 14;
      for (const [a, b] of [
        [-4, -2],
        [3, -2],
        [-2, -5],
        [2, -6],
        [0, -4],
      ] as const) {
        R(x, '#24382a', X + a, Y + b + 1, 3, 2);
        R(x, a ? '#5e8048' : '#8aa862', X + a, Y + b, 3, 1);
      }
      R(x, '#e4ddca', X - 1, Y - 1, 3, 2);
    }
  /* lajes diante da porta */
  for (let i = 0; i < 6; i++)
    form(
      x,
      DOOR.x - 9 + (hash(i, 2) - 0.5) * 8,
      DOOR.y + 10 + i * 13,
      18,
      9,
      STONE,
      (u, v) => (u ** 4 + (v * 2 - 1) ** 4 > 0.92 ? -1 : cl(0.72 - v * 0.3 - u * 0.1, 0, 0.99)),
      '#332a26',
    );
  ground = yield* dress(c, { props: FOOT_PROPS, seed: 5 });
}

/** pilha de lenha encostada na parede */
function pile(x: Ctx): void {
  const { x: X, base } = PILE;
  shadow(x, X + 22, base, 24, 5);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 5 - (j % 2); i++)
      form(
        x,
        X + i * 8 + (j % 2) * 4,
        base - 9 - j * 7,
        8,
        8,
        PALE,
        (u, v) => {
          const d = Math.hypot(u, v * 2 - 1);
          return d > 1 ? -1 : d > 0.74 ? 0.05 : 0.8 - (floor(d * 6 + i) % 2) * 0.24;
        },
        '#2e1812',
      );
}
/** toco de rachar lenha, com o machado */
function stump(x: Ctx): void {
  const { x: X, y: Y } = STUMP;
  shadow(x, X + 2, Y, 15, 5);
  form(x, X - 11, Y - 15, 22, 15, OAK, (u, v, i) =>
    v > 0.75 + 0.25 * (1 - u * u) ? -1 : cl(0.6 - u * 0.3 + (hash(i, 3) - 0.5) * 0.3, 0, 0.99),
  );
  form(x, X - 11, Y - 20, 22, 10, PALE, (u, v) => {
    const d = Math.hypot(u, v * 2 - 1);
    return d > 1 ? -1 : 0.85 - (floor(d * 5) % 2) * 0.22;
  });
  for (let i = 0; i < 20; i++) R(x, i % 3 ? '#8f684a' : '#5c3d2b', X + 2 + i * 0.7, Y - 17 - i, 2, 2);
  form(x, X - 3, Y - 23, 9, 9, ['#3b3843', '#6d6a78', '#b4b4c0'], (u, v) =>
    v + u * 0.4 > 1 ? -1 : 0.9 - v * 0.6,
  );
  for (const [a, b] of [
    [-20, 2],
    [16, 4],
    [-14, 6],
  ] as const) {
    R(x, INK, X + a - 1, Y + b, 10, 4);
    R(x, PALE[2]!, X + a, Y + b, 8, 2);
  }
}
/** cerca baixa de bambu na frente da horta */
function fence(x: Ctx): void {
  const { x: X, y: Y, w, h } = FIELD;
  for (let i = 0; i < w + 8; i += 9)
    form(x, X - 5 + i, Y + h - 12, 4, 17, ['#4a4a2c', '#74713f', '#9f9858', '#c4bb7c'], (u, _, a, b) =>
      cl(0.66 - u * 0.4 - (b % 7 === 0 ? 0.3 : 0) + a * 0, 0, 0.99),
    );
  for (const j of [-8, -2]) {
    R(x, INK, X - 7, Y + h + j - 1, w + 14, 4);
    R(x, '#8a8250', X - 7, Y + h + j, w + 14, 2);
  }
}

function plant(): GroveProp[] {
  const out: GroveProp[] = [
    still(HUT.base, [HUT.X - 24, HUT.base - 146, HUT.w + 60, 162], (x) => {
      house(x, HUT);
      for (const s of [-32, 32]) chochin(x, DOOR.x + s, HUT.base - 38);
      /* ervas secando no beiral */
      for (let i = 0; i < 4; i++) {
        const X = HUT.X + 14 + i * 7;
        R(x, '#b8a274', X + 1, HUT.base - 46, 1, 4);
        R(x, i % 2 ? '#5e6e42' : '#7c7a48', X - 1, HUT.base - 42, 5, 9);
        R(x, i % 2 ? '#829058' : '#a59c60', X, HUT.base - 42, 2, 8);
      }
    }),
    still(PILE.base + 1, [PILE.x - 6, PILE.base - 40, 58, 48], pile),
    still(STUMP.y, [STUMP.x - 26, STUMP.y - 44, 54, 56], stump),
    still(FIELD.y + FIELD.h + 5, [FIELD.x - 10, FIELD.y + FIELD.h - 16, FIELD.w + 22, 26], fence),
    still(LAMP.y, [LAMP.x - 18, LAMP.y - 52, 42, 58], (x, f) => lantern(x, LAMP.x, LAMP.y, f / 7), 3),
  ];
  /* cedros, mais juntos perto do bosque e raros perto da pedra */
  for (let row = 0; row < 32; row++)
    for (let i = 0; i < 15; i++) {
      const X = i * 46 + (row % 2) * 23 + hash(i, row + 7) * 20 - 10,
        Y = 262 + row * 26 + hash(row, i + 9) * 14,
        far = edge(X, Y);
      if (hash(i + 3, row) > 0.3 + (Y - 262) * 0.0014) continue;
      if (![0, 20, 45, 70, 95, 120].every((up) => edge(X, Y - up) >= 34 - up * 0.2)) continue;
      /* nenhum esconde a casinha, a lenha ou a horta */
      if (X > 66 && X < 430 && Y > 250 && Y < (X < 210 ? 630 : 560)) continue;
      out.push({
        base: Y,
        area: [X - 40, Y - 130, 84, 142],
        draw: (x, t) => {
          shadow(x, X + 6, Y - 2, 28, 9, 0.4);
          if (far < 60) sway(x, cedar((i + row) % 3), X - 36, Y - 126, t, 1.6);
          else x.drawImage(cedar((i + row) % 3), floor(X) - 36, floor(Y) - 126);
        },
      });
    }
  /* pedras, samambaias e arbustos na beira da trilha e junto do paredão */
  for (let i = 0; i < 96; i++) {
    const near = i < 30,
      X = near ? 12 + i * 21 + hash(i, 2) * 10 : hash(i, 5) * FOOT.w,
      Y = near ? wall(X) + 12 + hash(i, 3) * 26 : 300 + hash(i, 6) * 660,
      d = edge(X, Y);
    if (d < 26 || (!near && d > 90) || (near && hash(i, 8) < 0.35)) continue;
    if (FOOT_SOLID.some((b) => X > b.x - 24 && X < b.x + b.w + 24 && Y > b.y - 4 && Y < b.y + b.h + 34))
      continue;
    if (near || i % 5 === 0)
      out.push({
        base: Y,
        area: [X - 24, Y - 34, 50, 40],
        draw: (x) => {
          const c = rock(i % 2);
          shadow(x, X + 2, Y - 1, c.width * 0.5, 5, 0.4);
          x.drawImage(c, floor(X - c.width / 2), floor(Y - c.height + 3));
        },
      });
    else if (i % 5 === 1)
      out.push({ base: Y, area: [X - 20, Y - 24, 42, 32], draw: (x) => bush(x, X, Y, i % 3) });
    else
      out.push({
        base: Y,
        area: [X - 20, Y - 26, 40, 30],
        draw: (x, t) => sway(x, fern(i % 3), X - 20, Y - 25, t + i, 1.2),
      });
  }
  return out;
}
export const FOOT_PROPS = plant();

/** a porta aberta, com a luz do fogo lá dentro; k: quanto já abriu */
export function openDoor(x: Ctx, k: number): void {
  if (k <= 0) return;
  const w = floor(34 * k),
    X = DOOR.x - 17,
    Y = HUT.base - 41;
  R(x, '#2a130e', X, Y, w, 40);
  for (let j = 0; j < 40; j++)
    R(x, tone(['#4a2014', '#8a4420', '#cc7a34'], j / 46, X, Y + j), X + 1, Y + j, w - 2, 1);
  wood(x, X + w - 2, Y, 3, 40, DARK, 2);
  rim(x, X, Y, w, 40);
}

/** luzes do lugar: [x, y, raio, força] */
export const FOOT_LIGHTS: [number, number, number, number][] = [
  [DOOR.x - 32, HUT.base - 30, 60, 0.9],
  [DOOR.x + 32, HUT.base - 30, 60, 0.9],
  [LAMP.x, LAMP.y - 20, 58, 0.85],
];

/** fumaça da casinha, névoa na montanha, pássaros e folhas; day: de 0, madrugada, a 1, dia claro */
export function footAir(x: Ctx, t: number, day: number): void {
  plume(x, 334, 286, t, { n: 16, high: 172, wind: 50, r: 13, a: 0.46, rate: 0.075 });
  for (let i = 0; i < 9; i++) {
    const X = ((hash(i, 1) * 900 + t * (5 + i)) % 900) - 200,
      Y = 24 + i * 23 + sin(t * 0.2 + i) * 5,
      w = 130 + hash(i, 2) * 120;
    bank(x, X + w / 2, Y, w * 1.5, 40, 0.3 - i * 0.02);
  }
  glow(x, FOOT.w - 20, 240, 330, '255,186,120', 0.1 + 0.16 * day);
  for (let i = 0; i < 4; i++) {
    const X = ((t * 34 + i * 23) % 1100) - 120,
      Y = 250 - X * 0.16 + (i % 2) * 14 + i * 7,
      up = sin(t * 9 + i) > 0 ? -2 : 1;
    R(x, '#1d1a26', X, Y, 3, 2);
    for (const s of [-1, 1]) R(x, '#1d1a26', X + 1 + s * 3, Y + up, 3, 1);
  }
  for (let i = 0; i < 18; i++) {
    const X = (hash(i, 4) * FOOT.w + t * (10 + (i % 4) * 4)) % FOOT.w,
      Y = 230 + ((hash(i, 5) * 720 + t * (8 + (i % 3) * 5) + sin(t + i) * 8) % 720);
    R(x, i % 2 ? '#a8803e' : '#c29a50', X, Y, floor(t * 4 + i) % 2 ? 3 : 2, floor(t * 4 + i) % 2 ? 1 : 2);
  }
}
