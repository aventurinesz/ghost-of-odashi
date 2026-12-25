export type Way = 'left' | 'right' | 'up' | 'down';

/** direções pressionadas agora, no teclado ou nos botões de toque */
const held = new Set<Way>();

export type Act = 'dodge' | 'punch' | 'strong' | 'jump' | 'talk' | 'portal' | 'light' | 'wind' | 'storm';
/** ponto da janela para onde o mouse apontava */
export type Spot = { x: number; y: number };
/** instante do último pedido de cada ação e, se veio do mouse, para onde ele apontava */
/** o botão de ataque está segurado? E, com o mouse, para onde ele aponta */
let grip: { spot: Spot | undefined } | undefined;
const asked = new Map<Act, { at: number; spot: Spot | undefined }>();

export const walk = {
  press: (way: Way) => void held.add(way),
  release: (way: Way) => void held.delete(way),
  /** direcional de toque: x e y de -1 a 1 */
  steer: (x: number, y: number) => {
    held.clear();
    if (x) held.add(x > 0 ? 'right' : 'left');
    if (y) held.add(y > 0 ? 'down' : 'up');
  },
  clear: () => {
    held.clear();
    asked.clear();
    grip = undefined;
  },
  /** segura o ataque, move a mira enquanto segura e solta */
  grasp: (spot?: Spot) => void (grip = { spot }),
  point: (spot: Spot) => {
    if (grip?.spot) grip.spot = spot;
  },
  loose: () => void (grip = undefined),
  get grip(): { spot: Spot | undefined } | undefined {
    return grip;
  },
  ask: (act: Act, spot?: Spot) => void asked.set(act, { at: performance.now(), spot }),
  /** há um pedido recente? Apertar um pouquinho antes da hora também vale */
  wants: (act: Act, within = 180): boolean => performance.now() - (asked.get(act)?.at ?? -Infinity) < within,
  spot: (act: Act): Spot | undefined => asked.get(act)?.spot,
  done: (act: Act) => void asked.delete(act),
  /** -1 esquerda, 0 parado, 1 direita */
  get x(): number {
    return Number(held.has('right')) - Number(held.has('left'));
  },
  /** -1 para cima, 0 parado, 1 para baixo */
  get y(): number {
    return Number(held.has('down')) - Number(held.has('up'));
  },
};
