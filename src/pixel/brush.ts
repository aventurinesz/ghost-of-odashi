import { TAU, abs, cl, cos, floor, hash, max, min, sin, type Ctx } from '../art/util';

/*
 * O PINCEL: todos os golpes são pinceladas de tinta sumi com luz por dentro. As cerdas se abrem no fim do
 * traço, falham onde a tinta acaba e respingam. Aqui estão o traço, o raio, a faísca, a poeira e a rachadura.
 */
const inks = new Map<string, string[]>();
/** cor com transparência; os textos ficam guardados, porque montar um para cada ponto pesaria */
export const rgba = (c: string, a: number): string => {
  let row = inks.get(c);
  if (!row) inks.set(c, (row = []));
  const k = (cl(a) * 24 + 0.5) | 0;
  return (row[k] ??= `rgba(${c},${(k / 24).toFixed(3)})`);
};
const GRAIN = Float32Array.from({ length: 4096 }, (_, i) => hash(i, 7));
/** o mesmo ruído suave de cloud(), sorteado uma vez só: serve para o que é redesenhado a cada quadro */
export function grain(X: number, Y: number, seed = 0): number {
  const a = X + seed * 17.37,
    b = Y + seed * 31.71,
    i = floor(a),
    j = floor(b),
    p = a - i,
    q = b - j,
    u = p * p * (3 - 2 * p),
    v = q * q * (3 - 2 * q),
    r0 = (j & 63) << 6,
    r1 = ((j + 1) & 63) << 6,
    c0 = i & 63,
    c1 = (i + 1) & 63,
    top = GRAIN[r0 + c0]! + (GRAIN[r0 + c1]! - GRAIN[r0 + c0]!) * u,
    low = GRAIN[r1 + c0]! + (GRAIN[r1 + c1]! - GRAIN[r1 + c0]!) * u;
  return top + (low - top) * v;
}
export const ease = (u: number): number => 1 - (1 - cl(u)) ** 3;
export const SUMI = '12,8,18';

/** um ponto do tamanho certo, sem buracos entre vizinhos */
export const dot = (x: Ctx, c: string, X: number, Y: number, s = 1): void => {
  x.fillStyle = c;
  x.fillRect(floor(X), floor(Y), s, s);
};

/** as cores de um traço, da luz à sombra: miolo, corpo e beirada */
export type Paint = readonly [string, string, string];
export const STEEL: Paint = ['255,252,244', '226,216,202', '128,112,112'];
/** a luz do braço */
export const SOUL: Paint = ['240,250,255', '116,192,255', '34,92,214'];
export const BLOOD: Paint = ['255,226,196', '226,54,38', '112,10,22'];

interface Swoosh {
  paint: Paint;
  /** comprimento e largura, em pontos */
  long: number;
  wide: number;
  /** quanto já se apagou, de 0 a 1 */
  age: number;
  seed?: number;
  /** quanta sombra de tinta acompanha a luz, de 0 a 1 */
  ink?: number;
  /** o traço é mais largo perto da frente (1) ou no meio (0) */
  lead?: number;
  alpha?: number;
  /** não afina na ponta: serve para metades que se encontram no meio */
  whole?: boolean;
}
/**
 * Uma pincelada. at(u, v) diz onde fica cada ponto dela: u vai do rabo (0) à ponta (1); v, da beira que corta
 * (0) à beira que se desfaz (1), em proporção da largura.
 */
export function swoosh(x: Ctx, at: (u: number, v: number) => readonly [number, number], o: Swoosh): void {
  const { paint, long, wide, age, seed = 1, ink = 0.7, lead = 0.6, alpha = 1, whole = false } = o,
    [core, body, edge] = paint,
    /* as pinceladas enormes são feitas de pontos maiores, para não pesar */
    big = wide >= 26 ? 2 : 1,
    steps = Math.ceil((long * (big > 1 ? 1.45 : 1.12)) / big),
    rows = Math.ceil((wide * (big > 1 ? 1.45 : 1.12)) / big),
    peak = whole ? 1 : 0.5 + lead * 0.3,
    wet = 1 - age * age;
  for (let j = rows; j >= 0; j--) {
    const v = j / rows,
      /* cada cerda começa num ponto e tem a sua própria quantidade de tinta */
      from = hash(j, seed) * 0.5 * (0.25 + v) + age * (0.35 + 0.5 * v),
      full = hash(j + 40, seed);
    for (let i = floor(from * steps); i <= steps; i++) {
      const u = i / steps,
        /* fino nas duas pontas */
        w = u < peak ? sin((u / peak) * 1.57) ** 1.25 : cos(((u - peak) / (1 - peak)) * 1.5) ** 0.7;
      if (v > 0.05 && v > w * 1.02) {
        /* depois do ponto mais largo, a cerda não aparece mais */
        if (u > peak) break;
        continue;
      }
      /* a tinta falha em riscos ao longo do traço */
      const dry = grain(u * long * 0.16, j * 1.9 * big, seed);
      if (dry < 0.16 + v * 0.3 + age * 0.75 - u * 0.24 - (v < 0.2 ? 0.3 * wet : 0)) continue;
      const q = w > 0.02 ? v / w : 1,
        light = alpha * wet * (0.3 + 0.7 * u) * (0.75 + 0.25 * full);
      if (q >= 0.76 && !ink) continue;
      const [X, Y] = at(u, v * wide);
      if (q < 0.2) dot(x, rgba(core, light * 1.2), X, Y, u > 0.4 ? 2 : big);
      else if (q < 0.52) dot(x, rgba(body, light * 0.95), X, Y, big);
      else if (q < 0.76) dot(x, rgba(edge, light * 0.8), X, Y, big);
      else dot(x, rgba(SUMI, light * ink), X, Y, big);
    }
  }
}

/** traço reto e afiado, de um ponto a outro */
export function lance(
  x: Ctx,
  X: number,
  Y: number,
  turn: number,
  from: number,
  to: number,
  o: Omit<Swoosh, 'long'>,
): void {
  const c = cos(turn),
    s = sin(turn),
    long = abs(to - from);
  for (const side of [-1, 1])
    swoosh(
      x,
      (u, v) => {
        const r = from + (to - from) * u;
        return [X + c * r - s * v * side, Y + (s * r + c * v * side) * 0.92];
      },
      { ...o, long, wide: o.wide / 2, seed: (o.seed ?? 1) + side },
    );
}

/** meia-lua em volta de um ponto; r é o raio da beira que corta */
export function crescent(
  x: Ctx,
  X: number,
  Y: number,
  r: number,
  from: number,
  to: number,
  flat: number,
  o: Omit<Swoosh, 'long'>,
): void {
  swoosh(
    x,
    (u, v) => {
      const a = from + (to - from) * u;
      return [X + cos(a) * (r - v), Y + sin(a) * (r - v) * flat];
    },
    { ...o, long: abs(to - from) * r },
  );
}

/** parede de ar comprimido: uma meia-lua igual dos dois lados, de costas para quem bate; half: a abertura */
export function bow(
  x: Ctx,
  X: number,
  Y: number,
  r: number,
  turn: number,
  half: number,
  flat: number,
  o: Omit<Swoosh, 'long'>,
): void {
  for (const s of [-1, 1])
    crescent(x, X, Y, r, turn + s * half, turn, flat, { ...o, whole: true, seed: (o.seed ?? 1) + s });
}

/** faíscas: riscos que afinam atrás de si, na direção turn, abertos em spread */
export function sparks(
  x: Ctx,
  X: number,
  Y: number,
  turn: number,
  spread: number,
  n: number,
  far: number,
  u: number,
  paint: Paint,
  fall = 10,
  seed = 1,
): void {
  if (u >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = turn + (hash(i, seed) - 0.5) * spread,
      v = 0.35 + hash(i, seed + 1) * 0.65,
      life = 0.55 + hash(i, seed + 2) * 0.45,
      k = u / life;
    if (k >= 1) continue;
    const r = ease(k) * far * v,
      tail = (1 - k) * (4 + v * 9);
    for (let j = 0; j < tail; j++) {
      const q = max(0, r - j);
      dot(
        x,
        rgba(paint[j < 2 ? 0 : j < tail * 0.55 ? 1 : 2], (1 - k * k) * (1 - j / (tail + 1))),
        X + cos(a) * q,
        Y + sin(a) * q * 0.86 + k * k * fall,
        j < 2 && k < 0.4 ? 2 : 1,
      );
    }
  }
}

/** respingo de tinta: gotas de tamanhos diferentes, que caem */
export function spatter(
  x: Ctx,
  X: number,
  Y: number,
  turn: number,
  spread: number,
  n: number,
  far: number,
  u: number,
  color = SUMI,
  seed = 5,
): void {
  if (u >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = turn + (hash(i, seed) - 0.5) * spread,
      r = ease(u * 1.2) * far * (0.25 + hash(i, seed + 3) ** 1.5 * 0.75),
      s = hash(i, seed + 4) > 0.75 ? 3 : hash(i, seed + 4) > 0.35 ? 2 : 1;
    dot(
      x,
      rgba(color, 0.9 * (1 - u ** 2)),
      X + cos(a) * r,
      Y + sin(a) * r * 0.8 + u * u * 15,
      max(1, s - floor(u * 2)),
    );
  }
}

/** raio: caminho quebrado entre dois pontos, com galhos */
export function bolt(
  x: Ctx,
  X0: number,
  Y0: number,
  X1: number,
  Y1: number,
  amp: number,
  seed: number,
  a: number,
  paint: Paint,
  forks = 1,
): void {
  if (a <= 0) return;
  const long = Math.hypot(X1 - X0, Y1 - Y0) || 1,
    n = max(3, floor(long / 7)),
    nx = -(Y1 - Y0) / long,
    ny = (X1 - X0) / long,
    knots = Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n,
        off = i && i < n ? (hash(i, seed) - 0.5) * 2 * amp : 0;
      return [X0 + (X1 - X0) * u + nx * off, Y0 + (Y1 - Y0) * u + ny * off] as const;
    }),
    line = (p: readonly [number, number], q: readonly [number, number], thin: boolean) => {
      const m = max(1, Math.ceil(max(abs(q[0] - p[0]), abs(q[1] - p[1]))));
      for (const layer of thin ? [1] : [2, 0])
        for (let i = 0; i <= m; i++) {
          const X = p[0] + ((q[0] - p[0]) * i) / m,
            Y = p[1] + ((q[1] - p[1]) * i) / m;
          if (layer === 2) {
            x.fillStyle = rgba(paint[2], a * 0.45);
            x.fillRect(floor(X) - 1, floor(Y) - 1, 3, 3);
          } else dot(x, rgba(paint[layer]!, a), X, Y);
        }
    };
  for (let i = 0; i < n; i++) {
    line(knots[i]!, knots[i + 1]!, false);
    if (forks && i && hash(i, seed + 9) < 0.34) {
      const [p, q] = knots[i]!,
        t = Math.atan2(Y1 - Y0, X1 - X0) + (hash(i, seed + 11) - 0.5) * 2.2,
        r = 5 + hash(i, seed + 12) * 9;
      line([p, q], [p + cos(t) * r, q + sin(t) * r], true);
    }
  }
}

/** nuvem de poeira, com luz em cima e sombra embaixo */
export function puff(x: Ctx, X: number, Y: number, r: number, a: number, rgb: Paint): void {
  if (a <= 0.02 || r < 1) return;
  /* três bolas que se juntam: a de baixo é sombra, a de cima pega a luz */
  for (const [ox, oy, k, tone] of [
    [0, 0.16, 1, 2],
    [-0.12, -0.08, 0.84, 1],
    [-0.2, -0.3, 0.52, 0],
  ] as const) {
    const q = r * k,
      cx = X + ox * r,
      cy = Y + oy * r;
    x.fillStyle = rgba(rgb[tone], a * (tone === 2 ? 0.6 : 0.5));
    for (let j = -floor(q); j <= q; j++) {
      const half = Math.round(Math.sqrt(max(0, q * q - j * j)));
      if (half) x.fillRect(floor(cx) - half, floor(cy) + floor(j * 0.86), half * 2, 1);
    }
  }
}
export const EARTH: Paint = ['214,198,176', '152,132,114', '84,68,64'];
export const SMOKE: Paint = ['112,92,92', '66,52,56', '30,22,28'];

/** parede de poeira que se abre rente ao chão */
export function dustRing(x: Ctx, X: number, Y: number, r: number, u: number, n: number, rgb = EARTH): void {
  if (u <= 0 || u >= 1) return;
  const open = ease(u);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + hash(i, 3) * 0.5,
      k = 0.72 + hash(i, 7) * 0.4;
    puff(
      x,
      X + cos(a) * r * open * k,
      Y + sin(a) * r * open * k * 0.45 - open * 5 * hash(i, 9),
      2.5 + 5.5 * open * (0.5 + hash(i, 5)),
      0.62 * (1 - u) ** 1.2,
      rgb,
    );
  }
}

/** rachaduras que se abrem do meio para fora; heat: quanto brilham por dentro */
export function cracks(
  x: Ctx,
  X: number,
  Y: number,
  r: number,
  open: number,
  a: number,
  heat: number,
  paint: Paint,
  arms = 8,
): void {
  if (a <= 0) return;
  for (let i = 0; i < arms; i++) {
    let t = (i / arms) * TAU + hash(i, floor(X)) * 0.7,
      p = X,
      q = Y;
    const long = r * (0.55 + hash(i, floor(Y)) * 0.45) * open;
    for (let k = 0; k < long; k++) {
      if (k % 4 === 0) t += (hash(i * 9 + k, floor(X)) - 0.5) * 1.1;
      p += cos(t);
      q += sin(t) * 0.5;
      const thin = k / (r || 1);
      x.fillStyle = rgba(SUMI, a * 0.85);
      x.fillRect(floor(p) - 1, floor(q), thin < 0.5 ? 3 : 2, 2);
      if (heat > thin) dot(x, rgba(paint[thin < heat * 0.35 ? 0 : thin < heat * 0.7 ? 1 : 2], a), p, q);
    }
  }
}

/** pedras que saltam e giram */
export function rocks(x: Ctx, X: number, Y: number, u: number, n: number, wide: number, high: number): void {
  if (u >= 1) return;
  for (let i = 0; i < n; i++) {
    const s = (i + 0.5) / n - 0.5 + (hash(i, 1) - 0.5) * 0.2,
      up = 4 * high * (0.15 + hash(i, 2) * 0.85) * u * (1 - u),
      a = floor(X + s * wide * (0.3 + u)),
      b = floor(Y - up + abs(s) * 4),
      z = hash(i, 6) > 0.6 ? 4 : hash(i, 6) > 0.25 ? 3 : 2;
    x.globalAlpha = min(1, (1 - u) * 4);
    /* lasca de pedra: luz numa quina, sombra na outra, e um rastro de pó */
    const lean = hash(i, 8) > 0.5 ? 1 : 0;
    x.fillStyle = '#1b1419';
    x.fillRect(a + lean, b + 1, z, z);
    x.fillStyle = '#4a3e42';
    x.fillRect(a, b, z, z - 1);
    x.fillStyle = '#7d6c6a';
    x.fillRect(a + lean, b, z - 1, 1);
    if (u < 0.6) {
      x.fillStyle = 'rgba(152,132,114,.35)';
      x.fillRect(a, b + (u < 0.5 ? z + 1 : -2), 1, 2);
    }
  }
  x.globalAlpha = 1;
}

/**
 * Labareda: o desenho sai de um ruído que sobe, por isso nunca se repete. h é a altura e w, a meia largura.
 * fade: de 1, inteira, a 0, só fumaça
 */
export function pyre(
  x: Ctx,
  X: number,
  Y: number,
  w: number,
  h: number,
  t: number,
  fade: number,
  paint: Paint,
): void {
  for (let j = 0; j < h; j += 2) {
    const v = j / h,
      half = w * (1.1 - v * 0.72),
      sway = sin(t * 9 - j * 0.16 + X) * 2.6 * v;
    for (let i = -half; i <= half; i += 2) {
      const q = abs(i) / half,
        n =
          grain((i + X) / 7, (j - t * 92) / 7, 3) * 0.62 +
          grain((i * 1.4 + X) / 4, (j * 0.6 - t * 124) / 4, 5) * 0.38,
        heat = n + 0.5 - q * 0.62 - v * 0.78 - (1 - fade) * 0.55;
      if (heat < 0.16) continue;
      x.fillStyle =
        heat > 0.86
          ? rgba(paint[0], fade)
          : heat > 0.72
            ? rgba('255,214,120', fade)
            : heat > 0.48
              ? rgba(paint[1], 0.96 * fade)
              : heat > 0.27
                ? rgba(paint[2], 0.9 * fade)
                : rgba('46,16,22', 0.6 * fade);
      x.fillRect(floor(X + i + sway), floor(Y - j), 2, 2);
    }
  }
}

/** ensô: o círculo de uma pincelada só, deitado no chão; full: quanto dele já foi traçado */
export function enso(
  x: Ctx,
  X: number,
  Y: number,
  r: number,
  full: number,
  paint: Paint,
  a: number,
  seed = 3,
  flat = 0.44,
): void {
  if (full <= 0 || a <= 0) return;
  const steps = Math.ceil(TAU * r * full * 1.2);
  for (let j = 0; j < 6; j++) {
    const off = j - 2.5 + hash(j, seed),
      stop = 1 - hash(j, seed + 1) * 0.14;
    for (let i = 0; i < steps * stop; i++) {
      const u = i / (TAU * r * 1.2),
        t = u * TAU - 1.9;
      if (grain(u * 26, j * 2.3, seed) < 0.2 + u * 0.34) continue;
      const thick = 1.15 - u * 0.7,
        c = j < 2 ? paint[0] : j < 4 ? paint[1] : SUMI;
      dot(
        x,
        rgba(c, a * (j < 4 ? 1 : 0.6)),
        X + cos(t) * (r - off * thick),
        Y + sin(t) * (r - off * thick) * flat,
      );
    }
  }
}
