import { HUNTS } from '../art/cityScript';
import { ROUNDS } from '../art/goals';
import type { AreaId } from '../art/places';
import { HALL_DOOR, HALL_SEAT } from '../pixel/castle';
import { CASTLE, HAUNTS, SOUL_LAMPS, THORNS } from '../pixel/city';
import { DEN_BED, DEN_EXIT } from '../pixel/den';
import { DOOR, END as FOOT_END } from '../pixel/foothill';
import {
  CAT_SPOT,
  DEN_DOOR,
  FALL_SPOT,
  GATE,
  SMITH_ANVIL,
  TOWN_ARCH,
  TOWN_FOLK,
  TOWN_POSTS,
} from '../pixel/forgetown';
import { END as GROVE_END, trail } from '../pixel/grove';
import { STOVE } from '../pixel/house';
import { MINE, PEAK_START } from '../pixel/peak';
import { NOKORI_START, RELICS } from '../pixel/nokori';
import { TRACES } from '../pixel/ruins';
import { SHRINE } from '../pixel/sakuraField';
import { ARENA, PORCH, SEATS, SPRINGS_DEN, SPRINGS_START } from '../pixel/springs';
import { HOME_DOOR, POSTS } from '../pixel/village';
import { NOKORI_CAMP, game, relicsLeft, tracesLeft, type GameState } from '../state/game';
import type { Dot } from '../state/radar';
import { TASK_IDS, tasks, type TaskId } from '../state/tasks';

/* A BÚSSOLA: onde fica, no mapa, o que as missões pedem agora. */
const at = (x: number, y: number): Dot => ({ x, y });
const spots = (list: readonly (readonly [number, number])[]): Dot[] => list.map(([x, y]) => at(x, y));
/** onde cumprir algo; sem pontos, basta chegar à área */
type Aim = [AreaId, Dot[]];

/** as passagens de uma área para outra */
const WAYS: Partial<Record<AreaId, Partial<Record<AreaId, Dot>>>> = {
  home: { village: at(224, 107) },
  village: { home: HOME_DOOR },
  foot: { smiths: at(470, FOOT_END) },
  smiths: { den: DEN_DOOR, peak: GATE },
  den: { smiths: DEN_EXIT },
  peak: { smiths: PEAK_START },
  city: { springs: at(880, 1700) },
  springs: { city: SPRINGS_START, nokori: NOKORI_CAMP },
  nokori: { springs: NOKORI_START },
};
/** a primeira passagem do caminho entre duas áreas */
function toward(from: AreaId, to: AreaId, seen: AreaId[] = []): Dot | undefined {
  for (const [next, door] of Object.entries(WAYS[from] ?? {}) as [AreaId, Dot][])
    if (next === to || (!seen.includes(next) && toward(next, to, [...seen, from]))) return door;
  return undefined;
}

/** as pessoas que esperam uma resposta */
const HUNTER: Aim = ['smiths', [TOWN_FOLK.hunter]];
const CAPTAIN: Aim = ['city', [at(1100, 694)]];
const TRAIL: Aim = ['peak', [at(400, 790)]];
const POSTED: [string, number, number][] = [
  ['Ponte', 838, 430],
  ['Portao', 838, 1662],
  ['Cais', 1362, 1062],
];
const GIVERS: Record<TaskId, Aim> = {
  cat: ['smiths', [TOWN_FOLK.girl]],
  hammers: ['smiths', [FALL_SPOT]],
  herbs: ['smiths', [TOWN_FOLK.healer]],
  beasts: ['smiths', [TOWN_FOLK.miner]],
  bounty: HUNTER,
  graves: CAPTAIN,
  docks: CAPTAIN,
  giant: CAPTAIN,
  patrol: CAPTAIN,
  lamps: ['city', [at(500, 676)]],
  meals: ['city', [at(741, 1164)]],
  sheets: ['city', [at(790, 1053)]],
  thorns: ['city', [at(1424, 772)]],
};

function story({ quest, count }: GameState, here: AreaId): Aim | undefined {
  switch (quest) {
    case 'go':
      return ['village', [at(370, 818)]];
    case 'carry':
    case 'return':
      return ['home', [STOVE]];
    case 'elder':
      return ['village', [at(744, 546)]];
    case 'lesson':
    case 'train':
      return ['village', spots(POSTS.slice(1, 2))];
    case 'attack':
      return ['village', []];
    case 'flee':
      return ['grove', [at(trail(GROVE_END), GROVE_END)]];
    case 'forge':
      return here === 'grove' ? ['grove', [at(trail(GROVE_END), GROVE_END)]] : ['foot', [DOOR]];
    case 'starve':
      return ['foot', [DOOR]];
    case 'climb':
      return ['foot', [at(470, FOOT_END)]];
    case 'cross':
      return ['smiths', [TOWN_ARCH]];
    case 'smith':
      return ['smiths', [FALL_SPOT]];
    case 'blade':
      return ['smiths', spots(TOWN_POSTS.slice(1, 2))];
    case 'job':
      return HUNTER;
    case 'hunt':
      return count < ROUNDS ? TRAIL : HUNTER;
    case 'hunter':
      return ['den', [DEN_BED]];
    case 'called':
      return ['peak', [MINE]];
    case 'mourn':
      return ['ruins', tracesLeft().map((id) => TRACES[id])];
    case 'city':
      return CAPTAIN;
    case 'yurai':
      return HUNTS.some((id) => !tasks.over(id)) && !HUNTS.some(tasks.open) ? CAPTAIN : undefined;
    case 'south':
      return here === 'castle' ? ['castle', [HALL_DOOR]] : ['springs', [SPRINGS_DEN]];
    case 'ally':
      return ['springs', [SPRINGS_DEN]];
    case 'duel':
      return ['springs', [at(ARENA.x, ARENA.y)]];
    case 'trial':
      return ['springs', [at(ARENA.x, ARENA.y)]];
    case 'bond':
      return ['springs', [PORCH]];
    case 'nokori': {
      const left = relicsLeft().map((id) => RELICS[id]);
      return left.length ? ['nokori', left] : undefined;
    }
    case 'calm':
      return ['springs', [SEATS[0]]];
    case 'focus':
      return ['springs', [...SEATS]];
    case 'summoned':
    case 'report':
      return here === 'castle' ? ['castle', [HALL_SEAT]] : ['city', [at(CASTLE.x, 350)]];
    case 'field':
      return ['field', [SHRINE]];
  }
  return undefined;
}
/** o que se procura sozinho, como as flores da neve, não aparece no mapa */
function work(id: TaskId, met: string[]): Aim {
  const left = (key: string, list: readonly (readonly [number, number])[]) =>
    spots(list.filter((_, i) => !met.includes(`${key}-${i}`)));
  switch (id) {
    case 'cat':
      return ['smiths', [CAT_SPOT]];
    case 'hammers':
      return ['smiths', [SMITH_ANVIL]];
    case 'herbs':
      return ['peak', []];
    case 'beasts':
      return ['peak', [MINE]];
    case 'bounty':
      return TRAIL;
    case 'graves':
      return ['city', [HAUNTS.graves]];
    case 'docks':
      return ['city', [HAUNTS.docks]];
    case 'giant':
      return ['city', [HAUNTS.burnt]];
    case 'patrol':
      return ['city', Object.values(HAUNTS)];
    case 'lamps':
      return ['city', left('lamp', SOUL_LAMPS)];
    case 'meals':
      return ['city', POSTED.filter(([p]) => !met.includes(`meal-${p}`)).map(([, x, y]) => at(x, y))];
    case 'sheets':
      return GIVERS.sheets;
    case 'thorns':
      return ['city', left('thorn', THORNS)];
  }
}

/** pontos da missão principal e das secundárias */
export function bearings(here: AreaId): { main: Dot[]; side: Dot[] } {
  const s = game.get(),
    main: Dot[] = [],
    side: Dot[] = [],
    add = (list: Dot[], [area, dots]: Aim) => {
      if (area === here) return void list.push(...dots);
      const door = toward(here, area);
      if (door) list.push(door);
    },
    aim = story(s, here);
  if (aim) add(main, aim);
  for (const id of TASK_IDS)
    if (tasks.open(id))
      add(GIVERS[id] === CAPTAIN ? main : side, tasks.ready(id) ? GIVERS[id] : work(id, s.met));
  return { main, side };
}
