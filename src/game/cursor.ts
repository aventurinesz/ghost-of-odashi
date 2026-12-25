import { H, W } from '../art/surface';
import { game } from '../state/game';

/*
 * O CURSOR: a mãozinha vira um punho enfaixado em cima de quem pode apanhar. Os desenhos ficam em src/cursors.css.
 */
/** algo que se pode acertar: meio e pé no mapa, meia largura e altura do desenho */
export type Mark = readonly [x: number, y: number, half: number, tall: number];

let mouse: { x: number; y: number } | undefined;
let striking = false;

function strike(on: boolean): void {
  if (on === striking) return;
  striking = on;
  document.body.classList.toggle('striking', on);
}

window.addEventListener('pointermove', (e) => {
  mouse = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : undefined;
});
/* fora do jogo livre (falas, pausa, cenas) volta a mãozinha */
const ready = (): boolean => {
  const { free, talk, paused } = game.get();
  return free && !talk && !paused;
};
game.subscribe(() => {
  if (!ready()) strike(false);
});

/** a cada quadro: há um alvo debaixo do mouse? ox e oy são o canto do mapa que aparece na tela */
export function hover(marks: readonly Mark[], ox: number, oy: number, scale: number): void {
  if (!mouse || !ready()) return strike(false);
  const X = (mouse.x / window.innerWidth) * (W / scale) + ox,
    Y = (mouse.y / window.innerHeight) * (H / scale) + oy;
  strike(marks.some(([x, y, half, tall]) => Math.abs(X - x) < half + 2 && Y < y + 4 && Y > y - tall - 2));
}
