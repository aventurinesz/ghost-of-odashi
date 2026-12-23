import type { Quest } from '../state/game';

/** O QUE FAZER AGORA: fica no quadro abaixo da vida e da estamina. */
export const GOALS: Partial<Record<Quest, string>> = {
  go: 'Ajude o agricultor na plantação',
  carry: 'Leve o arroz para a sua mãe',
  festival: 'Aproveite o festival',
};
