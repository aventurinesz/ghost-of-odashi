import { VILLAGERS, type Villager } from '../art/villageScript';
import type { Facing, Who } from '../pixel/people';
import { walker, type Walker } from './walker';

type Doing = 'hoe' | 'sweep' | 'chat' | 'cane';
export interface Npc {
  who: Who;
  body: Walker;
  /** o que tem a dizer; quem só enfeita a vila não tem nada */
  voice: Villager | undefined;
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
