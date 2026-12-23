import type { WeaponId } from '../art/arsenal';
import { cos, sin } from '../art/util';

/*
 * O MOVIMENTO DAS ARMAS: onde fica a mão e para onde a arma aponta em cada instante de cada golpe. O
 * desenho da pessoa e o da arma usam as mesmas contas, por isso as duas mãos nunca se soltam dela.
 */
/** posição dos golpes na lista de golpes, em game/blows.ts */
export const CUT = 7;
export const CUT_BACK = 8;
/** o soco e a onda do salto duplo, com o braço de luz */
export const PALM = 9;
export const WAVE = 10;
/** golpe carregado da katana */
export const MOON = 11;
export const THRUST = 12;
export const SWEEP = 13;
export const CHOP = 14;
/** golpe carregado da naginata */
export const WHIRL = 15;
export const BASH = 16;
export const BASH_BACK = 17;
export const SLAM = 18;
/** golpe carregado do kanabo */
export const VOLCANO = 19;

export type Side = 'down' | 'up' | 'side';

interface Motion {
  by: WeaponId;
  /** ângulo no começo e no fim: 0 aponta para o alvo, negativo fica acima dele */
  from: number;
  to: number;
  /** distância da mão até o ombro no começo e no fim */
  hand: readonly [number, number];
  /** de cima para baixo: de frente e de costas, a arma passa por sobre a cabeça */
  over?: boolean;
}
const MOTIONS: Partial<Record<number, Motion>> = {
  [CUT]: { by: 'katana', from: -1.95, to: 1.2, hand: [11, 11] },
  [CUT_BACK]: { by: 'katana', from: 1.45, to: -1.8, hand: [11, 11] },
  [MOON]: { by: 'katana', from: 2.3, to: -1.7, hand: [9, 13] },
  [THRUST]: { by: 'naginata', from: 0, to: 0, hand: [-3, 13] },
  [SWEEP]: { by: 'naginata', from: 1.8, to: -1.7, hand: [8, 11] },
  [CHOP]: { by: 'naginata', from: -2.5, to: 0.9, hand: [9, 11], over: true },
  [WHIRL]: { by: 'naginata', from: 0, to: 0, hand: [7, 7] },
  [BASH]: { by: 'kanabo', from: -2.2, to: 1.2, hand: [9, 11] },
  [BASH_BACK]: { by: 'kanabo', from: 1.8, to: -1.7, hand: [9, 11] },
  [SLAM]: { by: 'kanabo', from: -2.4, to: 0.8, hand: [10, 12], over: true },
  [VOLCANO]: { by: 'kanabo', from: -2.6, to: 0.85, hand: [11, 12], over: true },
};

/** arma usada neste golpe; undefined quando é soco, chute ou luz */
export const wielded = (n: number): WeaponId | undefined => MOTIONS[n]?.by;
/** as armas grandes pedem as duas mãos */
export const twoHands = (n: number): boolean => {
  const by = wielded(n);
  return by === 'naginata' || by === 'kanabo';
};

/** quanto do golpe já passou, de 0 a 1, conforme o momento dele */
export const passed = (k: number): number => (k < 0.14 ? 0 : k > 0.5 ? 1 : 1 - (1 - (k - 0.14) / 0.36) ** 3);
/** o mesmo, em dez poses */
export const swingAt = (n: number, k: number): number => (n === WHIRL ? 0 : Math.round(passed(k) * 10) / 10);

/** voltas da naginata no golpe carregado */
const TURNS = 3;
export const whirlAt = (k: number): number => Math.min(1, k / 0.88) * TURNS * Math.PI * 2;

/** ângulo da arma na tela; slant é a inclinação do golpe */
export function angleOf(side: Side, n: number, p: number, slant: number): number {
  const { from, to } = MOTIONS[n]!,
    rel = from + (to - from) * p;
  return side === 'side' ? rel + slant : (side === 'down' ? Math.PI / 2 : -Math.PI / 2) - rel + slant;
}
export interface Hold {
  /** a mão, contada do ombro */
  x: number;
  y: number;
  a: number;
  /** encurtamento de quem aponta para a frente ou para trás; negativo aponta para o outro lado */
  long: number;
}
/** a arma por sobre a cabeça, vista de frente ou de costas? */
export const overhead = (side: Side, n: number): boolean => side !== 'side' && !!MOTIONS[n]?.over;

/** onde a mão segura a arma */
export function hold(side: Side, n: number, p: number, slant: number): Hold {
  const m = MOTIONS[n]!,
    down = side === 'down';
  if (n === WHIRL) return { x: side === 'side' ? 7 : 0, y: down ? 9 : 6, a: 0, long: 1 };
  if (overhead(side, n)) {
    const a = (down ? Math.PI / 2 : -Math.PI / 2) + slant * p,
      y = down ? -12 + 23 * p : -4 - 6 * p;
    return { x: (down ? -1 : 1) + cos(a) * 11 * p, y, a, long: down ? -0.85 + 1.85 * p : -0.6 + 1.5 * p };
  }
  const a = angleOf(side, n, p, slant),
    r = m.hand[0] + (m.hand[1] - m.hand[0]) * p;
  return {
    x: (side === 'side' ? 1 : down ? -2 : 2) + cos(a) * r,
    y: 5 + sin(a) * (side === 'side' ? r : r * 0.73),
    a,
    long: 1,
  };
}
/** onde fica a outra mão, mais atrás no cabo */
export function second(side: Side, n: number, p: number, slant: number): [number, number] {
  const { x, y, a, long } = hold(side, n, p, slant);
  if (n === WHIRL) return [side === 'side' ? 2 : 0, y + 1];
  const back = wielded(n) === 'kanabo' ? 5 : 10,
    X = x - cos(a) * back * long,
    Y = y - sin(a) * back * long;
  /* o braço não estica mais do que isto */
  const far = Math.hypot(X, Y - 2),
    k = far > 15 ? 15 / far : 1;
  return [X * k, 2 + (Y - 2) * k];
}
