import type { AreaId } from '../art/places';
import {
  BRIDGES,
  CASTLE,
  CITY,
  CITY_PROPS,
  GRAVES,
  HOMES,
  HQ,
  KURAS,
  LANES,
  PAGODA,
  PAVILION,
  PIERS,
  PLAZA as SQUARE,
  RUINS,
  SHOPS,
  STANDS,
  TEMPLE,
  avenue,
  burnt,
  over,
  quay,
  wet,
} from './city';
import { FIELD, FOOT, FOOT_PROPS, HUT, STAIR, edge as footEdge, wall } from './foothill';
import {
  BRIDGE as TOWN_BRIDGE,
  CAMPFIRE,
  DEN,
  FORGE,
  GATE,
  HEAL,
  TOWN,
  TOWN_LAND,
  TOWN_POSTS,
  TOWN_PROPS,
  low as townLow,
  road as townRoad,
} from './forgetown';
import { FOREST, GROVE, GROVE_PROPS, edge as groveEdge } from './grove';
import { along } from './highland';
import { MINE, PEAK, PEAK_LAND, PEAK_PROPS, low as peakLow, road as peakRoad } from './peak';
import { PADDIES } from './rice';
import {
  BRIDGE,
  CEDARS,
  POSTS,
  SAKURA,
  VILLAGE,
  VILLAGE_PROPS,
  river,
  toRoad,
  type VillageProp,
} from './village';

/* AS PLANTAS: o que há em cada ponto de uma área, para desenhar o mapa antigo. */
export const SOIL = {
  land: 0,
  water: 1,
  road: 2,
  pave: 3,
  gap: 4,
  cliff: 5,
  field: 6,
  ash: 7,
  wood: 8,
} as const;

export type MarkKind =
  | 'thatch'
  | 'tile'
  | 'shop'
  | 'store'
  | 'forge'
  | 'castle'
  | 'temple'
  | 'pagoda'
  | 'shrine'
  | 'torii'
  | 'well'
  | 'stall'
  | 'ruin'
  | 'gate'
  | 'mine'
  | 'grave'
  | 'boat'
  | 'posts'
  | 'fire'
  | 'fence'
  | 'pavilion'
  | 'bridge'
  | 'crossing'
  | 'stairs'
  | 'pine'
  | 'sakura'
  | 'bush'
  | 'rock';
/** [desenho, meio, pé, largura, altura] */
export type Mark = readonly [MarkKind, number, number, number, number?];
export interface Plan {
  w: number;
  h: number;
  snow: boolean;
  soil: (x: number, y: number) => number;
  marks: () => Mark[];
  /** até onde descem as montanhas do norte */
  ridge?: (x: number) => number;
}

/** as plantas e pedras de uma área, reconhecidas pelo tamanho do desenho */
const nature = (props: readonly VillageProp[]): Mark[] =>
  props.flatMap(({ base, area: [X, , w, h] }): Mark[] => {
    if (w === 84 && h >= 140) return [['pine', X + 40, base, 50]];
    if (w === 128) return [['sakura', X + 64, base, 92]];
    if (w === 42 && h === 32) return [['bush', X + 20, base, 28]];
    if (w === 50 && h === 40) return [['rock', X + 24, base, 30]];
    return [];
  });
const built = (kind: MarkKind, list: readonly { X: number; base: number; w: number }[]): Mark[] =>
  list.map(({ X, base, w }) => [kind, X + w / 2, base, w]);
const inside = (x: number, y: number, b: { x: number; y: number; w: number; h: number }, m = 0): boolean =>
  x > b.x - m && x < b.x + b.w + m && y > b.y - m && y < b.y + b.h + m;
const highland =
  (land: typeof TOWN_LAND, road: (x: number, y: number) => number, low: (x: number) => number) =>
  (x: number, y: number) => {
    const g = land.ground(x, y);
    /* logo abaixo do paredão, a beirada é cheia de falhas miúdas */
    if (g === 'wall' || (g === 'gap' && y < low(x) + 16)) return SOIL.cliff;
    return g === 'gap' ? SOIL.gap : road(x, y) < 0 ? SOIL.road : SOIL.land;
  };

export const PLANS: Partial<Record<AreaId, Plan>> = {
  village: {
    ...VILLAGE,
    snow: false,
    soil: (x, y) => {
      if (Math.abs(x - river(y)) < 32) return SOIL.water;
      if (y < 104 || x < 44 || x > VILLAGE.w - 34) return SOIL.wood;
      if (Math.hypot(x - 636, (y - 512) * 1.15) < 96) return SOIL.pave;
      if (PADDIES.some((p) => inside(x, y, p, 6))) return SOIL.field;
      return toRoad(x, y) < 0 ? SOIL.road : SOIL.land;
    },
    marks: () => {
      const wild: Mark[] = [];
      for (let i = 0; i * 42 < VILLAGE.w + 42; i++)
        for (const [dx, y] of [
          [0, 78],
          [21, 108],
        ] as const)
          if (Math.abs(i * 42 + dx - river(y)) > 48) wild.push(['pine', i * 42 + dx, y + (i % 3) * 4, 50]);
      for (let y = 140; y < VILLAGE.h + 30; y += 42)
        wild.push(['pine', 16 + (y % 5) * 3, y, 50], ['pine', VILLAGE.w - 16, y + 9, 50]);
      return [
        ...wild,
        ['thatch', 218, 283, 180],
        ['tile', 512, 268, 150],
        ['shop', 816, 280, 196],
        ['thatch', 203, 659, 156],
        ['tile', 885, 915, 160],
        ['shrine', 1248, 251, 68],
        ['torii', 1248, 378, 92],
        ['well', 636, 514, 62],
        ['stall', 810, 707, 112],
        ['bridge', BRIDGE.x + BRIDGE.w / 2, BRIDGE.y + BRIDGE.h, BRIDGE.w, BRIDGE.h],
        ['fence', 545, 960, 1010],
        ['fence', 1236, 960, 200],
        ['gate', 636, 962, 84],
        ...POSTS.map(([x, y]): Mark => ['posts', x, y, 16]),
        ...CEDARS.map(([x, y]): Mark => ['pine', x, y, 50]),
        ...SAKURA.map(([, x, y]): Mark => ['sakura', x, y, 92]),
        ...nature(VILLAGE_PROPS).filter(([kind]) => kind === 'bush'),
      ];
    },
  },
  grove: {
    ...GROVE,
    snow: false,
    soil: (x, y) => {
      const d = groveEdge(x, y);
      return d < 0 ? SOIL.road : d > 46 ? SOIL.wood : SOIL.land;
    },
    marks: () => [
      ...FOREST.map(([x, y]): Mark => ['pine', x, y, 50]),
      ...nature(GROVE_PROPS).filter(([kind]) => kind !== 'pine'),
    ],
  },
  foot: {
    ...FOOT,
    snow: false,
    ridge: wall,
    soil: (x, y) => {
      if (y < wall(x)) return Math.abs(x - STAIR) < 15 ? SOIL.pave : SOIL.cliff;
      if (inside(x, y, FIELD, 4)) return SOIL.field;
      return footEdge(x, y) < 0 ? SOIL.road : SOIL.land;
    },
    marks: () => [
      ['stairs', STAIR, 214, 30, 200],
      ...built('thatch', [HUT]),
      ['posts', 380, 506, 16],
      ...nature(FOOT_PROPS),
    ],
  },
  smiths: {
    ...TOWN,
    snow: true,
    ridge: townLow,
    soil: highland(TOWN_LAND, townRoad, townLow),
    marks: () => [
      ['stairs', GATE.x, 212, 30, 190],
      ['gate', GATE.x, GATE.y, 84],
      ...built('forge', [FORGE]),
      ...built('thatch', [DEN, { X: 320, base: 804, w: 116 }]),
      ...built('tile', [HEAL, { X: 558, base: 850, w: 130 }]),
      ['stall', 352, 552, 104],
      ['rock', 470, 566, 60],
      [
        'crossing',
        TOWN_BRIDGE.x + TOWN_BRIDGE.w / 2,
        TOWN_BRIDGE.y + TOWN_BRIDGE.h,
        TOWN_BRIDGE.w,
        TOWN_BRIDGE.h,
      ],
      ['fire', CAMPFIRE.x, CAMPFIRE.y, 36],
      ['torii', 480, 876, 92],
      ['rock', 166, 314, 62],
      ['rock', 812, 278, 52],
      ...TOWN_POSTS.map(([x, y]): Mark => ['posts', x, y, 16]),
      ...nature(TOWN_PROPS),
    ],
  },
  peak: {
    ...PEAK,
    snow: true,
    ridge: peakLow,
    soil: highland(PEAK_LAND, peakRoad, peakLow),
    marks: () => [
      ['mine', MINE.x, 734, 116],
      ['rock', 218, 734, 88],
      ['rock', 621, 1036, 54],
      ['rock', 631, 254, 62],
      ...nature(PEAK_PROPS),
    ],
  },
  city: {
    ...CITY,
    snow: false,
    soil: (x, y) => {
      if (over(x, y)) return SOIL.pave;
      if (y < 300) return SOIL.land;
      if (y < 344) return SOIL.pave;
      if (wet(x, y) > 0) return SOIL.water;
      if (x < 56 || x > 1704) return SOIL.wood;
      if (avenue(x, y) < 0 || quay(x, y) < 0) return SOIL.pave;
      if (burnt(x, y) < 0) return SOIL.ash;
      return along(LANES, x, y) < 0 ? SOIL.road : SOIL.land;
    },
    marks: () => [
      ...Array.from({ length: 34 }, (_, i): Mark => ['pine', 26 + i * 52, 118 + (i % 3) * 22, 50]).filter(
        ([, x]) => Math.abs(x - CASTLE.x) > 300,
      ),
      ...Array.from({ length: 30 }, (_, i): Mark[] => [
        ['pine', 22, 430 + i * 46, 46],
        /* o mar entra por aqui */
        ...(Math.abs(430 + i * 46 - 1250) < 200 ? [] : [['pine', 1738, 430 + i * 46, 46] as const]),
      ]).flat(),
      ['castle', CASTLE.x, 330, 330],
      ['crossing', CASTLE.x, 410, 50, 68],
      ...built('shop', [...SHOPS, HQ]),
      ...HOMES.map(({ X, base, w, thatch }): Mark => [thatch ? 'thatch' : 'tile', X + w / 2, base, w]),
      ...built('ruin', RUINS),
      ...built('temple', [TEMPLE]),
      ['pagoda', PAGODA.x, PAGODA.y, 116],
      ...KURAS.map(([X, base, w]): Mark => ['store', X + w / 2, base, w]),
      ...STANDS.map(([X, base, w]): Mark => ['stall', X + w / 2, base, w]),
      ...GRAVES.map(([x, y]): Mark => ['grave', x, y, 22]),
      ['pavilion', PAVILION.x, PAVILION.y, 88],
      ...BRIDGES.map((b): Mark => ['bridge', 1240, b + 23, 88, 46]),
      ...PIERS.map((p): Mark => ['bridge', 1626, p + 14, 92, 26]),
      ...[1156, 1278, 1398].map((y): Mark => ['boat', 1696, y, 86]),
      ['well', SQUARE.x, SQUARE.y + 6, 10],
      ['gate', 880, 1748, 124],
      ...nature(CITY_PROPS),
    ],
  },
};
