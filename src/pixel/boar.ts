import { TAU, abs, cos, ctxOf, floor, max, sheet, sin, type Ctx } from '../art/util';
import { shadow } from './draw';
import { brush, crisp } from './people';

/** O JAVALI da montanha: grande, de pelo eriçado e presas claras. */
const C = {
  o: '#140c0c',
  d: '#2a1a18',
  k: '#3f2a24',
  m: '#5c4034',
  l: '#7e5a46',
  h: '#a37c60',
  s: '#8a5a56',
  b: '#e8dcc0',
  B: '#a8987c',
  e: '#ff9a3c',
  w: '#dfe8f0',
};
/** pastando ou andando, raspando o chão, correndo, tonto e caído */
export type Gait = 'walk' | 'warn' | 'dash' | 'hurt' | 'down';
const W = 84,
  H = 58,
  CX = 40,
  FOOT = 52,
  BEATS = 8;
const cache = new Map<string, { c: HTMLCanvasElement; white?: HTMLCanvasElement }>();

function build(gait: Gait, f: number): HTMLCanvasElement {
  const c = sheet(W, H),
    x = ctxOf(c),
    { E, P, limb } = brush(() => x, C),
    ph = (f / BEATS) * TAU,
    runs = gait === 'dash',
    down = gait === 'down',
    bob = runs ? sin(ph) * 2.4 : gait === 'walk' ? sin(ph * 2) * 0.7 : 0,
    /* a cabeça baixa quando raspa o chão e corre */
    dip = gait === 'warn' ? 5 : runs ? 4 : gait === 'hurt' ? -4 : 2;
  x.translate(CX, FOOT);
  if (down) {
    x.translate(0, 3);
    x.scale(1, 0.86);
  }
  const leg = (X: number, k: number, near: boolean) => {
    const a = ph + k,
      go = runs
        ? cos(a) * 9
        : gait === 'walk'
          ? cos(a) * 3.4
          : gait === 'warn' && k === 0 && near
            ? 4 + (f % 2 ? -7 : 0)
            : 0,
      up = runs ? max(0, sin(a)) * 5 : gait === 'walk' ? max(0, sin(a)) * 2 : 0;
    if (down) {
      limb(near ? 'k' : 'd', X, -9, 3.6, X + 9, -5, 2);
      limb('o', X + 9, -5, 1.8, X + 12, -4.4, 1.6);
      return;
    }
    limb(near ? 'm' : 'd', X, -15 + bob, 4.6, X + go * 0.6, -7 - up * 0.5, 2.6);
    limb(near ? 'k' : 'd', X + go * 0.6, -7 - up * 0.5, 2.3, X + go, -1.6 - up, 1.7);
    limb('o', X + go - 1.4, -0.9 - up, 1.1, X + go + 2.4, -0.9 - up, 1.1);
  };
  leg(-13, 2.2, false);
  leg(12, 0.9, false);
  /* rabo */
  limb('k', -20, -20 + bob, 1.4, -26, -23 + bob + sin(ph) * 2, 0.8);
  P('h', [-25, -25 + bob + sin(ph) * 2], [-29, -22 + bob + sin(ph) * 2], [-25, -20 + bob + sin(ph) * 2]);
  /* corpo pesado, mais alto nos ombros */
  E('m', -9, -18 + bob, 12.5, 9.4);
  E('m', 6, -20 + bob, 13.5, 11.6);
  P('m', [-14, -27 + bob], [4, -32 + bob], [16, -26 + bob], [16, -12 + bob], [-14, -10 + bob]);
  E('k', -4, -11.6 + bob, 14, 3.6);
  P('l', [-18, -23 + bob], [-6, -27 + bob], [6, -29 + bob], [8, -25 + bob], [-6, -22 + bob]);
  /* costelas e pelo riscado */
  for (let i = 0; i < 9; i++)
    limb(
      i % 2 ? 'k' : 'l',
      -15 + i * 3.4,
      -21 + bob + (i % 3) * 2,
      0.5,
      -17 + i * 3.4,
      -16 + bob + (i % 3) * 2,
      0.4,
    );
  /* crina em pé, com neve presa */
  for (let i = 0; i < 9; i++) {
    const u = i / 8,
      X = -14 + u * 28,
      Y = -26 - sin(u * 2.4) * 6 + bob,
      long = (gait === 'warn' || runs ? 7.5 : 5.5) * (0.6 + 0.4 * sin(u * 3));
    P(i % 2 ? 'd' : 'k', [X - 2.4, Y + 3], [X - 4, Y - long], [X + 2.4, Y + 2]);
    if (i % 3 === 0) E('w', X - 2, Y - long * 0.3, 1.2, 0.9);
  }
  leg(-11, 0, true);
  leg(9, 3.1, true);
  /* cabeça: testa, focinho comprido, presas e olho aceso */
  const a = 19,
    b = -20 + dip + bob;
  E('m', a - 2, b, 8.4, 8);
  P('m', [a, b - 6], [a + 9, b - 1], [a + 15, b + 2], [a + 15, b + 7], [a + 2, b + 8]);
  P('l', [a - 2, b - 6], [a + 8, b - 1.6], [a + 14, b + 1.6], [a + 8, b + 1], [a - 2, b - 2]);
  P('k', [a - 4, b + 5], [a + 8, b + 5.6], [a + 13, b + 7.4], [a + 3, b + 9.4]);
  E('s', a + 15, b + 4.4, 2, 3);
  limb('o', a + 15, b + 3, 0.5, a + 15.4, b + 3.6, 0.5);
  limb('o', a + 15, b + 5.4, 0.5, a + 15.4, b + 6, 0.5);
  P('b', [a + 8, b + 7], [a + 11, b + 7.4], [a + 13.4, b - 1.4], [a + 10.6, b + 3]);
  P('B', [a + 5, b + 7], [a + 7.4, b + 7.2], [a + 8.6, b + 1], [a + 6.4, b + 4]);
  P('d', [a - 6, b - 5], [a - 7, b - 13], [a - 0.6, b - 7]);
  P('s', [a - 5, b - 6], [a - 5.8, b - 10.4], [a - 2.4, b - 7]);
  if (down || gait === 'hurt') limb('o', a + 2, b - 1, 0.7, a + 5, b, 0.7);
  else {
    limb('o', a + 1.6, b - 2.2, 1.2, a + 6, b - 0.6, 0.8);
    E('e', a + 4, b - 0.4, 1.1, 0.9);
  }
  crisp(c, C);
  return c;
}

function drawn(gait: Gait, f: number) {
  const key = gait + f;
  let d = cache.get(key);
  if (!d) cache.set(key, (d = { c: build(gait, f) }));
  return d;
}

/** desenha o javali com os pés em (X, Y); s: 1 olha para a direita; fade: quanto já sumiu; breath: respiração de quem dorme, em volta de 1 */
export function boar(
  x: Ctx,
  X: number,
  Y: number,
  o: { s: number; gait: Gait; step: number; z: number; white: boolean; fade: number; breath?: number },
): void {
  const f = o.gait === 'hurt' || o.gait === 'down' ? 0 : floor(abs(o.step) * BEATS) % BEATS,
    d = drawn(o.gait, f);
  let { c } = d;
  if (o.white) {
    if (!d.white) {
      d.white = sheet(W, H);
      const q = ctxOf(d.white);
      q.drawImage(c, 0, 0);
      q.globalCompositeOperation = 'source-in';
      q.fillStyle = '#fff2e0';
      q.fillRect(0, 0, W, H);
    }
    c = d.white;
  }
  shadow(x, X, Y - 1, 24 - o.z * 0.1, 5, 0.36 * (1 - o.fade));
  x.save();
  x.globalAlpha = 1 - o.fade;
  x.translate(Math.round(X), Math.round(Y - o.z));
  x.scale(o.s, o.breath ?? 1);
  x.drawImage(c, -CX, -FOOT);
  x.restore();
}
/** pinta adiantado */
export function* litter(): Generator<void> {
  for (const g of ['walk', 'warn', 'dash'] as const)
    for (let f = 0; f < BEATS; f++) {
      drawn(g, f);
      yield;
    }
  drawn('hurt', 0);
  yield;
  drawn('down', 0);
  yield;
}
