import { ctxOf, max, mk, type Ctx } from './util';

/**
 * Superfície de pintura. O contexto principal é o de uma CanvasTexture do Phaser;
 * W e H são "live bindings": quem importa enxerga sempre o tamanho atual.
 */
export let W = 2;
export let H = 2;
export let g: Ctx;

/** camada só da divindade, para iluminá-la sem tocar no fundo */
export const figC = mk(1, 1);
export const fg = ctxOf(figC);
/** cópia minúscula da figura: ampliada, vira o brilho em volta dela */
export const lowC = mk(1, 1);
export const lg = ctxOf(lowC);

export function bindSurface(ctx: Ctx, w: number, h: number): void {
  g = ctx;
  W = figC.width = w;
  H = figC.height = h;
  lowC.width = max(2, (w / 26) | 0);
  lowC.height = max(2, (h / 26) | 0);
}
