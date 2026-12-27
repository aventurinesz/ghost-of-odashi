import { createStore } from './createStore';
import { game, since } from './game';

/*
 * O COMBATE EM GRUPO: Arashi, o caçador de Yurais, e as duas habilidades dele. Mude aqui os descansos; o dano fica
 * em game/blows.ts.
 */
export type Aid = 'wind' | 'storm';
export const AIDS: readonly Aid[] = ['wind', 'storm'];
/** segundos de descanso depois de usar cada uma; o de uma não atrapalha a outra */
export const AID_REST: Record<Aid, number> = { wind: 9, storm: 45 };

/** depois da história do irmão dele, um confia no outro, e ele volta a lutar mais cedo */
const TRUST = 2 / 3;
export const aidRest = (a: Aid): number => AID_REST[a] * (since(game.get().quest, 'dread') ? TRUST : 1);

/** wind e storm: quanto falta do descanso, de 1 (acabou de usar) a 0 (pronta); out: ele está em campo agora */
export const mate = createStore<Record<Aid, number> & { out: boolean }>({ wind: 0, storm: 0, out: false });
