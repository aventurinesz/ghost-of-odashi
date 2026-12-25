import { TAU, abs, cl, cos, ctxOf, floor, hash, max, min, sheet, sin, type Ctx } from '../art/util';
import type { Land } from '../game/terrain';
import { blocks, railing } from './city';
import { machiya, pavilion, temple, type Shop } from './cityHouses';
import {
  DARK,
  OAK,
  R,
  TREE,
  cloud,
  form,
  glow,
  rim,
  shadow,
  sway,
  tone,
  turned,
  wood,
  type Tones,
} from './draw';
import { DIRT, STONE, lantern, torii } from './dream';
import { CLIFF, crag } from './foothill';
import { rock } from './grove';
import { along, chimneySmoke, pad, type Way } from './highland';
import type { Box } from './house';
import { bank, caustic, dress, pebble, ripple, tuft } from './land';
import type { Light } from './night';
import { blaze } from './ruin';
import {
  LEAF,
  bamboo,
  buckets,
  geyser,
  inn,
  jizo,
  maple,
  monkey,
  mud,
  onsen,
  screen,
  seat,
  trophies,
} from './springsArt';
import { post } from './training';
import { bench, bush, cedar, house, still, type VillageProp } from './village';

/*
 * O VALE DAS TERMAS visto de cima. A estrada da cidade desce do norte por uma fenda no paredão. Do alto cai uma
 * cachoeira quente, que vira o rio do vale: a oeste dele ficam a rua das hospedarias, o santuário e a casa de banho;
 * a leste, as termas ao ar livre e os terraços brancos; ao sul, o gêiser e a cabana do caçador, entre os bambus.
 * Da cabana, uma trilha desce até a clareira onde ele treina.
 */
const SPRINGS = { w: 1440, h: 1880 };
/** o vale acaba aqui; mais ao sul, só a trilha e a clareira de bambu têm chão */
const SOUTH = 1486;
/** A CLAREIRA onde o caçador treina: o meio dela, onde ele espera, e o tamanho */
export const ARENA = { x: 360, y: 1700, a: 176, b: 88 };
/** AS PEDRAS DE MEDITAÇÃO: a da clareira e a da cachoeira */
export const SEATS = [
  { x: 450, y: 1650 },
  { x: 1066, y: 376 },
] as const;
/** onde se chega pela estrada, e a partir de onde se volta para a cidade */
export const SPRINGS_START = { x: 340, y: 104 };
export const SPRINGS_BACK = 52;
/** onde o caçador fica, ao lado do fogo */
export const SPRINGS_DEN = { x: 354, y: 1318 };
const CAMP = { x: 318, y: 1330 };
const VENT = { x: 660, y: 1352, r: 90 };
const TERRACE = { x: 1192, y: 1326, a: 186, b: 116 };
const FOOTBATH = { x: 640, y: 802, a: 64, b: 15 };

/** o rio de água quente: o meio dele em cada altura */
const stream = (Y: number): number => 900 + sin(Y * 0.007) * 40 + sin(Y * 0.019) * 10;
const WIDE = 34;
const BRIDGES = [480, 900, 1180];
const FALL = { x: 932, w: 23 };
interface Pool {
  x: number;
  y: number;
  a: number;
  b: number;
}
const POOLS: Pool[] = [
  { x: 932, y: 290, a: 112, b: 52 }, // embaixo da cachoeira
  { x: 1184, y: 566, a: 134, b: 70 }, // a grande terma
  { x: 1124, y: 804, a: 80, b: 44 },
  { x: 1312, y: 832, a: 72, b: 44 },
  { x: 1270, y: 1032, a: 98, b: 50 }, // a dos macacos
  { x: 204, y: 1404, a: 66, b: 32 }, // a do caçador
];

const LANES: Way[] = [
  [340, -20, 340, 250, 26],
  [340, 250, 470, 420, 25],
  [470, 420, 470, 1130, 27],
  [470, 480, 1030, 480, 19],
  [470, 900, 1010, 900, 17],
  [470, 1130, 510, 1180, 18],
  [510, 1180, 1010, 1180, 17],
  [1012, 480, 1012, 1180, 17],
  [1012, 690, 1250, 700, 13],
  [470, 872, 212, 872, 14],
];
/** trilhas de terra */
const TRAILS: Way[] = [
  [470, 1130, 392, 1226, 15],
  [392, 1226, 330, 1300, 17],
  [560, 1180, 626, 1284, 13],
  [336, 1380, 350, 1490, 16],
  [350, 1490, 360, 1630, 17],
];
const plaza = (x: number, y: number): number => pad(x, y, 640, 796, 176, 82, 26);
const camp = (x: number, y: number): number => pad(x, y, 292, 1340, 122, 60, 54);

/** distância até a beira da clareira: negativa dentro dela */
export const clearing = (x: number, y: number): number => pad(x, y, ARENA.x, ARENA.y, ARENA.a, ARENA.b, 72);
/** o chão da mata do sul */
const grove = (x: number, y: number): number => min(clearing(x, y), along(TRAILS, x, y));

/* ---------- construções ---------- */
const INN = { X: 160, base: 640, w: 260 };
const SHOPS: Shop[] = [
  { X: 540, base: 690, w: 150, wall: 2, noren: '#23507a' }, // a casa de banho
  { X: 712, base: 690, w: 104, wall: 0 },
  { X: 540, base: 440, w: 150, wall: 1, noren: '#7a2a24' },
  { X: 706, base: 440, w: 112, wall: 2, noren: '#3f6e58' },
  { X: 170, base: 1080, w: 170, wall: 1, noren: '#5a3468' },
];
const HOMES = [
  { X: 548, base: 1116, w: 146, thatch: true, door: 73 },
  { X: 716, base: 1116, w: 122, thatch: false, door: 61 },
  { X: 112, base: 1268, w: 140, thatch: true, door: 70 },
];
const SHRINE = { X: 157, base: 800, w: 110 };
const HUT = { x: 1286, y: 462 };
const LAMPS: [number, number][] = [
  [304, 262],
  [396, 266],
  [432, 446],
  [508, 512],
  [432, 700],
  [508, 726],
  [508, 960],
  [432, 1040],
  [520, 1140],
  [776, 512],
  [1000, 440],
  [1048, 512],
  [984, 640],
  [984, 770],
  [1044, 940],
  [984, 1060],
  [1044, 1190],
  [776, 736],
  [776, 870],
  [170, 850],
  [254, 850],
  [1330, 700],
  [1350, 930],
  [262, 1628],
  [474, 1626],
  [240, 1776],
  [482, 1776],
];
const JIZOS: [number, number][] = [
  [386, 190],
  [402, 196],
  [418, 204],
  [296, 836],
  [312, 838],
  [328, 836],
];
const SCREENS: [number, number, number][] = [
  [1080, 744, 88],
  [1226, 768, 96],
  [1130, 958, 84],
];
const MUDS: [number, number, number][] = [
  [606, 1338, 15],
  [716, 1378, 18],
  [640, 1398, 11],
];

/** distância até a beira de cada construção: negativa dentro dela */
const FOOTPRINTS: Box[] = [
  { x: INN.X - 2, y: INN.base - 100, w: INN.w + 4, h: 100 },
  ...SHOPS.map(({ X, base, w }) => ({ x: X - 2, y: base - 84, w: w + 4, h: 84 })),
  ...HOMES.map(({ X, base, w }) => ({ x: X - 2, y: base - 90, w: w + 4, h: 90 })),
  { x: SHRINE.X - 8, y: SHRINE.base - 90, w: SHRINE.w + 16, h: 92 },
];
const built = (x: number, y: number): number =>
  min(...FOOTPRINTS.map((b) => max(b.x - x, x - b.x - b.w, b.y - y, y - b.y - b.h)));

/* ---------- água, pedra e chão ---------- */
/** onde o paredão encontra o chão */
const low = (X: number): number =>
  206 + (cloud(X, 3, 46) - 0.5) * 44 + (cloud(X, 9, 13) - 0.5) * 12 - cl((60 - abs(X - FALL.x)) / 60) * 8;
/** a fenda por onde a estrada passa: negativa dentro dela */
const gorge = (X: number, Y: number): number =>
  abs(X - 340 - sin(Y * 0.03) * 6) - 38 - (cloud(X, Y, 13, 4) - 0.5) * 12 - cl((Y - 120) / 90) * 26;
const pooled = (x: number, y: number): number => {
  let d = -999;
  for (const p of POOLS)
    if (abs(x - p.x) < p.a + 30 && abs(y - p.y) < p.b + 30)
      d = max(d, (1 - Math.hypot((x - p.x) / p.a, (y - p.y) / p.b)) * p.b + (cloud(x, y, 21, 6) - 0.5) * 9);
  return d;
};
const flow = (x: number, y: number): number =>
  y > 306 ? WIDE + (cloud(x, y, 24, 7) - 0.5) * 9 - abs(x - stream(y)) : -999;
const basin = (x: number, y: number): number =>
  min(FOOTBATH.a - abs(x - FOOTBATH.x), FOOTBATH.b - abs(y - FOOTBATH.y));
/** os terraços brancos: 0 na beira, crescendo até o meio */
const steps = (x: number, y: number): number =>
  1 -
  Math.hypot((x - TERRACE.x) / TERRACE.a, (y - TERRACE.y) / TERRACE.b) +
  (cloud(x, y, 34, 15) - 0.5) * 0.36 +
  (cloud(x, y, 12, 16) - 0.5) * 0.1;
const vent = (x: number, y: number): number =>
  Math.hypot(x - VENT.x, (y - VENT.y) * 1.35) - VENT.r + (cloud(x, y, 18, 19) - 0.5) * 24;
const over = (x: number, y: number): boolean =>
  BRIDGES.some((b) => abs(y - b) < 21 && abs(x - stream(b)) < 47);

const EDGE = 78;
function ground(x: number, y: number): 'land' | 'wall' {
  if (x < EDGE || x > SPRINGS.w - EDGE || (y > SOUTH && grove(x, y) > -8)) return 'wall';
  if (y < low(x) + 9) return gorge(x, y) < -8 ? 'land' : 'wall';
  if (over(x, y)) return 'land';
  return max(pooled(x, y), flow(x, y)) > -8 || basin(x, y) > -6 || steps(x, y) > -0.05 ? 'wall' : 'land';
}
/** na frente da casa do caçador, onde Arashi espera */
export const PORCH = { x: 214, y: 1300 };
export const SPRINGS_LAND: Land = { ...SPRINGS, ground, rises: [] };

/* ---------- a mata ---------- */
type Tree = { x: number; y: number; k: number; as: 'maple' | 'cedar' | 'bamboo' };
const TREES: Tree[] = [];
const BUSHES: [number, number, number][] = [];
/** distância até o que não pode ser coberto por uma árvore */
const busy = (x: number, y: number): number =>
  min(
    along(LANES, x, y),
    along(TRAILS, x, y),
    plaza(x, y),
    camp(x, y),
    clearing(x, y),
    ...SEATS.map((s) => Math.hypot(x - s.x, y - s.y) - 30),
    -max(pooled(x, y), flow(x, y)),
    -steps(x, y) * 110,
    vent(x, y),
    built(x, y) + 8,
  );
for (let row = 0; row < 34; row++)
  for (let i = 0; i < 26; i++) {
    const x = floor(i * 58 + (row % 2) * 29 + hash(i, row + 3) * 26 - 12),
      y = floor(262 + row * 50 + hash(row, i + 50) * 24),
      side = x < EDGE + 6 || x > SPRINGS.w - EDGE - 6 || y > SOUTH - 6;
    if (y < low(x) + 30 || Math.hypot(x - HUT.x, y - HUT.y) < 70) continue;
    if (busy(x, y) < 16 || [36, 70, 104].some((up) => busy(x, y - up) < (side ? 2 : 14))) {
      /* onde não cabe uma árvore, às vezes cabe uma moita */
      if (
        busy(x, y) > 18 &&
        hash(x, y) > 0.45 &&
        !side &&
        LAMPS.every(([a, b]) => Math.hypot(a - x, b - y) > 30)
      )
        BUSHES.push([x, y, floor(hash(y, x) * 3)]);
      continue;
    }
    if (!side && cloud(x, y, 130, 9) < 0.36) continue;
    const wild = x < 470 + cl((y - 1400) / 60) * 180 && y > 1150;
    TREES.push({
      x,
      y,
      k: floor(hash(i, row) * 12),
      as: wild && hash(x, 5) > 0.2 ? 'bamboo' : hash(y, 6) > (y < 420 ? 0.5 : 0.8) ? 'cedar' : 'maple',
    });
  }

export const SPRINGS_SOLID: Box[] = [
  ...FOOTPRINTS,
  ...LAMPS.map(([x, y]) => ({ x: x - 9, y: y - 8, w: 18, h: 8 })),
  ...JIZOS.map(([x, y]) => ({ x: x - 7, y: y - 7, w: 14, h: 7 })),
  ...TREES.map(({ x, y, as }) =>
    as === 'bamboo' ? { x: x - 20, y: y - 10, w: 40, h: 10 } : { x: x - 8, y: y - 9, w: 16, h: 9 },
  ),
  ...BUSHES.map(([x, y]) => ({ x: x - 13, y: y - 10, w: 26, h: 10 })),
  ...SCREENS.map(([x, y, w]) => ({ x, y: y - 6, w, h: 7 })),
  ...MUDS.map(([x, y, r]) => ({ x: x - r, y: y - r * 0.5, w: r * 2, h: r })),
  { x: VENT.x - 17, y: VENT.y - 9, w: 34, h: 18 },
  { x: CAMP.x - 14, y: CAMP.y - 9, w: 28, h: 12 },
  { x: HUT.x - 40, y: HUT.y - 40, w: 80, h: 40 },
  ...[-41, 41].map((d) => ({ x: 212 + d - 7, y: 838, w: 14, h: 8 })),
  { x: 262, y: 1272, w: 56, h: 8 },
  { x: 292, y: 1618, w: 56, h: 8 },
  ...SEATS.map((s) => ({ x: s.x - 22, y: s.y - 14, w: 44, h: 13 })),
  { x: 199, y: 1692, w: 14, h: 7 },
  { x: 207, y: 1728, w: 14, h: 7 },
  { x: 556, y: 752, w: 50, h: 9 },
  { x: 1060, y: 660, w: 40, h: 9 },
];

const GRASS: Tones = ['#29382c', '#3b4a33', '#55603c', '#747a4a', '#9a965e'];
const HOT: Tones = ['#17505c', '#24707a', '#3d9698', '#72c2ba', '#c8f0e4'];
const PAVE: Tones = ['#4c4648', '#686062', '#857c78', '#a0968e', '#bdb2a4'];
const CREAM: Tones = ['#8a7a68', '#b4a48c', '#d8cab0', '#f0e6d0', '#fffaec'];
const SAND: Tones = ['#3c3430', '#57493f', '#75624f', '#948067', '#b5a283'];
const SULPHUR: Tones = ['#5c4c30', '#86703e', '#ac9450', '#ccb868', '#e8dc94'];

function water(X: number, Y: number, d: number, T = HOT): string {
  if (d < 1.6 + cloud(X, Y, 7, 14) * 3 && hash(X >> 1, Y >> 1) > 0.4) return tone(T, 0.95, X, Y);
  return tone(
    T,
    cl(
      0.26 +
        cloud(X * 0.6, Y * 1.8, 17, 6) * 0.34 +
        cl(1 - d / 20) * 0.26 +
        caustic(X, Y) +
        (hash(X, Y) - 0.5) * 0.05,
      0,
      0.99,
    ),
    X,
    Y,
  );
}
function cliffside(X: number, Y: number, foot: number): string {
  const n =
    0.5 +
    (crag(X + 3, Y + 3) - crag(X, Y)) * 1.5 +
    (hash(X, Y) - 0.5) * 0.1 -
    (foot - Y < 9 ? 0.26 : 0) +
    (90 - Y) * 0.0008;
  /* musgo nas pedras que pegam luz, e a mata lá em cima */
  if (Y < 26 + cloud(X, 4, 30, 8) * 34 || (n > 0.5 && cloud(X, Y, 19, 12) > 0.6))
    return tone(GRASS, cl(n * 0.9 - 0.06, 0, 0.99), X, Y);
  return tone(CLIFF, cl(n * 0.94, 0, 0.99), X, Y);
}
function soil(X: number, Y: number): string {
  const foot = low(X),
    pass = gorge(X, Y);
  if (Y < foot && pass > 0) {
    const f = abs(X - FALL.x) - FALL.w - (cloud(X, Y, 9, 2) - 0.5) * 8;
    if (f < 0)
      return tone(HOT, cl(0.5 + cloud(X * 3, Y * 0.12, 9, 3) * 0.5 - (f > -4 ? 0.3 : 0), 0, 0.99), X, Y);
    /* a pedra molhada em volta da cachoeira tem crosta branca */
    if (f < 14 && cloud(X, Y, 8, 5) > 0.42) return tone(CREAM, cl(0.36 + crag(X, Y) * 0.2, 0, 0.9), X, Y);
    return cliffside(X, Y, foot);
  }
  const d = max(pooled(X, Y), flow(X, Y));
  if (d > 0) return water(X, Y, d);
  if (d > -7) return tone(CREAM, cl(0.5 + (cloud(X, Y, 6, 3) - 0.5) * 0.7 + d * 0.05, 0, 0.99), X, Y);
  const b = basin(X, Y);
  if (b > 0) return water(X, Y, b + 3);
  const f = steps(X, Y);
  if (f > 0) {
    /* bacias em degraus: beirada clara, água dentro, e a parede do degrau de cima virada para nós */
    const l = f * 6.4,
      up = steps(X, Y - 6) * 6.4;
    if (floor(up) > floor(l))
      return tone(CREAM, cl(0.5 + (cloud(X * 2, Y * 0.4, 5, 9) - 0.5) * 0.7, 0, 0.99), X, Y);
    if (l % 1 < 0.17) return tone(CREAM, 0.94 - hash(X, Y) * 0.1, X, Y);
    return tone(HOT, cl(0.86 - (l % 1) * 0.36 + caustic(X, Y) + (hash(X, Y) - 0.5) * 0.06, 0, 0.99), X, Y);
  }
  if (f > -0.08) return tone(CREAM, cl(0.3 + cloud(X, Y, 8, 4) * 0.5 + f * 3, 0, 0.99), X, Y);

  const rag = cloud(X, Y, 9, 3) * 8 - 4,
    lane = min(along(LANES, X, Y), plaza(X, Y));
  if (lane + rag * 0.6 < 0) {
    if (Y < 262 && Y < foot + 40)
      return tone(
        DIRT,
        cl(cloud(X, Y, 8, 5) * 0.5 + hash(X, Y) * 0.2 + 0.26 - cl(pass / 14 + 1) * 0.4, 0, 0.99),
        X,
        Y,
      );
    return blocks(PAVE, X, Y, 19, 11, 0.54 - (lane > -4 ? 0.22 : 0) + (cloud(X, Y, 44, 2) - 0.5) * 0.24);
  }
  const ring = clearing(X, Y) + rag;
  if (ring < 0) {
    /* terra batida por anos de treino, riscada em círculos como um jardim de areia */
    const far = Math.hypot(X - ARENA.x, (Y - ARENA.y) * 1.65) + (cloud(X, Y, 30, 6) - 0.5) * 10,
      rake = far > 26 && far < 150 ? sin(far * 0.62) * 0.13 : 0;
    return tone(
      SAND,
      cl(
        0.46 + rake + (cloud(X, Y, 26, 5) - 0.5) * 0.4 + (hash(X, Y) - 0.5) * 0.14 - cl(1 + ring / 13) * 0.3,
        0,
        0.99,
      ),
      X,
      Y,
    );
  }
  const v = vent(X, Y);
  if (v < 0)
    return tone(
      SULPHUR,
      cl(0.44 + (cloud(X, Y, 16, 8) - 0.5) * 0.8 + (hash(X, Y) - 0.5) * 0.14 - cl(1 + v / 14) * 0.2, 0, 0.99),
      X,
      Y,
    );
  const path = min(along(TRAILS, X, Y), camp(X, Y) + 8) + rag;
  if (path < 0)
    return tone(
      DIRT,
      cl(cloud(X, Y, 8, 5) * 0.5 + hash(X, Y) * 0.2 + 0.24 - (path > -4 ? 0.2 : 0), 0, 0.99),
      X,
      Y,
    );
  if (Y < foot + 16) return tone(DIRT, cl(0.16 + cloud(X, Y, 9, 4) * 0.4, 0, 0.99), X, Y);
  return tone(
    GRASS,
    cl(
      cloud(X, Y, 48) * 0.5 + cloud(X, Y, 12, 2) * 0.34 + hash(X, Y) * 0.14 - (min(lane, path) < 3 ? 0.2 : 0),
      0,
      0.99,
    ),
    X,
    Y,
  );
}

function* paint(): Generator<void, HTMLCanvasElement> {
  const { w, h } = SPRINGS,
    c = sheet(w, h),
    x = ctxOf(c),
    img = x.createImageData(w, h),
    px = new Uint32Array(img.data.buffer),
    known = new Map<string, number>();
  for (let Y = 0; Y < h; Y++) {
    for (let X = 0; X < w; X++) {
      const s = soil(X, Y);
      let v = known.get(s);
      if (v === undefined) {
        const n = parseInt(s.slice(1), 16);
        known.set(s, (v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0));
      }
      px[Y * w + X] = v;
    }
    yield;
  }
  x.putImageData(img, 0, 0);
  yield;
  /* capim, pedrinhas e o tapete de folhas caídas */
  for (let i = 0; i < 16000; i++) {
    if (i % 400 === 0) yield;
    const X = floor(hash(i, 1) * w),
      Y = floor(200 + hash(i, 2) * (h - 200));
    if (Y < low(X) + 8 || max(pooled(X, Y), flow(X, Y)) > -9 || steps(X, Y) > -0.06 || basin(X, Y) > -8)
      continue;
    const paved = min(along(LANES, X, Y), plaza(X, Y)) < 2;
    if (vent(X, Y) < 4) {
      if (i % 4 === 0) pebble(x, X, Y, i, ['#4a3a24', '#b8a45c', '#f0e8a8']);
      continue;
    }
    if (!paved && min(camp(X, Y), clearing(X, Y)) > -4) {
      if (i % 7 === 0) pebble(x, X, Y, i, ['#2e2a2c', '#6e6a66', '#9c988e']);
      if (i % 3 === 0 && cloud(X, Y, 34, 17) > 0.42) tuft(x, X, Y, GRASS, i);
    }
    if (cloud(X, Y, 60, 23) + hash(i, 5) * 0.4 < (paved ? 0.84 : 0.56)) continue;
    const T = LEAF[floor(cloud(X, Y, 90, 24) * 3.6 + hash(i, 6) * 0.8) % 3]!;
    R(x, T[0], X, Y + 1, 3, 1);
    R(x, T[i % 2 ? 1 : 2]!, X, Y, i % 3 ? 2 : 3, 1);
    if (i % 5 === 0) R(x, T[2], X + 1, Y - 1, 1, 3);
  }
  /* pedras em volta de cada terma e nas margens do rio */
  for (const p of POOLS) {
    const n = floor((p.a + p.b) / 3.6);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + hash(i, p.x) * 0.06,
        X = p.x + cos(a) * (p.a + 5),
        Y = p.y + sin(a) * (p.b + 6),
        big = 12 + floor(hash(i, p.y) * 10);
      if (Y < low(X) + 4 || flow(X, Y) > -2) continue;
      form(x, X - big / 2, Y - big * 0.5, big, big * 0.8, STONE, (u, v, k, j) =>
        u ** 4 + (v * 2 - 1) ** 4 > 0.92
          ? -1
          : cl(0.78 - v * 0.5 - u * 0.14 + (hash(k >> 1, j >> 1) - 0.5) * 0.16, 0, 0.99),
      );
    }
    yield;
  }
  for (let i = 0; i < 93; i++) {
    const Y = 350 + i * 16.4,
      s = i % 2 ? 1 : -1,
      X = stream(Y) + s * (WIDE + 5 + hash(i, 7) * 4);
    if (BRIDGES.some((b) => abs(Y - b) < 32) || hash(i, 8) > 0.72) continue;
    const big = 9 + floor(hash(i, 9) * 9);
    form(x, X - big / 2, Y - big * 0.4, big, big * 0.7, STONE, (u, v) =>
      u ** 4 + (v * 2 - 1) ** 4 > 0.92 ? -1 : cl(0.76 - v * 0.5 - u * 0.14, 0, 0.99),
    );
  }
  yield;
  /* a borda de madeira do banho para os pés */
  {
    const { x: cx, y: cy, a, b } = FOOTBATH;
    wood(x, cx - a - 7, cy - b - 8, a * 2 + 14, 8, PALE_WOOD, 3);
    wood(x, cx - a - 7, cy + b, a * 2 + 14, 8, PALE_WOOD, 9);
    wood(x, cx - a - 7, cy - b, 7, b * 2, PALE_WOOD, 4);
    wood(x, cx + a, cy - b, 7, b * 2, PALE_WOOD, 6);
    rim(x, cx - a - 7, cy - b - 8, a * 2 + 14, b * 2 + 16);
    for (let i = 0; i < a * 2; i++) R(x, 'rgba(12,40,50,.4)', cx - a + i, cy - b, 1, 5);
  }
  /* o cone do gêiser */
  form(x, VENT.x - 25, VENT.y - 15, 50, 28, CREAM, (u, v) => {
    const r = Math.hypot(u, v * 2 - 1);
    return r > 1 ? -1 : r < 0.36 ? 0.02 : cl(0.94 - r * 0.4 - v * 0.24, 0, 0.99);
  });
  form(x, VENT.x - 9, VENT.y - 6, 18, 9, HOT, (u, v) => (Math.hypot(u, v * 2 - 1) > 1 ? -1 : 0.7 + v * 0.2));
  yield;
  /* as pontes vermelhas */
  for (const b of BRIDGES) {
    const X = floor(stream(b)) - 46;
    R(x, 'rgba(10,30,38,.5)', X + 6, b + 22, 80, 9);
    for (let i = 0; i * 9 < 92; i++) wood(x, X + i * 9, b - 22, min(9, 92 - i * 9), 44, OAK, i + b);
    rim(x, X, b - 22, 92, 44);
    railing(x, X, 92, b - 20);
    yield;
  }
  /* a mata das encostas, fora de onde se anda */
  for (const t of TREES)
    if (t.x < EDGE - 20 || t.x > w - EDGE + 20) {
      const s = SHAPES[t.as];
      shadow(x, t.x + 6, t.y - 2, 34, 10, 0.32);
      x.drawImage(s.look(t.k), t.x - s.dx, t.y - s.dy);
      if (t.k === 0) yield;
    }
  /* e no alto do paredão */
  for (let i = 0; i < 34; i++) {
    const X = i * 44 + floor(hash(i, 31) * 16);
    if (abs(X - 340) < 84 || abs(X - FALL.x) < 64) continue;
    const s = i % 3 ? SHAPES.maple : SHAPES.cedar;
    x.drawImage(s.look(i), X - s.dx, 34 + floor(hash(i, 32) * 26) - s.dy);
    yield;
  }
  return yield* dress(c, { props: SPRINGS_PROPS, seed: 29, macro: 0.2 });
}
const PALE_WOOD: Tones = ['#6a4628', '#8d6238', '#b08450', '#cda470', '#e6c898'];
const SHAPES = {
  maple: { look: maple, dx: TREE.w / 2, dy: TREE.h - 6 },
  cedar: { look: (k: number) => cedar(k % 3), dx: 36, dy: 126 },
  bamboo: { look: (k: number) => bamboo(k % 3), dx: 36, dy: 136 },
} as const;

let map: HTMLCanvasElement | undefined;
let painting: Generator<void, HTMLCanvasElement> | undefined;
export function stepSprings(): boolean {
  if (!map) {
    const r = (painting ??= paint()).next();
    if (r.done) map = r.value;
  }
  return !!map;
}
export function springsMap(): HTMLCanvasElement {
  while (!stepSprings());
  return map!;
}

/* ---------- o que fica em pé ---------- */
/** os macacos: x, y, para onde olham, e se estão na água */
const MONKEYS: [number, number, number, boolean][] = [
  [1214, 1024, 1, true],
  [1250, 1046, -1, true],
  [1272, 1016, 1, true],
  [1290, 1050, 0, true],
  [1326, 1030, -1, true],
  [1180, 976, 1, false],
  [1346, 980, -1, false],
  [1366, 1092, -1, false],
];
export const SPRINGS_PROPS: VillageProp[] = [
  still(INN.base, [INN.X - 34, INN.base - 260, INN.w + 80, 280], (x) => inn(x, INN.X, INN.base, INN.w)),
  ...SHOPS.map((s, i) =>
    still(s.base, [s.X - 24, s.base - 184, s.w + 60, 200], (x) => {
      machiya(x, s);
      if (i) return;
      /* a casa de banho tem o sinal das termas no pano */
      const m = s.X + s.w / 2;
      form(x, m - 9, s.base - 43, 18, 17, ['#c8bda0', '#f0e8d4'], (u, v) =>
        Math.hypot(u, v * 2 - 1) > 1 ? -1 : 0.9 - v * 0.4,
      );
      onsen(x, m, s.base - 36, '#a83224');
    }),
  ),
  ...HOMES.map((h) => still(h.base, [h.X - 24, h.base - 146, h.w + 60, 162], (x) => house(x, h))),
  still(SHRINE.base, [SHRINE.X - 34, SHRINE.base - 160, SHRINE.w + 80, 180], (x) =>
    temple(x, SHRINE.X, SHRINE.base, SHRINE.w),
  ),
  still(846, [150, 752, 130, 104], (x) => torii(x, 212, 846)),
  still(HUT.y, [HUT.x - 60, HUT.y - 104, 122, 118], (x) => pavilion(x, HUT.x, HUT.y)),
  ...LAMPS.map(([X, Y]) => still(Y, [X - 18, Y - 52, 42, 58], (x, f) => lantern(x, X, Y, f / 7), 3)),
  ...JIZOS.map(([X, Y], i) => still(Y, [X - 12, Y - 32, 26, 38], (x) => jizo(x, X, Y, i))),
  ...SCREENS.map(([X, Y, w]) => still(Y, [X - 6, Y - 52, w + 20, 60], (x) => screen(x, X, Y, w))),
  still(762, [548, 738, 64, 32], (x) => bench(x, 556, 762, 48)),
  still(669, [1050, 646, 60, 30], (x) => buckets(x, 1066, 668)),
  still(1280, [254, 1196, 74, 94], (x) => trophies(x, 266, 1280)),
  still(1626, [284, 1542, 74, 94], (x) => trophies(x, 296, 1626)),
  ...SEATS.map((s) => still(s.y - 6, [s.x - 40, s.y - 46, 80, 60], (x, f) => seat(x, s.x, s.y, f), 4, 5)),
  ...[
    [206, 1699],
    [214, 1735],
  ].map(([X, Y]) => still(Y!, [X! - 16, Y! - 46, 36, 52], (x) => post(x, X!, Y!, 0))),
  /* o corrimão da frente das pontes */
  ...BRIDGES.map((b) => {
    const X = floor(stream(b)) - 46;
    return still(b + 26, [X - 4, b, 100, 34], (x) => railing(x, X, 92, b + 25));
  }),
  ...BUSHES.map(([X, Y, k]) => still(Y, [X - 20, Y - 24, 42, 32], (x) => bush(x, X, Y, k))),
  ...[
    [1090, 640, 1],
    [1296, 640, 2],
    [1174, 900, 0],
    [820, 330, 2],
    [1050, 330, 1],
    [284, 1420, 1],
  ].map(([X, Y, k]) =>
    still(Y!, [X! - 4, Y! - 40, 66, 46], (x) => {
      const c = rock(k!);
      shadow(x, X! + c.width / 2 + 3, Y! - 2, c.width / 2 + 2, 6);
      x.drawImage(c, X!, Y! - c.height + 2);
    }),
  ),
  ...MONKEYS.map(([X, Y, s, wet]): VillageProp => ({
    base: Y,
    area: [X - 16, Y - 34, 32, 40],
    draw: (x, t) => monkey(x, X, Y, t, s, wet),
  })),
  ...TREES.filter((t) => t.x >= EDGE - 20 && t.x <= SPRINGS.w - EDGE + 20).map(
    ({ x: X, y: Y, k, as }): VillageProp => {
      const s = SHAPES[as];
      return {
        base: Y,
        area: [X - s.dx - 4, Y - s.dy, s.dx * 2 + 8, s.dy + 16],
        draw: (x, t) => {
          shadow(x, X + 8, Y - 2, as === 'maple' ? 42 : 27, as === 'maple' ? 12 : 9, 0.3);
          sway(x, s.look(k), X - s.dx, Y - s.dy, t, as === 'cedar' ? 1.4 : 2.4);
        },
      };
    },
  ),
];

export const SPRINGS_LIGHTS: Light[] = [
  ...LAMPS.map(([X, Y]): Light => [X, Y - 20, 66, 0.9]),
  ...SHOPS.map(({ X, base, w }): Light => [X + w / 2, base - 18, w * 0.62, 0.85]),
  ...HOMES.map(({ X, base, w }): Light => [X + w / 2, base - 14, w * 0.5, 0.7]),
  [INN.X + INN.w / 2, INN.base - 20, 170, 0.95],
  [INN.X + INN.w / 2, INN.base - 120, 150, 0.8],
  [SHRINE.X + SHRINE.w / 2, SHRINE.base - 18, 74, 0.85],
  [CAMP.x, CAMP.y - 8, 110, 0.95],
  ...SEATS.map((s): Light => [s.x, s.y - 12, 54, 0.6]),
];

type Seen = (X: number, Y: number, r: number) => boolean;
/** no chão: a água que corre, a cachoeira, as bolhas e o fogo do caçador */
export function springsFloor(x: Ctx, t: number, seen: Seen): void {
  /* a cachoeira: fios que despencam e espuma embaixo */
  const foot = low(FALL.x);
  if (seen(FALL.x, 130, 160)) {
    for (let i = 0; i < 120; i++) {
      const u = (t * (0.9 + hash(i, 1) * 0.7) + hash(i, 2)) % 1,
        X = FALL.x + (hash(i, 3) - 0.5) * FALL.w * 2,
        long = 10 + hash(i, 4) * 26;
      R(
        x,
        i % 3 ? '#b4e6de' : i % 2 ? '#ffffff' : '#5aaeb0',
        X,
        u * foot - 8,
        i % 4 ? 1 : 2,
        long * (0.4 + u),
      );
    }
    for (let i = 0; i < 46; i++) {
      const u = (t * 1.3 + hash(i, 5)) % 1,
        a = hash(i, 6) * Math.PI;
      turned(
        x,
        FALL.x + cos(a) * (FALL.w + 4 + u * 20),
        foot + 2 + sin(a) * u * 20,
        3 + (1 - u) * 6,
        2 + (1 - u) * 4,
        ['#a8dcd6', '#f4fffc'],
        () => 0.9,
        undefined,
      );
    }
  }
  /* o rio */
  for (let i = 0; i < 290; i++) {
    const Y = 340 + ((hash(i, 2) * 1520 + t * (16 + hash(i, 4) * 16)) % 1520),
      X = stream(Y) + (hash(i, 1) - 0.5) * 54;
    if (!seen(X, Y, 8) || over(X, Y)) continue;
    ripple(x, X, Y, 4 + (i % 4) * 3, 0.6 * sin(((t * 0.5 + hash(i, 3)) % 1) * Math.PI), '214,246,238');
  }
  /* anéis lentos nas termas */
  for (const [n, p] of POOLS.entries()) {
    if (!seen(p.x, p.y, p.a + 20)) continue;
    for (let i = 0; i < 9 + n; i++) {
      const u = (t * 0.24 + hash(i, n)) % 1,
        turn = floor(t * 0.24 + hash(i, n)),
        a = hash(i + turn * 7, n + 3) * TAU,
        r = hash(i + turn * 5, n + 5) ** 0.5 * 0.66,
        X = p.x + cos(a) * p.a * r,
        Y = p.y + sin(a) * p.b * r;
      ripple(x, X - 3 - u * 7, Y - u * 4, 6 + u * 14, 0.6 * (1 - u), '226,250,244');
      ripple(x, X - 3 - u * 7, Y + u * 4, 6 + u * 14, 0.5 * (1 - u), '226,250,244');
    }
  }
  if (seen(FOOTBATH.x, FOOTBATH.y, 80))
    for (let i = 0; i < 12; i++)
      ripple(
        x,
        FOOTBATH.x - 56 + ((hash(i, 1) * 100 + t * 5) % 100),
        FOOTBATH.y - 10 + hash(i, 2) * 22,
        5 + (i % 3) * 3,
        0.5 * sin(((t * 0.5 + hash(i, 3)) % 1) * Math.PI),
      );
  /* brilhos que escorrem pelos terraços */
  if (seen(TERRACE.x, TERRACE.y, 220))
    for (let i = 0; i < 80; i++) {
      const X = TERRACE.x + (hash(i, 1) - 0.5) * TERRACE.a * 1.7,
        Y = TERRACE.y + (hash(i, 2) - 0.5) * TERRACE.b * 1.7;
      if (steps(X, Y) < 0.05) continue;
      const a = sin(((t * 0.45 + hash(i, 3)) % 1) * Math.PI);
      if (a > 0.3) R(x, i % 3 ? '#e8fff8' : '#ffffff', X, Y + a * 3, i % 4 ? 2 : 4, 1);
    }
  for (const [X, Y, r] of MUDS) if (seen(X, Y, 30)) mud(x, X, Y, r, t);
  if (seen(CAMP.x, CAMP.y, 50)) {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU;
      turned(x, CAMP.x + cos(a) * 15, CAMP.y + sin(a) * 7 - 4, 9, 7, STONE, (v) => sin(0.4 + v * 2.4));
    }
    wood(x, CAMP.x - 9, CAMP.y - 3, 18, 4, DARK, 2);
    blaze(x, CAMP.x, CAMP.y, 0, t);
  }
}

/** vapor, lanternas, o gêiser e a fumaça das casas; dusk: quanto já escureceu */
export function springsAir(x: Ctx, t: number, dusk: number, seen: Seen): void {
  const f = 0.03 * sin(t * 9);
  for (const [X, Y] of LAMPS)
    if (seen(X, Y, 40)) glow(x, X, Y - 30, 36, '255,170,84', 0.16 + dusk * 0.42 + f);
  if (seen(INN.X + INN.w / 2, INN.base - 60, 220)) {
    const m = INN.X + INN.w / 2;
    for (const [a, b] of [
      [-116, 40],
      [-36, 38],
      [36, 38],
      [116, 40],
    ] as const)
      glow(x, m + a, INN.base - b, 30, '255,140,70', 0.16 + dusk * 0.4 + f);
    for (const a of [-80, 0, 80]) glow(x, m + a, INN.base - 104, 56, '255,184,96', 0.12 + dusk * 0.3);
  }
  for (const s of SHOPS)
    if (s.noren && seen(s.X + s.w / 2, s.base, 60))
      for (const a of [-26, 26])
        glow(x, s.X + s.w / 2 + a, s.base - 36, 26, '255,140,70', 0.14 + dusk * 0.34 + f);
  if (seen(CAMP.x, CAMP.y, 100)) glow(x, CAMP.x, CAMP.y - 10, 84, '255,132,56', 0.3 + dusk * 0.3 + f * 2);
  /* as pedras de meditação guardam um resto de luz */
  for (const s of SEATS)
    if (seen(s.x, s.y, 50)) glow(x, s.x, s.y - 8, 40, '110,180,255', 0.2 + 0.08 * sin(t * 1.7));
  /* a água guarda a luz do fim da tarde */
  for (const p of POOLS)
    if (seen(p.x, p.y, p.a)) glow(x, p.x, p.y, p.a * 1.05, '90,220,210', 0.1 + dusk * 0.16);
  if (seen(TERRACE.x, TERRACE.y, 200)) glow(x, TERRACE.x, TERRACE.y, 170, '120,236,224', 0.1 + dusk * 0.18);

  const mist = (X: number, Y: number, a: number, b: number, n: number, k: number) => {
    for (let i = 0; i < n; i++) {
      const u = (t * (0.1 + hash(i, X) * 0.06) + hash(i, Y)) % 1,
        q = hash(i, 8) * TAU,
        r = hash(i, 9) ** 0.5 * 0.86;
      /* faixas macias que se erguem da água, crescem e são levadas de lado */
      bank(
        x,
        X + cos(q) * a * r + sin(u * 4 + i) * 9 + u * 26,
        Y + sin(q) * b * r - u * 58,
        46 + u * 74 + hash(i, 4) * 26,
        16 + u * 26,
        k * sin(u * Math.PI),
      );
    }
  };
  for (const p of POOLS) if (seen(p.x, p.y - 20, p.a + 30)) mist(p.x, p.y, p.a, p.b, floor(p.a / 5), 0.62);
  if (seen(FOOTBATH.x, FOOTBATH.y, 90)) mist(FOOTBATH.x, FOOTBATH.y, FOOTBATH.a, FOOTBATH.b, 10, 0.5);
  if (seen(TERRACE.x, TERRACE.y, 220)) mist(TERRACE.x, TERRACE.y, TERRACE.a * 0.8, TERRACE.b * 0.8, 24, 0.55);
  if (seen(FALL.x, 220, 120)) mist(FALL.x, 236, 50, 14, 20, 0.85);
  for (let Y = 380; Y < 1860; Y += 74) if (seen(stream(Y), Y, 60)) mist(stream(Y), Y, 30, 34, 5, 0.42);
  if (seen(VENT.x, VENT.y - 60, 160)) geyser(x, VENT.x, VENT.y - 2, t);
  for (const [X, Y] of [
    [230, 470],
    [610, 272],
    [600, 522],
    [230, 912],
    [620, 988],
    [160, 1140],
  ] as const)
    if (seen(X, Y - 30, 70)) chimneySmoke(x, X, Y + 8, t + X, 0.9);
}
