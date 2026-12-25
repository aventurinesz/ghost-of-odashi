/* O QUE O MINIMAPA ENXERGA: atualizado a cada quadro pela cena, sem passar pelo React. */
export interface Dot {
  x: number;
  y: number;
}
export interface Mover extends Dot {
  vx: number;
  vy: number;
  facing: 'up' | 'down' | 'left' | 'right';
}

export const radar: {
  /** o mapa em que se está; cada lugar do jogo tem o seu */
  land: { w: number; h: number } | undefined;
  body: Mover | undefined;
  foes: () => readonly Dot[];
  /** quanto já escureceu, de 0 a 1 */
  gloom: number;
} = { land: undefined, body: undefined, foes: () => [], gloom: 0 };
