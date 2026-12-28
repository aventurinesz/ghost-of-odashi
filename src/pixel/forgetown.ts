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
export const TOWN = { w: 1440, h: 1680 };
export const TOWN_START = { x: 720, y: 1634 };
/** quem passa daqui para baixo quer descer a montanha */
export const TOWN_BACK = 1656;
/** daqui para cima já se está na vila */
export const TOWN_LINE = 1222;
/** o alto da escada, por onde se vai à montanha dos caçadores */
export const TOWN_TOP = 112;
/** o portal de madeira no fim da crista, na entrada da vila */
export const TOWN_ARCH = { x: 720, y: 1226 };
export const GATE = { x: 980, y: 236 };
/** a casa do ferreiro desastrado */
export const DEN_DOOR = { x: 1156, y: 794 };
export const FALL_SPOT = { x: 1110, y: 834 };
/** onde ele fica enquanto ensina o combo, e por onde volta para casa */
export const COACH = { x: 1036, y: 958 };
export const COACH_BACK = { x: 1062, y: 896 };
export const TOWN_POSTS: [number, number][] = [
  [950, 890],
  [1002, 916],
  [948, 952],
];
/** onde está o gato, no alto da pedra, e onde ele fica depois de resgatado */
export const CAT_SPOT = { x: 258, y: 320 };
export const CAT_HOME = { x: 338, y: 412 };
/** a bigorna do ferreiro desastrado, na frente de casa */
export const SMITH_ANVIL = { x: 1062, y: 838 };
export const CAMPFIRE = { x: 330, y: 1000 };
export const ANVILS: [number, number][] = [
  [474, 520],
  [596, 520],
];
/** onde cada morador fica */
export const TOWN_FOLK = {
  master: { x: 518, y: 606 },
  hunter: { x: 1050, y: 312 },
  healer: { x: 284, y: 828 },
  miner: { x: 782, y: 356 },
  girl: { x: 358, y: 400 },
  refugee: { x: CAMPFIRE.x + 36, y: CAMPFIRE.y + 4 },
  trader: { x: 502, y: 717 },
};
/** o ferreiro que leva recados da forja até a rua do sul */
export const TOWN_ROUND: [number, number][] = [
  [420, 556],
  [562, 566],
  [640, 660],
  [648, 810],
  [720, 930],
  [648, 810],
  [640, 660],
  [562, 566],
];

const low = (X: number): number => 212 + (cloud(X, 3, 46) - 0.5) * 36 + (cloud(X, 9, 13) - 0.5) * 10;
const STAIR = { x: GATE.x, half: 15 };
/** a fenda que corta a vila, com a ponte */
const RIFT: Way[] = [
  [1420, 592, 1080, 570, 19],
  [1080, 570, 860, 582, 15],
];
const BRIDGE = { x: 962, y: 543, w: 46, h: 58 };
const ISLETS: [number, number, number][] = [[52, 880, 25]];
/** a crista do sul inteira, deslocada: por dentro, as contas dela continuam as mesmas */
const RIDGE = { x: 240, y: 350 };

function ground(x: number, y: number): 'land' | 'gap' | 'wall' {
  if (y < low(x)) return abs(x - STAIR.x) < STAIR.half ? 'land' : 'wall';
  const rag = (cloud(x, y, 22, 6) - 0.5) * 22;
  if (x > BRIDGE.x && x < BRIDGE.x + BRIDGE.w && y > BRIDGE.y && y < BRIDGE.y + BRIDGE.h) return 'land';
  if (y > 400 && y < 800 && along(RIFT, x, y) + rag * 0.4 < 0) return 'gap';
  /* a beirada avança em pontas e enseadas, menos em frente à pedra solta do oeste */
  const bulge = 74 * cloud(x, y, 96, 21) * (x < 300 ? cl(abs(y - 880) / 90 - 0.6) : 1);
  if (pad(x, y, 720, 706, 600, 536, 150) + rag - bulge < 0) return 'land';
  /* a crista de pedra ao sul, com as duas fendas */
  const a = x - RIDGE.x,
    b = y - RIDGE.y;
  if (b > 850) {
    if (b > 1126 && b < 1160) return 'gap';
    if (b > 988 && b < 1052) return 'gap';
    const wide = 38 + 24 * Math.max(0, 1 - abs(b - 1092) / 50) + 34 * Math.max(0, 1 - abs(b - 1254) / 90);
    if (abs(a - 480 - sin(b * 0.018) * 10) + (cloud(a, b, 22, 6) - 0.5) * 11 < wide) return 'land';
  }
  return ISLETS.some(([p, q, r]) => Math.hypot(x - p, (y - q) * 1.1) < r) ? 'land' : 'gap';
}

const RISES: Rise[] = [
  { x: 230, y: 300, w: 58, h: 30, high: 58, lv: 3 },
  { x: 1230, y: 262, w: 52, h: 26, high: 40, lv: 2 },
  { x: 298, y: 364, w: 38, h: 24, high: 18, lv: 1, look: 'crate' },
];
export const TOWN_LAND: Land = { ...TOWN, ground, rises: RISES };

const PLAZA = { x: 720, y: 760, r: 84 };
const WAYS: Way[] = [
  [720, 1680, 720, 1210, 17],
  [720, 1220, 720, 760, 20],
  /* para a forja, com o pátio na frente dela */
  [720, 760, 580, 566, 18],
  [430, 556, 650, 556, 20],
  /* para a ponte e o portão da montanha */
  [720, 760, 985, 650, 17],
  [985, 650, 985, 500, 16],
  [985, 500, 980, 250, 17],
  [980, 250, 980, 100, 16],
  [985, 410, 790, 372, 13],
  [985, 400, 1110, 366, 12],
  /* para a casa do ferreiro e o pátio de treino */
  [720, 760, 1156, 870, 16],
  [1156, 870, 1156, 794, 15],
  [990, 840, 976, 915, 22],
  /* para a curandeira, a fogueira e a carvoaria */
  [720, 760, 262, 852, 15],
  [262, 852, 262, 804, 14],
  [262, 852, 330, 985, 14],
  [440, 562, 316, 628, 12],
  [440, 550, 350, 430, 12],
  [502, 774, 660, 768, 13],
  /* para as casas do sul */
  [720, 1130, 558, 1112, 13],
  [558, 1112, 558, 1084, 13],
  [720, 1150, 945, 1188, 13],
  [945, 1188, 945, 1162, 13],
  [945, 1188, 1178, 1200, 12],
];
const road = (x: number, y: number): number =>
  Math.min(Math.hypot(x - PLAZA.x, (y - PLAZA.y) * 1.2) - PLAZA.r, along(WAYS, x, y));

const FORGE = { X: 430, base: 470, w: 210 };
const DEN = { X: 1080, base: 790, w: 152 };
const HEAL = { X: 190, base: 800, w: 144 };
/** as três casas do sul */
const SOUTH = {
  west: { X: 500, base: 1080, w: 116 },
  mid: { X: 880, base: 1158, w: 130 },
  east: { X: 1115, base: 1172, w: 126 },
};
const STALL = { X: 452, base: 752 };
const HIDES = { X: 1060, Y: 340 };
const TROUGH = { X: 652, Y: 506 };
const KILN = { x: 300, y: 604 };
const TENT = { x: 1164, y: 424 };
const POND = { x: 1190, y: 958, a: 80, b: 36 };
const GARDEN = { x: 146, y: 846, w: 88, h: 72 };
/** cercas: x, y e comprimento */
const FENCES: [number, number, number][] = [
  [146, 930, 90],
  [892, 996, 88],
  [978, 996, 88],
  [1096, 1012, 78],
  [1212, 1012, 78],
  [636, 1002, 48],
  [756, 1002, 48],
];
/** lenha empilhada: x, y e comprimento */
const PILES: [number, number, number][] = [
  [186, 606, 62],
  [624, 1078, 44],
  [1240, 786, 48],
  [1020, 1154, 44],
];
const CRATES: [number, number][] = [
  [400, 752],
  [846, 346],
  [1062, 1172],
];
const LOGS: [number, number][] = [
  [262, 1002],
  [306, 1036],
  [1094, 440],
];
const GRIND = { x: 586, y: 744 };
const TARGET = { x: 1262, y: 412 };
const LAMPS: [number, number][] = [
  [658, 880],
  [782, 880],
  [676, 1064],
  [764, 1064],
  [686, 1252],
  [754, 1252],
  [944, 308],
  [1028, 512],
  [942, 636],
  [1044, 806],
  [424, 862],
  [446, 612],
];

function* paint(): Generator<void, HTMLCanvasElement> {
  const c = yield* paintLand({ land: TOWN_LAND, low, road, stair: STAIR });
  floors(c.getContext('2d')!);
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
  x.save();
  x.translate(RIDGE.x, RIDGE.y);
  /* os restos da ponte que caiu, dos dois lados da fenda larga */
  for (const [b, s] of [
    [1056, 1],
    [976, -1],
  ] as const) {
    for (const a of [456, 500]) wood(x, a, b - 14, 6, 20, DARK, a);
    for (let i = 0; i < 3; i++) wood(x, 461 + i * 13, b - 4 + s * (i % 2) * 3, 12, 7, OAK, i);
    for (let i = 0; i < 16; i++) R(x, '#b8a274', 459 + sin(i * 0.4) * 2, b - 10 - s * i, 2, 1);
  }
  x.restore();
}
/** o que se pisa: o lago congelado, os canteiros da curandeira e o chão batido do pátio de treino */
function floors(x: Ctx): void {
  const { x: X, y: Y, a, b } = POND;
  for (let j = -b - 6; j <= b + 6; j++)
    for (let i = -a - 8; i <= a + 8; i++) {
      const p = X + i,
        q = Y + j,
        d = Math.hypot(i / a, j / b) + (cloud(p, q, 19, 4) - 0.5) * 0.3;
      if (d > 1.08) continue;
      if (d > 1) {
        /* a margem: neve em cima, sombra do lado de cá */
        R(x, tone(STONE, j < 0 ? 0.24 : 0.66 + (hash(p, q) - 0.5) * 0.2, p, q), p, q, 1, 1);
        continue;
      }
      const crack = abs(2 * cloud(p, q * 1.5, 25, 9) - 1) < 0.022,
        snow = cloud(p * 0.7, q * 1.4, 21, 12) > 0.68,
        shine = (p + q * 2) % 74 < 7 && cloud(p, q, 16, 3) > 0.45;
      R(
        x,
        tone(
          ICE,
          crack
            ? 0.95
            : snow
              ? 0.98
              : 0.34 + cloud(p, q * 1.6, 30, 2) * 0.34 + (shine ? 0.24 : 0) - (d > 0.9 && j < 0 ? 0.24 : 0),
          p,
          q,
        ),
        p,
        q,
        1,
        1,
      );
    }
  /* canteiros: terra em fileiras, com folhas saindo da neve */
  const { x: gx, y: gy, w, h } = GARDEN;
  for (let k = 0; k * 24 < h; k++) {
    form(x, gx, gy + k * 24, w, 15, SOIL, (u, v, i, j) =>
      abs(u) > 0.99 - hash(j, k) * 0.05
        ? -1
        : cl(0.74 - v * 0.5 + (hash(i >> 1, j + k * 20) - 0.5) * 0.4, 0, 0.99),
    );
    for (let i = 0; i < 9; i++) {
      const p = gx + 6 + i * 9 + floor(hash(i, k) * 3),
        q = gy + k * 24 + 8,
        c = k === 1 ? ['#6a4a66', '#a87ea0'] : ['#3f6a4c', '#7aa06a'];
      R(x, c[0]!, p - 2, q - 3, 6, 4);
      R(x, c[1]!, p - 1, q - 5, 1, 4);
      R(x, c[1]!, p + 2, q - 4, 1, 3);
      if ((i + k) % 3 === 0) R(x, '#f2f6f9', p - 1, q - 5, 3, 1);
    }
  }
  /* pegadas e palha no pátio de treino */
  for (let i = 0; i < 90; i++) {
    const p = 900 + hash(i, 41) * 160,
      q = 862 + hash(i, 42) * 118;
    R(x, i % 3 ? '#a08a58' : '#c9b27a', p, q, 2 + (i % 4), 1);
  }
}

/* ---------- peças ---------- */
const IRON: Tones = ['#1c1b22', '#33323c', '#53525f', '#7d7d8c', '#b0b2c0'];
const COAL: Tones = ['#0e0d12', '#1a1920', '#2a2932', '#42414c'];
const FIRE: Tones = ['#7a1a10', '#c8401c', '#f5862c', '#ffc95c', '#fff3b8'];

const ICE: Tones = ['#4a6f8c', '#6790aa', '#8bb3c8', '#b2d2e0', '#e2f0f6'];
const SOIL: Tones = ['#2a201c', '#43342a', '#5c4838', '#776049'];
const CLAY: Tones = ['#3a2620', '#583a2c', '#79543c', '#9a7050', '#b98e68'];
const CANVAS: Tones = ['#4c4436', '#6e6450', '#93876c', '#b8ab8a', '#d6cbac'];
const STRAW: Tones = ['#6e522c', '#8c6c3c', '#a98a52', '#c9ad74'];

/** forno de barro onde a lenha vira carvão */
function kiln(x: Ctx): void {
  const { x: X, y: Y } = KILN;
  shadow(x, X + 4, Y, 48, 9, 0.4);
  form(x, X - 42, Y - 56, 84, 57, CLAY, (u, v, i, j) =>
    u * u + (1 - v) ** 2 * 1.02 > 1
      ? -1
      : cl(
          0.72 -
            u * 0.26 -
            v * 0.26 +
            (cloud(i, j, 7, 5) - 0.5) * 0.4 -
            (abs(2 * cloud(i, j, 17, 8) - 1) < 0.05 ? 0.3 : 0),
          0,
          0.99,
        ),
  );
  /* neve que o calor ainda não derreteu, e o respiro no alto */
  for (let i = -34; i <= 34; i++) {
    const top = Y - 56 + 57 * (1 - Math.sqrt(1 - (i / 42) ** 2));
    if (abs(i) > 9) R(x, '#eef3f6', X + i, top, 1, 3 + floor(cloud(i + 60, 3, 8) * 7));
  }
  turned(x, X, Y - 62, 17, 9, STONE, () => 0.95);
  R(x, '#120c10', X - 5, Y - 61, 10, 3);
  /* a boca, com brasa dentro */
  form(x, X - 15, Y - 27, 30, 28, STONE, (u, v) =>
    v < 0.5 - Math.sqrt(1 - u * u) * 0.5 ? -1 : cl(0.6 - u * 0.2, 0, 0.99),
  );
  form(x, X - 10, Y - 21, 20, 22, FIRE, (u, v, i) =>
    v < 0.45 - Math.sqrt(1 - u * u) * 0.45 ? -1 : cl(v * 0.62 - abs(u) * 0.2 + hash(i, 6) * 0.16, 0, 0.99),
  );
}
/** lenha empilhada, com as pontas à mostra */
function woodpile(x: Ctx, X: number, Y: number, w: number): void {
  shadow(x, X + w / 2 + 2, Y, w / 2 + 5, 5);
  for (let r = 0; r < 4; r++)
    for (let i = 0; i * 9 + (r % 2) * 4 < w - 8; i++) {
      const a = X + 5 + i * 9 + (r % 2) * 4,
        b = Y - 9 - r * 7;
      turned(x, a, b, 10, 9, OAK, (v) => sin(0.35 + v * 2.45));
      turned(x, a, b + 2, 6, 5, PALE, (v) => sin(0.4 + v * 2.3));
      R(x, OAK[1]!, a - 1, b + 4, 2, 1);
    }
  for (let i = 2; i < w - 6; i++) R(x, '#eef3f6', X + i, Y - 33, 1, 3 + floor(cloud(i + X, 4, 6) * 4));
  for (const a of [X - 3, X + w - 3]) wood(x, a, Y - 36, 4, 36, DARK, a);
}
/** cerca baixa de madeira, com neve nas estacas */
function fence(x: Ctx, X: number, Y: number, w: number): void {
  R(x, 'rgba(16,10,24,.24)', X + 2, Y - 1, w, 4);
  for (const j of [-17, -9]) {
    wood(x, X, Y + j, w, 4, OAK, X + j);
    R(x, INK, X, Y + j + 4, w, 1);
  }
  const n = Math.round(w / 22);
  for (let i = 0; i <= n; i++) {
    const a = X + floor((i * (w - 5)) / n);
    wood(x, a, Y - 23, 5, 23, DARK, a);
    R(x, INK, a + 5, Y - 23, 1, 23);
    R(x, '#f2f6f9', a - 1, Y - 25, 7, 3);
  }
}
/** caixotes de ferro bruto e um barril */
function crates(x: Ctx, X: number, Y: number): void {
  shadow(x, X + 14, Y, 24, 5);
  for (const [a, b] of [
    [-6, 0],
    [3, -17],
  ] as const) {
    wood(x, X + a, Y + b - 18, 22, 18, OAK, X + b);
    rim(x, X + a, Y + b - 18, 22, 18);
    for (const s of [2, 17]) R(x, DARK[1]!, X + a + s, Y + b - 17, 3, 16);
  }
  for (const [a, b] of [
    [6, -37],
    [13, -37],
    [9, -41],
  ] as const) {
    R(x, INK, X + a - 1, Y + b - 1, 9, 5);
    R(x, IRON[3]!, X + a, Y + b, 7, 3);
    R(x, IRON[4]!, X + a, Y + b, 7, 1);
  }
  turned(x, X + 27, Y - 23, 19, 23, OAK, (v) => 0.84 + 0.16 * sin(v * 3.14));
  for (const j of [5, 16]) R(x, IRON[1]!, X + 18, Y - 23 + j, 18, 2);
  turned(x, X + 27, Y - 26, 17, 6, ['#b9c8d6', '#dfe8f0', '#f6fafc'], (v) => sin(0.3 + v * 2.6));
}
/** tronco deitado para se sentar */
function logSeat(x: Ctx, X: number, Y: number): void {
  shadow(x, X + 17, Y, 21, 4);
  form(x, X, Y - 11, 36, 11, OAK, (_, v, i, j) =>
    cl(0.82 - v * 0.66 + (hash(i >> 2, j) - 0.5) * 0.24, 0, 0.99),
  );
  turned(x, X + 35, Y - 11, 9, 11, PALE, (v) => sin(0.25 + v * 2.65));
  R(x, OAK[2]!, X + 34, Y - 7, 3, 3);
  for (let i = 2; i < 30; i++) if (cloud(i + X, 3, 7) > 0.44) R(x, '#eef3f6', X + i, Y - 12, 1, 2);
}
/** pedra de amolar, no seu cavalete */
function grindstone(x: Ctx): void {
  const { x: X, y: Y } = GRIND;
  shadow(x, X, Y, 19, 5);
  for (const s of [-13, 9]) wood(x, X + s, Y - 19, 4, 19, DARK, s + 20);
  turned(x, X, Y - 31, 25, 25, STONE, (v) => sin(v * 3.14));
  turned(x, X, Y - 24, 11, 11, ['#4d4640', '#66605c', '#7b7570'], (v) => sin(0.2 + v * 2.7));
  R(x, IRON[4]!, X - 15, Y - 19, 31, 2);
  R(x, INK, X + 16, Y - 25, 3, 8);
  wood(x, X - 16, Y - 5, 32, 5, OAK, 4);
}
/** barraca de lona dos caçadores */
function tent(x: Ctx): void {
  const { x: X, y: Y } = TENT;
  shadow(x, X + 3, Y, 54, 9, 0.4);
  form(x, X - 48, Y - 62, 96, 62, CANVAS, (u, v, i, j) =>
    abs(u) > 0.08 + v * 0.92
      ? -1
      : cl(
          0.76 -
            u * 0.24 -
            v * 0.2 +
            (cloud(i, j, 11, 6) - 0.5) * 0.26 -
            (abs(abs(u) - v * 0.62) < 0.022 ? 0.26 : 0),
          0,
          0.99,
        ),
  );
  /* a entrada, com as abas dobradas */
  for (let j = 0; j < 40; j++) {
    const w = floor(j * 0.42) + 1;
    R(x, '#150f14', X - w, Y - 40 + j, w * 2, 1);
    R(x, CANVAS[4]!, X - w - 2, Y - 40 + j, 2, 1);
    R(x, CANVAS[3]!, X + w, Y - 40 + j, 2, 1);
  }
  R(x, '#6e4a30', X - 13, Y - 5, 26, 5);
  R(x, '#94694a', X - 12, Y - 5, 24, 2);
  for (let j = 0; j < 26; j++) {
    const w = 4 + j * 0.71;
    for (const s of [-1, 1])
      if (cloud(j + s * 9, 5, 7) > 0.3) R(x, '#f2f6f9', X + s * w - (s < 0 ? 0 : 4), Y - 62 + j, 5, 1);
  }
  wood(x, X - 2, Y - 74, 4, 16, DARK, 3);
}
/** alvo de palha, com três flechas */
function target(x: Ctx): void {
  const { x: X, y: Y } = TARGET;
  shadow(x, X, Y, 20, 5);
  for (const s of [-14, 10]) wood(x, X + s, Y - 44, 4, 44, DARK, s + 30);
  for (const [r, T] of [
    [34, STRAW],
    [24, ['#8a8272', '#b8ae98', '#ddd4be']],
    [14, ['#5e1c1b', '#852b23', '#a8412f']],
  ] as const)
    turned(x, X, Y - 32 - r / 2, r, r, T, (v) => sin(v * 3.14));
  for (const [a, b] of [
    [-4, -34],
    [5, -29],
    [9, -41],
  ] as const) {
    R(x, INK, X + a, Y + b, 2, 7);
    R(x, '#efe6d0', X + a - 1, Y + b + 6, 4, 4);
  }
}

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
function stall(x: Ctx, { X, base }: { X: number; base: number }): void {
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

const wall = ({ X, base, w }: { X: number; base: number; w: number }): Box => ({
  x: X - 2,
  y: base - 96,
  w: w + 4,
  h: 96,
});
export const TOWN_SOLID: Box[] = [
  ...[FORGE, DEN, HEAL, SOUTH.west, SOUTH.mid, SOUTH.east].map(wall),
  { x: PLAZA.x - 30, y: PLAZA.y - 14, w: 60, h: 20 },
  { x: STALL.X, y: STALL.base - 34, w: 100, h: 34 },
  { x: HIDES.X, y: HIDES.Y - 10, w: 76, h: 10 },
  { x: 740, y: 322, w: 92, h: 16 }, // carrinhos de minério
  { x: 664, y: 340, w: 44, h: 14 }, // carvão, junto dos carrinhos e da forja
  { x: 372, y: 492, w: 46, h: 16 },
  { x: TROUGH.X, y: TROUGH.Y - 14, w: 38, h: 14 },
  { x: 686, y: 428, w: 52, h: 12 }, // suportes de lâminas
  { x: DEN.X + 114, y: DEN.base + 22, w: 48, h: 10 },
  { x: DEN.X, y: DEN.base + 6, w: 34, h: 10 }, // baldes
  { x: CAMPFIRE.x - 16, y: CAMPFIRE.y - 9, w: 32, h: 12 },
  { x: GATE.x - 30, y: GATE.y - 8, w: 12, h: 8 },
  { x: GATE.x + 18, y: GATE.y - 8, w: 12, h: 8 },
  { x: TOWN_ARCH.x - 40, y: TOWN_ARCH.y - 8, w: 12, h: 8 },
  { x: TOWN_ARCH.x + 28, y: TOWN_ARCH.y - 8, w: 12, h: 8 },
  { x: KILN.x - 40, y: KILN.y - 24, w: 80, h: 24 },
  { x: TENT.x - 46, y: TENT.y - 26, w: 92, h: 26 },
  { x: GRIND.x - 16, y: GRIND.y - 9, w: 32, h: 9 },
  { x: TARGET.x - 15, y: TARGET.y - 8, w: 30, h: 8 },
  ...FENCES.map(([x, y, w]) => ({ x, y: y - 6, w, h: 6 })),
  ...PILES.map(([x, y, w]) => ({ x: x - 3, y: y - 14, w: w + 4, h: 14 })),
  ...CRATES.map(([x, y]) => ({ x: x - 7, y: y - 13, w: 44, h: 13 })),
  ...LOGS.map(([x, y]) => ({ x, y: y - 8, w: 38, h: 8 })),
  { x: SMITH_ANVIL.x - 10, y: SMITH_ANVIL.y - 10, w: 20, h: 10 },
  ...ANVILS.map(([x, y]) => ({ x: x - 10, y: y - 10, w: 20, h: 10 })),
  ...TOWN_POSTS.map(([x, y]) => ({ x: x - 7, y: y - 8, w: 14, h: 8 })),
  ...LAMPS.map(([x, y]) => ({ x: x - 9, y: y - 8, w: 18, h: 8 })),
];

const WOODS = plantWoods({
  land: TOWN_LAND,
  road,
  low,
  seed: 11,
  thick: 0.5,
  extra: [
    [186, 1030],
    [250, 1132],
    [352, 1156],
    [424, 1196],
    [1080, 1216],
    [1290, 906],
    [1286, 700],
    [1298, 1064],
    [168, 480],
    [404, 296],
    [606, 300],
    [886, 296],
    [1168, 300],
  ],
  keep: [
    { x: 200, y: 210, w: 540, h: 410 },
    { x: 640, y: 210, w: 700, h: 220 },
    { x: 930, y: 400, w: 120, h: 280 },
    { x: 150, y: 520, w: 250, h: 430 },
    { x: 240, y: 900, w: 180, h: 160 },
    { x: 380, y: 590, w: 250, h: 210 },
    { x: 610, y: 650, w: 290, h: 220 },
    { x: 1030, y: 650, w: 260, h: 230 },
    { x: 890, y: 820, w: 200, h: 180 },
    { x: 1096, y: 900, w: 196, h: 116 },
    { x: 480, y: 940, w: 200, h: 170 },
    { x: 860, y: 1010, w: 210, h: 190 },
    { x: 1050, y: 1030, w: 200, h: 170 },
    { x: 640, y: 1190, w: 160, h: 500 },
    { x: 0, y: 830, w: 100, h: 90 },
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
  home({ ...SOUTH.west, thatch: true, door: 58 }, (x) =>
    chimney(x, SOUTH.west.X + 78, SOUTH.west.base - 138, 15, 28),
  ),
  home({ ...SOUTH.mid, thatch: false, door: 65, noren: '#6e2a2c' }, (x) => {
    for (const s of [14, 116]) chochin(x, SOUTH.mid.X + s, SOUTH.mid.base - 38);
  }),
  home({ ...SOUTH.east, thatch: true, door: 63 }, (x) => {
    chimney(x, SOUTH.east.X + 20, SOUTH.east.base - 140, 15, 28);
    chochin(x, SOUTH.east.X + 98, SOUTH.east.base - 38);
  }),
  still(PLAZA.y + 6, [PLAZA.x - 40, PLAZA.y - 62, 84, 82], monument),
  still(STALL.base, [STALL.X - 14, STALL.base - 128, 132, 140], (x) => stall(x, STALL)),
  at(HIDES.X, HIDES.Y, 80, 76, (x) => hides(x, HIDES.X, HIDES.Y)),
  at(740, 338, 42, 48, (x) => oreCart(x, 740, 338)),
  at(792, 338, 42, 48, (x) => oreCart(x, 792, 338)),
  at(661, 354, 52, 30, (x) => coal(x, 686, 354)),
  at(370, 508, 52, 30, (x) => coal(x, 395, 508)),
  at(TROUGH.X, TROUGH.Y, 40, 26, (x) => trough(x, TROUGH.X, TROUGH.Y)),
  at(686, 440, 54, 44, (x) => rack(x, 686, 440, 5)),
  at(DEN.X + 112, DEN.base + 32, 58, 44, (x) => rack(x, DEN.X + 114, DEN.base + 32, 5, true)),
  at(DEN.X - 8, DEN.base + 16, 58, 40, (x) => buckets(x, DEN.X + 4, DEN.base + 16)),
  at(KILN.x - 46, KILN.y, 100, 68, kiln),
  at(TENT.x - 52, TENT.y, 112, 78, tent),
  at(GRIND.x - 20, GRIND.y, 44, 36, grindstone),
  at(TARGET.x - 20, TARGET.y, 44, 54, target),
  ...FENCES.map(([X, Y, w]) => at(X, Y, w, 28, (x) => fence(x, X, Y, w))),
  ...PILES.map(([X, Y, w]) => at(X, Y, w + 4, 38, (x) => woodpile(x, X, Y, w))),
  ...CRATES.map(([X, Y]) => at(X - 8, Y, 50, 44, (x) => crates(x, X, Y))),
  ...LOGS.map(([X, Y]) => at(X, Y, 42, 14, (x) => logSeat(x, X, Y))),
  at(SMITH_ANVIL.x - 16, SMITH_ANVIL.y, 40, 32, (x) => anvil(x, SMITH_ANVIL.x, SMITH_ANVIL.y)),
  ...ANVILS.map(([X, Y]) => at(X - 16, Y, 40, 32, (x) => anvil(x, X, Y, true))),
  campfire(CAMPFIRE.x, CAMPFIRE.y),
  still(TOWN_ARCH.y, [TOWN_ARCH.x - 70, TOWN_ARCH.y - 96, 140, 104], (x) => {
    const { x: X, y: Y } = TOWN_ARCH;
    torii(x, X, Y);
    for (let i = 0; i < 92; i++)
      R(
        x,
        '#f2f6f9',
        X - 46 + i,
        Y - 79 + Math.round(((i - 46) / 46) ** 2 * -4),
        1,
        2 + floor(cloud(i, 6, 7) * 4),
      );
  }),
  ...LAMPS.map(([X, Y]) => still(Y, [X - 18, Y - 52, 42, 58], (x, f) => lantern(x, X, Y, f / 7), 3)),
  nobori(700, 540, '#8a2f28', '#5e1c1b', 'hammer'),
  nobori(414, 566, '#8a2f28', '#5e1c1b', 'hammer'),
  nobori(GATE.x - 58, GATE.y + 14, '#2f5a48', '#1d3a30', 'blade'),
  nobori(GATE.x + 38, GATE.y + 14, '#2f5a48', '#1d3a30', 'blade'),
  nobori(1224, 430, '#2f5a48', '#1d3a30', 'blade'),
  nobori(612, 830, '#34466e', '#212d4a', 'hammer'),
  nobori(822, 716, '#34466e', '#212d4a', 'hammer'),
  nobori(884, 872, '#8a2f28', '#5e1c1b', 'blade'),
  nobori(664, 1274, '#34466e', '#212d4a', 'hammer'),
  nobori(770, 1274, '#34466e', '#212d4a', 'hammer'),
  ...WOODS.props,
];

export const TOWN_LIGHTS: Light[] = [
  [FORGE.X + FORGE.w / 2, FORGE.base + 4, 130, 1],
  ...[14, 40, FORGE.w - 40, FORGE.w - 14].map((s): Light => [FORGE.X + s, FORGE.base - 30, 44, 0.7]),
  [DEN_DOOR.x, DEN.base - 14, 76, 0.85],
  [HEAL.X + 72, HEAL.base - 14, 84, 0.85],
  [SOUTH.west.X + 58, SOUTH.west.base - 18, 64, 0.7],
  [SOUTH.mid.X + 65, SOUTH.mid.base - 22, 84, 0.8],
  [SOUTH.east.X + 72, SOUTH.east.base - 20, 74, 0.75],
  [STALL.X + 50, STALL.base - 42, 84, 0.85],
  [KILN.x, KILN.y - 4, 72, 0.85],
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
  chimneySmoke(x, SOUTH.west.X + 85, SOUTH.west.base - 144, t + 6);
  chimneySmoke(x, SOUTH.east.X + 27, SOUTH.east.base - 146, t + 9);
  /* o forno de carvão */
  glow(x, KILN.x, KILN.y - 9, 30, '255,120,50', 0.34 + dusk * 0.24 + f);
  chimneySmoke(x, KILN.x, KILN.y - 64, t + 3, 1.15);
  sparks(x, KILN.x, KILN.y - 62, t + 1, 10, 32, 5);
  /* vapor da tina */
  for (let i = 0; i < 5; i++) {
    const u = (t * 0.3 + i / 5) % 1;
    x.fillStyle = `rgba(240,246,250,${(0.26 * sin(u * 3.14)).toFixed(2)})`;
    x.fillRect(floor(TROUGH.X + 14 + i * 3 + sin(u * 5 + i) * 4), floor(TROUGH.Y - 18 - u * 26), 4, 3);
  }
}
