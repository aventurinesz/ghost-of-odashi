import { createStore } from './createStore';
import { TOP } from './stats';

/*
 * O PODER DE LUZ: um nível só dele, que cresce apenas com a meditação, nunca com a experiência das lutas.
 * Mude aqui os valores.
 */
/** AS TRÊS HABILIDADES: a que defende, a que ataca e a que faz um pouco de cada */
export type Art = 'veil' | 'lance' | 'tide';
export const ARTS: readonly Art[] = ['veil', 'lance', 'tide'];
/** segundos de descanso depois de usar cada uma; trocar de habilidade não apaga o descanso */
export const REST: Record<Art, number> = { veil: 10, lance: 6, tide: 8 };

export interface Light {
  /** nível, de 1 a 10 */
  level: number;
  /** harmonia juntada para o próximo nível */
  harmony: number;
  /** a habilidade escolhida */
  art: Art;
  /** AS PÉTALAS DE MATSUMAI: cada uma é uma queda que ela ainda consegue evitar, tirando de si mesma */
  bloom: number;
}
export const PETALS_MAX = 5;
export const DIM: Light = { level: 1, harmony: 0, art: 'lance', bloom: PETALS_MAX };
/** rest: quanto falta do descanso, de 1 (acabou de usar) a 0 (pronta) */
export const light = createStore<Light & { rest: number }>({ ...DIM, rest: 0 });

/** harmonia para passar deste nível para o próximo */
export const harmonyFor = (level: number): number => 4 + 2 * level;
/** quanto cada nível fortalece a luz, em porcentagem */
const GAIN = 8;
export const shineOf = (level = light.get().level): number => GAIN * (level - 1);
/** multiplicador dos golpes de luz e das três habilidades */
export const radiance = (): number => 1 + shineOf() / 100;
/** quantos golpes o véu segura, e por quantos segundos ele fica aberto */
export const veilHits = (level = light.get().level): number => 2 + Math.floor(level / 4);
export const VEIL_TIME = 5;
/** vida que a maré devolve, em porcentagem: ao soltar e por inimigo acertado */
export const TIDE_HEAL = { cast: 6, each: 3 };

/** a harmonia de uma meditação; devolve quantos níveis subiram */
export function attune(n: number): number {
  let { level, harmony } = light.get();
  const before = level;
  harmony += n;
  while (level < TOP && harmony >= harmonyFor(level)) harmony -= harmonyFor(level++);
  if (level >= TOP) harmony = 0;
  light.set({ level, harmony });
  return level - before;
}

/** ela dá, ou recebe de volta, algumas pétalas */
export const wilt = (n: number): void => light.set({ bloom: Math.max(0, light.get().bloom - n) });
export const revive = (n: number): void => light.set({ bloom: Math.min(PETALS_MAX, light.get().bloom + n) });

/** lê o poder de luz de um jogo salvo; jogos antigos começam do nível 1 */
export function readLight(raw: unknown): Light {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Partial<Light>,
    whole = (n: unknown, low: number, high: number) =>
      typeof n === 'number' && Number.isFinite(n) ? Math.max(low, Math.min(high, Math.floor(n))) : low,
    level = whole(s.level, 1, TOP);
  return {
    level,
    harmony: level >= TOP ? 0 : whole(s.harmony, 0, harmonyFor(level) - 1),
    art: ARTS.includes(s.art as Art) ? s.art! : DIM.art,
    bloom: s.bloom === undefined ? PETALS_MAX : whole(s.bloom, 0, PETALS_MAX),
  };
}
