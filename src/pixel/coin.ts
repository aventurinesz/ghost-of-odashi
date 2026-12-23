import { cos, type Ctx } from '../art/util';
import { INK, R } from './draw';

/** Moeda de cobre com um furo quadrado, girando: turn em radianos; (X, Y) é o meio dela. */
export function coin(x: Ctx, X: number, Y: number, turn: number): void {
  const c = cos(turn),
    w = Math.max(1, Math.round(Math.abs(c) * 4));
  X = Math.floor(X);
  Y = Math.floor(Y);
  for (let j = -4; j <= 4; j++) {
    const half = Math.round(w * Math.sqrt(1 - (j / 4.6) ** 2));
    R(x, INK, X - half - 1, Y + j - (j < 0 ? 1 : 0), half * 2 + 2, j ? 2 : 1);
  }
  for (let j = -3; j <= 3; j++) {
    const half = Math.max(1, Math.round(w * Math.sqrt(1 - (j / 4.2) ** 2)));
    R(x, j < -1 ? '#ffe9a4' : j < 2 ? '#e8b446' : '#a8702a', X - half, Y + j, half * 2, 1);
    if (half > 1) R(x, '#fff4cc', X - half, Y + j, 1, 1);
  }
  if (w > 2) R(x, INK, X - 1, Y - 1, 2, 2);
}
