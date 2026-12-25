import { TAU, abs, cl, cos, ctxOf, floor, hash, min, sheet, sin, type Ctx } from '../art/util';
import type { Land, Rise } from '../game/terrain';
import {
  boat,
  castleGate,
  fish,
  grave,
  greens,
  keep,
  kura,
  machiya,
  pagoda,
  pavilion,
  ramen,
  rampart,
  RED,
  spears,
  stand,
  temple,
  TILE,
  turret,
  warCurtain,
  type Shop,
} from './cityHouses';
import {
  DARK,
  INK,
  OAK,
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
import { DIRT, STONE, lantern } from './dream';
import { rock } from './grove';
import { along, chimneySmoke, nobori, pad, paintRise, type Way } from './highland';
import type { Box } from './house';
import { caustic, dress, pebble, ripple, tuft, vapor } from './land';
import type { Light } from './night';
import { blaze, ruined, scorch, smoke } from './ruin';
import { bench, bush, cedar, house, parasol, still, type VillageProp } from './village';

/*
 * A CIDADE DO GRANDE SHOGUNATO vista de cima. Ao norte, o castelo atrás do fosso; dele desce a grande avenida,
 * que cruza a praça e termina no portão sul. A oeste, o templo, o cemitério e o mercado; a leste, o quartel e,
 * depois do canal, o jardim, o cais e o bairro queimado.
 */
export const CITY = { w: 1760, h: 1760 };
/** quem passa daqui para baixo quer deixar a cidade */
export const CITY_BACK = 1724;
export const CASTLE = { x: 880, y: 210 };
/** o meio de cada lugar em que os Yurais aparecem */
export const HAUNTS = {
  graves: { x: 205, y: 660 },
  docks: { x: 1430, y: 1280 },
  burnt: { x: 1490, y: 1570 },
} as const;
export type Haunt = keyof typeof HAUNTS;
/** as lanternas do cemitério, que só a luz azul acende */
export const SOUL_LAMPS: [number, number][] = [
  [100, 520],
  [312, 520],
  [100, 745],
  [312, 745],
];
/** as raízes vermelhas em volta do lago */
export const THORNS: [number, number][] = [
  [1348, 552],
  [1484, 548],
  [1650, 622],
  [1584, 782],
];
/** as folhas de música: a primeira e a segunda ficam no alto de caixotes */
export const SHEETS: [number, number][] = [
  [1364, 1164],
  [1141, 1192],
  [706, 694],
  [1662, 846],
  [330, 1530],
];

export const PLAZA = { x: 880, y: 980, r: 112 };
const POND = { x: 1490, y: 650, a: 116, b: 58 };
const canal = (Y: number): number => 1240 + sin(Y * 0.009) * 5;
export const BRIDGES = [620, 980, 1480];
export const PIERS = [1218, 1330];
const MOAT = { top: 344, low: 404 };

const AVENUES: Way[] = [
  [880, 400, 880, 1770, 34],
  [60, 980, 1700, 980, 27],
];
export const LANES: Way[] = [
  [440, 980, 440, 660, 18],
  [440, 700, 205, 690, 13],
  [880, 706, 1090, 706, 18],
  [1090, 706, 1180, 622, 15],
  [1180, 620, 1340, 620, 15],
  [1340, 620, 1360, 746, 13],
  [1360, 746, 1490, 772, 13],
  [1490, 772, 1490, 980, 14],
  [1490, 772, 1640, 730, 12],
  [1640, 730, 1640, 540, 12],
  [60, 1240, 1200, 1240, 21],
  [440, 980, 440, 1690, 17],
  [60, 1480, 1700, 1480, 21],
  [60, 1684, 850, 1684, 12],
  [1490, 1480, 1490, 1660, 40],
];
export const avenue = (x: number, y: number): number =>
  min(Math.hypot(x - PLAZA.x, (y - PLAZA.y) * 1.12) - PLAZA.r, along(AVENUES, x, y));
/** o cais, de pedra, e o bairro que queimou: distância até a beira */
export const quay = (x: number, y: number): number => pad(x, y, 1440, 1206, 166, 194, 14);
export const burnt = (x: number, y: number): number => pad(x, y, 1500, 1566, 214, 148, 50);

/** fundura da água: positiva dentro dela */
export function wet(x: number, y: number): number {
  let d = min(y - MOAT.top, MOAT.low - y);
  if (y > MOAT.low - 20) d = Math.max(d, 30 - abs(x - canal(y)));
  if (x > 1500) d = Math.max(d, min(x - 1592, y - 1072, 1404 - y));
  return Math.max(d, (1 - Math.hypot((x - POND.x) / POND.a, (y - POND.y) / POND.b)) * 56);
}
export const over = (x: number, y: number): boolean =>
  (abs(x - CASTLE.x) < 25 && y > 340 && y < 412) ||
  (abs(x - 1240) < 42 && BRIDGES.some((b) => abs(y - b) < 23)) ||
  (x > 1580 && x < 1668 && PIERS.some((p) => abs(y - p) < 14));

function ground(x: number, y: number): 'land' | 'wall' {
  if (x < 56 || x > 1704 || (y > 1712 && abs(x - 880) > 27)) return 'wall';
  if (over(x, y)) return 'land';
  return y < MOAT.low || wet(x, y) > -5 ? 'wall' : 'land';
}
const RISES: Rise[] = [
  { x: 1341, y: 1150, w: 46, h: 26, high: 40, lv: 2, look: 'crate' },
  { x: 1296, y: 1180, w: 40, h: 24, high: 18, lv: 1, look: 'crate' },
  { x: 1120, y: 1180, w: 42, h: 24, high: 18, lv: 1, look: 'crate' },
];
export const CITY_LAND: Land = { ...CITY, ground, rises: RISES };

/* ---------- onde fica cada coisa ---------- */
export const SHOPS: Shop[] = [
  { X: 90, base: 935, w: 150, wall: 1, noren: '#2c4468' },
  { X: 258, base: 935, w: 132, wall: 0 },
  { X: 484, base: 935, w: 156, wall: 2, noren: '#7a2a24' },
  { X: 664, base: 935, w: 132, wall: 0, noren: '#3f6e58' },
  { X: 936, base: 935, w: 128, wall: 1, noren: '#5a3468' },
  { X: 1084, base: 935, w: 108, wall: 0 },
  { X: 82, base: 1200, w: 138, wall: 0, noren: '#8a5a1c' },
  { X: 240, base: 1200, w: 146, wall: 2, noren: '#2c4468' },
  { X: 84, base: 1440, w: 146, wall: 0 },
  { X: 250, base: 1440, w: 140, wall: 1, noren: '#3f6e58' },
  { X: 482, base: 1440, w: 132, wall: 0, noren: '#7a2a24' },
  { X: 634, base: 1440, w: 160, wall: 2, noren: '#26344e' },
  { X: 942, base: 1440, w: 120, wall: 0, noren: '#5a3468' },
  { X: 1082, base: 1440, w: 112, wall: 1 },
];
export const HOMES = [
  { X: 92, base: 1646, w: 156, thatch: false, door: 78 },
  { X: 272, base: 1646, w: 126, thatch: true, door: 63 },
  { X: 484, base: 1646, w: 146, thatch: false, door: 73, noren: '#8a5a1c' },
  { X: 654, base: 1646, w: 136, thatch: true, door: 68 },
  { X: 944, base: 1646, w: 146, thatch: false, door: 73 },
  { X: 946, base: 1200, w: 146, thatch: false, door: 73, noren: '#3f6e58' },
];
export const RUINS = [
  { X: 1306, base: 1450, w: 132, thatch: true, door: 66 },
  { X: 1566, base: 1450, w: 124, thatch: false, door: 62 },
  { X: 1300, base: 1694, w: 130, thatch: false, door: 65 },
  { X: 1564, base: 1694, w: 126, thatch: true, door: 63 },
];
export const HQ = { X: 984, base: 662, w: 192 };
export const TEMPLE = { X: 352, base: 642, w: 176 };
export const PAGODA = { x: 628, y: 646 };
export const KURAS: [number, number, number][] = [
  [1402, 1145, 88],
  [1500, 1145, 84],
];
export const STANDS: [number, number, number][] = [
  [482, 1204, 84],
  [586, 1204, 84],
  [692, 1204, 98],
];
export const GRAVES: [number, number][] = [505, 562].flatMap((y) =>
  [142, 176, 210, 244, 278].map((x): [number, number] => [x, y]),
);
const LAMPS: [number, number][] = [
  ...[470, 570, 760, 860, 1100, 1190, 1330, 1420, 1560].flatMap((y): [number, number][] => [
    [834, y],
    [926, y],
  ]),
  [404, 760],
  [476, 760],
  [404, 1290],
  [476, 1290],
  [404, 1540],
  [476, 1540],
  [1318, 1048],
  [1580, 1048],
  [1322, 700],
  [1530, 750],
  [1458, 900],
  [1190, 1530],
  [1290, 1530],
];
const SAKURA: [number, number, number][] = [
  [0, 800, 530],
  [1, 962, 540],
  [2, 790, 720],
  [3, 1310, 520],
  [0, 1420, 500],
  [2, 1564, 500],
  [1, 1676, 760],
  [3, 1330, 880],
  [1, 1410, 920],
  [0, 1590, 910],
  [2, 1680, 930],
  [3, 1180, 1130],
  [0, 730, 780],
  [1, 540, 790],
];
const CEDARS: [number, number][] = [
  [82, 470],
  [150, 462],
  [232, 466],
  [320, 470],
  [560, 520],
  [716, 540],
  [716, 640],
  [80, 830],
  [350, 830],
  [1160, 480],
  [1050, 470],
  [1110, 1690],
  [1180, 1660],
];
const BUSHES: [number, number, number][] = [
  [1346, 480, 1],
  [1380, 580, 1],
  [1398, 716, 1],
  [1452, 736, 2],
  [1560, 734, 1],
  [1610, 690, 0],
  [1612, 588, 1],
  [1540, 574, 2],
  [1430, 578, 0],
  [1366, 860, 1],
  [1546, 860, 2],
  [986, 780, 1],
  [1180, 776, 1],
  [560, 700, 2],
  [350, 700, 0],
  [804, 900, 1],
  [830, 640, 0],
  [930, 640, 0],
];
export const PAVILION = { x: 1642, y: 500 };
/** carpete vermelho da musicista */
export const CARPET = { x: 744, y: 1030, w: 86, h: 34 };

export const CITY_SOLID: Box[] = [
  ...SHOPS.map(({ X, base, w }) => ({ x: X - 2, y: base - 84, w: w + 4, h: 84 })),
  ...HOMES.map(({ X, base, w }) => ({ x: X - 2, y: base - 90, w: w + 4, h: 90 })),
  ...RUINS.map(({ X, base, w }) => ({ x: X - 2, y: base - 78, w: w + 4, h: 78 })),
  { x: HQ.X - 2, y: HQ.base - 96, w: HQ.w + 4, h: 96 },
  { x: TEMPLE.X - 8, y: TEMPLE.base - 96, w: TEMPLE.w + 16, h: 98 },
  { x: PAGODA.x - 60, y: PAGODA.y - 56, w: 120, h: 58 },
  ...KURAS.map(([X, base, w]) => ({ x: X - 2, y: base - 80, w: w + 4, h: 80 })),
  ...STANDS.map(([X, base, w]) => ({ x: X, y: base - 32, w, h: 32 })),
  ...GRAVES.map(([x, y]) => ({ x: x - 11, y: y - 8, w: 22, h: 9 })),
  ...SOUL_LAMPS.map(([x, y]) => ({ x: x - 10, y: y - 8, w: 20, h: 8 })),
  ...LAMPS.map(([x, y]) => ({ x: x - 9, y: y - 8, w: 18, h: 8 })),
  ...SAKURA.map(([, x, y]) => ({ x: x - 8, y: y - 9, w: 16, h: 9 })),
  ...CEDARS.map(([x, y]) => ({ x: x - 8, y: y - 9, w: 16, h: 9 })),
  ...BUSHES.map(([x, y]) => ({ x: x - 13, y: y - 10, w: 26, h: 10 })),
  { x: PAVILION.x - 40, y: PAVILION.y - 40, w: 80, h: 40 },
  { x: 930, y: 666, w: 50, h: 8 },
  { x: 752, y: 1022, w: 10, h: 8 },
  { x: 1420, y: 1356, w: 46, h: 18 },
];

/* ---------- o chão ---------- */
const GRASS: Tones = ['#2c4632', '#3b5a3a', '#4f6e43', '#66834d', '#879d5b'];
const WATER: Tones = ['#16304a', '#1f4560', '#2f6078', '#4a8494', '#8fc0c4'];
const PAVE: Tones = ['#57504e', '#746b66', '#908780', '#aaa198', '#c4bbae'];
const ASH: Tones = ['#17131a', '#252026', '#363035', '#4c4446', '#655a58'];
const SAND: Tones = ['#8a7450', '#a68e64', '#c0a87c', '#d8c49a'];

/** pedra encaixada: calçada, cais ou muro */
function blocks(T: Tones, X: number, Y: number, w: number, h: number, light: number): string {
  const row = floor(Y / h),
    a = X + (row % 2) * floor(w / 2) + floor(hash(row, 5) * 5),
    b = Y % h;
  if (a % w < 1 || b < 1) return tone(T, 0.06 + light * 0.2, X, Y);
  return tone(
    T,
    cl(
      light + (hash(floor(a / w), row) - 0.5) * 0.26 + (b < 3 ? 0.12 : 0) + (hash(X, Y) - 0.5) * 0.08,
      0,
      0.99,
    ),
    X,
    Y,
  );
}
function soil(X: number, Y: number): string {
  /* dentro dos muros do castelo */
  if (Y < 300) return tone(GRASS, cloud(X, Y, 30) * 0.5 + hash(X, Y) * 0.1, X, Y);
  if (Y < MOAT.top) return blocks(STONE, X, Y, 21, 11, 0.62 - (Y - 300) * 0.006);
  const d = wet(X, Y);
  if (d > 0) {
    /* a margem do norte é um paredão visto de frente; depois dele, a água */
    if (wet(X, Y - 13) <= 0) return blocks(STONE, X, Y, 15, 7, 0.44);
    const n =
      0.24 +
      cloud(X * 0.6, Y * 2, 15, 6) * 0.4 +
      cl(1 - d / 26) * 0.16 +
      (hash(X, Y) - 0.5) * 0.05 -
      (wet(X, Y - 22) <= 0 ? 0.2 : 0) +
      caustic(X, Y);
    if (d < 2 + cloud(X, Y, 7, 14) * 4 && hash(X >> 1, Y >> 1) > 0.5) return tone(WATER, 0.9, X, Y);
    return tone(WATER, cl(n, 0, 0.99), X, Y);
  }
  if (d > -8) return blocks(STONE, X, Y, 13, 8, 0.72 - (d > -2 ? 0.2 : 0));
  if (X < 56 || X > 1704) {
    /* o alto do muro da cidade, coberto de telhas, e a mata lá fora */
    const k = X < 56 ? 56 - X : X - 1704;
    if (k > 20) return tone(GRASS, cloud(X, Y, 20) * 0.3, X, Y);
    return tone(
      TILE,
      cl(0.78 - abs(k - 9) * 0.05 + (Y % 6 < 2 ? 0.16 : Y % 6 > 4 ? -0.24 : 0), 0, 0.99),
      X,
      Y,
    );
  }
  const rag = cloud(X, Y, 9, 3) * 8 - 4,
    b = burnt(X, Y) + rag * 3,
    dark = b < 0 ? cl(-b / 30) : 0,
    main = avenue(X, Y);
  if (main < 0 && dark < 0.5) {
    /* a grande avenida, de lajes largas, com uma faixa mais clara no meio e anéis na praça */
    const r = Math.hypot(X - PLAZA.x, (Y - PLAZA.y) * 1.12);
    if (r < PLAZA.r) {
      const ring = floor(r / 14),
        turn =
          ((Math.atan2((Y - PLAZA.y) * 1.12, X - PLAZA.x) + Math.PI) / TAU) * Math.max(6, ring * 5) +
          ring * 0.5,
        a = floor(turn);
      if (r % 14 < 1.2 || (turn - a) * 17 < 1) return tone(PAVE, 0.12, X, Y);
      return tone(
        PAVE,
        cl(
          0.5 + (hash(a, ring) - 0.5) * 0.3 + (ring % 3 === 1 ? 0.18 : 0) + (hash(X, Y) - 0.5) * 0.08,
          0,
          0.99,
        ),
        X,
        Y,
      );
    }
    return blocks(PAVE, X, Y, 22, 12, 0.56 - (main > -4 ? 0.24 : 0) + (cloud(X, Y, 40, 2) - 0.5) * 0.16);
  }
  if (quay(X, Y) < 0) return blocks(PAVE, X, Y, 17, 9, 0.36 + (cloud(X, Y, 26, 2) - 0.5) * 0.3);
  if (dark > 0) {
    const c = cloud(X, Y, 14, 7);
    if (hash(X, Y) < dark) return tone(ASH, cl(c * 0.8 + hash(X, Y) * 0.12, 0, 0.99), X, Y);
  }
  const lane = along(LANES, X, Y) + rag;
  /* o pátio de treino, de areia riscada com o ancinho */
  if (pad(X, Y, 1080, 712, 98, 42, 12) < 0)
    return tone(SAND, cl(0.6 + (Y % 5 < 1 ? -0.3 : 0) + (cloud(X, Y, 9, 2) - 0.5) * 0.24, 0, 0.99), X, Y);
  if (lane < 0)
    return tone(DIRT, cloud(X, Y, 8, 5) * 0.55 + hash(X, Y) * 0.2 + 0.3 - (lane > -3 ? 0.26 : 0), X, Y);
  const green = (Y < 800 && X < 830) || (X > 1270 && Y < 950) ? 0.72 : 0.34,
    grown = cloud(X, Y, 38, 11) * 0.7 + cloud(X, Y, 12, 13) * 0.3;
  return grown < green
    ? tone(
        GRASS,
        cloud(X, Y, 46) * 0.55 + cloud(X, Y, 12, 2) * 0.36 + hash(X, Y) * 0.12 - (lane < 2 ? 0.3 : 0),
        X,
        Y,
      )
    : tone(DIRT, cloud(X, Y, 10, 5) * 0.5 + hash(X, Y) * 0.16 + 0.12, X, Y);
}

/** corrimão vermelho de uma ponte que vai da esquerda para a direita */
function railing(x: Ctx, X: number, w: number, Y: number): void {
  for (let i = 0; i < 5; i++) {
    const a = X + i * ((w - 7) / 4),
      up = floor(sin((i / 4) * Math.PI) * 4);
    form(x, a, Y - 16 - up, 7, 18, RED, (u, v) => cl(0.7 - u * 0.3 - v * 0.2, 0, 0.99));
    turned(x, a + 3.5, Y - 20 - up, 7, 5, ['#6e4a14', '#b07c24', '#ffe28a'], () => 0.9);
  }
  for (const d of [-13, -6])
    for (let i = 0; i < w; i++) {
      const up = floor(sin((i / w) * Math.PI) * 4);
      R(x, INK, X + i, Y + d - up - 1, 1, 5);
      R(x, RED[3]!, X + i, Y + d - up, 1, 1);
      R(x, RED[2]!, X + i, Y + d - up + 1, 1, 2);
    }
}

function* paintCity(): Generator<void, HTMLCanvasElement> {
  const { w, h } = CITY,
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
  /* capim, flores e pedrinhas fora dos caminhos */
  for (let i = 0; i < 15000; i++) {
    if (i % 400 === 0) yield;
    const X = floor(hash(i, 1) * w),
      Y = floor(420 + hash(i, 2) * (h - 480));
    if (ground(X, Y) === 'wall' || avenue(X, Y) < 5 || along(LANES, X, Y) < 6 || quay(X, Y) < 4) continue;
    if (burnt(X, Y) < 6) {
      R(x, i % 5 ? '#0e0a10' : '#7a2a1c', X, Y, 2, 1);
      continue;
    }
    if (pad(X, Y, 1080, 712, 98, 42, 12) < 4) continue;
    if (i % 6 === 0) pebble(x, X, Y, i, ['#3a2a22', '#80705e', '#aa9a82']);
    if (i % 3 === 0 && cloud(X, Y, 34, 17) > 0.45) tuft(x, X, Y, GRASS, i);
    R(x, GRASS[i % 3 ? 4 : 0]!, X, Y, 1, 3);
    R(x, GRASS[i % 3 ? 3 : 0]!, X + 2, Y + 1, 1, 2);
    if (i % 17) continue;
    const f = ['#efe6d0', '#c2a24e', '#8f8abc', '#c8646c'][floor(hash(i, 3) * 4)]!;
    R(x, f, X - 1, Y - 1, 3, 1);
    R(x, f, X, Y - 2, 1, 3);
  }
  for (const [, a, b] of SAKURA) {
    for (let i = 0; i < 90; i++) {
      const r = hash(i, a) ** 0.6 * 62,
        q = hash(i, b) * TAU,
        X = a + cos(q) * r,
        Y = b + sin(q) * r * 0.5;
      R(x, i % 3 ? '#d8a0a8' : '#9c5a6c', X, Y, 2, 1);
    }
    yield;
  }
  /* pedras em volta do lago e folhas de lótus */
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * TAU,
      X = POND.x + cos(a) * (POND.a + 4),
      Y = POND.y + sin(a) * (POND.b + 5);
    form(x, X - 7, Y - 6, 11 + floor(hash(i, 4) * 6), 9 + floor(hash(i, 5) * 4), STONE, (u, v) =>
      u ** 4 + (v * 2 - 1) ** 4 > 0.92 ? -1 : cl(0.8 - v * 0.5 - u * 0.12, 0, 0.99),
    );
  }
  yield;
  for (let i = 0; i < 13; i++) {
    const a = hash(i, 8) * TAU,
      r = 0.42 + hash(i, 9) * 0.36,
      X = POND.x + cos(a) * POND.a * r,
      Y = POND.y + 6 + sin(a) * POND.b * r;
    form(x, X - 7, Y - 3, 14, 7, ['#2a5438', '#46804c', '#7cb068'], (u, v) =>
      Math.hypot(u, v * 2 - 1) > 1 || (u > 0 && abs(v * 2 - 1) < u * 0.3) ? -1 : 0.9 - v * 0.5,
    );
    if (i % 3 === 0) turned(x, X, Y - 7, 7, 6, ['#c8648c', '#f4a8c0', '#ffe4ee'], (v) => 0.5 + v * 0.5);
  }
  yield;
  /* o castelo: árvores, muralha, torres e o portão */
  for (let i = 0; i < 12; i++) {
    const X = 90 + i * 145;
    if (abs(X - 880) < 230 || abs(X - 470) < 90 || abs(X - 1290) < 90) continue;
    x.drawImage(sakuraTree(i % 4), X - TREE.w / 2, 292 - TREE.h);
    yield;
  }
  rampart(x, 0, 700, 268, 34);
  yield;
  rampart(x, 1060, w, 268, 34);
  yield;
  turret(x, 470, 318);
  yield;
  turret(x, 1290, 318);
  yield;
  yield* keep(x, CASTLE.x, 326);
  castleGate(x, CASTLE.x, 346);
  yield;
  /* a ponte do castelo */
  R(x, 'rgba(10,20,34,.45)', CASTLE.x + 27, 352, 8, 54);
  for (let j = 0; j * 8 < 66; j++) wood(x, CASTLE.x - 27, 346 + j * 8, 54, 8, OAK, j);
  for (const a of [CASTLE.x - 31, CASTLE.x + 26])
    for (let j = 0; j < 4; j++) {
      form(x, a, 336 + j * 20, 6, 16, RED, (u, v) => cl(0.75 - u * 0.3 - v * 0.2, 0, 0.99));
      R(x, '#ffe28a', a + 1, 334 + j * 20, 4, 2);
      R(x, INK, a + 1, 350 + j * 20, 4, 6);
      R(x, RED[2]!, a + 2, 350 + j * 20, 2, 6);
    }
  /* as pontes do canal: tábuas e o corrimão de trás */
  for (const b of BRIDGES) {
    R(x, 'rgba(10,20,34,.45)', 1204, b + 24, 72, 9);
    for (let i = 0; i * 9 < 84; i++) wood(x, 1198 + i * 9, b - 24, 9, 48, OAK, i + b);
    rim(x, 1198, b - 24, 85, 48);
    railing(x, 1198, 85, b - 22);
    yield;
  }
  for (const p of PIERS) {
    R(x, 'rgba(10,20,34,.45)', 1590, p + 14, 82, 6);
    for (let i = 0; i * 9 < 90; i++) wood(x, 1580 + i * 9, p - 14, 9, 28, OAK, i + p);
    for (const a of [1604, 1636, 1662]) for (const s of [-18, 10]) wood(x, a, p + s, 5, 14, DARK, a);
  }
  yield;
  /* o carpete da musicista */
  form(x, CARPET.x, CARPET.y, CARPET.w, CARPET.h, RED, (u, v, i, j) =>
    abs(u) > 0.93 || abs(v * 2 - 1) > 0.84 ? 0.3 : cl(0.66 + ((i + j) % 8 < 1 ? 0.2 : 0) - v * 0.1, 0, 0.99),
  );
  /* o muro do sul, dos dois lados do portão */
  rampart(x, 0, 846, 1716, 44);
  rampart(x, 914, w, 1716, 44);
  for (const r of [...RISES].reverse()) paintRise(x, r);
  yield;
  /* a mata do lado de fora dos muros */
  for (let i = 0; i < 34; i++)
    for (const s of [2, w - 4]) {
      x.drawImage(cedar((i + (s > 9 ? 1 : 0)) % 3), s - 36, 420 + i * 40 - 126);
      if (i % 8 === 0) yield;
    }
  return yield* dress(c, { props: CITY_PROPS, blocks: RISES, seed: 17 });
}
let map: HTMLCanvasElement | undefined;
let painting: Generator<void, HTMLCanvasElement> | undefined;
export function stepCity(): boolean {
  if (!map) {
    const r = (painting ??= paintCity()).next();
    if (r.done) map = r.value;
  }
  return !!map;
}
export function cityMap(): HTMLCanvasElement {
  while (!stepCity());
  return map!;
}

/* ---------- o que fica em pé ---------- */
const at = (X: number, Y: number, w: number, h: number, paint: (x: Ctx) => void): VillageProp =>
  still(Y, [X - 10, Y - h, w + 24, h + 14], paint);
/** uma casa depois do fogo */
function wreck(h: (typeof RUINS)[number]): VillageProp {
  const whole = still(h.base, [h.X - 24, h.base - 146, h.w + 60, 162], (x) => house(x, h));
  let c: HTMLCanvasElement | undefined;
  return {
    base: h.base,
    area: whole.area,
    draw: (x) => x.drawImage((c ??= ruined(whole, 44, 0.42)), whole.area[0], whole.area[1]),
  };
}
const FIRES: [number, number, 0 | 1][] = [
  [1340, 1440, 1],
  [1404, 1452, 0],
  [1600, 1446, 0],
  [1664, 1438, 1],
  [1330, 1690, 0],
  [1398, 1684, 1],
  [1610, 1688, 1],
  [1536, 1500, 0],
];
const awning: Tones[] = [
  ['#27456a', '#3c6490', '#d8d0bc', '#f0e8d4'],
  ['#3c5e34', '#5a864a', '#d8d0bc', '#f0e8d4'],
  ['#7a1e1a', '#b43a2a', '#e8d8b4', '#fff0d0'],
];
const wares = [fish, greens, ramen];

export const CITY_PROPS: VillageProp[] = [
  ...SHOPS.map((s) => still(s.base, [s.X - 24, s.base - 184, s.w + 60, 200], (x) => machiya(x, s))),
  ...HOMES.map((h) => still(h.base, [h.X - 24, h.base - 146, h.w + 60, 162], (x) => house(x, h))),
  ...RUINS.map(wreck),
  still(HQ.base, [HQ.X - 24, HQ.base - 184, HQ.w + 60, 200], (x) => {
    machiya(x, { ...HQ, wall: 0, noren: '#3a1a34' });
    warCurtain(x, HQ.X + 6, HQ.base, 66);
    warCurtain(x, HQ.X + HQ.w - 72, HQ.base, 66);
  }),
  still(TEMPLE.base, [TEMPLE.X - 34, TEMPLE.base - 160, TEMPLE.w + 80, 180], (x) =>
    temple(x, TEMPLE.X, TEMPLE.base, TEMPLE.w),
  ),
  still(PAGODA.y, [PAGODA.x - 76, PAGODA.y - 246, 156, 264], (x) => pagoda(x, PAGODA.x, PAGODA.y)),
  ...KURAS.map(([X, base, w]) => still(base, [X - 18, base - 140, w + 46, 156], (x) => kura(x, X, base, w))),
  ...STANDS.map(([X, base, w], i) =>
    still(base, [X - 14, base - 118, w + 32, 130], (x) =>
      stand(x, X, base, w, awning[i]!, (a, b) => wares[i]!(x, a, b)),
    ),
  ),
  ...GRAVES.map(([X, Y]) => at(X - 12, Y, 24, 36, (x) => grave(x, X, Y))),
  still(PAVILION.y, [PAVILION.x - 60, PAVILION.y - 104, 122, 118], (x) =>
    pavilion(x, PAVILION.x, PAVILION.y),
  ),
  at(930, 674, 50, 74, (x) => spears(x, 930, 674, 5)),
  still(1030, [718, 954, 80, 82], (x) => parasol(x, 757, 1030)),
  still(1222, [956, 1200, 64, 30], (x) => bench(x, 964, 1222, 48)),
  still(1374, [1408, 1330, 70, 52], (x) => {
    /* barris no cais */
    for (const [a, b] of [
      [1430, 1366],
      [1448, 1368],
      [1440, 1374],
    ] as const) {
      shadow(x, a + 2, b, 10, 3);
      turned(x, a, b - 20, 17, 20, OAK, (v) => 0.86 + 0.14 * sin(v * 3.14));
      for (const j of [4, 14]) R(x, '#26232c', a - 8, b - 20 + j, 16, 2);
    }
  }),
  /* o corrimão da frente das pontes */
  ...BRIDGES.map((b) => still(b + 28, [1194, b + 2, 94, 32], (x) => railing(x, 1198, 85, b + 27))),
  /* o portão do sul */
  still(1748, [806, 1652, 150, 106], (x) => {
    for (const a of [838, 912]) {
      wood(x, a, 1690, 10, 58, RED, a);
      rim(x, a, 1690, 10, 58);
    }
    wood(x, 828, 1684, 104, 9, RED, 4);
    rim(x, 828, 1684, 104, 9);
    form(x, 818, 1664, 124, 21, TILE, (u, v, i) =>
      abs(u) > 0.84 + v * 0.16 ? -1 : cl(0.9 - v * 0.5 - (i % 6 > 4 ? 0.26 : 0), 0, 0.99),
    );
  }),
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
      sway(x, cedar(k % 3), X - 36, Y - 126, t, 1.4);
    },
  })),
  ...[1150, 1272, 1392].map((Y, i): VillageProp => ({
    base: Y + 6,
    area: [1690 - 60, Y - 100, 130, 116],
    draw: (x, t) => boat(x, 1700 + (i % 2) * 8, Y + Math.round(sin(t * 1.1 + i * 2) * 1.6)),
  })),
  nobori(968, 640, '#8a2f28', '#5e1c1b', 'blade'),
  nobori(1184, 666, '#8a2f28', '#5e1c1b', 'blade'),
  nobori(836, 420, '#34466e', '#212d4a', 'blade'),
  nobori(916, 420, '#34466e', '#212d4a', 'blade'),
  still(792, [1500, 770, 40, 30], (x) => x.drawImage(rock(1), 1502, 770)),
];

export const CITY_LIGHTS: Light[] = [
  ...LAMPS.map(([X, Y]): Light => [X, Y - 20, 62, 0.9]),
  ...SHOPS.map(({ X, base, w }): Light => [X + w / 2, base - 18, w * 0.62, 0.85]),
  ...HOMES.map(({ X, base, w }): Light => [X + w / 2, base - 14, w * 0.5, 0.7]),
  ...STANDS.map(([X, base, w]): Light => [X + w / 2, base - 40, 74, 0.9]),
  ...FIRES.map(([X, Y]): Light => [X, Y - 10, 74, 0.9]),
  [HQ.X + HQ.w / 2, HQ.base - 16, 120, 0.9],
  [TEMPLE.X + TEMPLE.w / 2, TEMPLE.base - 20, 110, 0.95],
  [PAGODA.x, PAGODA.y - 20, 70, 0.7],
  [CASTLE.x, 330, 110, 0.8],
];

/** no chão: o brilho da água, as carpas e as rachaduras acesas do bairro queimado */
export function cityFloor(x: Ctx, t: number, seen: (X: number, Y: number, r: number) => boolean): void {
  for (let i = 0; i < 260; i++) {
    let X: number, Y: number;
    if (i < 110) {
      Y = 420 + ((hash(i, 2) * 1330 + t * (9 + hash(i, 4) * 9)) % 1330);
      X = canal(Y) + (hash(i, 1) - 0.5) * 46;
      if (over(X, Y) || wet(X, Y - 14) <= 0) continue;
    } else if (i < 200) {
      X = (hash(i, 1) * 1760 + t * 7) % 1760;
      Y = 362 + hash(i, 2) * 38;
      if (over(X, Y)) continue;
    } else {
      X = 1604 + hash(i, 1) * 140;
      Y = 1090 + hash(i, 2) * 300;
      if (over(X, Y)) continue;
    }
    if (!seen(X, Y, 8)) continue;
    const a = sin(((t * 0.5 + hash(i, 3)) % 1) * Math.PI);
    ripple(x, X, Y, 5 + (i % 4) * 3, 0.5 * a);
  }
  if (seen(POND.x, POND.y, 130))
    for (let i = 0; i < 7; i++) {
      const s = i % 2 ? 1 : -1,
        a = t * 0.24 * s + i * 1.7,
        r = 0.34 + (i % 4) * 0.13,
        X = POND.x + cos(a) * POND.a * r,
        Y = POND.y + 6 + sin(a) * POND.b * r,
        q = Math.atan2(cos(a) * s * POND.b, -sin(a) * s * POND.a),
        c = i % 3 ? '#f0843c' : '#f6efe4';
      for (let k = 0; k < 11; k++) {
        const wag = sin(t * 5 + k * 0.6 + i) * (k / 11) * 2.4,
          w = k < 2 ? 3 : 5 - k * 0.4;
        R(
          x,
          k === 4 && i % 3 === 0 ? '#e0502c' : c,
          X - cos(q) * k - sin(q) * wag - w / 2,
          Y - sin(q) * k + cos(q) * wag - w / 4,
          w,
          w * 0.6,
        );
      }
    }
  for (const [X, Y, k] of [
    [1470, 1540, 0],
    [1550, 1610, 1],
    [1350, 1500, 2],
    [1650, 1500, 0],
  ] as const)
    if (seen(X, Y, 60)) scorch(x, X, Y, k, t);
  for (const [X, Y, size] of FIRES) if (seen(X, Y, 40)) blaze(x, X, Y, size, t);
}

/** lanternas, vapor do lámen, fumaça das casas e do bairro queimado; dusk: de 0, dia, a 1, noite */
export function cityAir(
  x: Ctx,
  t: number,
  dusk: number,
  seen: (X: number, Y: number, r: number) => boolean,
): void {
  const f = 0.03 * sin(t * 9);
  for (const [X, Y] of LAMPS)
    if (seen(X, Y, 40)) glow(x, X, Y - 30, 34, '255,170,84', 0.12 + dusk * 0.36 + f);
  for (const [X, Y] of FIRES) if (seen(X, Y, 60)) glow(x, X, Y - 12, 50, '255,110,48', 0.2 + dusk * 0.2 + f);
  for (const s of SHOPS)
    if (s.noren && seen(s.X + s.w / 2, s.base, 60))
      for (const a of [-26, 26])
        glow(x, s.X + s.w / 2 + a, s.base - 36, 26, '255,140,70', 0.12 + dusk * 0.3 + f);
  if (seen(708, 1160, 60))
    for (let i = 0; i < 9; i++) {
      const u = (t * 0.32 + i / 9) % 1;
      vapor(
        x,
        708 + (i % 4) * 6 + sin(u * 5 + i) * 5,
        1160 - u * 40,
        3 + u * 5,
        0.4 * sin(u * 3.14),
        i,
        '244,240,232',
      );
    }
  for (const [X, Y] of [
    [176, 762],
    [150, 1268],
    [560, 1268],
    [1000, 1268],
    [130, 1506],
  ] as const)
    if (seen(X, Y - 30, 60)) chimneySmoke(x, X, Y + 8, t + X, 0.9);
  for (const [X, Y] of [
    [1372, 1380],
    [1640, 1390],
    [1620, 1640],
  ] as const)
    if (seen(X, Y - 60, 120)) smoke(x, X, Y, t, 0.8);
}
