import { radiant, type GameState } from '../state/game';
import { arsenal } from '../state/purse';
import { WEAPONS, type WeaponId } from './arsenal';

/** O INVENTÁRIO: o que quem joga carrega em cada parte da história. Nomes e descrições ficam aqui. */
export type ItemId = WeaponId | 'cloth' | 'rice' | 'hammer' | 'herb' | 'cat';
export const ITEMS: Record<ItemId, { name: string; about: string; tag?: string }> = {
  /* os nomes e as histórias das armas ficam em arsenal.ts */
  ...WEAPONS,
  cloth: {
    name: 'Pano do quimono',
    about: 'Um pedaço do quimono da sua mãe. Ela o amarrou no seu braço, no bosque.',
    tag: 'Lembrança',
  },
  rice: { name: 'Sacola de arroz', about: 'O arroz da plantação. Leve para a sua mãe.', tag: 'Missão' },
  hammer: {
    name: 'Martelo do ferreiro',
    about: 'Saiu voando da mão dele. Junte os quatro e devolva.',
    tag: 'Missão',
  },
  herb: {
    name: 'Flor-da-neve',
    about: 'Só nasce nas pedras altas. A curandeira precisa de três.',
    tag: 'Missão',
  },
  cat: {
    name: 'Bolinho',
    about: 'Um gatinho ronronando no seu ombro. A menina espera por ele.',
    tag: 'Missão',
  },
};

export interface Carried {
  id: ItemId;
  count: number;
}
/** o que está na sacola agora: as armas e o que vem da história e das missões */
export function carried({
  quest,
  tasks,
  weapons,
}: Pick<GameState, 'quest' | 'tasks' | 'weapons'>): Carried[] {
  const all: Carried[] = [
    ...arsenal({ quest, weapons }).map((id) => ({ id, count: 1 })),
    { id: 'cloth', count: quest === 'flee' || radiant(quest) ? 1 : 0 },
    { id: 'rice', count: quest === 'carry' ? 1 : 0 },
    { id: 'hammer', count: tasks.hammers ?? 0 },
    { id: 'herb', count: tasks.herbs ?? 0 },
    { id: 'cat', count: tasks.cat ?? 0 },
  ];
  return all.filter((i) => i.count > 0);
}
