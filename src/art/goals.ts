import type { Quest } from '../state/game';

/** O QUE FAZER AGORA: fica no quadro abaixo da vida e da estamina. */
export const GOALS: Partial<Record<Quest, string>> = {
  go: 'Ajude o agricultor na plantação',
  carry: 'Leve o arroz para a sua mãe',
  elder: 'Converse com o Ancião, perto do poço',
  /* os objetivos da aula ficam em trainingScript.ts */
  train: 'Continue treinando nos troncos',
  return: 'Volte para casa e converse com a sua mãe',
  attack: 'Ajude a vila',
  flee: 'Fuja pelo bosque',
  forge: 'Vá até a vila dos ferreiros, nas montanhas',
  starve: 'Peça ajuda na casinha',
  climb: 'Suba os degraus da montanha',
};
/** no treino, quando a experiência já basta para uma melhoria */
export const SPEND = 'Melhore um atributo';
