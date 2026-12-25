import type { Land, Rise } from '../game/terrain';
import { abs, cl, cos, floor, hash, sin, type Ctx } from '../art/util';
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
import { STONE, lantern, torii } from './dream';
import {
  along,
  chimneySmoke,
  nobori,
  pad,
  paintLand,
  plantWoods,
  roofSnow,
  sparks,
  type Way,
} from './highland';
import type { Box } from './house';
import type { Light } from './night';
import { chochin, house, still, type VillageProp } from './village';
import { dress } from './land';

/*
 * A VILA DOS FERREIROS vista de cima. Ao sul, a crista de pedra com as fendas por onde se chega; no meio,
 * a vila sobre o platô; ao norte, a Grande Forja, encostada no paredão, e o portão da montanha.
 */
export const TOWN = { w: 960, h: 1330 };
export const TOWN_START = { x: 480, y: 1284 };
/** quem passa daqui para baixo quer descer a montanha */
export const TOWN_BACK = 1306;
/** daqui para cima já se está na vila */
export const TOWN_LINE = 872;
/** o alto da escada, por onde se vai à montanha dos caçadores */
export const TOWN_TOP = 112;
export const GATE = { x: 640, y: 232 };
/** a casa do ferreiro desastrado */
export const DEN_DOOR = { x: 752, y: 612 };
export const FALL_SPOT = { x: 706, y: 652 };
export const TOWN_POSTS: [number, number][] = [
  [574, 640],
  [616, 664],
  [572, 694],
];
/** onde está o gato, no alto da pedra */
export const CAT_SPOT = { x: 166, y: 304 };
export const TOWN_HAMMERS: [number, number][] = [
  [40, 692],
  [812, 268],
];
export const CAMPFIRE = { x: 186, y: 736 };
export const ANVILS: [number, number][] = [
  [330, 446],
  [452, 446],
];

export const low = (X: number): number => 212 + (cloud(X, 3, 46) - 0.5) * 36 + (cloud(X, 9, 13) - 0.5) * 10;
const STAIR = { x: GATE.x, half: 15 };
/** a fenda que corta a vila, com a ponte */
const RIFT: Way[] = [
  [900, 476, 720, 462, 17],
  [720, 462, 596, 470, 15],
];
export const BRIDGE = { x: 646, y: 440, w: 42, h: 48 };
const ISLETS: [number, number, number][] = [[40, 688, 25]];

function ground(x: number, y: number): 'land' | 'gap' | 'wall' {
  if (y < low(x)) return abs(x - STAIR.x) < STAIR.half ? 'land' : 'wall';
  const rag = (cloud(x, y, 22, 6) - 0.5) * 22;
  if (x > BRIDGE.x && x < BRIDGE.x + BRIDGE.w && y > BRIDGE.y && y < BRIDGE.y + BRIDGE.h) return 'land';
  if (y > 300 && along(RIFT, x, y) + rag * 0.4 < 0) return 'gap';
  if (pad(x, y, 480, 552, 372, 340, 110) + rag < 0) return 'land';
  /* a crista de pedra ao sul, com as duas fendas */
  if (y > 850) {
    if (y > 1126 && y < 1160) return 'gap';
    if (y > 988 && y < 1052) return 'gap';
    const wide = 38 + 24 * Math.max(0, 1 - abs(y - 1092) / 50) + 34 * Math.max(0, 1 - abs(y - 1254) / 90);
    if (abs(x - 480 - sin(y * 0.018) * 10) + rag * 0.5 < wide) return 'land';
  }
  return ISLETS.some(([a, b, r]) => Math.hypot(x - a, (y - b) * 1.1) < r) ? 'land' : 'gap';
}

const RISES: Rise[] = [
  { x: 138, y: 284, w: 58, h: 30, high: 58, lv: 3 },
  { x: 786, y: 252, w: 52, h: 26, high: 40, lv: 2 },
  { x: 206, y: 348, w: 38, h: 24, high: 18, lv: 1, look: 'crate' },
];
export const TOWN_LAND: Land = { ...TOWN, ground, rises: RISES };

const PLAZA = { x: 470, y: 560, r: 62 };
const WAYS: Way[] = [
  [480, 1330, 480, 860, 17],
  [480, 870, 470, 560, 18],
  [470, 560, 400, 432, 18],
  [470, 560, 667, 500, 15],
  [667, 500, 667, 430, 15],
  [667, 430, 640, 250, 16],
  [640, 250, 640, 100, 16],
  [470, 560, 752, 650, 15],
  [752, 650, 752, 612, 15],
  [470, 560, 200, 632, 14],
  [200, 632, 200, 604, 14],
  [200, 632, 190, 720, 13],
  [400, 440, 250, 400, 12],
];
export const road = (x: number, y: number): number =>
  Math.min(Math.hypot(x - PLAZA.x, (y - PLAZA.y) * 1.2) - PLAZA.r, along(WAYS, x, y));

export const FORGE = { X: 286, base: 412, w: 210 };
export const DEN = { X: 676, base: 608, w: 152 };
export const HEAL = { X: 128, base: 600, w: 144 };
const LAMPS: [number, number][] = [
  [430, 640],
  [516, 640],
  [700, 540],
  [606, 274],
  [446, 902],
  [514, 902],
];

function* paint(): Generator<void, HTMLCanvasElement> {
  const c = yield* paintLand({ land: TOWN_LAND, low, road, stair: STAIR });
  bridge(c.getContext('2d')!);
  return yield* dress(c, {
    props: TOWN_PROPS,
    blocks: RISES,
    takes: (X, Y) => ground(X, Y) !== 'gap',
    dark: 0.42,
    macro: 0.13,
    seed: 13,
  });
}
let map: HTMLCanvasElement | undefined;
let painting: Generator<void, HTMLCanvasElement> | undefined;
export function stepTown(): boolean {
  if (!map) {
    const r = (painting ??= paint()).next();
    if (r.done) map = r.value;
  }
  return !!map;
}
export function townMap(): HTMLCanvasElement {
  while (!stepTown());
  return map!;
}

function bridge(x: Ctx): void {
  const { x: X, y: Y, w, h } = BRIDGE;
  R(x, 'rgba(10,14,26,.5)', X + 3, Y + h, w, 8);
  for (let j = 0; j * 7 < h; j++) wood(x, X, Y + j * 7, w, 7, OAK, j + 2);
  for (const a of [X - 3, X + w - 1]) {
    for (const b of [Y - 2, Y + h / 2 - 4, Y + h - 6]) wood(x, a, b - 8, 5, 16, DARK, b);
    R(x, INK, a + 1, Y - 6, 3, h);
    R(x, '#b8a274', a + 2, Y - 6, 1, h);
  }
  /* os restos da ponte que caiu, dos dois lados da fenda larga */
  for (const [b, s] of [
    [1056, 1],
    [976, -1],
  ] as const) {
    for (const a of [456, 500]) wood(x, a, b - 14, 6, 20, DARK, a);
    for (let i = 0; i < 3; i++) wood(x, 461 + i * 13, b - 4 + s * (i % 2) * 3, 12, 7, OAK, i);
    for (let i = 0; i < 16; i++) R(x, '#b8a274', 459 + sin(i * 0.4) * 2, b - 10 - s * i, 2, 1);
  }
}

/* ---------- peças ---------- */
const IRON: Tones = ['#1c1b22', '#33323c', '#53525f', '#7d7d8c', '#b0b2c0'];
const COAL: Tones = ['#0e0d12', '#1a1920', '#2a2932', '#42414c'];
const FIRE: Tones = ['#7a1a10', '#c8401c', '#f5862c', '#ffc95c', '#fff3b8'];

/** chaminé de pedra */
function chimney(x: Ctx, X: number, Y: number, w: number, h: number): void {
  form(x, X, Y, w, h, STONE, (u, v, i, j) => {
    const row = floor(j / 6);
    return cl(
      0.62 -
        u * 0.24 -
        ((i + (row % 2) * 5) % 10 === 0 || j % 6 === 0 ? 0.3 : 0) +
        (hash(i, j) - 0.5) * 0.14 -
        v * 0.1,
      0,
      0.99,
    );
  });
  form(x, X - 3, Y - 5, w + 6, 6, STONE, (u, v) => cl(0.86 - v * 0.4 - u * 0.2, 0, 0.99));
  R(x, '#eef3f6', X - 2, Y - 6, w + 3, 2);
}
/** a bigorna, sobre um toco */
export function anvil(x: Ctx, X: number, Y: number, hot = false): void {
  shadow(x, X + 2, Y, 14, 4);
  form(x, X - 9, Y - 11, 18, 11, OAK, (u, v, i) =>
    cl(0.62 - u * 0.3 - v * 0.2 + (hash(i, 3) - 0.5) * 0.2, 0, 0.99),
  );
  form(x, X - 6, Y - 17, 12, 7, IRON, (u, v) =>
    abs(u) > 0.6 + abs(v - 0.5) * 0.8 ? -1 : cl(0.5 - u * 0.2, 0, 0.99),
  );
  form(x, X - 12, Y - 23, 26, 7, IRON, (u, v) =>
    u < -0.4 && v > 0.9 + u * 0.7 ? -1 : cl(0.95 - v * 0.7, 0, 0.99),
  );
  if (!hot) return;
  R(x, '#ff8a3a', X - 6, Y - 25, 15, 2);
  R(x, '#ffe08a', X - 3, Y - 25, 8, 1);
}
/** lâminas em pé num suporte de madeira; bent: as do ferreiro desastrado, nenhuma reta */
function rack(x: Ctx, X: number, Y: number, n: number, bent = false): void {
  const w = n * 8 + 8;
  shadow(x, X + w / 2, Y, w / 2 + 3, 4);
  for (const a of [X, X + w - 4]) wood(x, a, Y - 34, 4, 34, DARK, a);
  for (let i = 0; i < n; i++) {
    const a = X + 7 + i * 8;
    for (let j = 0; j < 32; j++) {
      const s = bent ? sin(j * 0.22 + i * 2) * (1 + (i % 3)) : -((j - 16) ** 2) * 0.008;
      R(x, INK, a - 1 + s, Y - 36 + j, 4, 1);
      R(
        x,
        j > 23 ? (j % 3 ? '#6e2a2c' : '#c9b48a') : j > 21 ? '#d8a848' : '#c9d4de',
        a + s,
        Y - 36 + j,
        2,
        1,
      );
      if (j < 21) R(x, '#ffffff', a + s, Y - 36 + j, 1, 1);
    }
  }
  wood(x, X, Y - 26, w, 4, OAK, 2);
  wood(x, X, Y - 8, w, 4, OAK, 3);
  R(x, INK, X, Y - 4, w, 1);
}
function coal(x: Ctx, X: number, Y: number): void {
  shadow(x, X, Y, 24, 5);
  form(x, X - 22, Y - 20, 44, 21, COAL, (u, v, i, j) =>
    v < u * u * 0.95 + hash(i >> 2, 2) * 0.12
      ? -1
      : cl(0.5 + (hash(i >> 1, j >> 1) - 0.5) * 0.9 - u * 0.2, 0, 0.99),
  );
}
/** tina de água onde se esfria o ferro */
function trough(x: Ctx, X: number, Y: number): void {
  shadow(x, X + 18, Y, 22, 4);
  wood(x, X, Y - 14, 36, 14, OAK, 7);
  rim(x, X, Y - 14, 36, 14);
  R(x, INK, X + 2, Y - 17, 32, 5);
  R(x, '#3f7fa8', X + 3, Y - 16, 30, 3);
  R(x, '#a8dcec', X + 8, Y - 16, 10, 1);
  for (const a of [X + 6, X + 26]) R(x, IRON[2]!, a, Y - 14, 3, 14);
}
/** baldes, uns de pé e outros caídos */
function buckets(x: Ctx, X: number, Y: number): void {
  for (const [a, b] of [
    [0, 0],
    [15, 3],
    [7, -9],
  ] as const) {
    shadow(x, X + a + 1, Y + b, 8, 3);
    turned(x, X + a, Y + b - 13, 13, 13, PALE, (v) => 0.95 - v * 0.18);
    R(x, INK, X + a - 6, Y + b - 9, 12, 1);
    R(x, IRON[2]!, X + a - 6, Y + b - 5, 12, 2);
  }
  form(x, X + 26, Y - 6, 15, 11, PALE, (u, v) =>
    abs(v * 2 - 1) > 1 - (u + 1) * 0.1 ? -1 : cl(0.7 - v * 0.4, 0, 0.99),
  );
  form(x, X + 23, Y - 6, 6, 11, ['#2a1c16', '#4a3424'], (u, v) => (u * u + (v * 2 - 1) ** 2 > 1 ? -1 : 0.4));
}
/** monumento da praça: uma bigorna de pedra com a corda sagrada */
function monument(x: Ctx): void {
  const { x: X, y: Y } = PLAZA;
  shadow(x, X + 4, Y + 6, 34, 9, 0.4);
  for (let k = 0; k < 2; k++)
    form(x, X - 30 + k * 6, Y - 6 - k * 9, 60 - k * 12, 12, STONE, (u, v, i, j) =>
      cl(0.8 - v * 0.5 - u * 0.12 + (hash(i, j) - 0.5) * 0.16, 0, 0.99),
    );
  form(x, X - 11, Y - 34, 22, 22, STONE, (u, v, i, j) =>
    abs(u) > 0.62 + abs(v - 0.5) * 0.76 ? -1 : cl(0.6 - u * 0.3 + (hash(i, j) - 0.5) * 0.16, 0, 0.99),
  );
  form(x, X - 30, Y - 50, 62, 18, STONE, (u, v, i, j) =>
    u < -0.36 && v > 0.95 + u * 0.75 ? -1 : cl(0.86 - v * 0.55 + (hash(i, j) - 0.5) * 0.14, 0, 0.99),
  );
  R(x, '#f4f8fa', X - 24, Y - 52, 52, 3);
  R(x, '#dfe8f0', X - 10, Y - 49, 20, 1);
  for (let i = 0; i < 34; i++) {
    const b = Y - 30 + sin((i / 33) * Math.PI) * 5;
    R(x, INK, X - 17 + i, b - 1, 1, 6);
    R(x, i % 4 < 2 ? '#d8bf80' : '#a08850', X - 17 + i, b, 1, 4);
    if (i % 11 === 5)
      for (let k = 0; k < 4; k++) R(x, '#f4efe0', X - 18 + i + (k % 2) * 2, b + 4 + k * 3, 4, 3);
  }
}
/** a banca de lâminas da vendedora */
function stall(x: Ctx, X: number, base: number): void {
  const w = 100;
  shadow(x, X + w / 2 + 4, base, w / 2 + 8, 7);
  for (const a of [X + 2, X + w - 7]) wood(x, a, base - 100, 5, 100, DARK, a);
  R(x, '#3a1a2e', X + 4, base - 34, w - 8, 12);
  wood(x, X, base - 22, w, 22, OAK, 3);
  rim(x, X, base - 34, w, 34);
  R(x, 'rgba(255,220,240,.16)', X + 4, base - 34, w - 8, 2);
  /* facas, lâminas e panelas sobre o pano */
  for (let i = 0; i < 5; i++) {
    const a = X + 9 + i * 12;
    for (let k = 0; k < 11; k++) {
      R(x, INK, a + k * 0.5 - 1, base - 24 - k, 4, 2);
      R(x, k < 3 ? '#7a2a2c' : '#dce5ec', a + k * 0.5, base - 24 - k, 2, 1);
    }
  }
  for (const a of [74, 88]) {
    turned(x, X + a, base - 36, 13, 9, IRON, (v) => 1 - v * v * 0.4);
    R(x, INK, X + a - 4, base - 36, 8, 2);
  }
  form(x, X - 8, base - 118, w + 16, 26, ['#43204a', '#70347a', '#d3b878', '#ecd8a4'], (u, v, i) => {
    if (abs(u) > 0.9 + v * 0.1 || v > 0.84 + 0.16 * abs(sin(i * 0.262))) return -1;
    return cl((floor(i / 12) % 2 ? 0.9 : 0.34) - v * 0.2, 0, 0.99);
  });
  for (let i = 0; i < w + 8; i++) R(x, '#f2f6f9', X - 4 + i, base - 120, 1, 3 + floor(cloud(i, 4, 7) * 5));
  chochin(x, X + 2, base - 90);
  chochin(x, X + w - 3, base - 90);
}
/** peles esticadas e lanças, no posto dos caçadores */
function hides(x: Ctx, X: number, Y: number): void {
  shadow(x, X + 22, Y, 26, 4);
  for (const a of [X, X + 42]) wood(x, a, Y - 42, 4, 42, DARK, a);
  wood(x, X - 2, Y - 42, 50, 4, OAK, 2);
  form(x, X + 7, Y - 38, 32, 30, ['#4a2f1e', '#6e4a30', '#94694a', '#b98e68'], (u, v, i, j) => {
    const r = 0.72 + 0.28 * abs(cos((v - 0.1) * 6)) + 0.06 * sin(j);
    return abs(u) > r ? -1 : cl(0.6 - abs(u) * 0.3 + (hash(i >> 1, j >> 2) - 0.5) * 0.3, 0, 0.99);
  });
  for (let i = 0; i < 3; i++) {
    const a = X + 54 + i * 6;
    wood(x, a, Y - 56, 2, 56, OAK, a);
    form(x, a - 2, Y - 66, 6, 12, IRON, (u, v) => (abs(u) > v * 1.1 ? -1 : 0.95 - v * 0.4));
  }
}
/** carrinho de minério */
export function oreCart(x: Ctx, X: number, Y: number): void {
  shadow(x, X + 18, Y, 24, 5);
  for (let i = 0; i < 7; i++)
    form(
      x,
      X + 1 + (i % 4) * 8 + (i > 3 ? 4 : 0),
      Y - 27 - (i > 3 ? 6 : 0),
      11,
      10,
      i % 3 ? CLOTS : ['#5a3a20', '#a0642c', '#e0a850'],
      (u, v) => (u * u + (v * 2 - 1) ** 2 > 1 ? -1 : cl(0.9 - v * 0.6 - u * 0.2, 0, 0.99)),
    );
  form(x, X, Y - 20, 38, 14, OAK, (u, v, i) =>
    abs(u) > 1 - v * 0.12 ? -1 : cl(0.7 - v * 0.4 - (i % 9 === 0 ? 0.3 : 0), 0, 0.99),
  );
  R(x, IRON[2]!, X + 1, Y - 13, 36, 2);
  for (const a of [X + 9, X + 29]) turned(x, a, Y - 9, 10, 10, IRON, (v) => sin(0.15 + v * 2.85));
}
const CLOTS: Tones = ['#2c2e38', '#4a4e5c', '#747a88', '#a4abb6'];

/** fogueira com troncos em volta; o fogo mexe */
export function campfire(X: number, Y: number): VillageProp {
  return {
    base: Y,
    area: [X - 26, Y - 34, 54, 44],
    draw: (x, t) => {
      shadow(x, X, Y, 19, 6);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        R(x, INK, X + cos(a) * 14 - 4, Y - 2 + sin(a) * 6 - 3, 8, 6);
        R(x, i % 2 ? '#70727a' : '#8d8f94', X + cos(a) * 14 - 3, Y - 2 + sin(a) * 6 - 2, 6, 3);
      }
      for (const s of [-1, 1])
        for (let i = 0; i < 16; i++)
          R(x, i % 5 ? '#4a2c1c' : '#7a4a2c', X - s * 8 + s * i, Y - 3 - i * 0.3, 2, 3);
      for (let i = -6; i <= 6; i++) {
        const h = (14 - abs(i) * 1.7) * (0.72 + 0.28 * sin(t * 9 + i * 1.7));
        for (let j = 0; j < h; j++)
          R(x, tone(FIRE, 0.95 - j / 17 - abs(i) * 0.05, i + 40, j), X + i, Y - 4 - j, 1, 1);
      }
    },
  };
}

const home = (
  h: { X: number; base: number; w: number; thatch: boolean; door: number; noren?: string },
  more?: (x: Ctx) => void,
) =>
  still(h.base, [h.X - 26, h.base - 176, h.w + 64, 194], (x) => {
    house(x, h);
    roofSnow(x, h.X, h.base, h.w, h.thatch);
    more?.(x);
  });
const at = (X: number, Y: number, w: number, h: number, paint: (x: Ctx) => void): VillageProp =>
  still(Y, [X - 8, Y - h, w + 18, h + 12], paint);

/** a Grande Forja: a boca aberta, com o fogo lá dentro */
function greatForge(x: Ctx): void {
  const { X, base, w } = FORGE;
  house(x, { X, base, w, thatch: false, door: w / 2 });
  const a = X + w / 2 - 46,
    top = base - 45;
  R(x, INK, a - 2, top - 2, 96, 49);
  for (let j = 0; j < 45; j++)
    for (let i = 0; i < 92; i++) {
      const d = Math.hypot((i - 46) / 48, (j - 30) / 34);
      R(x, tone(['#120a0c', '#24100e', '#4a1c12', '#8a3818'], cl(0.95 - d), i, j), a + i, top + j, 1, 1);
    }
  /* a fornalha de pedra, com a boca em arco */
  form(x, a + 20, top + 2, 52, 43, STONE, (u, v, i, j) => {
    const row = floor(j / 7);
    return abs(u) > 0.7 + v * 0.3
      ? -1
      : cl(0.42 - abs(u) * 0.24 - ((i + (row % 2) * 6) % 12 === 0 || j % 7 === 0 ? 0.24 : 0), 0, 0.99);
  });
  form(x, a + 31, top + 19, 30, 26, FIRE, (u, v, i) =>
    v < 0.45 - Math.sqrt(1 - u * u) * 0.45
      ? -1
      : cl(0.35 + v * 0.55 - abs(u) * 0.3 + (hash(i, 2) - 0.5) * 0.2, 0, 0.99),
  );
  for (const s of [a - 5, a + 91]) wood(x, s, top - 4, 7, 49, DARK, s);
  wood(x, a - 10, top - 9, 114, 8, OAK, 5);
  rim(x, a - 10, top - 9, 114, 8);
  /* placa com o martelo */
  wood(x, X + w / 2 - 17, top - 25, 34, 15, PALE, 3);
  rim(x, X + w / 2 - 17, top - 25, 34, 15);
  R(x, INK, X + w / 2 - 9, top - 21, 9, 6);
  R(x, INK, X + w / 2, top - 19, 10, 2);
  roofSnow(x, X, base, w, false);
  chimney(x, X + 30, base - 158, 24, 44);
  chimney(x, X + w - 56, base - 150, 20, 36);
  for (const s of [X + 14, X + 40, X + w - 40, X + w - 14]) chochin(x, s, base - 38);
}
/** o portão da montanha: madeira grossa e pontas de ferro; aberto, sobra só a moldura */
function gate(x: Ctx, open: boolean): void {
  const { x: X, y: Y } = GATE;
  for (const s of [-28, 21]) {
    shadow(x, X + s + 5, Y, 9, 3);
    wood(x, X + s, Y - 62, 9, 62, DARK, s + 40);
    rim(x, X + s, Y - 62, 9, 62);
    R(x, IRON[3]!, X + s, Y - 20, 9, 2);
    R(x, IRON[3]!, X + s, Y - 44, 9, 2);
  }
  form(x, X - 44, Y - 76, 88, 16, ['#1f2530', '#2e3745', '#414d5d', '#596777', '#7d8b97'], (u, v, i) =>
    abs(u) > 0.78 + v * 0.22 ? -1 : cl(0.9 - v * 0.5 - (i % 7 === 0 ? 0.25 : 0), 0, 0.99),
  );
  for (let i = 0; i < 70; i++) R(x, '#f2f6f9', X - 35 + i, Y - 79, 1, 4 + floor(cloud(i, 2, 8) * 5));
  if (open) {
    for (const s of [-19, 15]) wood(x, X + s, Y - 52, 4, 50, OAK, s + 30);
    return;
  }
  for (let i = 0; i < 5; i++) wood(x, X - 19 + i * 8, Y - 54, 8, 52, OAK, i);
  for (const j of [-46, -14]) {
    R(x, INK, X - 19, Y + j - 1, 40, 6);
    R(x, IRON[2]!, X - 19, Y + j, 40, 4);
    for (let i = 0; i < 5; i++) R(x, IRON[4]!, X - 16 + i * 8, Y + j + 1, 2, 2);
  }
}
const gates = [false, true].map((open) =>
  still(GATE.y, [GATE.x - 50, GATE.y - 86, 102, 94], (x) => gate(x, open)),
);
export const townGate = (open: boolean): VillageProp => gates[Number(open)]!;

export const TOWN_SOLID: Box[] = [
  { x: FORGE.X - 2, y: FORGE.base - 96, w: FORGE.w + 4, h: 96 },
  { x: DEN.X - 2, y: DEN.base - 96, w: DEN.w + 4, h: 96 },
  { x: HEAL.X - 2, y: HEAL.base - 96, w: HEAL.w + 4, h: 96 },
  { x: 318, y: 712, w: 120, h: 92 },
  { x: 556, y: 758, w: 134, h: 92 },
  { x: PLAZA.x - 30, y: PLAZA.y - 14, w: 60, h: 20 },
  { x: 302, y: 518, w: 100, h: 34 },
  { x: 700, y: 306, w: 76, h: 10 },
  { x: 536, y: 292, w: 40, h: 16 },
  { x: 232, y: 424, w: 46, h: 16 },
  { x: 500, y: 424, w: 38, h: 14 },
  { x: 520, y: 372, w: 52, h: 12 },
  { x: 788, y: 630, w: 48, h: 10 },
  { x: 676, y: 614, w: 34, h: 10 },
  { x: CAMPFIRE.x - 16, y: CAMPFIRE.y - 9, w: 32, h: 12 },
  { x: GATE.x - 30, y: GATE.y - 8, w: 12, h: 8 },
  { x: GATE.x + 18, y: GATE.y - 8, w: 12, h: 8 },
  { x: 440, y: 868, w: 12, h: 8 },
  { x: 508, y: 868, w: 12, h: 8 },
  ...ANVILS.map(([x, y]) => ({ x: x - 10, y: y - 10, w: 20, h: 10 })),
  ...TOWN_POSTS.map(([x, y]) => ({ x: x - 7, y: y - 8, w: 14, h: 8 })),
  ...LAMPS.map(([x, y]) => ({ x: x - 9, y: y - 8, w: 18, h: 8 })),
];

const WOODS = plantWoods({
  land: TOWN_LAND,
  road,
  low,
  seed: 11,
  thick: 0.55,
  extra: [
    [146, 826],
    [204, 862],
    [262, 838],
    [292, 876],
    [736, 868],
    [780, 822],
    [826, 764],
    [718, 790],
    [836, 846],
  ],
  keep: [
    { x: 100, y: 210, w: 760, h: 236 },
    { x: 110, y: 440, w: 300, h: 330 },
    { x: 560, y: 470, w: 300, h: 250 },
    { x: 300, y: 610, w: 160, h: 200 },
    { x: 540, y: 640, w: 170, h: 200 },
    { x: 420, y: 480, w: 120, h: 130 },
    { x: 400, y: 850, w: 160, h: 500 },
    { x: 0, y: 640, w: 90, h: 80 },
  ],
});
TOWN_SOLID.push(...WOODS.solid);

export const TOWN_PROPS: VillageProp[] = [
  still(FORGE.base, [FORGE.X - 26, FORGE.base - 180, FORGE.w + 64, 198], greatForge),
  home({ X: DEN.X, base: DEN.base, w: DEN.w, thatch: true, door: DEN_DOOR.x - DEN.X }, (x) => {
    chimney(x, DEN.X + 112, DEN.base - 146, 17, 34);
    /* o famoso furo no teto, com um remendo torto */
    form(x, DEN.X + 34, DEN.base - 96, 25, 17, ['#0c080c', '#1c1216'], (u, v) =>
      u * u + (v * 2 - 1) ** 2 > 0.9 + 0.2 * sin(u * 9) ? -1 : 0.4,
    );
    for (const [a, b, s] of [
      [24, -92, 0.14],
      [30, -84, -0.2],
    ] as const)
      for (let i = 0; i < 40; i++) {
        R(x, INK, DEN.X + a + i, DEN.base + b + i * s - 1, 1, 7);
        R(x, i % 7 ? '#a87a48' : '#7a5530', DEN.X + a + i, DEN.base + b + i * s, 1, 5);
      }
    chochin(x, DEN_DOOR.x + 34, DEN.base - 38);
  }),
  home({ X: HEAL.X, base: HEAL.base, w: HEAL.w, thatch: false, door: 72, noren: '#3f6e58' }, (x) => {
    for (const s of [16, HEAL.w - 16]) chochin(x, HEAL.X + s, HEAL.base - 38);
    for (let i = 0; i < 5; i++) {
      const X = HEAL.X + 100 + i * 6;
      R(x, '#b8a274', X + 1, HEAL.base - 46, 1, 4);
      R(x, i % 2 ? '#5e7e52' : '#8a6a78', X - 1, HEAL.base - 42, 5, 9);
    }
  }),
  home({ X: 320, base: 804, w: 116, thatch: true, door: 58 }, (x) => chimney(x, 398, 666, 15, 28)),
  home({ X: 558, base: 850, w: 130, thatch: false, door: 65, noren: '#6e2a2c' }, (x) => {
    for (const s of [14, 116]) chochin(x, 558 + s, 812);
  }),
  still(PLAZA.y + 6, [PLAZA.x - 40, PLAZA.y - 62, 84, 82], monument),
  still(552, [288, 424, 132, 140], (x) => stall(x, 302, 552)),
  at(700, 316, 80, 76, (x) => hides(x, 700, 316)),
  at(536, 308, 42, 48, (x) => oreCart(x, 536, 308)),
  at(230, 440, 52, 30, (x) => coal(x, 255, 440)),
  at(500, 438, 40, 26, (x) => trough(x, 500, 438)),
  at(520, 384, 54, 44, (x) => rack(x, 520, 384, 5)),
  at(786, 640, 58, 44, (x) => rack(x, 788, 640, 5, true)),
  at(668, 624, 58, 40, (x) => buckets(x, 680, 624)),
  ...ANVILS.map(([X, Y]) => at(X - 16, Y, 40, 32, (x) => anvil(x, X, Y, true))),
  campfire(CAMPFIRE.x, CAMPFIRE.y),
  still(876, [410, 780, 140, 104], (x) => {
    torii(x, 480, 876);
    for (let i = 0; i < 92; i++)
      R(x, '#f2f6f9', 434 + i, 797 + Math.round(((i - 46) / 46) ** 2 * -4), 1, 2 + floor(cloud(i, 6, 7) * 4));
  }),
  ...LAMPS.map(([X, Y]) => still(Y, [X - 18, Y - 52, 42, 58], (x, f) => lantern(x, X, Y, f / 7), 3)),
  nobori(500, 466, '#8a2f28', '#5e1c1b', 'hammer'),
  nobori(588, 246, '#2f5a48', '#1d3a30', 'blade'),
  nobori(676, 246, '#2f5a48', '#1d3a30', 'blade'),
  nobori(424, 924, '#34466e', '#212d4a', 'hammer'),
  nobori(530, 924, '#34466e', '#212d4a', 'hammer'),
  ...WOODS.props,
];

export const TOWN_LIGHTS: Light[] = [
  [FORGE.X + FORGE.w / 2, FORGE.base + 4, 130, 1],
  ...[14, 40, FORGE.w - 40, FORGE.w - 14].map((s): Light => [FORGE.X + s, FORGE.base - 30, 44, 0.7]),
  [DEN_DOOR.x, DEN.base - 14, 76, 0.85],
  [HEAL.X + 72, HEAL.base - 14, 84, 0.85],
  [378, 786, 64, 0.7],
  [623, 828, 84, 0.8],
  [352, 510, 84, 0.85],
  [CAMPFIRE.x, CAMPFIRE.y - 8, 100, 1],
  ...ANVILS.map(([X, Y]): Light => [X, Y - 20, 46, 0.8]),
  ...LAMPS.map(([X, Y]): Light => [X, Y - 20, 58, 0.85]),
];

/** fumaça, faíscas e o clarão das forjas, por cima da noite; dusk: de 0, dia, a 1, noite */
export function townAir(x: Ctx, t: number, dusk: number): void {
  const f = 0.05 * sin(t * 9) + 0.04 * sin(t * 14.3);
  glow(x, FORGE.X + FORGE.w / 2, FORGE.base - 16, 74, '255,128,48', 0.34 + dusk * 0.3 + f);
  glow(x, CAMPFIRE.x, CAMPFIRE.y - 10, 52, '255,138,56', 0.36 + dusk * 0.2 + f);
  for (const [X, Y] of ANVILS) glow(x, X + 2, Y - 24, 20, '255,150,70', 0.4 + f);
  for (const [X, Y] of LAMPS) glow(x, X, Y - 30, 30, '255,170,84', 0.2 + dusk * 0.24 + f);
  sparks(x, FORGE.X + FORGE.w / 2, FORGE.base - 12, t, 30, 46, 14);
  sparks(x, FORGE.X + 42, FORGE.base - 160, t, 14, 54, 9);
  sparks(x, CAMPFIRE.x, CAMPFIRE.y - 12, t, 14, 34, 8);
  chimneySmoke(x, FORGE.X + 42, FORGE.base - 166, t, 1.5);
  chimneySmoke(x, FORGE.X + FORGE.w - 46, FORGE.base - 158, t + 4, 1.3);
  chimneySmoke(x, DEN.X + 120, DEN.base - 152, t + 2);
  chimneySmoke(x, 405, 660, t + 6);
  /* vapor da tina */
  for (let i = 0; i < 5; i++) {
    const u = (t * 0.3 + i / 5) % 1;
    x.fillStyle = `rgba(240,246,250,${(0.26 * sin(u * 3.14)).toFixed(2)})`;
    x.fillRect(floor(514 + i * 3 + sin(u * 5 + i) * 4), floor(420 - u * 26), 4, 3);
  }
}
