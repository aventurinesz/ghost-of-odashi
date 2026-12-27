import type { AreaId } from '../art/places';
import { ctxOf, mk, sheet, type Ctx } from '../art/util';
import { HALL_LAND, HALL_PROPS, hallMap } from './castle';
import { CITY_LAND, CITY_PROPS, SOUL_LAMPS, cityFloor, cityMap } from './city';
import { soulLamp } from './cityBits';
import { DEN, DEN_PROPS, denFire, denMap } from './den';
import { DOOR, FOOT, FOOT_PROPS, footMap, openDoor } from './foothill';
import { TOWN_LAND, TOWN_POSTS, TOWN_PROPS, townGate, townMap } from './forgetown';
import { GROVE, GROVE_PROPS, groveMap } from './grove';
import { MAP, PROPS, embers, floorLight, futon, garden, houseMap, quilt, type Prop } from './house';
import { ROOM, ROOM_PROPS, roomFire, roomMap } from './hut';
import { NOKORI_LAND, NOKORI_PROPS, nokoriMap } from './nokori';
import { PEAK_LAND, PEAK_PROPS, peakMap } from './peak';
import { PADDIES, paintCut, standing } from './rice';
import { RUINS_LAND, RUINS_PROPS, ruinsMap } from './ruins';
import { FIELD_LAND, FIELD_PROPS, fieldMap } from './sakuraField';
import { SPRINGS_LAND, SPRINGS_PROPS, springsFloor, springsMap } from './springs';
import { post } from './training';
import { POSTS, VILLAGE, VILLAGE_PROPS, villageFlow, villageMap } from './village';

/*
 * O ATLAS: cada lugar do jogo inteiro numa folha só, com chão, casas e árvores, para o minimapa e o mapa aberto.
 * É pintado aos poucos, na primeira vez em que se entra no lugar.
 */
interface Area {
  land: { w: number; h: number };
  map: () => HTMLCanvasElement;
  ground?: (x: Ctx) => void;
  props: () => Prop[];
  /** altura que vale a pena mostrar: abaixo das salas só há escuridão */
  tall?: number;
  /** lugares pequenos aparecem ampliados: os contornos são arredondados antes */
  small?: true;
}
const posts = (spots: readonly (readonly [number, number])[]): Prop[] =>
  spots.map(([X, Y]) => ({ base: Y, draw: (x) => post(x, X, Y, 0) }));
const uncut = new Set<number>();
const FLOOR = 252;

const AREAS: Record<AreaId, Area> = {
  home: {
    land: MAP,
    map: houseMap,
    ground: (x) => {
      garden(x, 0);
      floorLight(x, 0);
      embers(x, 0);
      futon(x);
      quilt(x, true, 0);
    },
    props: () => [...PROPS],
    small: true,
  },
  village: {
    land: VILLAGE,
    map: villageMap,
    ground: (x) => {
      villageFlow(x, 0, 0, VILLAGE.h);
      PADDIES.forEach((_, n) => paintCut(x, n, uncut));
    },
    props: () => [...VILLAGE_PROPS, ...posts(POSTS), ...PADDIES.flatMap((_, n) => standing(n, uncut))],
  },
  grove: { land: GROVE, map: groveMap, props: () => [...GROVE_PROPS] },
  foot: {
    land: FOOT,
    map: footMap,
    props: () => [...FOOT_PROPS, { base: DOOR.y - 3, draw: (x) => openDoor(x, 0) }],
  },
  room: {
    land: ROOM,
    map: roomMap,
    ground: (x) => roomFire(x, 0),
    props: () => [...ROOM_PROPS],
    tall: FLOOR,
    small: true,
  },
  smiths: {
    land: TOWN_LAND,
    map: townMap,
    props: () => [...TOWN_PROPS, townGate(true), ...posts(TOWN_POSTS)],
  },
  den: {
    land: DEN,
    map: denMap,
    ground: (x) => denFire(x, 0),
    props: () => [...DEN_PROPS],
    tall: FLOOR,
    small: true,
  },
  peak: { land: PEAK_LAND, map: peakMap, props: () => [...PEAK_PROPS] },
  ruins: { land: RUINS_LAND, map: ruinsMap, props: () => [...RUINS_PROPS] },
  city: {
    land: CITY_LAND,
    map: cityMap,
    ground: (x) => cityFloor(x, 0, () => true),
    props: () => [
      ...CITY_PROPS,
      ...SOUL_LAMPS.map(([X, Y]): Prop => ({ base: Y, draw: (x) => soulLamp(x, X, Y, 0, false) })),
    ],
  },
  castle: { land: HALL_LAND, map: hallMap, props: () => [...HALL_PROPS], small: true },
  springs: {
    land: SPRINGS_LAND,
    map: springsMap,
    ground: (x) => springsFloor(x, 0, () => true),
    props: () => [...SPRINGS_PROPS],
  },
  nokori: { land: NOKORI_LAND, map: nokoriMap, props: () => [...NOKORI_PROPS] },
  field: { land: FIELD_LAND, map: fieldMap, props: () => [...FIELD_PROPS] },
};
const IDS = Object.keys(AREAS) as AreaId[];
export const areaOf = (land: object | undefined): AreaId | undefined =>
  IDS.find((id) => AREAS[id].land === land);
export const landOf = (id: AreaId): { w: number; h: number } => {
  const { land, tall } = AREAS[id];
  return { w: land.w, h: tall ?? land.h };
};
/** é dentro de uma casa? */
export const indoors = (id: AreaId): boolean => !!AREAS[id].small;

/** dobra o tamanho sem deixar escadinhas: cada canto segue a cor dos vizinhos que concordam */
function smooth(from: HTMLCanvasElement): HTMLCanvasElement {
  const { width: w, height: h } = from,
    copy = sheet(w, h);
  ctxOf(copy).drawImage(from, 0, 0);
  const a = new Uint32Array(ctxOf(copy).getImageData(0, 0, w, h).data.buffer),
    out = new ImageData(w * 2, h * 2),
    b = new Uint32Array(out.data.buffer);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x,
        c = a[i]!,
        up = y ? a[i - w]! : c,
        down = y < h - 1 ? a[i + w]! : c,
        left = x ? a[i - 1]! : c,
        right = x < w - 1 ? a[i + 1]! : c,
        o = y * 2 * w * 2 + x * 2,
        turns = up !== down && left !== right;
      b[o] = turns && left === up ? left : c;
      b[o + 1] = turns && up === right ? right : c;
      b[o + w * 2] = turns && left === down ? left : c;
      b[o + w * 2 + 1] = turns && down === right ? right : c;
    }
  const big = mk(w * 2, h * 2);
  ctxOf(big).putImageData(out, 0, 0);
  return big;
}

function* paint({ land, map, ground, props, tall, small }: Area): Generator<void, HTMLCanvasElement> {
  const c = mk(land.w, tall ?? land.h),
    x = ctxOf(c);
  x.imageSmoothingEnabled = false;
  x.drawImage(map(), 0, 0);
  yield;
  ground?.(x);
  yield;
  for (const p of props().sort((a, b) => a.base - b.base)) {
    p.draw(x, 0);
    yield;
  }
  if (small) return smooth(smooth(c));
  /* áreas pequenas passam do tamanho real no mapa aberto */
  return land.w < 1100 ? smooth(c) : c;
}

const done = new Map<AreaId, HTMLCanvasElement>();
const jobs = new Map<AreaId, Generator<void, HTMLCanvasElement>>();
/** a folha de um lugar, ou undefined enquanto não fica pronta; trabalha nela por alguns milésimos de segundo */
export function chart(id: AreaId, ms = 3): HTMLCanvasElement | undefined {
  const known = done.get(id);
  if (known) return known;
  let job = jobs.get(id);
  if (!job) jobs.set(id, (job = paint(AREAS[id])));
  const end = performance.now() + ms;
  do {
    const step = job.next();
    if (step.done) {
      done.set(id, step.value);
      jobs.delete(id);
      return step.value;
    }
  } while (performance.now() < end);
  return undefined;
}
