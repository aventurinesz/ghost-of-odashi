import { TAU, cl, cos, ctxOf, floor, hash, sheet, sin, ss, type Ctx } from '../art/util';
import { BLOOD, SOUL, bolt, cracks, dot, enso, grain, rgba, swoosh } from './brush';
import { R, glow } from './draw';
import { VIEW, paintPort, type Vista } from './portIcon';

/*
 * O PORTAL que o braço de luz abre: um rasgo azul no ar que se alarga, com a paisagem do outro lado tremendo
 * lá dentro; a energia que sai da mão; e o túnel que se atravessa entre um portal e o outro.
 */
export interface Gate {
  /** onde ele toca o chão */
  x: number;
  y: number;
  /** quanto já se abriu, de 0 a 1 */
  open: number;
  /** a paisagem que aparece dentro dele */
  view: Vista;
  /** puxa tudo para dentro (-1) ou sopra para fora (1) */
  flow: -1 | 1;
}
/** metade da largura e da altura */
const RX = 25;
const RY = 39;
/** altura do meio do portal */
export const MIDDLE = 42;

const views = new Map<Vista, HTMLCanvasElement>();
function landscape(id: Vista): HTMLCanvasElement {
  let c = views.get(id);
  if (!c) {
    c = sheet(VIEW.w, VIEW.h);
    paintPort(ctxOf(c), id);
    views.set(id, c);
  }
  return c;
}
/** pinta as paisagens antes da hora, para o portal não engasgar ao abrir */
export const foresee = (id: Vista): void => void landscape(id);

/** primeiro um risco de pé, que cresce; depois ele se alarga, passa um pouco do ponto e volta */
function shape(open: number): { rx: number; ry: number } {
  const tall = ss(0, 0.42, open),
    u = cl((open - 0.3) / 0.7),
    wide = u <= 0 ? 0 : 1 - (1 - u) ** 3 + 0.16 * sin(u * Math.PI) * u;
  return { rx: 1 + (RX - 1) * wide, ry: RY * tall };
}

/** a paisagem do outro lado, em faixas que ondulam dentro da oval */
function window_(x: Ctx, id: Vista, X: number, Y: number, rx: number, ry: number, t: number): void {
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
  /* a luz no chão: o círculo de uma pincelada só, e a terra que racha em volta */
  x.save();
  x.translate(X, g.y + 2);
  x.scale(1, 0.34);
  glow(x, 0, 0, 20 + rx * 1.9, '60,140,255', 0.62 * g.open);
  x.restore();
  cracks(x, X, g.y + 2, 46, full, full * 0.9, 0.55 + 0.25 * sin(t * 5), SOUL, 10);
  enso(x, X, g.y + 2, rx + 15, full, SOUL, 0.85 * full, 6, 0.34);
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
    /* fios de tinta e de luz que giram por cima da paisagem, sugados para o meio */
    for (let n = 0; n < 6; n++) {
      const a0 = (n / 6) * TAU - t * 1.7 * g.flow;
      swoosh(
        x,
        (u, v) => {
          const a = a0 - (1 - u) * 2.1 * g.flow,
            r = 0.3 + 0.68 * u;
          return [X + cos(a) * (rx * r - v), Y + sin(a) * (ry * r - v)];
        },
        { paint: SOUL, long: 54, wide: 5, age: 0.3, seed: n + 2, lead: 0.4, ink: 0.9, alpha: 0.8 * full },
      );
    }
  }
  /* a borda: um rasgo de beiras vivas, que ardem como fogo; tinta por fora, branco por dentro */
  const w = Math.min(1, rx / 9),
    N = 150;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU,
      c = cos(a),
      s = sin(a),
      f =
        0.65 * grain(c * 7 + 40, s * 7 + 40 - t * 5, 3) + 0.35 * grain(c * 19 + 60, s * 19 + 60 - t * 11, 5),
      reach = 3 + 24 * f ** 2.2;
    for (let r = -2; r <= reach; r += 1.6) {
      const q = r / reach,
        b = a + Math.max(0, r) * 0.022 * g.flow,
        far = r * (0.35 + 0.65 * w);
      dot(
        x,
        r < 0
          ? '#f4fbff'
          : q < 0.22
            ? rgba(SOUL[0], 0.95)
            : q < 0.5
              ? rgba(SOUL[1], 0.95)
              : q < 0.8
                ? rgba(SOUL[2], 0.9)
                : 'rgba(8,10,34,.75)',
        X + cos(b) * (rx + far),
        Y + sin(b) * (ry + far),
        2,
      );
    }
  }
  /* raios que escapam e se agarram ao chão e ao ar */
  const beat = floor(t * 13);
  for (let i = 0; i < 4; i++) {
    if (hash(beat, i) < 0.4) continue;
    const a = hash(beat, i + 9) * TAU,
      r = 16 + hash(beat, i + 20) * 24;
    bolt(
      x,
      X + cos(a) * rx,
      Y + sin(a) * ry,
      X + cos(a + 0.3) * (rx + r),
      Math.min(g.y + 5, Y + sin(a + 0.3) * (ry + r)),
      6,
      beat + i,
      g.open,
      SOUL,
    );
  }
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
  /* fagulhas e cinza, em riscos, que ele puxa ou sopra */
  for (let i = 0; i < 46; i++) {
    const u = (t * (0.5 + hash(i, 1) * 0.5) + hash(i, 2)) % 1,
      out = g.flow > 0 ? u : 1 - u,
      light = g.open * sin(u * Math.PI);
    for (let n = 0; n < 6; n++) {
      const o = out + n * 0.02,
        a = hash(i, 3) * TAU + (1 - o) * 1.6 * g.flow,
        r = 0.9 + o * (0.9 + hash(i, 4) * 0.9);
      dot(
        x,
        rgba(i % 5 ? SOUL[n < 2 ? 0 : n < 4 ? 1 : 2] : '10,12,34', light * (1 - n / 6)),
        X + cos(a) * rx * r * 1.15,
        Y + sin(a) * ry * r,
        n < 2 && i % 3 === 0 ? 2 : 1,
      );
    }
  }
}

/** a energia que corre do ar para a mão, antes de o portal se abrir; k: força */
export function gathering(x: Ctx, X: number, Y: number, k: number, t: number): void {
  if (k <= 0) return;
  glow(x, X, Y, 30 + 34 * k, '90,180,255', 0.6 * k);
  glow(x, X, Y, 8 + 10 * k, '255,255,255', 0.85 * k);
  for (let i = 0; i < 44; i++) {
    const u = (t * (0.9 + hash(i, 1) * 0.6) + hash(i, 2)) % 1,
      far = (1 - u) ** 1.4 * (34 + hash(i, 4) * 46),
      a = hash(i, 3) * TAU + u * 3;
    for (let n = 0; n < 9; n++)
      dot(
        x,
        rgba(SOUL[n < 2 ? 0 : n < 5 ? 1 : 2], k * u * (1 - n / 9)),
        X + cos(a - n * 0.035) * (far + n),
        Y + sin(a - n * 0.035) * (far + n) * 0.8,
        n < 2 && i % 3 === 0 ? 2 : 1,
      );
  }
  const beat = floor(t * 15);
  for (let i = 0; i < 3; i++) {
    const a = hash(beat, i) * TAU,
      r = 16 + 26 * k * hash(beat, i + 5);
    bolt(x, X, Y, X + cos(a) * r, Y + sin(a) * r * 0.85, 5, beat + i * 3, k, SOUL);
  }
}

/** o raio que sai da mão e abre o portal */
export function beam(x: Ctx, X: number, Y: number, g: Gate, k: number, t: number): void {
  if (k <= 0) return;
  const ex = g.x,
    ey = g.y - MIDDLE;
  const beat = floor(t * 18);
  for (let n = 0; n < 4; n++) bolt(x, X, Y, ex, ey, 4 + n * 4, beat * 5 + n, k * (n ? 0.8 : 1), SOUL);
  glow(x, ex, ey, 40, '200,240,255', 0.7 * k);
}

/** cada ponto das paredes do túnel vale por um quadrado deste tamanho */
const CELL = 5;
const INKS = [
  [3, 4, 14],
  [6, 9, 30],
  [10, 20, 58],
  [16, 38, 104],
  [28, 68, 164],
  [62, 124, 224],
  [140, 200, 255],
] as const;
/** as mesmas paredes, no portal que saiu do controle */
const ANGRY = [
  [10, 2, 10],
  [28, 4, 24],
  [58, 8, 38],
  [104, 16, 48],
  [160, 34, 60],
  [220, 86, 84],
  [255, 184, 168],
] as const;
let mist: HTMLCanvasElement | undefined;
/** as paredes do túnel: nuvens de tinta e de luz que giram e correm para fora */
/** rage: quanto do túnel já ficou vermelho, de 0 a 1 */
function walls(x: Ctx, w: number, h: number, X: number, Y: number, t: number, rage = 0): void {
  const cols = Math.ceil(w / CELL),
    rows = Math.ceil(h / CELL);
  if (!mist || mist.width !== cols || mist.height !== rows) mist = sheet(cols, rows);
  const q = ctxOf(mist),
    img = q.createImageData(cols, rows);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const dx = i * CELL - X,
        dy = (j * CELL - Y) / 0.86,
        deep = Math.log(Math.hypot(dx, dy) + 8),
        a = Math.atan2(dy, dx) + deep * 1.15 - t * 0.45,
        run = deep * 1.7 - t * 1.9,
        n =
          0.64 * grain(cos(a) * 2.2 + 30 + run * 0.5, sin(a) * 2.2 + 90 - run, 7) +
          0.36 * grain(cos(a) * 6 + 30 + run, sin(a) * 6 + 90 - run * 2.3, 9),
        /* dois tons vizinhos se misturam em xadrez */
        c = (rage && grain(cos(a) * 1.6 + 12, sin(a) * 1.6 + 50 - run * 0.4, 4) < rage ? ANGRY : INKS)[
          cl(floor((n - 0.24) * 9.4 + ((i + j) % 2) * 0.5), 0, 6)
        ]!,
        k = (j * cols + i) * 4;
      img.data[k] = c[0];
      img.data[k + 1] = c[1];
      img.data[k + 2] = c[2];
      img.data[k + 3] = 255;
    }
  q.putImageData(img, 0, 0);
  x.drawImage(mist, 0, 0, cols * CELL, rows * CELL);
}

/**
 * O TÚNEL entre os dois portais: anéis e riscos de luz que passam correndo, e o destino que cresce lá no fundo.
 * u: quanto já se atravessou, de 0 a 1; drift desenha quem viaja; rage: turbulência, de 0 a 1.
 */
export function tunnel(
  x: Ctx,
  w: number,
  h: number,
  id: Vista,
  u: number,
  t: number,
  drift: (X: number, Y: number) => void,
  rage = 0,
): void {
  const X = w / 2 + sin(t * 0.9) * 8 + rage * (sin(t * 2.7) * 34 + sin(t * 23) * 2),
    Y = h / 2 - 14 + cos(t * 1.2) * 5 + rage * (cos(t * 3.3) * 20 + sin(t * 29) * 2),
    far = Math.hypot(w, h) * 0.62;
  /* as paredes: pinceladas de tinta e de luz, torcidas, que correm do fundo até quem viaja */
  walls(x, w, h, X, Y, t * (1 + rage * 0.6), rage * 0.72);
  glow(x, X, Y, far, rage > 0.5 ? '150,20,50' : '26,72,190', 0.45);
  glow(x, X, Y, far * 0.4, '90,170,255', 0.6);
  for (let i = 0; i < 230; i++) {
    const z = (t * (0.45 + hash(i, 2) * 0.6) + hash(i, 3)) % 1,
      a = hash(i, 1) * TAU + t * 0.35,
      r = 12 + z * z * far * 1.25,
      long = 9 + z * z * 170,
      thick = 1 + floor(z * z * (1.5 + hash(i, 4) * 3.5)),
      dark = i % 3 === 0,
      c = dark ? '4,6,20' : SOUL[hash(i, 5) > 0.82 ? 0 : hash(i, 5) > 0.35 ? 1 : 2],
      gap = Math.max(1, thick * 0.7);
    for (let n = 0; n < long; n += gap) {
      const q = n / long,
        b = a + (r + n) * 0.0042;
      if (hash(floor(n / 3), i) < 0.12 + q * 0.3) continue;
      dot(
        x,
        rgba(c, cl(z * 3) * (dark ? 0.8 : 0.75) * (1 - q)),
        X + cos(b) * (r + n),
        Y + sin(b) * (r + n) * 0.86,
        Math.max(1, floor(thick * (1 - q * 0.7))),
      );
    }
  }
  /* raios que correm em volta, e às vezes atravessam o caminho */
  const beat = floor(t * 11);
  for (let i = 0; i < 5 + rage * 7; i++) {
    const a = hash(beat, i) * TAU,
      r = 30 + hash(beat, i + 7) * far * 0.6,
      b = a + 0.5 + hash(beat, i + 13) * 0.6;
    bolt(
      x,
      X + cos(a) * r,
      Y + sin(a) * r * 0.86,
      X + cos(b) * r * 1.5,
      Y + sin(b) * r * 1.3,
      13 + rage * 8,
      beat + i,
      0.9,
      rage > 0.3 && i % 3 ? BLOOD : SOUL,
    );
  }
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
  drift(
    w / 2 + sin(t * 1.4) * 5 + rage * sin(t * 2.1) * 62,
    h / 2 + 62 - rage * (24 + cos(t * 2.9) * 26) + sin(t * 2.2) * 4 - 26 * ss(0.5, 1, u),
  );
}
