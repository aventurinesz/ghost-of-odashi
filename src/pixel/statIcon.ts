import type { Ctx } from '../art/util';
import type { Art } from '../state/light';
import type { Aid } from '../state/mate';
import type { Stat } from '../state/stats';

export type IconName = Stat | Art | Aid | 'light';
/** DESENHOS DOS ATRIBUTOS e das habilidades de luz: 16 por 16 pontos. Linhas de 8 são a metade esquerda, e a direita é o espelho dela. */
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
  D: '#182a5e',
  b: '#2c62cc',
  B: '#74c0ff',
  t: '#147a62',
  T: '#6fdcae',
  W: '#f0faff',
};
const ROWS: Record<IconName, string[]> = {
  /* flor de lótus acesa */
  light: [
    '........',
    '.......k',
    '......kW',
    '......kW',
    '.....kBW',
    '.....kBW',
    '...kkkBW',
    '..kBbkBB',
    '..kBBkBB',
    '.kkbBBkB',
    'kBbkbBBk',
    'kBBbkbBB',
    '.kBBbbbB',
    '..kkBBbb',
    '....kkkk',
    '........',
  ],
  /* cúpula, com a lua dentro */
  veil: [
    '........',
    '....kkkk',
    '..kkBBBB',
    '.kBBWWBB',
    '.kBWbbbb',
    'kBWbbDDD',
    'kBWbDDDD',
    'kBbbDDWW',
    'kBbDDWBB',
    'kBbDDWBb',
    'kBbDDWBb',
    'kBbDDDWB',
    'kBbbDDDW',
    '.kBbbDDD',
    '..kBBbbb',
    '...kkkkk',
  ],
  /* lança */
  lance: [
    '.............kkk',
    '...........kkWWk',
    '..........kBWWWk',
    '.....k...kBWWWk.',
    '....kBk.kBWWWk..',
    '.....kBkBWWWk...',
    '......kBWWBk....',
    '.......kWBBk....',
    '......kBWkBBk...',
    '.....kBWk.kBk...',
    '....kBWk...k....',
    '...kBWk.........',
    '..kbBk..........',
    '.kbbk...........',
    'kbbk............',
    '.kk.............',
  ],
  /* onda em espiral */
  tide: [
    '.....kkkkkk.....',
    '...kkBBBBBBkk...',
    '..kBBWWWWWBBBk..',
    '.kBWWkkkkkWBBBk.',
    '.kBWk.....kWBBk.',
    'kBWk..kkk..kWBBk',
    'kBWk.kBBBk.kWBBk',
    'kBWk.kWkBBkWBBk.',
    'kBBk.kWWkWWWBBk.',
    'kbBWk.kkkBBBBk..',
    '.kbBWk..kkkkk...',
    '.kbbBWkk....kk..',
    '..kbbBBWkkkkBk..',
    '...kkbbBBBBBk...',
    '.....kkbbbkk....',
    '.......kkk......',
  ],
  /* lâmina de vento */
  wind: [
    '.......kkkk.....',
    '.....kkTTTWkk...',
    '......kkkTTWWk..',
    '..kkk....kTTWWk.',
    '.kTTTkk...kTTWk.',
    '..kkkTTk...kTWWk',
    '.....kkk...kTTWk',
    'kkkkk......kTTWk',
    'TTTTTkk....kTTWk',
    'kkkkkTTk...kTTWk',
    '.....kkk...kTWWk',
    '..........kTTWk.',
    '..kkkk...kTTWWk.',
    '.kTTTTkkkTTWWk..',
    '..kkkkkTTTWkk...',
    '.......kkkk.....',
  ],
  /* três cortes que se cruzam */
  storm: [
    'kk............kk',
    'kWkk........kkWk',
    '.kTWkk....kkWTk.',
    '..kTTWk..kWTTk..',
    '...kTTWkkWTTk...',
    '....ktTWWTtk....',
    'kkkk.kTWWTk.kkkk',
    'WWWWWWWWWWWWWWWW',
    'kTTTTTWWWWTTTTTk',
    '.kkkkkTWWTkkkkk.',
    '....kTWWWWTk....',
    '...kTWTkkTWTk...',
    '..kTWTk..kTWTk..',
    '.kTWkk....kkWTk.',
    'kWkk........kkWk',
    'kk............kk',
  ],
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

export function paintIcon(x: Ctx, name: IconName): void {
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
