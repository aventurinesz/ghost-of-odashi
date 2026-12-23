import type { Port } from '../art/yuraiScript';
import { TAU, cl, cos, ctxOf, floor, hash, sheet, sin, ss, type Ctx } from '../art/util';
import { R, glow } from './draw';
import { VIEW, paintPort } from './portIcon';

/*
 * O PORTAL que o braço de luz abre: um rasgo azul no ar que se alarga, com a paisagem do outro lado tremendo
 * lá dentro; a energia que sai da mão; e o túnel de luz que se atravessa entre um portal e o outro.
 */
export interface Gate {
  /** onde ele toca o chão */
  x: number;
  y: number;
  /** quanto já se abriu, de 0 a 1 */
  open: number;
  /** a paisagem que aparece dentro dele */
  view: Port;
  /** puxa tudo para dentro (-1) ou sopra para fora (1) */
  flow: -1 | 1;
}
/** metade da largura e da altura */
const RX = 25;
const RY = 39;
/** altura do meio do portal */
export const MIDDLE = 42;

const views = new Map<Port, HTMLCanvasElement>();
function landscape(id: Port): HTMLCanvasElement {
  let c = views.get(id);
  if (!c) {
    c = sheet(VIEW.w, VIEW.h);
    paintPort(ctxOf(c), id);
    views.set(id, c);
  }
  return c;
}
/** pinta as paisagens antes da hora, para o portal não engasgar ao abrir */
export const foresee = (id: Port): void => void landscape(id);

/** primeiro um risco de pé, que cresce; depois ele se alarga, passa um pouco do ponto e volta */
function shape(open: number): { rx: number; ry: number } {
  const tall = ss(0, 0.42, open),
    u = cl((open - 0.3) / 0.7),
    wide = u <= 0 ? 0 : 1 - (1 - u) ** 3 + 0.16 * sin(u * Math.PI) * u;
  return { rx: 1 + (RX - 1) * wide, ry: RY * tall };
}

/** a paisagem do outro lado, em faixas que ondulam dentro da oval */
function window_(x: Ctx, id: Port, X: number, Y: number, rx: number, ry: number, t: number): void {
  const c = landscape(id);
  for (let j = floor(-ry); j < ry; j++) {
    const half = floor(rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2)));
    if (half < 1) continue;
    const sway = sin(j * 0.23 + t * 3.2) * 1.8 + sin(j * 0.09 - t * 2) * 1.2,
      wide = (half / rx) * 26,
      v = cl((j / ry + 1) / 2, 0, 0.99) * VIEW.h;
    x.drawImage(
      c,
      cl(VIEW.w / 2 - wide + sway, 0, VIEW.w - wide * 2),
      floor(v),
      wide * 2,
      1,
      floor(X) - half,
      floor(Y) + j,
      half * 2,
      1,
    );
  }
}

/** o portal inteiro, atrás de quem está na frente dele */
export function portal(x: Ctx, g: Gate, t: number): void {
  if (g.open <= 0) return;
  const { rx, ry } = shape(g.open),
    X = g.x,
    Y = g.y - MIDDLE,
    full = cl((g.open - 0.3) / 0.7);
  /* a luz no chão, com um círculo de pontos e pétalas girando em volta */
  x.save();
  x.translate(X, g.y + 2);
  x.scale(1, 0.34);
  glow(x, 0, 0, 20 + rx * 1.9, '90,180,255', 0.62 * g.open);
  x.restore();
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * TAU + t * 0.9 * g.flow,
      far = rx + 12 + (i % 4 ? 0 : 3);
    x.globalAlpha = full * (0.55 + 0.45 * sin(i * 1.7 + t * 4));
    R(
      x,
      i % 4 ? '#7cc8ff' : '#ffd3de',
      X + cos(a) * far,
      g.y + 2 + sin(a) * far * 0.34,
      i % 4 ? 2 : 3,
      i % 4 ? 1 : 2,
    );
  }
  x.globalAlpha = 1;
  if (rx > 2) {
    window_(x, g.view, X, Y, rx, ry, t);
    /* um véu azul, mais forte junto da borda, e a espiral que corre por cima da paisagem */
    for (let j = floor(-ry); j < ry; j++) {
      const half = floor(rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2))),
        rim = Math.min(half, 7);
      R(x, 'rgba(34,96,214,.16)', X - half, Y + j, half * 2, 1);
      for (const [w, a] of [
        [rim, 0.24],
        [rim >> 1, 0.34],
      ] as const) {
        R(x, `rgba(70,160,255,${a})`, X - half, Y + j, w, 1);
        R(x, `rgba(70,160,255,${a})`, X + half - w, Y + j, w, 1);
      }
    }
    for (let n = 0; n < 4; n++)
      for (let i = 0; i < 34; i++) {
        const k = i / 34,
          a = (n / 4) * TAU + k * 4.4 - t * 2.4 * g.flow,
          r = 0.16 + k * 0.8;
        x.globalAlpha = (0.2 + 0.6 * k) * full;
        R(
          x,
          i % 5 ? '#8fd4ff' : '#ffffff',
          X + cos(a) * rx * r,
          Y + sin(a) * ry * r,
          k > 0.5 ? 2 : 1,
          k > 0.7 ? 2 : 1,
        );
      }
    x.globalAlpha = 1;
  }
  /* a borda: azul funda por fora, clara no meio e branca por dentro, tremendo como fogo */
  for (const [far, c, size, wave] of [
    [3.4, '#1c49b4', 3, 2.2],
    [1.8, '#3f9dff', 3, 1.6],
    [0.4, '#a8e4ff', 2, 1],
    [-0.8, '#ffffff', 1, 0.7],
  ] as const) {
    const n = 170;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        shake = sin(a * 7 + t * 9 + far) * wave + sin(a * 12 - t * 13) * wave * 0.5,
        w = Math.min(1, rx / 8);
      R(
        x,
        c,
        X + cos(a) * (rx + (far + shake) * w) - size / 2,
        Y + sin(a) * (ry + far + shake) - size / 2,
        size,
        size,
      );
    }
  }
  /* línguas de luz que se soltam da borda, no sentido do giro */
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + t * 1.7 * g.flow;
    for (let k = 0; k < 9; k++) {
      const b = a - k * 0.07 * g.flow,
        up = 4 + k * 1.1;
      x.globalAlpha = full * (1 - k / 9);
      R(x, k < 3 ? '#d8f4ff' : '#4aa8ff', X + cos(b) * (rx + up), Y + sin(b) * (ry + up), k < 5 ? 2 : 1, 2);
    }
  }
  x.globalAlpha = 1;
}

/** o brilho do portal, e as faíscas e pétalas que ele puxa ou sopra, por cima da noite */
export function portalAir(x: Ctx, g: Gate, t: number): void {
  if (g.open <= 0) return;
  const { rx, ry } = shape(g.open),
    X = g.x,
    Y = g.y - MIDDLE,
    beat = 1 + 0.08 * sin(t * 6);
  glow(x, X, Y, 60 + rx * 2.4, '70,150,255', 0.42 * g.open * beat);
  glow(x, X, Y, 24 + rx, '170,225,255', 0.22 * g.open * beat);
  for (let i = 0; i < 64; i++) {
    const u = (t * (0.5 + hash(i, 1) * 0.5) + hash(i, 2)) % 1,
      out = g.flow > 0 ? u : 1 - u,
      a = hash(i, 3) * TAU + (1 - out) * 1.6 * g.flow,
      r = 0.9 + out * (0.9 + hash(i, 4) * 0.9),
      px = X + cos(a) * rx * r * 1.15,
      py = Y + sin(a) * ry * r;
    x.globalAlpha = g.open * sin(u * Math.PI);
    if (i % 6) R(x, i % 3 ? '#8fdcff' : '#ffffff', px, py, i % 4 ? 1 : 2, i % 4 ? 1 : 2);
    else {
      R(x, '#f7b4c6', px, py, floor(t * 6 + i) % 2 ? 3 : 2, floor(t * 6 + i) % 2 ? 1 : 2);
      R(x, '#fff0f4', px, py, 1, 1);
    }
  }
  x.globalAlpha = 1;
}

/** a energia que corre do ar para a mão, antes de o portal se abrir; k: força */
export function gathering(x: Ctx, X: number, Y: number, k: number, t: number): void {
  if (k <= 0) return;
  glow(x, X, Y, 30 + 34 * k, '90,180,255', 0.6 * k);
  glow(x, X, Y, 8 + 10 * k, '255,255,255', 0.85 * k);
  for (let i = 0; i < 60; i++) {
    const u = (t * (0.9 + hash(i, 1) * 0.6) + hash(i, 2)) % 1,
      far = (1 - u) ** 1.4 * (34 + hash(i, 4) * 46),
      a = hash(i, 3) * TAU + u * 3;
    x.globalAlpha = k * u;
    for (let n = 0; n < 3; n++)
      R(
        x,
        i % 4 ? '#7cc8ff' : '#ffffff',
        X + cos(a - n * 0.06) * (far + n * 2),
        Y + sin(a - n * 0.06) * (far + n * 2) * 0.8,
        n ? 1 : 2,
        n ? 1 : 2,
      );
  }
  x.globalAlpha = 1;
}

/** o raio que sai da mão e abre o portal */
export function beam(x: Ctx, X: number, Y: number, g: Gate, k: number, t: number): void {
  if (k <= 0) return;
  const ex = g.x,
    ey = g.y - MIDDLE;
  for (let n = 0; n < 5; n++)
    for (let i = 0; i <= 26; i++) {
      const u = i / 26,
        wave = sin(u * 8 + t * 22 + n * 1.9) * 5 * sin(u * Math.PI);
      x.globalAlpha = k * (n ? 0.75 : 1);
      R(
        x,
        n ? (n % 2 ? '#4aa8ff' : '#a8e4ff') : '#ffffff',
        X + (ex - X) * u + wave * (n ? 1 : 0.3),
        Y + (ey - Y) * u + cos(u * 9 + t * 17 + n) * 1.6,
        n ? 1 : 2,
        2,
      );
    }
  x.globalAlpha = 1;
  glow(x, ex, ey, 40, '200,240,255', 0.7 * k);
}

/**
 * O TÚNEL entre os dois portais: anéis e riscos de luz que passam correndo, e o destino que cresce lá no fundo.
 * u: quanto já se atravessou, de 0 a 1; drift desenha quem viaja.
 */
export function tunnel(
  x: Ctx,
  w: number,
  h: number,
  id: Port,
  u: number,
  t: number,
  drift: (X: number, Y: number) => void,
): void {
  const X = w / 2 + sin(t * 0.9) * 8,
    Y = h / 2 - 14 + cos(t * 1.2) * 5,
    far = Math.hypot(w, h) * 0.62;
  R(x, '#071033', 0, 0, w, h);
  glow(x, X, Y, far, '40,104,226', 0.75);
  glow(x, X, Y, far * 0.45, '110,190,255', 0.6);
  /* riscos que saem do fundo e passam por quem viaja */
  for (let i = 0; i < 90; i++) {
    const a = hash(i, 1) * TAU + t * 0.25,
      z = (t * (0.7 + hash(i, 2) * 0.7) + hash(i, 3)) % 1,
      r = 14 + z * z * far * 1.2,
      long = 3 + floor(z * 12);
    x.globalAlpha = z;
    for (let n = 0; n < long; n++)
      R(
        x,
        i % 5 ? '#6cbcff' : '#ffffff',
        X + cos(a) * (r + n * 2),
        Y + sin(a) * (r + n * 2) * 0.86,
        z > 0.6 ? 2 : 1,
        z > 0.6 ? 2 : 1,
      );
  }
  /* as paredes: faixas de luz que giram do fundo até quem viaja */
  for (let n = 0; n < 7; n++)
    for (let i = 0; i < 74; i++) {
      const z = i / 74,
        a = (n / 7) * TAU + z * 3.4 - t * 1.5,
        r = 13 + z ** 1.9 * far * 1.2,
        size = 2 + floor(z * 11);
      for (let k = 0; k < 4; k++) {
        const b = a + k * 0.075;
        x.globalAlpha = (0.2 + 0.32 * sin(i * 0.5 - t * 12) ** 2) * (1 - k * 0.2) * cl(z * 5);
        R(
          x,
          k ? (n % 2 ? '#2f7cf0' : '#5cb0ff') : '#d2efff',
          X + cos(b) * r,
          Y + sin(b) * r * 0.86,
          k ? size : (size >> 1) + 1,
          k ? size : (size >> 1) + 1,
        );
      }
    }
  /* os anéis, torcidos como uma espiral */
  for (let i = 0; i < 11; i++) {
    const z = (i / 11 + t * 0.55) % 1,
      r = 12 + z ** 2.1 * far * 1.25,
      size = z > 0.7 ? 4 : z > 0.35 ? 3 : 2,
      n = floor((r * TAU) / size);
    x.globalAlpha = cl(z * 3) * (0.9 - z * 0.5);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + z * 2.6 + t * 0.6,
        wave = 1 + 0.06 * sin(a * 5 + t * 4 + i);
      if (sin(a * 3 + i * 1.3) < -0.8) continue;
      R(
        x,
        k % 7 ? (i % 2 ? '#3f8fff' : '#7cc8ff') : '#f0fbff',
        X + cos(a) * r * wave,
        Y + sin(a) * r * wave * 0.86,
        size,
        size,
      );
    }
  }
  /* pétalas levadas pela corrente */
  for (let i = 0; i < 26; i++) {
    const z = (t * (0.4 + hash(i, 5) * 0.4) + hash(i, 6)) % 1,
      a = hash(i, 7) * TAU + z * 2,
      r = 16 + z * z * far,
      s = z > 0.5 ? 2 : 1;
    x.globalAlpha = cl(z * 4);
    R(
      x,
      i % 3 ? '#f7b4c6' : '#ffe3ea',
      X + cos(a) * r,
      Y + sin(a) * r * 0.86,
      s + (floor(t * 8 + i) % 2 ? 2 : 1),
      s,
    );
  }
  x.globalAlpha = 1;
  /* o destino, no fim do túnel */
  const k = 0.16 + 0.84 * ss(0.35, 1, u) ** 2,
    rx = 34 * k + far * 0.5 * ss(0.8, 1, u),
    ry = rx * 1.24;
  glow(x, X, Y, rx * 2.4, '190,235,255', 0.8);
  window_(x, id, X, Y, rx, ry, t);
  for (let i = 0; i < 150; i++) {
    const a = (i / 150) * TAU,
      wave = sin(a * 9 + t * 10) * 1.2;
    R(x, i % 3 ? '#a8e4ff' : '#ffffff', X + cos(a) * (rx + wave), Y + sin(a) * (ry + wave), 2, 2);
  }
  drift(w / 2 + sin(t * 1.4) * 5, h / 2 + 62 + sin(t * 2.2) * 4 - 26 * ss(0.5, 1, u));
}
