import { PAY, WEAPONS, WEAPON_IDS, type WeaponId } from '../art/arsenal';
import { TASKS } from '../art/smithScript';
import { armed, game, since, type GameState, type Quest } from './game';
import type { Tasks } from './tasks';

/* A BOLSA E AS ARMAS: moedas, compras e a arma em uso. Preços e textos ficam em art/arsenal.ts. */

/** as armas de quem joga: a katana vem da história; as outras, da loja */
export const arsenal = ({ quest, weapons }: Pick<GameState, 'quest' | 'weapons'>): WeaponId[] =>
  armed(quest) ? WEAPON_IDS.filter((id) => id === 'katana' || weapons.includes(id)) : [];

/** o que a vendedora tem */
export const FOR_SALE = WEAPON_IDS.filter((id) => WEAPONS[id].price > 0);

export function earn(n: number): void {
  game.set({ coins: game.get().coins + n });
}

/** compra uma arma e já a põe em uso; false quando não dá */
export function buy(id: WeaponId): boolean {
  const { coins, weapons } = game.get(),
    { price } = WEAPONS[id];
  if (coins < price || arsenal(game.get()).includes(id)) return false;
  game.set({ coins: coins - price, weapons: [...weapons, id], weapon: id });
  return true;
}

export function equip(id: WeaponId): void {
  if (arsenal(game.get()).includes(id)) game.set({ weapon: id });
}

/** passa para a próxima arma; false quando só há uma */
export function swap(): boolean {
  const all = arsenal(game.get());
  if (all.length < 2) return false;
  game.set({ weapon: all[(all.indexOf(game.get().weapon) + 1) % all.length]! });
  return true;
}

/** lê a bolsa de um jogo salvo; quem jogou antes de existirem moedas recebe pelas missões já feitas */
export function readPurse(
  s: { coins?: unknown; weapons?: unknown; weapon?: unknown },
  quest: Quest,
  tasks: Tasks,
): Pick<GameState, 'coins' | 'weapons' | 'weapon'> {
  const known = (id: unknown): id is WeaponId => WEAPON_IDS.includes(id as WeaponId),
    weapons = Array.isArray(s.weapons) ? s.weapons.filter(known) : [],
    owed = () =>
      (Object.keys(tasks) as (keyof Tasks)[])
        .filter((id) => tasks[id] === -1)
        .reduce((sum, id) => sum + TASKS[id].coins, since(quest, 'hunter') ? PAY.hired : 0);
  return {
    coins:
      typeof s.coins === 'number' && Number.isFinite(s.coins) ? Math.max(0, Math.floor(s.coins)) : owed(),
    weapons,
    weapon: known(s.weapon) && weapons.includes(s.weapon) ? s.weapon : 'katana',
  };
}
