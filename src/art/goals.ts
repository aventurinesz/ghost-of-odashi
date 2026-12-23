import type { Quest } from '../state/game';

/** O QUE FAZER AGORA: aparece por alguns segundos quando muda, e sempre na pausa. */
export const GOALS: Partial<Record<Quest, string>> = {
  go: 'Ajude o agricultor na plantação',
  carry: 'Leve o arroz para a sua mãe',
  festival: 'Aproveite o festival',
};
