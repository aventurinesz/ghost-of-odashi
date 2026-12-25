import { cl, ctxOf, lerp, mk, sin } from '../art/util';
import { radar } from '../state/radar';
import type { View } from './draw';
import { moonPatches } from './land';
import { LAMPS } from './village';

/*
 * A NOITE NA VILA: uma camada escura por cima de tudo, em que cada lanterna e cada janela abre um claro.
 */
/** segundos do pôr do sol até a noite fechada */
export const DUSK = 16;
type Rgb = readonly [number, number, number];
const DAY: Rgb = [255, 255, 255];
const SUNSET: Rgb = [236, 164, 132];
const NIGHT: Rgb = [66, 76, 142];

/** [x, y, raio, força] */
export type Light = [number, number, number, number];
const LIGHTS: Light[] = [
  ...LAMPS.map(([X, Y]): Light => [X, Y - 20, 62, 0.85]),
  [810, 667, 80, 0.85], // barraca
  [218, 267, 70, 0.85], // nossa casa
  [816, 268, 100, 0.85], // casa de chá
  [512, 254, 54, 0.65],
  [203, 639, 60, 0.65],
  [885, 895, 60, 0.65],
  [1248, 239, 66, 0.7], // santuário
];

let halo: HTMLCanvasElement | undefined;
/** claridade redonda, pintada uma vez só */
function round(): HTMLCanvasElement {
  if (halo) return halo;
  halo = mk(64, 64);
  const x = ctxOf(halo),
    q = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, 'rgba(255,214,150,1)');
  q.addColorStop(0.4, 'rgba(255,178,104,.55)');
  q.addColorStop(1, 'rgba(255,140,70,0)');
  x.fillStyle = q;
  x.fillRect(0, 0, 64, 64);
  return halo;
}

/** a cor do ar: k vai de 0, dia claro, a 1, noite fechada */
function air(k: number): string {
  const [a, b, u] = k < 0.45 ? [DAY, SUNSET, k / 0.45] : [SUNSET, NIGHT, (k - 0.45) / 0.55];
  return `rgb(${a.map((c, i) => Math.round(lerp(c, b[i]!, u))).join()})`;
}

let dark: HTMLCanvasElement | undefined;
/** escurece tudo, menos em volta das luzes; (ox, oy) é o canto do mapa que aparece na tela, e fixed, as luzes do lugar */
export function night(
  v: View,
  ox: number,
  oy: number,
  t: number,
  k: number,
  more: Light[],
  fixed: Light[] = LIGHTS,
  /** debaixo de um telhado o luar não chega */
  sky = true,
): void {
  const w = v.w + 2,
    h = v.h + 2,
    { x } = v;
  radar.gloom = k;
  if (!dark || dark.width !== w || dark.height !== h) dark = mk(w, h);
  const d = ctxOf(dark);
  d.globalCompositeOperation = 'source-over';
  d.globalAlpha = 1;
  d.fillStyle = air(k);
  d.fillRect(0, 0, w, h);
  d.globalCompositeOperation = 'lighter';
  if (sky) moonPatches(d, w, h, t, ox, oy, k * k * 0.42);
  d.globalCompositeOperation = 'lighter';
  const seen = ([X, Y, r]: Light) => X + r > ox && X - r < ox + w && Y + r > oy && Y - r < oy + h;
  for (const l of [...fixed, ...more]) {
    if (!seen(l)) continue;
    const [X, Y, , a] = l,
      r = l[2] * 1.18;
    d.globalAlpha = cl(a * k * (1 + 0.05 * sin(t * 7 + X)));
    d.drawImage(round(), X - ox - r, Y - oy - r * 0.86, r * 2, r * 1.72);
  }
  x.save();
  x.globalCompositeOperation = 'multiply';
  x.imageSmoothingEnabled = true;
  x.drawImage(dark, 0, 0);
  /* o ar em volta de cada lanterna também se acende */
  x.globalCompositeOperation = 'lighter';
  for (const l of fixed) {
    if (!seen(l)) continue;
    const [X, Y, r, a] = l;
    x.globalAlpha = cl(a * k * 0.15 * (1 + 0.08 * sin(t * 7 + X)));
    x.drawImage(round(), X - ox - r, Y - oy - r, r * 2, r * 2);
  }
  x.restore();
  x.imageSmoothingEnabled = false;
}
