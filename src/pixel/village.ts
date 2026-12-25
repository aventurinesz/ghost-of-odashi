import { TAU, abs, cl, cos, ctxOf, floor, hash, min, sheet, sin, type Ctx } from '../art/util';
import {
  DARK,
  INK,
  OAK,
  PALE,
  R,
  TREE,
  cloud,
  form,
  glow,
  rim,
  sakuraTree,
  shadow,
  sway,
  tone,
  turned,
  wood,
  type Tones,
} from './draw';
import { DIRT, STONE, lantern, torii } from './dream';
import type { Box, Prop } from './house';
import { caustic, dress, pebble, plume, ripple, tuft } from './land';
import { PADDIES } from './rice';

/*
 * A VILA vista de cima, em pontos. Ao norte, as casas; no meio, a praça com o poço;
 * a leste, o rio, a ponte e o pequeno santuário; ao sul, a feira e os arrozais.
 */
export const VILLAGE = { w: 1376, h: 1072 };
/** linha da cerca ao sul, até onde se anda */
const SOUTH = 954;
/** a porta de casa: por ela se entra e na frente dela se chega */
export const HOME_DOOR = { x: 218, y: 283 };
const PLAZA = { x: 636, y: 512, r: 96 };
export const BRIDGE = { x: 1030, y: 498, w: 110, h: 44 };

const GRASS: Tones = ['#2c4632', '#3b5a3a', '#4f6e43', '#66834d', '#879d5b'];
const WATER: Tones = ['#1f3f52', '#2a5468', '#3a6c7e', '#558a96', '#86b0b2'];
const PLASTER: Tones = ['#6e5d4e', '#8f7c68', '#b09c82', '#cab798', '#ddccae'];
const THATCH: Tones = ['#3a2a1c', '#55402a', '#705638', '#8b6e48', '#a88a5c'];
const TILE: Tones = ['#1f2530', '#2e3745', '#414d5d', '#596777', '#7d8b97'];
const RED: Tones = ['#3d1214', '#5e1c1b', '#852b23', '#a8412f', '#c9634a'];
const LEAF: Tones = ['#1b2f28', '#26422f', '#355838', '#4a7043', '#6b8c52'];
const BAMBOO: Tones = ['#33502f', '#4c6d39', '#6b8a45', '#93aa5c'];

/* ---------- traçado ---------- */
/** caminhos de terra: de (x, y) até (x, y), com a meia largura */
const ROADS: [number, number, number, number, number][] = [
  [218, 287, 218, 383, 15],
  [218, 383, 636, 512, 18],
  [512, 272, 543, 476, 13],
  [816, 284, 794, 512, 15],
  [636, 512, 1146, 520, 19],
  [1146, 520, 1248, 512, 17],
  [1248, 512, 1248, 261, 16],
  [636, 512, 636, 1100, 17],
  [203, 661, 203, 715, 13],
  [203, 715, 636, 724, 14],
  [636, 724, 860, 739, 15],
  [885, 917, 636, 934, 14],
  [1248, 512, 1236, 756, 11],
];
export const river = (Y: number) => 1086 + sin(Y * 0.011) * 14 + sin(Y * 0.027) * 5;
const BANK = 32;
/** distância até a beira do caminho mais próximo: negativa dentro dele */
export function toRoad(X: number, Y: number): number {
  let best = Math.hypot(X - PLAZA.x, (Y - PLAZA.y) * 1.15) - PLAZA.r;
  for (const [a, b, c, d, r] of ROADS) {
    const u = c - a,
      v = d - b,
      k = cl(((X - a) * u + (Y - b) * v) / (u * u + v * v));
    best = min(best, Math.hypot(X - a - u * k, Y - b - v * k) - r);
  }
  return best;
}

/** cerejeiras: [tipo, x, base] */
export const SAKURA: [number, number, number][] = [
  [0, 375, 349],
  [1, 640, 368],
  [2, 473, 627],
  [3, 1005, 373],
  [1, 360, 549],
  [0, 993, 659],
  [2, 1172, 217],
  [3, 1326, 224],
  [0, 1185, 695],
  [2, 76, 488],
  [3, 723, 881],
];
const BUSHES: [number, number, number][] = [
  [116, 299, 0],
  [318, 287, 1],
  [427, 278, 2],
  [597, 278, 0],
  [708, 292, 1],
  [928, 294, 2],
  [121, 677, 1],
  [291, 665, 0],
  [793, 927, 2],
  [977, 929, 0],
  [1200, 261, 1],
  [1298, 263, 2],
  [563, 829, 1],
  [705, 781, 0],
  [1024, 474, 2],
  [1024, 576, 1],
  [1150, 576, 0],
  [535, 378, 2],
];
export const LAMPS: [number, number][] = [
  [532, 558],
  [704, 612],
  [1210, 307],
  [1286, 307],
  [1012, 504],
];
export const CEDARS: [number, number][] = [
  [1305, 763],
  [1285, 829],
  [1180, 829],
];

/** troncos de treino, no canto ao sul do santuário */
export const POSTS: [number, number][] = [
  [1212, 882],
  [1258, 904],
  [1300, 880],
];

/** onde ninguém pisa */
export const VILLAGE_SOLID: Box[] = [
  { x: 0, y: 0, w: VILLAGE.w, h: 112 },
  { x: 0, y: 0, w: 58, h: VILLAGE.h },
  { x: VILLAGE.w - 42, y: 0, w: 42, h: VILLAGE.h },
  { x: 0, y: SOUTH, w: VILLAGE.w, h: 30 },
  { x: 126, y: 187, w: 184, h: 96 }, // nossa casa
  { x: 435, y: 172, w: 154, h: 96 },
  { x: 716, y: 184, w: 200, h: 96 }, // casa de chá
  { x: 123, y: 563, w: 160, h: 96 },
  { x: 803, y: 819, w: 164, h: 96 },
  { x: 1214, y: 205, w: 68, h: 46 }, // santuário
  { x: 1201, y: 370, w: 14, h: 8 }, // pés do torii
  { x: 1281, y: 370, w: 14, h: 8 },
  { x: 612, y: 490, w: 48, h: 24 }, // poço
  { x: 756, y: 667, w: 108, h: 40 }, // barraca
  { x: 852, y: 314, w: 56, h: 14 }, // banco da casa de chá
  { x: 726, y: 314, w: 44, h: 14 },
  { x: 830, y: 431, w: 40, h: 8 }, // quadro de avisos
  { x: 1265, y: 581, w: 54, h: 12 }, // estátuas
  { x: 339, y: 618, w: 6, h: 6 }, // varal
  { x: 403, y: 618, w: 6, h: 6 },
  { x: 541, y: 669, w: 44, h: 16 }, // carroça
  { x: 910, y: 687, w: 34, h: 16 }, // barris
  ...PADDIES,
  ...SAKURA.map(([, x, y]) => ({ x: x - 8, y: y - 9, w: 16, h: 9 })),
  ...CEDARS.map(([x, y]) => ({ x: x - 8, y: y - 9, w: 16, h: 9 })),
  ...BUSHES.map(([x, y]) => ({ x: x - 12, y: y - 9, w: 24, h: 9 })),
  ...POSTS.map(([x, y]) => ({ x: x - 7, y: y - 8, w: 14, h: 8 })),
  ...LAMPS.map(([x, y]) => ({ x: x - 9, y: y - 8, w: 18, h: 8 })),
  /* o rio, em degraus que acompanham a curva, aberto só na ponte */
  ...Array.from({ length: VILLAGE.h / 16 }, (_, i) => ({
    x: river(i * 16 + 8) - BANK - 3,
    y: i * 16,
    w: BANK * 2 + 6,
    h: 16,
  })).filter((b) => b.y + 16 <= BRIDGE.y || b.y >= BRIDGE.y + BRIDGE.h),
  { x: BRIDGE.x, y: BRIDGE.y - 8, w: BRIDGE.w, h: 8 },
  { x: BRIDGE.x, y: BRIDGE.y + BRIDGE.h, w: BRIDGE.w, h: 8 },
];

/* ---------- árvores de fundo ---------- */
const cedars = new Map<number, HTMLCanvasElement>();
/** cedro: camadas de galhos, largas embaixo e estreitas no alto; o pé fica em (36, 126) */
export function cedar(kind: number): HTMLCanvasElement {
  let c = cedars.get(kind);
  if (c) return c;
  c = sheet(72, 130);
  const x = ctxOf(c);
  form(x, 31, 96, 10, 30, DARK, (u, _, i, j) => cl(0.6 - u * 0.3 + (hash(i, j >> 2) - 0.5) * 0.4, 0, 0.99));
  for (let k = 0; k < 7; k++) {
    const w = 62 - k * 7.4,
      Y = 82 - k * 13;
    form(
      x,
      36 - w / 2 + (hash(kind, k) - 0.5) * 5,
      Y,
      floor(w),
      28,
      LEAF,
      (u, v, i, j) => {
        const rag = 0.1 * sin(i * 0.9 + k + kind * 3);
        if (abs(u) > 0.18 + v * 0.86 + rag || v > 0.86 - u * u * 0.26 + rag) return -1;
        return cl(
          0.62 - v * 0.5 - u * 0.18 + (hash(i >> 1, (j >> 1) + k * 9) - 0.5) * 0.4 + k * 0.03,
          0,
          0.99,
        );
      },
      '#101c1c',
    );
  }
  cedars.set(kind, c);
  return c;
}

/* ---------- chão ---------- */
function* paintGround(x: Ctx): Generator<void> {
  const { w, h } = VILLAGE,
    img = x.createImageData(w, h),
    px = new Uint32Array(img.data.buffer),
    known = new Map<string, number>(),
    pack = (c: string) => {
      let v = known.get(c);
      if (v === undefined) {
        const n = parseInt(c.slice(1), 16);
        v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
        known.set(c, v);
      }
      return v;
    };
  for (let Y = 0; Y < h; Y++) {
    const mid = river(Y);
    for (let X = 0; X < w; X++) {
      const d = abs(X - mid),
        far = d < BANK + 8 ? 99 : toRoad(X, Y) + cloud(X, Y, 9, 3) * 9 - 4.5;
      let c: string;
      if (d < BANK) {
        /* mais fundo no meio, com correnteza riscada na direção do rio */
        const n =
          0.3 + cloud(X * 2.2, Y * 0.5, 9, 6) * 0.35 + (d / BANK) ** 3 * 0.3 + (hash(X, Y) - 0.5) * 0.06;
        /* fios de luz no fundo, espuma desfiada junto da margem */
        const foam = d > BANK - 3 - cloud(X, Y, 7, 14) * 5 && hash(X >> 1, Y >> 1) > 0.42;
        c = tone(
          WATER,
          foam ? 0.86 : (X < mid && d > BANK - 7 ? n - 0.36 : n) + caustic(X, Y * 0.6) - 0.05,
          X,
          Y,
        );
      } else if (d < BANK + 7) c = tone(DIRT, 0.2 + cloud(X, Y, 5, 8) * 0.5 - (d < BANK + 2 ? 0.2 : 0), X, Y);
      else if (far < 0)
        /* terra batida: mais clara no meio, onde se pisa, com sulcos e rachaduras */
        c = tone(
          DIRT,
          cloud(X, Y, 8, 5) * 0.4 +
            cloud(X, Y, 27, 15) * 0.26 +
            hash(X, Y) * 0.14 +
            0.16 +
            min(0.12, -far * 0.012) -
            (far > -3 ? 0.26 : 0) -
            (abs(2 * cloud(X, Y, 15, 16) - 1) < 0.035 ? 0.2 : 0),
          X,
          Y,
        );
      else
        c = tone(
          GRASS,
          cloud(X, Y, 46) * 0.55 + cloud(X, Y, 12, 2) * 0.36 + hash(X, Y) * 0.12 - (far < 2 ? 0.3 : 0),
          X,
          Y,
        );
      px[Y * w + X] = pack(c);
    }
    yield;
  }
  x.putImageData(img, 0, 0);
}

const onGrass = (X: number, Y: number) =>
  abs(X - river(Y)) > BANK + 10 &&
  toRoad(X, Y) > 6 &&
  !PADDIES.some((p) => X > p.x - 8 && X < p.x + p.w + 8 && Y > p.y - 8 && Y < p.y + p.h + 8);

function slab(x: Ctx, X: number, Y: number, w: number, h: number): void {
  form(
    x,
    X,
    Y,
    w,
    h,
    STONE,
    (u, v, a, b) => {
      const q = v * 2 - 1;
      if (u ** 4 + q ** 4 > 0.92) return -1;
      return cl(0.68 - q * 0.24 - u * 0.12 + (hash(a + X, b + Y) - 0.5) * 0.22, 0, 0.99);
    },
    '#332a26',
  );
}

function paintPaddy(x: Ctx, { x: X, y: Y, w, h }: Box): void {
  /* taipa de barro em volta e água parada, que reflete o céu */
  form(x, X - 6, Y - 6, w + 12, h + 12, DIRT, (_, v, i, j) => 0.55 - v * 0.2 + (hash(i, j) - 0.5) * 0.3);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const n = 0.42 + cloud(X + i, Y + j * 2, 26, 7) * 0.5 - (j < 4 ? 0.35 : 0);
      R(x, tone(['#2f4a4c', '#446264', '#64807c', '#8b9f94'], n, i, j), X + i, Y + j, 1, 1);
    }
  rim(x, X, Y, w, h, '#33261c');
}

let base: HTMLCanvasElement | undefined;
let painting: Generator<void> | undefined;
/** pinta mais um pedacinho do chão; true quando ele está pronto */
export function stepMap(): boolean {
  if (!base) (painting ??= paintMap()).next();
  return !!base;
}
/** o chão da vila, pintado uma vez só, com tudo o que nunca fica na frente das pessoas */
export function villageMap(): HTMLCanvasElement {
  while (!stepMap());
  return base!;
}
function* paintMap(): Generator<void> {
  const { w, h } = VILLAGE,
    c = sheet(w, h),
    x = ctxOf(c);
  yield* paintGround(x);
  /* capim, flores do campo e pétalas caídas */
  for (let i = 0; i < 17600; i++) {
    if (i % 400 === 0) yield;
    const X = hash(i, 1) * w,
      Y = hash(i, 2) * h;
    if (!onGrass(X, Y)) continue;
    if (i % 4 === 0 && cloud(X, Y, 34, 17) > 0.42) tuft(x, floor(X), floor(Y), GRASS, i);
    const g = GRASS[i % 3 ? 4 : 0]!;
    R(x, g, X, Y, 1, 3);
    R(x, g, X + 2, Y + 1, 1, 2);
    if (i % 19) continue;
    const f = ['#d3cfba', '#c2a24e', '#8f8abc', '#b5646a'][floor(hash(i, 3) * 4)]!;
    R(x, f, X - 1, Y - 1, 3, 1);
    R(x, f, X, Y - 2, 1, 3);
    R(x, '#6b5a2c', X, Y - 1, 1, 1);
  }
  /* pedrinhas nos caminhos */
  for (let i = 0; i < 2600; i++) {
    const X = floor(hash(i, 31) * w),
      Y = floor(hash(i, 32) * h);
    if (abs(X - river(Y)) < BANK + 9 || toRoad(X, Y) > (i % 3 ? 2 : -6)) continue;
    pebble(x, X, Y, i, i % 4 ? ['#3a2a22', '#8a7058', '#b59a78'] : ['#2c2622', '#77706a', '#a8a094']);
  }
  yield;
  for (const [k, a, b] of SAKURA)
    for (let i = 0; i < 150; i++) {
      const r = hash(i, k + a) ** 0.6 * 62,
        q = hash(i, b) * TAU;
      R(x, i % 3 ? '#c98a93' : '#8a4a5c', a + cos(q) * r, b + sin(q) * r * 0.5, 2, 1);
    }
  yield;
  /* pedras na beira do rio */
  for (let i = 0; i < 140; i++) {
    const Y = (i / 140) * h,
      s = i % 2 ? 1 : -1;
    if (Y > BRIDGE.y - 14 && Y < BRIDGE.y + BRIDGE.h + 6) continue;
    slab(
      x,
      river(Y) + s * (BANK + hash(i, 4) * 5) - 5,
      Y,
      7 + floor(hash(i, 5) * 7),
      6 + floor(hash(i, 6) * 4),
    );
  }
  yield;
  /* praça calçada em anéis e lajes diante das portas */
  for (let r = 34; r < PLAZA.r; r += 13) {
    const n = floor((TAU * r) / 17);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + r;
      slab(x, PLAZA.x + cos(a) * r - 7, PLAZA.y + (sin(a) * r) / 1.15 - 5, 14, 10);
    }
  }
  for (const [X, Y, n] of [
    [218, 293, 7],
    [512, 278, 5],
    [816, 290, 6],
    [1248, 259, 19],
    [203, 667, 4],
  ] as const)
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1]) slab(x, X + s * 8 - 8 + (i % 2) * 2, Y + i * 12, 15, 10);

  for (const p of PADDIES) {
    yield;
    paintPaddy(x, p);
  }
  yield;

  /* ponte: sombra na água, tábuas e o corrimão de trás */
  R(x, 'rgba(16,24,40,.45)', BRIDGE.x + 6, BRIDGE.y + BRIDGE.h, BRIDGE.w - 12, 9);
  for (let i = 0; i * 9 < BRIDGE.w; i++) wood(x, BRIDGE.x + i * 9, BRIDGE.y - 2, 9, BRIDGE.h + 4, OAK, i);
  R(x, INK, BRIDGE.x, BRIDGE.y + BRIDGE.h + 2, BRIDGE.w, 1);
  railing(x, BRIDGE.y + 1);

  /* mata em volta: norte, oeste e leste */
  const wood_: [number, number, number][] = [];
  for (let i = 0; i * 42 < w + 42; i++) wood_.push([i * 42 + hash(i, 7) * 14, 74 + hash(i, 8) * 14, i % 3]);
  for (let i = 0; i * 42 < w; i++)
    wood_.push([20 + i * 42 + hash(i, 9) * 12, 98 + hash(i, 10) * 10, (i + 1) % 3]);
  for (let i = 0; 140 + i * 42 < h + 40; i++) {
    wood_.push([8 + hash(i, 11) * 24, 140 + i * 42, i % 3]);
    wood_.push([w - 24 + hash(i, 12) * 16, 140 + i * 42, (i + 2) % 3]);
  }
  for (const [X, Y, k] of wood_.sort((a, b) => a[1] - b[1])) {
    /* o rio nasce entre as árvores */
    if (Y < 120 && abs(X - river(Y)) < 44) continue;
    shadow(x, X + 6, Y - 2, 26, 8, 0.34);
    x.drawImage(cedar(k), floor(X) - 36, floor(Y) - 126);
    yield;
  }
  /* cerca de bambu ao sul, com o portão da vila fechado */
  for (let X = 40; X < w - 30; X += 7) {
    if (abs(X - river(SOUTH)) < BANK + 4 || abs(X - PLAZA.x) < 34) continue;
    const t = SOUTH - 16 + floor(hash(X, 1) * 4);
    form(x, X, t, 5, 24, BAMBOO, (u, _, i, j) =>
      cl(0.62 - u * 0.4 - (j % 9 === 0 ? 0.3 : 0) + i * 0, 0, 0.99),
    );
  }
  for (const Y of [SOUTH - 10, SOUTH - 1])
    for (let X = 40; X < w - 30; X += 1)
      if (abs(X - river(SOUTH)) > BANK + 4 && abs(X - PLAZA.x) > 34)
        R(x, X % 14 < 3 ? '#2a1c16' : '#7a5c38', X, Y, 1, 2);
  for (const s of [-1, 1]) wood(x, PLAZA.x + s * 34 - 5, SOUTH - 38, 10, 48, DARK, s + 3);
  for (let i = 0; i < 6; i++) wood(x, PLAZA.x - 29 + i * 10, SOUTH - 26, 9, 32, OAK, i + 20);
  wood(x, PLAZA.x - 29, SOUTH - 18, 58, 5, DARK, 4);
  wood(x, PLAZA.x - 29, SOUTH - 3, 58, 5, DARK, 5);
  wood(x, PLAZA.x - 46, SOUTH - 45, 92, 8, DARK, 6);
  rim(x, PLAZA.x - 46, SOUTH - 45, 92, 8);
  base = yield* dress(c, { props: VILLAGE_PROPS });
}

function railing(x: Ctx, Y: number): void {
  for (let i = 0; i < 5; i++) {
    const X = BRIDGE.x + i * ((BRIDGE.w - 8) / 4);
    form(x, X, Y - 16, 7, 18, RED, (u, v) => cl(0.7 - u * 0.3 - v * 0.2, 0, 0.99));
    turned(x, X + 3.5, Y - 20, 7, 5, ['#4a3a1c', '#80622c', '#b89248'], () => 0.9);
  }
  for (const [d, k] of [
    [-13, 4],
    [-6, 3],
  ] as const)
    form(x, BRIDGE.x, Y + d, BRIDGE.w, k, RED, (_, v) => 0.8 - v * 0.5);
}

/* ---------- construções ---------- */
interface House {
  X: number;
  base: number;
  w: number;
  thatch: boolean;
  /** meio da porta, contado da esquerda da casa */
  door: number;
  /** cor do pano na porta: só lojas têm */
  noren?: string;
}
export function house(x: Ctx, { X, base, w, thatch, door, noren }: House): void {
  const top = base - 54,
    mid = X + w / 2;
  shadow(x, mid + 6, base, w / 2 + 14, 9, 0.4);
  for (let j = 0; j < 54; j++)
    for (let i = 0; i < w; i++) {
      const n =
        0.7 +
        (cloud(X + i, j, 14, 4) - 0.5) * 0.4 +
        (hash(X + i, j) - 0.5) * 0.1 -
        (j < 22 ? (22 - j) * 0.03 : 0);
      R(x, tone(PLASTER, cl(n, 0, 0.99), X + i, j), X + i, top + j, 1, 1);
    }
  /* madeiramento */
  for (let i = 0; i * 12 < w; i++) wood(x, X + i * 12, base - 15, min(12, w - i * 12), 15, DARK, i + X);
  wood(x, X, top + 10, w, 5, DARK, X);
  const posts = Math.round(w / 46);
  for (let i = 0; i <= posts; i++) wood(x, X + floor((i * (w - 6)) / posts), top, 6, 54, DARK, i);
  /* janelas de treliça com luz de dentro */
  for (const at of [w * 0.17, w * 0.83]) {
    if (abs(at - door) < 40) continue;
    const a = floor(X + at) - 15,
      b = base - 38;
    R(x, INK, a - 1, b - 1, 32, 21);
    for (let j = 0; j < 19; j++)
      R(x, tone(['#7a4a26', '#b87a3a', '#e0b060'], 0.9 - j * 0.03, a, b + j), a, b + j, 30, 1);
    for (let i = 0; i < 30; i += 5) R(x, OAK[1]!, a + i, b, 2, 19);
    R(x, OAK[3]!, a, b + 8, 30, 2);
    R(x, OAK[4]!, a - 2, b + 19, 34, 2);
  }
  /* porta de correr com papel de arroz */
  const dx = X + door - 18;
  R(x, INK, dx - 1, base - 43, 38, 43);
  for (const s of [0, 18]) {
    wood(x, dx + s, base - 42, 18, 42, OAK, s + X);
    R(x, '#cdb78c', dx + s + 3, base - 39, 12, 25);
    R(x, '#e4d2aa', dx + s + 3, base - 39, 12, 8);
    for (const j of [8, 16]) R(x, OAK[1]!, dx + s + 3, base - 39 + j, 12, 1);
    R(x, OAK[1]!, dx + s + 8, base - 39, 1, 25);
  }
  wood(x, dx - 8, base - 2, 52, 7, OAK, X + 3);
  R(x, INK, dx - 8, base + 5, 52, 1);
  if (noren) {
    for (let i = 0; i < 4; i++) {
      R(x, INK, dx - 6 + i * 12, base - 43, 12, 21);
      R(x, noren, dx - 5 + i * 12, base - 43, 11, 20);
      R(x, 'rgba(255,240,210,.16)', dx - 5 + i * 12, base - 43, 3, 20);
    }
    turned(x, dx + 18, base - 40, 13, 13, ['#a99e88', '#d8cdb4'], (v) => sin(0.2 + v * 2.7));
  }
  /* sombra do beiral na parede */
  for (let j = 0; j < 16; j++)
    R(x, `rgba(24,12,34,${(0.5 * (1 - j / 16)).toFixed(2)})`, X, top + 6 + j, w, 1);
  /* telhado */
  const rw = w + 34,
    rx = X - 17,
    ry = base - 126,
    rh = 80;
  form(x, rx, ry, rw, rh, thatch ? THATCH : TILE, (u, v, i, j) => {
    const half = thatch ? 0.64 + 0.36 * v ** 0.8 : 0.72 + 0.28 * v ** 1.6;
    if (abs(u) > half) return -1;
    if (thatch) {
      if (v > 0.99 - hash(i, 3) * 0.05) return -1;
      return cl(
        0.62 + (hash(i, floor(j / 9)) - 0.5) * 0.36 + (0.5 - v) * 0.3 - u * 0.14 - (v > 0.88 ? 0.34 : 0),
        0,
        0.99,
      );
    }
    const rib = i % 7,
      row = (j + (floor(i / 7) % 2) * 4) % 9;
    return cl(
      0.6 +
        (rib < 2 ? 0.18 : rib > 5 ? -0.24 : 0) -
        (row === 0 ? 0.26 : 0) +
        (0.5 - v) * 0.24 -
        u * 0.14 +
        (hash(floor(i / 7), floor(j / 9)) - 0.5) * 0.18 -
        (v > 0.95 ? 0.2 : 0),
      0,
      0.99,
    );
  });
  if (thatch) {
    const len = rw * 0.64;
    for (let i = 0; i < 34; i++)
      R(x, LEAF[2 + (i % 3)]!, mid + (hash(i, X) - 0.5) * len, ry + 6 + hash(i, 2) * 62, 3 + (i % 3), 2);
    wood(x, floor(mid - len / 2) - 4, ry - 5, floor(len) + 8, 9, DARK, X);
    rim(x, floor(mid - len / 2) - 4, ry - 5, floor(len) + 8, 9);
    for (let i = 0; i < 5; i++) {
      const a = floor(mid - len / 2 + 6 + (i * (len - 16)) / 4);
      wood(x, a, ry - 10, 5, 18, OAK, i);
      rim(x, a, ry - 10, 5, 18);
    }
  } else {
    const len = floor(rw * 0.72) + 8,
      a = floor(mid - len / 2);
    form(x, a, ry - 6, len, 11, TILE, (_, v, i) => cl(0.9 - v * 0.6 - (i % 10 === 0 ? 0.3 : 0), 0, 0.99));
    for (const s of [a - 3, a + len - 7]) turned(x, s + 5, ry - 13, 13, 18, TILE, (v) => 0.4 + v * 0.55);
  }
}

/** lanterna de papel pendurada */
export function chochin(x: Ctx, cx: number, Y: number): void {
  R(x, INK, cx, Y - 5, 1, 6);
  turned(
    x,
    cx + 0.5,
    Y,
    11,
    15,
    ['#6e1f1a', '#a03425', '#cf5a34', '#f0a056'],
    (v) => 0.45 + 0.55 * sin(0.3 + v * 2.5),
  );
  for (const j of [4, 8, 12]) R(x, 'rgba(60,14,14,.4)', cx - 4, Y + j, 9, 1);
  R(x, INK, cx - 2, Y - 1, 5, 2);
  R(x, INK, cx - 2, Y + 14, 5, 2);
}

export function bench(x: Ctx, X: number, base: number, w: number): void {
  shadow(x, X + w / 2 + 2, base, w / 2 + 4, 4);
  for (const a of [X + 3, X + w - 7]) wood(x, a, base - 9, 4, 9, DARK, a);
  form(x, X, base - 15, w, 9, RED, (_, v, i) => cl(0.9 - v * 0.7 + (hash(i >> 2, 1) - 0.5) * 0.1, 0, 0.99));
  /* bandeja com chá e bolinhos */
  R(x, INK, X + w / 2 - 8, base - 17, 16, 5);
  R(x, OAK[3]!, X + w / 2 - 7, base - 16, 14, 3);
  R(x, '#8fa06a', X + w / 2 - 5, base - 19, 4, 4);
  for (const a of [1, 4]) R(x, a > 2 ? '#d99a9a' : '#e2dac4', X + w / 2 + a, base - 18, 3, 3);
}

/** guarda-sol vermelho de papel, aberto sobre o banco */
export function parasol(x: Ctx, cx: number, base: number): void {
  wood(x, cx - 1, base - 56, 3, 56, DARK, 2);
  form(x, cx - 34, base - 72, 68, 26, RED, (u, v) => {
    if (v < u * u * 0.8 || v > 0.86 + 0.14 * abs(sin(u * 9.4))) return -1;
    return cl(0.86 - v * 0.4 - u * 0.2 - (abs(sin(u * 9.4)) < 0.16 ? 0.24 : 0), 0, 0.99);
  });
  R(x, '#d8c79c', cx - 20, base - 56, 40, 1);
}

const GREENS = ['#7d9a48', '#b5502e', '#c9b46a', '#d8d0ba', '#6d3a5a'];
function stall(x: Ctx): void {
  const X = 606,
    base = 600,
    w = 108;
  shadow(x, X + w / 2 + 4, base, w / 2 + 8, 7);
  for (const a of [X + 2, X + w - 7]) wood(x, a, base - 104, 5, 104, DARK, a);
  wood(x, X, base - 24, w, 24, OAK, 3);
  wood(x, X, base - 12, w, 12, DARK, 5);
  rim(x, X, base - 24, w, 24);
  /* tampo inclinado com caixas de verduras */
  for (let k = 0; k < 5; k++) {
    const a = X + 2 + k * 21;
    wood(x, a, base - 36, 20, 13, PALE, k);
    rim(x, a, base - 36, 20, 13);
    for (let i = 0; i < 10; i++) {
      const p = a + 2 + (i % 5) * 3.4,
        q = base - 35 + floor(i / 5) * 5;
      turned(x, p + 2, q, 4, 5, [INK, GREENS[k]!, GREENS[k]!], () => 0.95);
      if (k < 2) R(x, '#4f7038', p + 1, q - 2, 2, 2);
    }
  }
  /* toldo listrado */
  form(x, X - 8, base - 119, w + 16, 26, ['#3b3f55', '#59607a', '#b8ab90', '#d9cdb0'], (u, v, i) => {
    if (abs(u) > 0.9 + v * 0.1 || v > 0.84 + 0.16 * abs(sin(i * 0.262))) return -1;
    return cl((floor(i / 12) % 2 ? 0.9 : 0.36) - v * 0.2, 0, 0.99);
  });
  chochin(x, X + 2, base - 90);
  chochin(x, X + w - 3, base - 90);
}

function well(x: Ctx): void {
  const cx = PLAZA.x,
    base = PLAZA.y + 2;
  shadow(x, cx + 3, base - 2, 30, 8);
  for (const s of [-1, 1]) wood(x, cx + s * 20 - 2, base - 62, 5, 48, DARK, s + 2);
  wood(x, cx - 20, base - 50, 40, 4, OAK, 1);
  turned(x, cx, base - 54, 9, 11, OAK, () => 0.9);
  R(x, '#b8a274', cx, base - 44, 1, 18);
  /* boca de pedra */
  form(x, cx - 24, base - 26, 48, 24, STONE, (u, v, i, j) => {
    const q = v * 2 - 1;
    if (u * u + (q < 0 ? q * q : (q * 0.7) ** 2) > 1) return -1;
    const row = floor(j / 7);
    return cl(
      0.66 -
        u * 0.22 -
        v * 0.2 -
        ((i + (row % 2) * 6) % 12 === 0 || j % 7 === 0 ? 0.3 : 0) +
        (hash(i, j) - 0.5) * 0.14,
      0,
      0.99,
    );
  });
  form(x, cx - 17, base - 24, 34, 11, ['#0c141c', '#16303c', '#28505c'], (u, v) => {
    const q = v * 2 - 1;
    return u * u + q * q > 1 ? -1 : v * 0.9;
  });
  turned(x, cx + 1, base - 31, 12, 11, PALE, (v) => 0.95 - v * 0.15);
  /* telhadinho */
  form(x, cx - 32, base - 82, 64, 22, THATCH, (u, v, i, j) =>
    abs(u) > 0.56 + v * 0.44 ? -1 : cl(0.66 - v * 0.3 - u * 0.14 + (hash(i, j >> 2) - 0.5) * 0.34, 0, 0.99),
  );
  wood(x, cx - 20, base - 86, 40, 5, DARK, 7);
  rim(x, cx - 20, base - 86, 40, 5);
}

function board(x: Ctx): void {
  const X = 672,
    base = 380;
  shadow(x, X + 22, base, 24, 4);
  for (const a of [X + 3, X + 33]) wood(x, a, base - 40, 4, 40, DARK, a);
  wood(x, X, base - 36, 40, 22, OAK, 9);
  rim(x, X, base - 36, 40, 22);
  for (const [a, b, w, h] of [
    [4, 4, 12, 14],
    [18, 3, 9, 11],
    [29, 5, 8, 12],
  ] as const) {
    R(x, '#d4c8a8', X + a, base - 36 + b, w, h);
    for (let i = 2; i < w - 1; i += 3) R(x, '#4a3c34', X + a + i, base - 34 + b, 1, h - 5);
  }
  form(x, X - 6, base - 46, 52, 11, TILE, (u, v, i) =>
    abs(u) > 0.7 + v * 0.3 ? -1 : cl(0.8 - v * 0.4 - (i % 6 === 0 ? 0.2 : 0), 0, 0.99),
  );
}

function shrine(x: Ctx): void {
  const X = 980,
    base = 226,
    w = 60;
  shadow(x, X + 34, base, 40, 7);
  for (let j = 0; j < 3; j++)
    form(
      x,
      X - 4 + j * 4,
      base - 6 - j * 5,
      w + 8 - j * 8,
      6,
      STONE,
      (_, v, i) => 0.85 - v * 0.5 + (hash(i, j) - 0.5) * 0.2,
    );
  wood(x, X + 8, base - 54, 44, 38, RED, 2);
  R(x, INK, X + 17, base - 48, 26, 32);
  for (let i = 0; i < 26; i += 4) R(x, OAK[2]!, X + 17 + i, base - 48, 2, 32);
  R(x, '#e8b45c', X + 28, base - 38, 4, 8);
  rim(x, X + 8, base - 54, 44, 38);
  /* corda sagrada */
  for (let i = 0; i < 40; i++) {
    const Y = base - 50 + sin((i / 39) * Math.PI) * 5;
    R(x, i % 4 < 2 ? '#c4ab70' : '#8a7446', X + 10 + i, Y, 1, 4);
    if (i % 13 === 7) for (let k = 0; k < 3; k++) R(x, '#d8d2c2', X + 9 + i + (k % 2), Y + 4 + k * 3, 3, 3);
  }
  form(x, X - 10, base - 86, w + 20, 34, TILE, (u, v, i, j) => {
    if (abs(u) > 0.3 + v ** 1.7 * 0.7) return -1;
    return cl(0.74 - v * 0.3 - u * 0.16 - (i % 6 === 0 ? 0.24 : 0) - (j % 8 === 0 ? 0.12 : 0), 0, 0.99);
  });
  wood(x, X + 14, base - 91, 32, 6, DARK, 3);
  rim(x, X + 14, base - 91, 32, 6);
}

/** três estatuazinhas de pedra com babadouro vermelho */
function statues(x: Ctx): void {
  for (let i = 0; i < 3; i++) {
    const cx = 1027 + i * 18,
      b = 505 - (i === 1 ? 0 : 1),
      h = i === 1 ? 26 : 21;
    shadow(x, cx + 2, b, 10, 3);
    turned(x, cx, b - 5, 16, 5, STONE, () => 0.95);
    turned(x, cx, b - h + 6, 12, h - 11, STONE, (v) => 0.6 + v * 0.35);
    turned(x, cx, b - h - 3, 9, 10, STONE, (v) => sin(0.35 + v * 2.5));
    form(x, cx - 5, b - h + 6, 10, 6, RED, (u, v) => (abs(u) > 1 - v * 0.5 ? -1 : 0.85 - v * 0.5));
    R(x, STONE[0]!, cx - 3, b - h + 2, 2, 1);
    R(x, STONE[0]!, cx + 1, b - h + 2, 2, 1);
  }
}

function cart(x: Ctx): void {
  const X = 440,
    b = 582;
  shadow(x, X + 24, b, 26, 5);
  for (let i = 0; i < 5; i++)
    turned(
      x,
      X + 8 + i * 7,
      b - 32 + (i % 2) * 3,
      12,
      14,
      ['#6e522c', '#8c6c3c', '#a98a52', '#c9ad74'],
      (v) => sin(0.4 + v * 2.4),
    );
  wood(x, X, b - 20, 44, 9, OAK, 1);
  rim(x, X, b - 20, 44, 9);
  wood(x, X + 44, b - 14, 16, 3, DARK, 2);
  for (const a of [X + 10, X + 34]) {
    form(x, a - 8, b - 16, 16, 16, DARK, (u, v) => {
      const d = Math.hypot(u, v * 2 - 1);
      return d > 1 || (d < 0.7 && d > 0.28 && abs(u) > 0.16 && abs(v * 2 - 1) > 0.16) ? -1 : 0.8 - v * 0.4;
    });
  }
}

function barrels(x: Ctx): void {
  for (const [a, b] of [
    [756, 590],
    [772, 592],
    [764, 597],
  ] as const) {
    shadow(x, a + 2, b, 10, 3);
    turned(x, a, b - 20, 16, 20, OAK, (v) => 0.86 + 0.14 * sin(v * 3.14));
    for (const j of [4, 14]) R(x, '#26232c', a - 8, b - 20 + j, 16, 2);
    turned(x, a, b - 22, 15, 5, PALE, (v) => sin(0.3 + v * 2.6));
  }
}

export function bush(x: Ctx, cx: number, b: number, kind: number): void {
  shadow(x, cx + 2, b, 17, 5);
  form(
    x,
    cx - 16,
    b - 21,
    32,
    21,
    LEAF,
    (u, v, i, j) => {
      const q = v * 2 - 1,
        d = u * u + q * q;
      return d > 0.92 + 0.1 * sin(Math.atan2(q, u) * 8 + cx)
        ? -1
        : cl(0.74 - q * 0.36 - u * 0.16 + (hash((i >> 1) + cx, j >> 1) - 0.5) * 0.44, 0, 0.99);
    },
    '#101c1c',
  );
  const [a, c] = (
    [
      ['#5d6aa6', '#93a0cc'],
      ['#a3485a', '#d08a90'],
      ['#b89a4c', '#e0cc88'],
    ] as const
  )[kind]!;
  for (let i = 0; i < 9; i++) {
    const X = cx - 11 + hash(i, cx) * 20,
      Y = b - 17 + hash(i, b) * 11;
    R(x, a, X, Y, 4, 3);
    R(x, c, X, Y, 2, 2);
  }
}

/** gato enrolado, dormindo no banco */
function cat(x: Ctx, X: number, Y: number, breath: number): void {
  form(x, X, Y - breath, 17, 9 + breath, ['#5a3a24', '#8a5c34', '#b98448', '#d9ae72'], (u, v, i) => {
    const q = v * 2 - 1;
    return u * u + q * q > 1 ? -1 : cl(0.8 - v * 0.4 - (i % 5 === 0 ? 0.25 : 0), 0, 0.99);
  });
  form(x, X - 3, Y + 1, 9, 7, ['#8a5c34', '#b98448', '#d9ae72'], (u, v) =>
    u * u + (v * 2 - 1) ** 2 > 1 ? -1 : 0.8 - v * 0.3,
  );
  R(x, '#8a5c34', X - 3, Y - 1, 2, 2);
  R(x, '#8a5c34', X + 3, Y - 1, 2, 2);
  R(x, INK, X - 1, Y + 4, 2, 1);
}

/* ---------- coisas em pé ---------- */
export interface VillageProp extends Prop {
  /** região que ocupa no mapa: fora da tela, não é desenhada */
  area: [number, number, number, number];
}
/** pinta cada quadro uma vez só e depois copia */
export function still(
  base: number,
  area: VillageProp['area'],
  paint: (x: Ctx, f: number) => void,
  frames = 1,
  rate = 7,
): VillageProp {
  const kept: (HTMLCanvasElement | undefined)[] = [];
  return {
    base,
    area,
    draw: (x, t) => {
      const f = floor(t * rate) % frames;
      let c = kept[f];
      if (!c) {
        kept[f] = c = sheet(area[2], area[3]);
        const q = ctxOf(c);
        q.translate(-area[0], -area[1]);
        paint(q, f);
      }
      x.drawImage(c, area[0], area[1]);
    },
  };
}
/** leva para outro ponto do mapa um desenho feito com posições fixas */
const moved = (dx: number, dy: number, prop: VillageProp): VillageProp => ({
  base: prop.base + dy,
  area: [prop.area[0] + dx, prop.area[1] + dy, prop.area[2], prop.area[3]],
  draw: (x, t) => {
    x.save();
    x.translate(dx, dy);
    prop.draw(x, t);
    x.restore();
  },
});
const home = (h: House, more?: (x: Ctx) => void): VillageProp =>
  still(h.base, [h.X - 24, h.base - 146, h.w + 60, 162], (x) => {
    house(x, h);
    more?.(x);
  });

/** a ordem importa: siege.ts escolhe por ela o que pega fogo no ataque */
export const VILLAGE_PROPS: VillageProp[] = [
  home({ X: 128, base: 283, w: 180, thatch: true, door: 90 }, (x) => {
    chochin(x, 190, 245);
    chochin(x, 245, 245);
  }),
  home({ X: 437, base: 268, w: 150, thatch: false, door: 75 }),
  home({ X: 718, base: 280, w: 196, thatch: false, door: 98, noren: '#2c4468' }, (x) => {
    for (const a of [732, 786, 845, 899]) chochin(x, a, 242);
  }),
  home({ X: 125, base: 659, w: 156, thatch: true, door: 78 }),
  home({ X: 805, base: 915, w: 160, thatch: false, door: 80 }),
  moved(
    152,
    30,
    still(300, [676, 220, 108, 86], (x) => {
      parasol(x, 728, 297);
      bench(x, 700, 299, 56);
    }),
  ),
  moved(
    152,
    30,
    still(
      299,
      [566, 268, 60, 38],
      (x, f) => {
        bench(x, 574, 299, 44);
        cat(x, 599, 277, f);
      },
      2,
      0.8,
    ),
  ),
  moved(150, 107, still(600, [590, 476, 142, 134], stall)),
  still(514, [596, 422, 84, 102], well),
  moved(158, 59, still(380, [660, 330, 66, 58], board)),
  moved(238, 25, still(226, [962, 130, 100, 106], shrine)),
  still(378, [1174, 278, 150, 108], (x) => torii(x, 1248, 378)),
  moved(247, 87, still(506, [1012, 470, 66, 44], statues)),
  moved(101, 103, still(582, [430, 544, 76, 46], cart)),
  moved(164, 107, still(597, [742, 566, 44, 38], barrels)),
  still(BRIDGE.y + BRIDGE.h + 6, [BRIDGE.x - 2, BRIDGE.y + BRIDGE.h - 18, BRIDGE.w + 6, 28], (x) =>
    railing(x, BRIDGE.y + BRIDGE.h + 5),
  ),
  ...LAMPS.map(([X, Y]) => still(Y, [X - 18, Y - 52, 42, 58], (x, f) => lantern(x, X, Y, f / 7), 3)),
  ...BUSHES.map(([X, Y, k]) => still(Y, [X - 20, Y - 24, 42, 32], (x) => bush(x, X, Y, k))),
  ...SAKURA.map(([k, X, Y]): VillageProp => ({
    base: Y,
    area: [X - 64, Y - TREE.h, 128, TREE.h + 18],
    draw: (x, t) => {
      shadow(x, X + 8, Y - 2, 46, 13, 0.28);
      sway(x, sakuraTree(k), X - TREE.w / 2, Y - TREE.h + 6, t, 2.4);
    },
  })),
  ...CEDARS.map(([X, Y], k): VillageProp => ({
    base: Y,
    area: [X - 40, Y - 128, 84, 140],
    draw: (x, t) => {
      shadow(x, X + 6, Y - 2, 28, 9, 0.34);
      sway(x, cedar(k), X - 36, Y - 126, t, 1.4);
    },
  })),
  moved(63, 92, {
    /* varal com roupas ao vento */
    base: 532,
    area: [270, 478, 84, 60],
    draw: (x, t) => {
      for (const a of [277, 341]) R(x, DARK[1]!, a, 484, 4, 48);
      R(x, '#b8a274', 279, 488, 64, 1);
      for (const [a, w, h, c, d] of [
        [285, 15, 26, '#8a9cae', '#5d7186'],
        [303, 12, 20, '#c9bda2', '#9a8e76'],
        [319, 17, 28, '#9c5648', '#6e362e'],
      ] as const)
        for (let j = 0; j < h; j++) {
          const s = sin(t * 2 + a + j * 0.16) * 2.4 * (j / h);
          R(x, INK, a - 1 + s, 489 + j, w + 2, j === h - 1 ? 2 : 1);
          R(x, sin(t * 2 + a + j * 0.16) > 0.2 ? c : d, a + s, 489 + j, w, 1);
          R(x, c, a + s, 489 + j, w >> 1, 1);
        }
    },
  }),
];

/** uma galinha com os pés em (a, Y); s: 1 olha para a direita, -1 para a esquerda */
export function hen(
  x: Ctx,
  a: number,
  Y: number,
  o: {
    brown: boolean;
    s: number;
    t: number;
    z: number;
    peck: boolean;
    running: boolean;
    flap: boolean;
    mad: boolean;
  },
): void {
  const c = o.brown ? ['#7a4a2c', '#a5693c'] : ['#a89e8c', '#ddd4c0'],
    top = Y - o.z,
    px = (col: string, p: number, q: number, w: number, h: number) =>
      R(x, col, o.s > 0 ? a + p : a - p - w, top + q, w, h),
    beat = floor(o.t * 16) % 2,
    /* correndo, um pé de cada vez */
    lift = o.running ? floor(o.t * 14) % 2 : -1;
  shadow(x, a, Y, 7 - Math.min(3, o.z * 0.15), 2);
  px('#b8863c', -1, -3, 1, lift === 0 ? 2 : 3);
  px('#b8863c', 2, -3, 1, lift === 1 ? 2 : 3);
  px(INK, -7, -11, 13, 8);
  px(c[0]!, -6, -10, 11, 6);
  px(c[1]!, -5, -10, 8, 3);
  px(INK, -9, -13, 4, 6);
  px(c[0]!, -8, -12, 2, 4);
  const b = o.peck ? 6 : 0;
  px(INK, 3, -16 + b, 6, 8);
  px(c[1]!, 4, -15 + b, 4, 6);
  px('#b03428', 4, -17 + b, 3, 2);
  px('#d9a040', 8, -13 + b, o.mad && beat ? 3 : 2, 1);
  px(o.mad ? '#e02818' : INK, 6, -14 + b, 1, 1);
  if (o.mad) px(INK, 5, -15 + b, 3, 1);
  if (o.flap) {
    /* asa batendo */
    const up = beat ? -17 : -8;
    px(INK, -5, up, 8, 6);
    px(c[1]!, -4, up + 1, 6, 4);
    px(c[0]!, -4, up + (beat ? 1 : 4), 6, 1);
  }
}

/* ---------- vida do lugar ---------- */
/** correnteza e brilho da água, por baixo das pessoas; só no trecho visível */
export function villageFlow(x: Ctx, t: number, top: number, high: number): void {
  for (let i = 0; i < 230; i++) {
    const Y = (hash(i, 1) * VILLAGE.h + t * (18 + hash(i, 4) * 16)) % VILLAGE.h;
    if (Y < top - 4 || Y > top + high || (Y > BRIDGE.y - 4 && Y < BRIDGE.y + BRIDGE.h + 4)) continue;
    const X = river(Y) + (hash(i, 2) - 0.5) * 50,
      a = sin(((t * 0.6 + hash(i, 3)) % 1) * Math.PI);
    ripple(x, X, Y, 4 + (i % 4) * 3, 0.5 * a);
    if (i % 5 === 0) R(x, `rgba(242,196,204,${(0.9 * a).toFixed(2)})`, X + 4, Y + 2, 2, 2);
  }
  /* brilho nos arrozais */
  for (const p of PADDIES)
    for (let i = 0; i < 12; i++) {
      const a = sin(((t * 0.4 + hash(i, p.x)) % 1) * Math.PI);
      R(
        x,
        `rgba(226,226,196,${(0.5 * a).toFixed(2)})`,
        p.x + 4 + hash(i, 6) * (p.w - 14),
        p.y + 6 + hash(i, 7) * (p.h - 10),
        6,
        1,
      );
    }
}

/** luz das lanternas e fumaça das casas, por cima de tudo */
export function villageAir(x: Ctx, t: number): void {
  const fl = 0.03 * sin(t * 9);
  for (const [X, Y] of LAMPS) glow(x, X, Y - 30, 34, '255,170,84', 0.34 + fl);
  for (const X of [732, 786, 845, 899]) glow(x, X, 250, 26, '255,140,70', 0.3 + fl);
  for (const [X, Y] of [
    [262, 159],
    [762, 152],
    [169, 535],
  ] as const)
    plume(x, X, Y, t + X, { high: 74, wind: 34, r: 10, a: 0.42, rate: 0.12 });
}
