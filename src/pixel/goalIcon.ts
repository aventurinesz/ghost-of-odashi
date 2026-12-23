import type { Ctx } from '../art/util';
import type { Quest } from '../state/game';
import type { Stat } from '../state/stats';

/** DESENHOS DO OBJETIVO E DOS ATRIBUTOS: 16 por 16 pontos. Linhas de 8 são a metade esquerda, e a direita é o espelho dela. */
export const ICON = 16;
const COLORS: Record<string, string> = {
  k: '#1a0d14',
  y: '#d9a040',
  Y: '#f4d27a',
  g: '#7fa04a',
  r: '#d8492f',
  d: '#7c1f1c',
  o: '#f08a3c',
  w: '#ffe9a8',
  s: '#b08a54',
  L: '#dcc08a',
  D: '#7a5a34',
  W: '#f0eadb',
  h: '#aaa294',
  S: '#e2ae84',
  G: '#d8e68c',
  e: '#55782f',
};
export type IconName = Exclude<Quest, 'none'> | Stat;
/** tronco de treino, com a corda */
const POST = [
  '.....kkk',
  '....kYyY',
  '....kYYy',
  '....kDYY',
  '....ksDD',
  '....ksDs',
  '....kkkk',
  '....kLsL',
  '....ksLs',
  '....kLsL',
  '....kkkk',
  '....ksDs',
  '....ksDD',
  '....ksDs',
  '..kgksDs',
  '...kkkkk',
];
const HALVES: Record<IconName, string[]> = {
  /* feixe de arroz amarrado */
  go: [
    '......kk',
    '...kk.kY',
    '..kyYkyY',
    '..kYykYy',
    '.kkyYkyY',
    'kyYkykYy',
    'kYykYkyY',
    '.kyYkykY',
    '..kyYkyy',
    '...kyykg',
    '....kkrr',
    '....krrr',
    '....kkgg',
    '...kgkgg',
    '..kgkgkg',
    '..kk.kk.',
  ],
  /* sacola de arroz */
  carry: [
    '.....kkk',
    '....kssL',
    '.....ksL',
    '......kr',
    '......kr',
    '.....ksL',
    '....ksss',
    '...kssLL',
    '..kssLLL',
    '..ksLLLL',
    '.kssLLLL',
    '.ksLLLLL',
    '.ksssLLL',
    '.kDssssL',
    '..kDDsss',
    '...kkkkk',
  ],
  /* o rosto do Ancião */
  elder: [
    '......kk',
    '.....khW',
    '....kkhW',
    '...khWWW',
    '..khWWWW',
    '..khWSSS',
    '..kWSSSS',
    '..kSWWSS',
    '..kSSkSS',
    '..kSSSSr',
    '..kWSSSS',
    '..khWWWW',
    '...khWWk',
    '...kkhWW',
    '....kkhW',
    '......kk',
  ],
  lesson: POST,
  train: POST,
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
  HALVES[name].forEach((row, j) =>
    [...row].forEach((ch, i) => {
      const c = COLORS[ch];
      if (!c) return;
      x.fillStyle = c;
      x.fillRect(i, j, 1, 1);
      if (row.length < ICON) x.fillRect(ICON - 1 - i, j, 1, 1);
    }),
  );
}
