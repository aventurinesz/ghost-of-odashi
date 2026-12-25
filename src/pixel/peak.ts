import type { Land, Rise } from '../game/terrain';
import { abs, cl, cos, floor, hash, sin, type Ctx } from '../art/util';
import { DARK, INK, OAK, R, cloud, form, glow, rim, shadow, tone, wood } from './draw';
import { lantern } from './dream';
import { CLIFF, SNOW, crag } from './foothill';
import { oreCart } from './forgetown';
import { along, nobori, pad, paintLand, plantWoods, type Way } from './highland';
import type { Box } from './house';
import { bank, dress } from './land';
import type { Light } from './night';
import { still, type VillageProp } from './village';

/*
 * A MONTANHA DOS CAÇADORES: três platôs separados por fendas. Embaixo, a clareira por onde se entra; no
 * meio, a trilha dos javalis, com a mina do outro lado de uma fenda larga; no alto, a trilha de cima.
 */
export const PEAK = { w: 900, h: 1250 };
export const PEAK_START = { x: 450, y: 1196 };
/** quem passa daqui para baixo volta para a vila */
export const PEAK_BACK = 1230;
/** o pátio da mina, onde as criaturas saem do chão */
export const MINE = { x: 792, y: 800 };

export const low = (X: number): number => 182 + (cloud(X, 4, 46) - 0.5) * 40 + (cloud(X, 8, 13) - 0.5) * 10;
const ISLETS: [number, number, number][] = [
  [384, 594, 21],
  [456, 542, 21],
  [60, 420, 23],
  [82, 838, 23],
];
function ground(x: number, y: number): 'land' | 'gap' | 'wall' {
  if (y < low(x)) return 'wall';
  const rag = (cloud(x, y, 22, 6) - 0.5) * 20;
  if (y > 966)
    return pad(x, y, 450, 1060, 218, 116) + rag < 0 || (y > 1100 && abs(x - 450) + rag * 0.4 < 42)
      ? 'land'
      : 'gap';
  if (y < 930 && y > 632 && pad(x, y, 400, 790, 256, 160) + rag < 0) return 'land';
  if (pad(x, y, 792, 772, 78, 116, 50) + rag * 0.6 < 0) return 'land';
  if (y < 482 && pad(x, y, 430, 320, 306, 176) + rag < 0) return 'land';
  return ISLETS.some(([a, b, r]) => Math.hypot(x - a, (y - b) * 1.1) < r) ? 'land' : 'gap';
}
const RISES: Rise[] = [
  { x: 176, y: 676, w: 62, h: 28, high: 22, lv: 2 },
  { x: 172, y: 704, w: 92, h: 30, high: 20, lv: 1 },
  { x: 596, y: 1010, w: 50, h: 26, high: 40, lv: 2 },
  { x: 600, y: 226, w: 62, h: 28, high: 40, lv: 2 },
];
export const PEAK_LAND: Land = { ...PEAK, ground, rises: RISES };

export const HERBS: [number, number][] = [
  [204, 694],
  [632, 246],
  [60, 424],
];
export const PEAK_HAMMERS: [number, number][] = [
  [620, 1028],
  [82, 842],
];
/** onde os javalis pastam: nos três platôs */
export const BOAR_SPOTS: [number, number][] = [
  [340, 1050],
  [540, 1096],
  [300, 822],
  [470, 734],
  [548, 846],
  [250, 340],
  [420, 290],
  [540, 390],
  [350, 420],
];

const WAYS: Way[] = [
  [450, 1260, 450, 1060, 13],
  [450, 1060, 430, 960, 13],
  [430, 930, 400, 800, 13],
  [400, 800, 384, 628, 12],
  [400, 800, 660, 780, 12],
  [712, 780, 800, 790, 13],
  [456, 486, 430, 340, 12],
];
export const road = (x: number, y: number): number => along(WAYS, x, y);

function* paint(): Generator<void, HTMLCanvasElement> {
  const c = yield* paintLand({ land: PEAK_LAND, low, road, stair: { x: -99, half: 0 } });
  return yield* dress(c, {
    props: PEAK_PROPS,
    blocks: RISES,
    takes: (X, Y) => ground(X, Y) !== 'gap',
    dark: 0.42,
    macro: 0.13,
    seed: 11,
  });
}
let map: HTMLCanvasElement | undefined;
let painting: Generator<void, HTMLCanvasElement> | undefined;
export function stepPeak(): boolean {
  if (!map) {
    const r = (painting ??= paint()).next();
    if (r.done) map = r.value;
  }
  return !!map;
}
export function peakMap(): HTMLCanvasElement {
  while (!stepPeak());
  return map!;
}

/** a boca da mina: um morro de pedra com a entrada escorada em madeira */
function mine(x: Ctx): void {
  const X = MINE.x,
    base = 734;
  shadow(x, X + 4, base, 66, 9, 0.4);
  for (let j = 0; j < 92; j++) {
    const v = j / 92,
      half = 60 * Math.sqrt(1 - (1 - v) ** 2.2) + cloud(j, 3, 9) * 9 - 4;
    for (let i = -floor(half); i < half; i++) {
      const a = X + i,
        b = base - 92 + j,
        snow = j < 20 + cloud(a, 5, 13) * 26 - abs(i) * 0.2;
      R(
        x,
        abs(i) > half - 1.5
          ? INK
          : snow
            ? tone(SNOW, 0.9 - v * 0.6 - i * 0.004, a, b)
            : tone(CLIFF, cl(0.56 + (crag(a + 3, b + 3) - crag(a, b)) * 1.5 - v * 0.12, 0, 0.95), a, b),
        a,
        b,
        1,
        1,
      );
    }
  }
  R(x, '#07060a', X - 21, base - 46, 42, 46);
  for (let j = 0; j < 46; j++)
    R(x, `rgba(255,150,70,${(0.12 * (j / 46)).toFixed(2)})`, X - 21, base - 46 + j, 42, 1);
  for (const s of [-27, 20]) {
    wood(x, X + s, base - 50, 7, 50, OAK, s + 40);
    rim(x, X + s, base - 50, 7, 50);
  }
  wood(x, X - 32, base - 57, 64, 9, OAK, 4);
  rim(x, X - 32, base - 57, 64, 9);
  R(x, '#f2f6f9', X - 30, base - 59, 58, 3);
  /* trilhos que saem do escuro */
  for (let i = 0; i < 7; i++) wood(x, X - 12, base - 4 + i * 8, 24, 3, DARK, i);
  for (const s of [-8, 6]) {
    R(x, INK, X + s, base - 8, 3, 58);
    R(x, '#8d8d9c', X + s, base - 8, 1, 58);
  }
}

export const PEAK_SOLID: Box[] = [
  { x: MINE.x - 62, y: 660, w: 124, h: 74 },
  { x: 826, y: 762, w: 38, h: 12 },
  { x: 407, y: 1172, w: 18, h: 8 },
  { x: 475, y: 1172, w: 18, h: 8 },
];
const WOODS = plantWoods({
  land: PEAK_LAND,
  road,
  low,
  seed: 37,
  thick: 0.62,
  keep: [
    { x: 160, y: 640, w: 120, h: 130 },
    { x: 580, y: 980, w: 90, h: 120 },
    { x: 580, y: 200, w: 110, h: 130 },
    { x: 700, y: 620, w: 190, h: 270 },
    { x: 360, y: 1130, w: 180, h: 120 },
    { x: 330, y: 500, w: 190, h: 200 },
    { x: 360, y: 880, w: 150, h: 120 },
    ...ISLETS.map(([a, b, r]) => ({ x: a - r, y: b - r, w: r * 2, h: r * 2 })),
    ...BOAR_SPOTS.map(([a, b]) => ({ x: a - 24, y: b - 20, w: 48, h: 34 })),
  ],
});
PEAK_SOLID.push(...WOODS.solid);

export const PEAK_PROPS: VillageProp[] = [
  still(734, [MINE.x - 76, 636, 156, 156], mine),
  still(774, [818, 726, 60, 60], (x) => oreCart(x, 826, 774)),
  ...(
    [
      [416, 1180],
      [484, 1180],
    ] as const
  ).map(([X, Y]) => still(Y, [X - 18, Y - 52, 42, 58], (x, f) => lantern(x, X, Y, f / 7), 3)),
  nobori(394, 1190, '#2f5a48', '#1d3a30', 'blade'),
  nobori(502, 1190, '#2f5a48', '#1d3a30', 'blade'),
  /* marcas de garras e ossos, para avisar que ali se caça */
  still(520, [430, 500, 60, 30], (x) => {
    for (let i = 0; i < 4; i++) R(x, '#e4ddca', 444 + i * 5, 516 - (i % 2) * 2, 4, 2);
  }),
  {
    /* fogo da tocha na entrada da mina */
    base: 736,
    area: [MINE.x - 44, 660, 20, 80],
    draw: (x, t) => {
      wood(x, MINE.x - 38, 690, 3, 44, OAK, 5);
      form(x, MINE.x - 41, 676 + sin(t * 11), 9, 15, ['#c8401c', '#f5862c', '#ffc95c', '#fff3b8'], (u, v) =>
        abs(u) > sin(v * 2.6) ? -1 : cl(v * 0.9 - abs(u) * 0.2 + 0.05 * sin(t * 9 + v * 6), 0, 0.99),
      );
    },
  },
  ...WOODS.props,
];
export const PEAK_LIGHTS: Light[] = [
  [416, 1160, 58, 0.85],
  [484, 1160, 58, 0.85],
  [MINE.x - 37, 682, 84, 0.95],
];
export function peakAir(x: Ctx, t: number): void {
  glow(x, MINE.x - 37, 684, 44, '255,150,70', 0.42 + 0.05 * sin(t * 9));
  /* nuvens baixas roçando o alto da montanha */
  for (let i = 0; i < 9; i++) {
    const X = ((hash(i, 1) * 1200 + t * (7 + i)) % 1200) - 200,
      Y = 30 + i * 24 + sin(t * 0.2 + i) * 5,
      w = 140 + hash(i, 2) * 130;
    bank(x, X + w / 2, Y, w * 1.5, 40, 0.32 - i * 0.02);
  }
  for (let i = 0; i < 3; i++) {
    /* uma águia dando voltas */
    if (i) break;
    const a = t * 0.35,
      X = 470 + cos(a) * 170,
      Y = 380 + sin(a) * 80,
      up = sin(t * 5) > 0.4 ? -2 : 1;
    shadow(x, X, Y + 120, 9, 3, 0.16);
    R(x, '#2a1e1a', X - 2, Y, 5, 3);
    for (const s of [-1, 1]) {
      R(x, '#3e2c22', X + s * 5 - 2, Y + (up > 0 ? 0 : -1), 5, 2);
      R(x, '#2a1e1a', X + s * 10 - 2, Y + up, 5, 2);
    }
    R(x, '#efe8da', X - 1, Y - 1, 2, 2);
  }
}
