import { FESTIVAL_TALK } from '../art/festivalScript';
import { VILLAGERS, type Villager } from '../art/villageScript';
import type { Facing, Who } from '../pixel/people';
import { walker, type Walker } from './walker';

type Doing = 'hoe' | 'sweep' | 'chat' | 'cane' | 'dance' | 'cheer' | 'sparkle';
export interface Npc {
  who: Who;
  body: Walker;
  /** o que tem a dizer; quem só enfeita a vila não tem nada */
  voice: Villager | undefined;
  /** alcance a mais para conversar, para quem atende atrás de um balcão */
  reach: number;
  /** para onde olha quando está parado */
  rest: Facing;
  doing?: Doing | undefined;
  /** pontos por onde passeia, em volta */
  route?: [number, number][];
  leg: number;
  speed: number;
  pace: number;
  /** pausa em cada ponto do passeio, em segundos, e quanto ainda falta dela */
  stop: number;
  wait: number;
  met: boolean;
}
const npc = (who: Who, x: number, y: number, rest: Facing, more: Partial<Npc> = {}): Npc => ({
  who,
  body: walker(x, y, rest),
  voice: undefined,
  reach: 0,
  rest,
  leg: 0,
  speed: 50,
  pace: 1.35,
  stop: 0,
  wait: 0,
  met: false,
  ...more,
});
/** pontos em volta de um centro */
const ring = (x: number, y: number, rx: number, ry: number, n: number) =>
  Array.from({ length: n }, (_, i): [number, number] => [
    x + Math.cos((i / n) * Math.PI * 2) * rx,
    y + Math.sin((i / n) * Math.PI * 2) * ry,
  ]);

/** um dia comum na vila (falas em art/villageScript.ts e art/riceScript.ts) */
export const people = (): Npc[] => [
  npc('elder', 744, 546, 'down', { doing: 'cane', voice: VILLAGERS.elder }),
  npc('hostess', 792, 312, 'down', { voice: VILLAGERS.hostess }),
  npc('merchant', 810, 673, 'down'),
  npc('farmer', 370, 818, 'right', { doing: 'hoe', voice: VILLAGERS.farmer }),
  npc('sweeper', 1212, 434, 'right', { doing: 'sweep' }),
  npc('carpenter', 896, 560, 'right', { doing: 'chat' }),
  npc('weaver', 928, 560, 'left', { doing: 'chat' }),
  npc('neighbor', 244, 402, 'right', {
    route: [
      [244, 402],
      [510, 484],
      [576, 588],
      [622, 712],
      [628, 890],
      [622, 712],
      [576, 588],
      [510, 484],
    ],
    stop: 1.4,
  }),
  npc('kid', 702, 518, 'down', { route: ring(636, 518, 66, 50, 10), speed: 92, pace: 1.2 }),
];

const KIDS = ['kid', 'kid2', 'kid3', 'kid4'] as const;
/** crianças correndo umas atrás das outras pelo mesmo caminho */
const chase = (route: [number, number][], starts: number[], first: number, speed: number): Npc[] =>
  starts.map((leg, i) =>
    npc(KIDS[(first + i) % 4]!, route[leg]![0], route[leg]![1], 'down', {
      route,
      leg: (leg + 1) % route.length,
      speed: speed + i * 3,
      pace: 1.2,
    }),
  );

const DANCE = ring(636, 516, 84, 60, 16);
/**
 * A noite do festival (falas em art/festivalScript.ts). A gente fica em pequenos grupos,
 * um em cada canto da vila, com espaço para andar entre eles.
 */
export const crowd = (): Npc[] => [
  npc('mother', 512, 500, 'right', { voice: FESTIVAL_TALK.mae }),
  npc('elder', 830, 566, 'up', { doing: 'cane', voice: FESTIVAL_TALK.anciao }),
  npc('hostess', 792, 314, 'down', { voice: FESTIVAL_TALK.cha }),
  /* nas barracas */
  npc('farmer', 558, 779, 'down', { voice: FESTIVAL_TALK.agricultor, reach: 28 }),
  npc('weaver', 310, 347, 'down'),
  npc('neighbor', 454, 391, 'down'),
  npc('guest', 934, 455, 'down'),
  npc('sweeper', 1178, 459, 'down'),
  npc('merchant', 810, 673, 'down'),
  /* a roda de dança em volta do poço */
  ...[0, 3, 6, 9, 12].map((leg, i) =>
    npc((['guest', 'guest2', 'kid2', 'guest', 'guest2'] as const)[i]!, ...DANCE[leg]!, 'down', {
      route: DANCE,
      leg: leg + 1,
      speed: 26,
      pace: 1,
      doing: 'dance',
    }),
  ),
  /* gente olhando as barracas e o rio, e conversando */
  npc('guest', 326, 398, 'up'),
  npc('guest2', 950, 506, 'up'),
  npc('guest2', 1076, 510, 'up'),
  npc('guest', 726, 742, 'right', { doing: 'chat' }),
  npc('guest2', 756, 742, 'left', { doing: 'chat' }),
  /* crianças correndo, de duas em duas */
  ...chase(
    [
      [626, 640],
      [626, 780],
      [628, 890],
      [646, 890],
      [646, 780],
      [644, 640],
    ],
    [0, 3],
    0,
    88,
  ),
  ...chase(
    [
      [266, 398],
      [380, 432],
      [492, 466],
      [488, 478],
      [376, 446],
      [262, 412],
    ],
    [0, 3],
    2,
    84,
  ),
  ...chase(
    [
      [850, 510],
      [960, 512],
      [1080, 520],
      [1130, 522],
      [1130, 534],
      [1080, 534],
      [960, 526],
      [850, 524],
    ],
    [0, 4],
    1,
    90,
  ),
  ...chase(
    [
      [1242, 490],
      [1242, 400],
      [1256, 400],
      [1256, 490],
    ],
    [0],
    3,
    80,
  ),
  /* crianças no tanque de peixinhos, diante do tambor e nas barracas */
  npc('kid3', 902, 627, 'up'),
  npc('kid', 934, 628, 'up', { doing: 'cheer' }),
  npc('kid2', 744, 480, 'up', { doing: 'cheer' }),
  npc('kid4', 774, 484, 'up'),
  npc('kid3', 440, 438, 'up'),
  npc('kid4', 806, 722, 'up'),
  npc('kid', 546, 828, 'up'),
  /* estrelinhas */
  npc('kid3', 180, 334, 'right', { doing: 'sparkle', voice: FESTIVAL_TALK.crianca }),
  npc('kid4', 1218, 452, 'left', { doing: 'sparkle' }),
  npc('kid2', 712, 832, 'left', { doing: 'sparkle' }),
];
