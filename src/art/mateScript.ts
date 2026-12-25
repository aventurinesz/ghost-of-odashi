import type { Aid } from '../state/mate';

/** O COMPANHEIRO: o nome do caçador de Yurais, e o das habilidades dele. */
export const MATE_NAME = 'Arashi';
export const AID_TEXT: Record<Aid, { name: string; key: string; about: string }> = {
  wind: { name: 'Lâminas de Vento', key: 'Z', about: 'cinco lâminas que voam para a frente' },
  storm: { name: 'Mil Folhas', key: 'X', about: 'o tempo quase para, e todos em volta são cortados' },
};
