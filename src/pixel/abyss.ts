import { TAU, abs, cl, cos, ctxOf, floor, hash, max, sheet, sin, type Ctx } from '../art/util';
import { cracks, dot, lance, puff, rgba, rocks, sparks, type Paint } from './brush';
import { R, cloud, glow } from './draw';
import { lantern } from './dream';
import { vapor } from './land';
import { bamboo, maple } from './springsArt';

/*
 * A CRIATURA SEM FORMA: uma escuridão que se levanta do chão do vale, com as árvores ainda nas costas, e se enche
 * de olhos roxos. Ninguém sabe onde ela termina.
 */
export const VOID: Paint = ['246,226,255', '176,84,255', '74,20,140'];
const HAZE: Paint = ['92,56,132', '46,24,78', '14,6,28'];
/** metade da largura e altura, em pontos */
const WIDE = 268;
const HIGH = 158;

/** a altura do corpo em cada coluna; nunca fica parada */
const crest = (i: number, t: number): number => {
  const u = i / WIDE,
    dome = Math.sqrt(max(0, 1 - u * u));
  return (
    HIGH *
    dome *
    (0.62 +
      0.3 * cloud(i + 900, t * 9, 44, 3) +
      0.1 * sin(i * 0.045 + t * 0.9) +
      0.06 * cloud(i + 900, t * 26, 9, 5))
  );
};

/** o que ela levou junto quando se levantou: coluna, desenho e quanto se inclina */
const CARRIED: [number, 'maple' | 'bamboo' | 'lamp', number, number][] = [
  [-206, 'bamboo', 0, -0.2],
  [-150, 'maple', 3, -0.12],
  [-84, 'bamboo', 1, 0.1],
  [-46, 'lamp', 0, 0.3],
  [62, 'maple', 7, 0.14],
  [118, 'bamboo', 2, -0.06],
  [168, 'maple', 5, 0.22],
  [214, 'bamboo', 0, 0.26],
];
const dusky = new Map<string, HTMLCanvasElement>();
/** a mesma árvore, quase engolida pela escuridão */
function swallowed(kind: 'maple' | 'bamboo' | 'lamp', k: number): HTMLCanvasElement {
  const key = kind + k;
  let c = dusky.get(key);
  if (c) return c;
  const from = kind === 'maple' ? maple(k) : kind === 'bamboo' ? bamboo(k) : undefined;
  c = sheet(from?.width ?? 44, from?.height ?? 60);
  const x = ctxOf(c);
  if (from) x.drawImage(from, 0, 0);
  else lantern(x, 22, 56, 0);
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = 'rgba(20,6,40,.66)';
  x.fillRect(0, 0, c.width, c.height);
  dusky.set(key, c);
  return c;
}
/** pinta adiantado o que ela carrega */
export function* stirAbyss(): Generator<void> {
  for (const [, kind, k] of CARRIED) {
    swallowed(kind, k);
    yield;
  }
}

/** o corpo se redesenha 15 vezes por segundo: é grande demais para mais do que isso */
const BODY = { w: 720, h: 350, base: 310 };
let body: HTMLCanvasElement | undefined;
let drawn = '';
/** o corpo, atrás de tudo; up: quanto já se levantou; ache: levou um golpe agora */
export function abyss(x: Ctx, X: number, base: number, up: number, t: number, ache: number): void {
  if (up <= 0) return;
  body ??= sheet(BODY.w, BODY.h);
  const key = `${floor(t * 15)}/${ache > 0}`;
  if (key !== drawn) {
    drawn = key;
    const c = ctxOf(body);
    c.clearRect(0, 0, BODY.w, BODY.h);
    shape(c, BODY.w / 2, BODY.base, up, t, ache);
  }
  x.drawImage(body, floor(X) - BODY.w / 2, floor(base) - BODY.base);
}
function shape(x: Ctx, X: number, base: number, up: number, t: number, ache: number): void {
  const high = (i: number) => crest(i, t) * up;
  /* as árvores tombam para os lados e tremem */
  for (const [i, kind, k, lean] of CARRIED) {
    const c = swallowed(kind, k);
    x.save();
    x.translate(X + i, base - high(i) + 16);
    x.rotate((lean + 0.03 * sin(t * 1.7 + i)) * up);
    x.drawImage(c, -(c.width >> 1), 8 - c.height);
    x.restore();
  }
  for (let i = -WIDE; i <= WIDE; i += 2) {
    const h = floor(high(i));
    if (h < 2) continue;
    const top = base - h,
      vein = cloud(i + 500, t * 14, 15, 8);
    R(x, '#06030c', X + i, top, 2, h + 5);
    /* a beirada pega um resto de luz roxa, e escorre para dentro */
    R(x, ache > 0 ? '#e0b0ff' : '#4a2274', X + i, top, 2, 2);
    R(x, '#24103e', X + i, top + 2, 2, 3 + floor(9 * vein));
    if (hash(i, 2) > 0.5) {
      const Y = (hash(i, 3) * h + t * (6 + 9 * hash(i, 4))) % h;
      R(x, '#150a26', X + i, base - Y, 2, 5 + floor(hash(i, 5) * 16 * up));
    }
  }
  /* a terra rasgada de onde saiu */
  for (let i = 0; i < 34; i++) {
    const a = (i / 33) * 2 - 1,
      X1 = X + a * WIDE * 0.96,
      r = 5 + hash(i, 9) * 8;
    puff(x, X1, base + 1 + hash(i, 7) * 5, r, 0.9 * up, ['74,58,70', '44,32,46', '18,12,24']);
  }
  for (let i = 0; i < 20; i++) {
    const u = (t * 0.16 + hash(i, 1)) % 1,
      c = (hash(i, 2) * 2 - 1) * WIDE * 0.9;
    vapor(x, X + c + sin(t + i) * 8, base - high(c) - u * 34, 6 + u * 12, 0.5 * (1 - u) * up, i, '44,20,74');
  }
}

/** olhos: coluna, altura, tamanho */
const EYES: [number, number, number][] = [
  [0, 68, 25],
  [-62, 90, 10],
  [-94, 66, 13],
  [-40, 58, 7],
  [-116, 94, 6],
  [-24, 108, 6],
  [48, 98, 9],
  [58, 62, 12],
  [100, 86, 8],
  [128, 56, 10],
  [152, 82, 6],
  [178, 50, 7],
  [88, 42, 5],
  [-72, 40, 5],
  [34, 36, 5],
];
/** onde fica o olho do meio, em relação ao pé do corpo */
export const PUPIL = { x: 0, y: -68 };

/** um olho: amêndoa roxa com uma fenda; open: de 0 a 1; (dx, dy): para onde olha */
function eye(
  x: Ctx,
  X: number,
  Y: number,
  s: number,
  open: number,
  dx: number,
  dy: number,
  heat: number,
): void {
  if (open < 0.06) return void R(x, '#7a3ac0', X - s, Y, s * 2, 1);
  const tall = max(1, floor(s * 0.62 * open));
  glow(x, X, Y, s * (3.2 + heat * 2), '150,50,255', (0.42 + 0.4 * heat) * open);
  for (let j = -tall; j <= tall; j++) {
    const v = j / (tall + 0.5),
      half = s * (1 - abs(v) ** 1.5),
      iris = s * 0.52 * Math.sqrt(max(0, 1 - v * v * 0.8)),
      cx = X + dx * s * 0.34;
    R(x, '#1a0630', X - half - 1, Y + j, half * 2 + 2, 1);
    R(x, '#5a1a9c', X - half, Y + j, half * 2, 1);
    const a = max(X - half, cx - iris),
      b = Math.min(X + half, cx + iris);
    if (b > a) {
      R(x, heat > 0.5 ? '#f0c8ff' : '#b45cff', a, Y + j, b - a, 1);
      if (abs(v) < 0.62)
        R(x, heat > 0.5 ? '#ffffff' : '#e6b8ff', a + (b - a) * 0.24, Y + j, (b - a) * 0.52, 1);
    }
    const slit = max(1, s * 0.13 * (1 - v * v));
    if (abs(v) < 0.9) R(x, '#0a0212', cx - slit, Y + j + dy, slit * 2, 1);
  }
  if (s > 9) R(x, '#ffffff', X - s * 0.3, Y - tall * 0.5, 2, 2);
}

/** os olhos, por cima da noite; shown: quantos já se abriram, de 0 a 1; heat: o do meio se acende */
export function gaze(
  x: Ctx,
  X: number,
  base: number,
  up: number,
  t: number,
  o: { shown: number; heat: number; prey: { x: number; y: number }; ache: number },
): void {
  const { shown, heat, prey, ache } = o;
  if (up <= 0.2 || shown <= 0) return;
  /* círculos que não deviam estar ali giram em volta do olho do meio */
  for (let n = 0; n < 3; n++) {
    const r = 38 + n * 15 + 3 * sin(t * 1.3 + n),
      N = 30 + n * 12;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU + t * (n % 2 ? -0.4 : 0.3);
      if (hash(i, n) < 0.3) continue;
      dot(
        x,
        rgba(VOID[1], (0.32 + 0.3 * heat) * shown),
        X + cos(a) * r,
        base + PUPIL.y * up + sin(a) * r * 0.62,
        n ? 1 : 2,
      );
    }
  }
  EYES.forEach(([i, h, s], n) => {
    const Y = base - h * up + sin(t * 0.8 + n * 1.7) * 3,
      px = X + i + sin(t * 0.5 + n) * 4,
      far = Math.hypot(prey.x - px, prey.y - Y) || 1,
      /* cada um pisca na sua hora */
      blink = n && sin(t * 0.9 + n * 2.3) > 0.94 ? 0 : 1,
      open = cl(shown * 2.6 - n * 0.11) * blink * (ache > 0 ? 0.45 : 1);
    if (shown * 2.6 > n * 0.11)
      eye(x, px, Y, s, open, (prey.x - px) / far, ((prey.y - Y) / far) * 2, n ? heat * 0.4 : heat);
  });
}

/** aviso no chão: a sombra que cresce até a mão cair */
export function doomMark(x: Ctx, X: number, Y: number, r: number, u: number, t: number): void {
  x.fillStyle = `rgba(10,2,22,${(0.3 + 0.45 * u).toFixed(2)})`;
  x.beginPath();
  x.ellipse(floor(X), floor(Y), r * (0.35 + 0.65 * u), r * 0.55 * (0.35 + 0.65 * u), 0, 0, TAU);
  x.fill();
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * TAU + t;
    if (i % 4 === 3) continue;
    dot(x, rgba(VOID[u > 0.75 ? 0 : 1], 0.45 + 0.55 * u), X + cos(a) * r, Y + sin(a) * r * 0.55, 2);
  }
}

/** o braço que sai do corpo, passa por cima e cai em (X, Y); down: 0 no alto, 1 no chão; k: quanto existe */
export function arm(
  x: Ctx,
  from: { x: number; y: number },
  X: number,
  Y: number,
  down: number,
  k: number,
  t: number,
  size = 1,
): void {
  if (k <= 0) return;
  const lift = (1 - down) * 130,
    hx = X,
    hy = Y - 6 - lift,
    mx = (from.x + X) / 2,
    my = Math.min(from.y, hy) - 74,
    N = 46;
  for (const layer of [0, 1])
    for (let i = 0; i <= N * k; i++) {
      const u = i / N,
        a = (1 - u) * (1 - u),
        b = 2 * u * (1 - u),
        c = u * u,
        px = from.x * a + mx * b + hx * c + sin(u * 9 + t * 5) * 3 * (1 - u),
        py = from.y * a + my * b + hy * c,
        r = (15 - 7 * u) * size;
      if (layer) R(x, '#08040f', px - r, py - r, r * 2, r * 2);
      else if (u > 0.3) R(x, '#4a2274', px - r - 1, py - r - 2, r * 2 + 2, r * 2 + 3);
      if (layer && i % 5 === 2) R(x, '#7a34c4', px - 2 + sin(i) * r * 0.5, py - 2, 3, 2);
    }
  if (k < 1) return;
  /* a mão: dedos compridos demais, abertos no chão */
  for (let i = 0; i < 6; i++) {
    const a = -0.5 + (i / 5) * (Math.PI + 1),
      long = (24 + 6 * hash(i, 4)) * size;
    for (let q = 0; q < long; q += 2) {
      const v = q / long,
        r = (5 - 3.6 * v) * size,
        px = hx + cos(a) * q,
        py = hy + sin(a) * q * 0.55 - sin(v * Math.PI) * 9 * size;
      R(x, '#4a2274', px - r, py - r - 1, r * 2, 2);
      R(x, v > 0.86 ? '#d9a4ff' : '#08040f', px - r, py - r + 1, r * 2, r * 2);
    }
  }
  R(x, '#08040f', hx - 11 * size, hy - 9 * size, 22 * size, 15 * size);
}

/** espinhos de escuridão que rompem o chão; u: de 0 a 1 */
export function thorn(x: Ctx, X: number, Y: number, u: number, seed: number): void {
  if (u <= 0 || u >= 1) return;
  const grow = cl(u * 6) * cl((1 - u) * 4);
  cracks(x, X, Y, 26, 1, grow, 0.9, VOID, 7);
  for (let n = 0; n < 5; n++) {
    const lean = (n - 2) * 0.24 + (hash(n, seed) - 0.5) * 0.2,
      h = (46 - abs(n - 2) * 11) * grow;
    for (let j = 0; j < h; j++) {
      const w = max(1, 6 * (1 - j / h));
      R(x, '#07030d', X + (n - 2) * 6 + lean * j - w / 2, Y - j, w, 1);
      R(x, j > h - 5 ? '#e6b8ff' : '#6a2cb0', X + (n - 2) * 6 + lean * j - w / 2, Y - j, 1, 1);
    }
  }
  rocks(x, X, Y, u * 1.4, 6, 46, 30);
}

/** o olhar que queima: do olho do meio até um ponto do chão */
export function stare(x: Ctx, X0: number, Y0: number, X1: number, Y1: number, k: number, t: number): void {
  if (k <= 0) return;
  const turn = Math.atan2((Y1 - Y0) / 0.92, X1 - X0),
    long = Math.hypot(X1 - X0, (Y1 - Y0) / 0.92);
  glow(x, X1, Y1, 58, '170,80,255', 0.9 * k);
  for (const [wide, age, paint] of [
    [26, 0.1, VOID],
    [9, 0, ['255,255,255', '246,226,255', '200,140,255']],
  ] as const)
    lance(x, X0, Y0, turn, 0, long, {
      paint: paint as Paint,
      wide: wide * k,
      age,
      seed: floor(t * 18) % 7,
      ink: 0,
      lead: 0.9,
    });
  sparks(x, X1, Y1, -1.57, 2.6, 12, 40, (t * 3) % 1, VOID, 16, floor(t * 3));
}

/** a parede de escuridão que fecha a volta; a e b: metade da largura e da altura da oval */
export function shroud(x: Ctx, X: number, Y: number, a: number, b: number, k: number, t: number): void {
  if (k <= 0) return;
  for (let i = 0; i < 46; i++) {
    const q = (i / 46) * TAU + t * 0.05,
      s = sin(q);
    /* atrás fica o corpo dela */
    if (s < -0.35) continue;
    const r = 16 + 7 * hash(i, 3);
    vapor(
      x,
      X + cos(q) * (a + 26 + 5 * sin(t + i)),
      Y + s * (b + 30) - 4 - 6 * sin(t * 0.7 + i * 2),
      r,
      0.72 * k,
      i,
      '38,18,62',
    );
  }
}

/** poeira escura que sobe quando a mão bate */
export function impactDust(x: Ctx, X: number, Y: number, u: number, size = 1): void {
  if (u <= 0 || u >= 1) return;
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU + hash(i, 1) * 0.5,
      r = (14 + 42 * (1 - (1 - u) ** 3) * (0.6 + 0.6 * hash(i, 2))) * size;
    puff(
      x,
      X + cos(a) * r,
      Y + sin(a) * r * 0.5 - u * 16 * hash(i, 3),
      (2 + 9 * u * (0.4 + hash(i, 4))) * size,
      0.6 * (1 - u) ** 1.3,
      HAZE,
    );
  }
  if (u < 0.3) glow(x, X, Y - 6, 70 * size, '190,110,255', 1 - u / 0.3);
}
