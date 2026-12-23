import type { Ctx } from '../art/util';
import type { Quest } from '../state/game';

/** DESENHOS DO OBJETIVO: 16 por 16 pontos. Só a metade esquerda; a direita é o espelho dela. */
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
};
const HALVES: Partial<Record<Quest, string[]>> = {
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
  /* lanterna de papel */
  festival: [
    '.......k',
    '.......k',
    '.....kkk',
    '....kyyy',
    '...krroo',
    '..krroow',
    '..krooww',
    '..kddddd',
    '..krooww',
    '..krooww',
    '..kddddd',
    '..krroow',
    '...krroo',
    '....kyyy',
    '.....kkk',
    '.......y',
  ],
};

export function paintGoal(x: Ctx, quest: Quest): void {
  x.clearRect(0, 0, ICON, ICON);
  HALVES[quest]?.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      const c = COLORS[ch];
      if (!c) return;
      x.fillStyle = c;
      x.fillRect(i, j, 1, 1);
      x.fillRect(ICON - 1 - i, j, 1, 1);
    }),
  );
}
