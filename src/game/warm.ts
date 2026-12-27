import { ctxOf, mk, type Ctx } from '../art/util';
import { sakuraTree } from '../pixel/draw';
import { PROPS, houseMap } from '../pixel/house';
import { sittings } from '../pixel/portrait';
import { breed } from '../pixel/beasts';
import { forgeOverlord } from '../pixel/overlord';
import { litter } from '../pixel/boar';
import { HALL_PROPS, stepHall } from '../pixel/castle';
import { CITY_PROPS, stepCity } from '../pixel/city';
import { FIELD_PROPS, stepField, stepMeadow } from '../pixel/sakuraField';
import { SPRINGS_PROPS, stepSprings } from '../pixel/springs';
import { stirAbyss } from '../pixel/abyss';
import { NOKORI_PROPS, gatherPieces, stepNokori, stepSky } from '../pixel/nokori';
import { DEN_PROPS, stepDen } from '../pixel/den';
import { TOWN_PROPS, stepTown, townGate } from '../pixel/forgetown';
import { PEAK_PROPS, stepPeak } from '../pixel/peak';
import { FOOT_PROPS, stepFoot } from '../pixel/foothill';
import { RUINS_PROPS, stepRuins } from '../pixel/ruins';
import { ROOM_PROPS, stepRoom } from '../pixel/hut';
import { GROVE_PROPS, stepGrove } from '../pixel/grove';
import { summon } from '../pixel/matsumai';
import { kindle } from '../pixel/ruin';
import { ashes } from '../pixel/wrecks';
import { VILLAGE_PROPS, stepMap } from '../pixel/village';
import { weave } from '../pixel/land';
import type { Save } from '../state/save';

/*
 * PINTURA ADIANTADA: cada lugar do jogo demora alguns segundos para ser desenhado.
 * Isso é feito aos poucos, um pedacinho por quadro, desde a primeira tela, para o jogo não travar.
 * O lugar em que o jogo salvo parou é pintado primeiro; os outros ficam prontos durante a partida.
 */
type Place = Save['place'];
const x = ctxOf(mk(1, 1));
function* each(props: readonly { draw: (x: Ctx, t: number) => void }[]): Generator<void> {
  for (const p of props) {
    p.draw(x, 0);
    yield;
  }
}
function* until(step: () => boolean): Generator<void> {
  while (!step()) yield;
}

const PLACES: Record<Place, () => Generator<void>> = {
  *home() {
    for (let i = 0; i < 4; i++) {
      sakuraTree(i);
      yield;
    }
    houseMap();
    yield;
    yield* each(PROPS);
  },
  *village() {
    yield* until(stepMap);
    yield* each(VILLAGE_PROPS);
    yield* breed();
    yield* forgeOverlord([1]);
    yield* kindle();
    yield* ashes();
  },
  *grove() {
    yield* until(stepGrove);
    yield* summon();
    yield* each(GROVE_PROPS.slice(-60));
  },
  *foot() {
    yield* until(stepFoot);
    yield* each(FOOT_PROPS);
    yield* until(stepRoom);
    yield* each(ROOM_PROPS);
  },
  *smiths() {
    yield* until(stepTown);
    yield* each([...TOWN_PROPS, townGate(false), townGate(true)]);
    yield* until(stepDen);
    yield* each(DEN_PROPS);
  },
  *peak() {
    yield* litter();
    yield* breed();
    yield* until(stepPeak);
    yield* each(PEAK_PROPS);
  },
  *ruins() {
    yield* until(stepMap);
    yield* until(stepRuins);
    yield* each(RUINS_PROPS);
  },
  *city() {
    yield* until(stepCity);
    yield* each(CITY_PROPS);
    yield* breed();
    yield* forgeOverlord();
    yield* kindle();
  },
  *castle() {
    yield* until(stepHall);
    yield* each(HALL_PROPS);
  },
  *field() {
    yield* until(stepField);
    yield* each(FIELD_PROPS);
    yield* summon();
    yield* summon(true);
    yield* until(stepMeadow);
  },
  *springs() {
    yield* until(stepSprings);
    yield* each(SPRINGS_PROPS);
    yield* stirAbyss();
    yield* breed();
  },
  *nokori() {
    yield* until(stepNokori);
    yield* until(stepSky);
    yield* gatherPieces();
    yield* each(NOKORI_PROPS);
  },
};
const ORDER = Object.keys(PLACES) as Place[];
const ready = new Set<Place>();
function* places(list: Place[]): Generator<void> {
  for (const p of list) {
    if (ready.has(p)) continue;
    yield* PLACES[p]();
    ready.add(p);
  }
}
/** o lugar pedido, os retratos, os lugares que vêm depois na história e, por fim, os que já passaram */
function* everything(first: Place): Generator<void> {
  const i = ORDER.indexOf(first);
  yield* weave();
  yield* places([first]);
  yield* sittings();
  yield* places([...ORDER.slice(i + 1), ...ORDER.slice(0, i)]);
}

let target: Place = 'home';
let job = everything(target);
let done = false;

/** muda o lugar que fica pronto primeiro; o que já foi pintado não se pinta outra vez */
export function warmFirst(place: Place): void {
  if (place === target) return;
  target = place;
  if (ready.has(place)) return;
  job = everything(place);
  done = false;
}
/** trabalha por alguns milésimos de segundo; true quando o lugar pedido já está pronto */
export function warm(ms: number): boolean {
  const end = performance.now() + ms;
  while (!done && performance.now() < end) done = job.next().done === true;
  return ready.has(target);
}
