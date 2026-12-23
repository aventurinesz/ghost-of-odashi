import { WEAPON_IDS, type WeaponId } from '../art/arsenal';
import type { ItemId } from '../art/bag';
import { cl, sin, type Ctx } from '../art/util';
import { INK, R, form, type Tones } from './draw';
import { kitten, lostHammer } from './highland';
import { sack } from './rice';
import { emblem } from './weapons';

/** DESENHOS DO INVENTÁRIO: 32 por 32 pontos cada um. */
export const ITEM = 32;
const LINEN: Tones = ['#5a4a42', '#8a7663', '#b8a488', '#dccbaa', '#f3e8cd'];

/** o pano da mãe: dobrado em quatro, com uma ponta caída por cima */
function cloth(x: Ctx): void {
  form(x, 4, 9, 24, 17, LINEN, (u, v, i) => {
    if (Math.abs(u) > 0.97 - 0.06 * sin(v * 7) || v > 0.95 - 0.05 * sin(i * 0.9)) return -1;
    /* as camadas aparecem embaixo */
    const layer = v > 0.72 ? ((v * 17) % 2 < 1 ? 0.3 : 0) : 0;
    return cl(0.74 - u * 0.16 - v * 0.22 - layer + 0.07 * sin(i * 0.8 + v * 4), 0, 0.99);
  });
  form(x, 5, 6, 21, 13, LINEN, (u, v) =>
    Math.abs(u) > 1 - v * 0.92 ? -1 : cl(0.98 - v * 0.3 - u * 0.14, 0, 0.99),
  );
  /* flores miúdas bordadas */
  for (const [a, b] of [
    [11, 9],
    [19, 9],
    [15, 14],
    [8, 18],
    [23, 18],
  ] as const) {
    R(x, '#a4586a', a - 1, b, 3, 1);
    R(x, '#a4586a', a, b - 1, 1, 3);
    R(x, '#f0cf8a', a, b, 1, 1);
  }
}

const PETAL: Tones = ['#3c5f92', '#6a98cc', '#a4cdf0', '#dcf0ff', '#ffffff'];
const LEAF: Tones = ['#1f3f34', '#35614e', '#548a6c', '#7fb48f'];
/** a flor-da-neve: cinco pétalas, duas folhas e o miolo dourado */
function flower(x: Ctx): void {
  R(x, INK, 14, 17, 4, 13);
  R(x, LEAF[2]!, 15, 17, 1, 12);
  R(x, LEAF[1]!, 16, 17, 1, 12);
  for (const s of [-1, 1])
    form(x, s < 0 ? 6 : 17, 21, 9, 6, LEAF, (u, v) =>
      Math.hypot(u, (v * 2 - 1 + s * u * 0.5) * 1.15) > 1 ? -1 : cl(0.85 - v * 0.6, 0, 0.99),
    );
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2,
      X = 15.5 + Math.cos(a) * 6,
      Y = 11 + sin(a) * 6;
    form(x, X - 4, Y - 4, 9, 9, PETAL, (u, v) => {
      const q = v * 2 - 1;
      return Math.hypot(u, q) > 1 ? -1 : cl(0.62 + (u * Math.cos(a) + q * sin(a)) * 0.34 - q * 0.1, 0, 0.99);
    });
  }
  form(x, 13, 9, 5, 5, ['#8a5a1c', '#d99a34', '#ffd970', '#fff2b8'], (u, v) =>
    Math.hypot(u, v * 2 - 1) > 1.05 ? -1 : cl(0.9 - v * 0.6, 0, 0.99),
  );
}

export function paintItem(x: Ctx, id: ItemId): void {
  x.clearRect(0, 0, ITEM, ITEM);
  if (WEAPON_IDS.includes(id as WeaponId)) emblem(x, id as WeaponId, ITEM);
  else if (id === 'cloth') cloth(x);
  else if (id === 'herb') flower(x);
  else if (id === 'rice') sack(x, 15, 18, 20, 20);
  else {
    /* estes são pequenos no mapa: aqui aparecem maiores */
    x.save();
    x.translate(id === 'cat' ? 16 : 14, id === 'cat' ? 30 : 27);
    x.scale(1.35, 1.35);
    if (id === 'cat') kitten(x, 0, 0, 1, 1);
    else lostHammer(x, 0, 0, 1);
    x.restore();
  }
}
