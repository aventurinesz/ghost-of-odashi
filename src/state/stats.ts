import { createStore } from './createStore';

/** ATRIBUTOS de quem joga. Só melhoram com a experiência do treino. Mude aqui os valores. */
export type Stat = 'strength' | 'life' | 'stamina';
export const STATS: readonly Stat[] = ['strength', 'life', 'stamina'];
/** nível mais alto de cada atributo */
export const TOP = 10;
/** quanto cada nível acrescenta: a força em porcentagem de dano, a vida e a estamina em pontos */
const GAIN = { strength: 8, life: 10, stamina: 10 };
/** experiência para passar deste nível para o próximo */
export const costOf = (level: number): number => 30 * level;

/** depois da missão do Ancião, cada golpe ensina só esta parte do que ensinava */
export const PRACTICE = 0.5;

export type Stats = Record<Stat, number> & { xp: number };
export const BEGINNER: Stats = { xp: 0, strength: 1, life: 1, stamina: 1 };
export const stats = createStore<Stats>(BEGINNER);

/** quanto um atributo vale num certo nível: % de dano a mais, vida máxima ou estamina máxima */
export const worth = (stat: Stat, level = stats.get()[stat]): number =>
  (stat === 'strength' ? 0 : 100) + GAIN[stat] * (level - 1);

/** o preço da melhoria mais barata; undefined quando tudo já está no máximo */
export function cheapest(s: Stats): number | undefined {
  const open = STATS.filter((k) => s[k] < TOP).map((k) => costOf(s[k]));
  return open.length ? Math.min(...open) : undefined;
}

/** já houve alguma melhoria? */
export const improved = (s: Stats): boolean => STATS.some((k) => s[k] > 1);

/** parte de ponto que ainda não completou um inteiro */
let part = 0;
/** ganha experiência; devolve quantos pontos inteiros entraram */
export function learn(n: number): number {
  const s = stats.get();
  if (cheapest(s) === undefined) return 0;
  part += n;
  const whole = Math.floor(part);
  part -= whole;
  stats.set({ xp: s.xp + whole });
  return whole;
}

/** lê os atributos de um jogo salvo; o que faltar ou estiver estragado volta ao começo */
export function readStats(raw: unknown): Stats {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Partial<Stats>,
    whole = (n: unknown, low: number, high: number) =>
      typeof n === 'number' && Number.isFinite(n) ? Math.max(low, Math.min(high, Math.floor(n))) : low;
  return {
    xp: whole(s.xp, 0, 99999),
    strength: whole(s.strength, 1, TOP),
    life: whole(s.life, 1, TOP),
    stamina: whole(s.stamina, 1, TOP),
  };
}
