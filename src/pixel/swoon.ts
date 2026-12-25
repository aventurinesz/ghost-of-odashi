import { H, W } from '../art/surface';
import { ctxOf, max, mk, sin } from '../art/util';
import { calm } from '../state/game';
import type { View } from './draw';

/*
 * A VISÃO TURVA de quem está perdendo sangue: a imagem embaça, se duplica, perde a cor e escurece
 * pelas bordas, no ritmo do coração.
 */
const copy = mk(2, 2);

/** segundos entre uma batida do coração e outra */
export const HEART = 1.15;
/** a batida: sobe de repente e some, duas vezes seguidas */
export const beat = (t: number): number => {
  const u = (t % HEART) / HEART;
  return max(0, 1 - u * 6) + 0.6 * (u > 0.2 ? max(0, 1 - (u - 0.2) * 6) : 0);
};

/** k: de 0, enxergando bem, a 1, quase desmaiando. Pinta por cima da cena já pronta, na tela inteira.
 * dream: no campo de sakuras, embaça igual, mas as cores ficam e as bordas são violeta */
export function swoon(v: View, k: number, t: number, dream = false): void {
  if (k < 0.02) return;
  const { x, scale } = v,
    thump = beat(t) * k,
    /* a imagem encolhe e volta a crescer: é isso que embaça */
    f = max(1.2, scale * (0.3 + 1.7 * k)),
    w = max(2, Math.round(W / f)),
    h = max(2, Math.round(H / f));
  if (copy.width !== w || copy.height !== h) {
    copy.width = w;
    copy.height = h;
  }
  const c = ctxOf(copy);
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = 'medium';
  c.globalCompositeOperation = 'copy';
  c.drawImage(x.canvas, 0, 0, W, H, 0, 0, w, h);

  x.save();
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = 'medium';
  /* duas imagens que se afastam e se juntam devagar */
  const far = calm ? 0 : scale * k * k * (3.4 + 2.6 * sin(t * 0.9)) + scale * thump * 1.2,
    lift = calm ? 0 : scale * k * k * 1.6 * sin(t * 0.63),
    more = far + Math.abs(lift) + scale * thump * 2;
  for (const [s, a] of [
    [1, Math.min(1, 0.25 + k * 1.1)],
    [-1, 0.5 * Math.min(1, k * 1.6)],
  ] as const) {
    x.globalAlpha = a;
    x.drawImage(copy, s * far - more, s * lift - more, W + more * 2, H + more * 2);
  }
  /* as cores vão embora */
  x.globalAlpha = (dream ? 0.12 : 0.62) * k;
  x.globalCompositeOperation = 'saturation';
  x.fillStyle = '#808080';
  x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over';
  x.globalAlpha = 1;
  /* a escuridão fecha pelas bordas e pulsa */
  const R = Math.hypot(W, H) / 2,
    q = x.createRadialGradient(W / 2, H / 2, R * max(0.06, 0.62 - 0.5 * k - thump * 0.05), W / 2, H / 2, R);
  const [mid, end] = dream ? ['74,20,78', '30,4,40'] : ['20,2,8', '8,0,4'],
    deep = dream ? 0.5 : 1;
  q.addColorStop(0, `rgba(${mid},0)`);
  q.addColorStop(0.55, `rgba(${mid},${((0.62 * k + 0.16 * thump) * deep).toFixed(3)})`);
  q.addColorStop(1, `rgba(${end},${Math.min(1, 0.4 + k * deep).toFixed(3)})`);
  x.globalAlpha = Math.min(1, k * 3);
  x.fillStyle = q;
  x.fillRect(0, 0, W, H);
  x.restore();
}
