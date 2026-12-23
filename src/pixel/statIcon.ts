import type { Ctx } from '../art/util';
import type { Stat } from '../state/stats';

/** DESENHOS DOS ATRIBUTOS: 16 por 16 pontos. Linhas de 8 são a metade esquerda, e a direita é o espelho dela. */
export const ICON = 16;
const COLORS: Record<string, string> = {
  k: '#1a0d14',
  g: '#7fa04a',
  r: '#d8492f',
  d: '#7c1f1c',
  o: '#f08a3c',
  w: '#ffe9a8',
  s: '#b08a54',
  S: '#e2ae84',
  G: '#d8e68c',
  e: '#55782f',
};
const ROWS: Record<Stat, string[]> = {
  /* punho fechado, visto de frente; este não é espelhado */
  strength: [
    '......kkkk......',
    '...kkkSSkSkkk...',
    '..kSSkSSkSSkSk..',
    '..kSSkSSkSSkSSk.',
    '..kSSkSSkSSkSSk.',
    '..kSSkSSkSSkSSk.',
    '.kkskkskkskksSk.',
    'kSSkkkkkkkkkSSk.',
    'kSSSSSSSSSkSSSk.',
    'kSSSSSSSSskSSsk.',
    '.kssskkkkkSSSsk.',
    '..kkSSSSSSSSsk..',
    '...kssSSSSssk...',
    '...krrrrrrrrk...',
    '...kddddddddk...',
    '...kkkkkkkkkk...',
  ],
  /* coração */
  life: [
    '........',
    '..kkkk..',
    '.krrrrk.',
    'krooorrk',
    'kroorrrr',
    'krorrrrr',
    'krrrrrrr',
    'krrrrrrr',
    '.krrrrrr',
    '.kdrrrrr',
    '..kdrrrr',
    '...kdrrr',
    '....kdrr',
    '.....kdr',
    '......kd',
    '.......k',
  ],
  /* chama */
  stamina: [
    '.......k',
    '......kg',
    '......kg',
    '.....kgg',
    '.....kgG',
    '....kggG',
    '...kgggG',
    '..kkggGG',
    '..kggGGG',
    '.kggGGww',
    '.kggGwww',
    '.keggGww',
    '.keeggGw',
    '..keeggg',
    '...kkeee',
    '.....kkk',
  ],
};

export function paintIcon(x: Ctx, name: Stat): void {
  x.clearRect(0, 0, ICON, ICON);
  ROWS[name].forEach((row, j) =>
    [...row].forEach((ch, i) => {
      const c = COLORS[ch];
      if (!c) return;
      x.fillStyle = c;
      x.fillRect(i, j, 1, 1);
      if (row.length < ICON) x.fillRect(ICON - 1 - i, j, 1, 1);
    }),
  );
}
