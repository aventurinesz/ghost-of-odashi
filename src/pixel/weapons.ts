import type { WeaponId } from '../art/arsenal';
import { cos, sin, type Ctx } from '../art/util';
import { crescent, dot, lance, rgba, sparks, swoosh } from './brush';
import { INK, R } from './draw';
import {
  WHIRL,
  THRUST,
  angleOf,
  hold,
  overhead,
  passed,
  swingAt,
  whirlAt,
  wielded,
  type Hold,
  type Side,
} from './moves';

/*
 * O DESENHO DAS ARMAS: na mão, guardada no corpo e no inventário, e o rastro que cada uma deixa no ar.
 * r anda pelo comprimento da arma, com 0 na mão da frente; o é o desvio para o lado do fio.
 */
type Dot = (r: number, o: number, c: string, s?: number) => void;

/** a cor da força de cada arma, da mais clara à mais escura */
export const GLOW: Record<WeaponId, readonly [string, string, string]> = {
  katana: ['255,255,255', '150,206,255', '62,128,232'],
  naginata: ['255,255,255', '168,244,250', '64,176,214'],
  kanabo: ['255,246,206', '255,170,62', '220,66,28'],
};

function katana(dot: Dot): void {
  const curve = (r: number) => -((Math.max(0, r) / 22) ** 2) * 2.2;
  for (let r = -6; r <= 23; r += 0.8) dot(r, curve(r) - 0.2, INK, r > 21 ? 3 : 4);
  /* cabo de cordão trançado */
  for (let r = -5; r < 1; r += 0.8) dot(r, 0, Math.floor(r) % 2 ? '#8a2c34' : '#e4cfa0');
  dot(-5.5, 0, '#d8a848');
  for (let r = 2; r <= 22; r += 0.7) {
    const o = curve(r);
    dot(r, o, r > 20 ? '#c4d4e2' : '#7e93a8');
    /* o fio, com a onda da têmpera */
    dot(r, o - 0.9 + 0.35 * sin(r * 1.3), '#f2f8fc', 1);
    dot(r, o + 0.6, '#aebfce', 1);
  }
  for (const r of [7, 14, 20]) dot(r, curve(r) - 0.9, '#ffffff', 2);
  for (const o of [-3, -2, -1, 0, 1, 2, 3]) dot(1.2, o, Math.abs(o) > 2 ? '#8a6020' : '#f0c860');
}

function naginata(dot: Dot): void {
  const curve = (r: number) => -((Math.max(0, r - 15) / 18) ** 2) * 6,
    wide = (r: number) => 1.6 + 1.6 * sin(Math.min(1, (r - 14) / 19) * Math.PI * 0.8);
  for (let r = -23; r <= 15; r += 0.9) dot(r, 0, INK, 4);
  for (let r = 14; r <= 34; r += 0.6) {
    const o = curve(r),
      w = r > 31 ? 0.6 : wide(r);
    for (let q = -w - 1; q <= w + 1; q++) dot(r, o + q, INK, 2);
  }
  /* haste laqueada, com anéis de metal */
  for (let r = -22; r <= 13; r += 0.9) {
    dot(r, 0, '#4a1c30');
    dot(r, -0.6, '#8c3c54', 1);
  }
  for (const r of [-22, -21, -12, -1, 7, 13]) {
    dot(r, 0, '#8fa9b8');
    dot(r, -0.6, '#e4f2f6', 1);
  }
  for (let r = 15; r <= 33; r += 0.5) {
    const o = curve(r),
      w = r > 31 ? 0.4 : wide(r);
    for (let q = -w; q <= w; q += 0.8)
      dot(r, o + q, q < -w * 0.35 ? '#f4ffff' : q < w * 0.4 ? '#a6dce8' : '#5a92ac', 1);
  }
  /* cristais de gelo grudados na lâmina */
  for (const [r, o] of [
    [19, 2.6],
    [24, 1.6],
    [28, -1],
  ] as const) {
    dot(r, o, '#ffffff', 2);
    dot(r + 1, o + 1, '#c8f6ff', 1);
  }
  /* franja de cordão branco embaixo da lâmina */
  for (let i = 0; i < 5; i++) dot(11.5 - i * 0.7, 2 + i, i > 3 ? '#8fc4d4' : '#e8f6fa', 2);
}

function kanabo(dot: Dot): void {
  const wide = (r: number) => 1.6 + Math.min(1, Math.max(0, r - 3) / 17) * 2.7;
  for (let r = -9; r <= 4; r += 0.9) dot(r, 0, INK, 4);
  for (let r = 3; r <= 29; r += 0.8) {
    const w = r > 27 ? wide(r) - 1.2 : wide(r);
    for (let q = -w - 1.2; q <= w + 1.2; q += 1.2) dot(r, q, INK, 2);
  }
  for (let r = -8; r <= 2; r += 0.9) dot(r, 0, Math.floor(r) % 3 ? '#6a4a34' : '#c89a60');
  for (const o of [-2, -1, 0, 1, 2]) dot(-8.5, o, '#a8a4ac');
  /* ferro escuro, claro do lado da luz */
  for (let r = 4; r <= 28; r += 0.7) {
    const w = r > 27 ? wide(r) - 1.4 : wide(r) - 0.3;
    for (let q = -w; q <= w; q += 0.9)
      dot(r, q, q < -w * 0.4 ? '#8c8894' : q < w * 0.35 ? '#5a5462' : '#38323e');
  }
  /* uma rachadura fina em que ainda se vê a brasa */
  for (let r = 8; r <= 25; r += 0.7) {
    const o = 1.1 * sin(r * 0.8);
    if (Math.floor(r / 5) % 2) dot(r, o, r % 3 < 1.4 ? '#ffb040' : '#d8481c', 1);
    else dot(r, o, '#8a2c1c', 1);
  }
  /* cravos */
  for (const r of [9, 15, 21, 26])
    for (const s of [-1, 1]) {
      dot(r, s * (wide(r) + 0.8), INK, 3);
      dot(r, s * (wide(r) + 0.4), s < 0 ? '#c4c0cc' : '#8c8894');
    }
}
const PAINT: Record<WeaponId, (dot: Dot) => void> = { katana, naginata, kanabo };

/** pinta a arma com a mão em (X, Y); half: só a metade que fica atrás (-1) ou na frente (1) do corpo */
function put(
  x: Ctx,
  by: WeaponId,
  X: number,
  Y: number,
  h: Pick<Hold, 'a' | 'long'>,
  flat: number,
  half = 0,
) {
  const c = cos(h.a),
    s = sin(h.a);
  PAINT[by]((r, o, color, size = 2) => {
    if (half && Math.sign(s * r || 1) !== half) return;
    R(x, color, X + c * r * h.long - s * o, Y + (s * r * h.long + c * o) * flat, size, size);
  });
}

/** a arma durante o golpe; sh é a altura dos ombros */
export function wield(x: Ctx, side: Side, sh: number, n: number, k: number, slant: number): void {
  const by = wielded(n);
  if (!by) return;
  const h = hold(side, n, swingAt(n, k), slant);
  put(x, by, h.x, sh + h.y, h, side === 'side' ? 1 : 0.86);
}

/** comprimento da arma, da mão à ponta, e a grossura da pincelada que ela deixa */
const TRAIL: Record<WeaponId, { tip: number; thick: number }> = {
  katana: { tip: 24, thick: 12 },
  naginata: { tip: 34, thick: 15 },
  kanabo: { tip: 28, thick: 19 },
};

/** o rastro que a arma deixa no ar; lit: só a luz, para brilhar por cima da noite */
export function trail(
  x: Ctx,
  side: Side,
  sh: number,
  n: number,
  k: number,
  slant: number,
  lit = false,
): void {
  const by = wielded(n);
  if (!by || n === WHIRL || k < 0.16 || k > 0.88) return;
  const p = passed(k),
    /* a tinta fica cheia até o fim do corte, e então seca */
    age = k < 0.42 ? 0 : (k - 0.42) / 0.46,
    paint = GLOW[by],
    { tip, thick } = TRAIL[by],
    flat = side === 'side' ? 1 : 0.8,
    look = {
      paint,
      age,
      seed: n * 7 + 1,
      ink: lit ? 0 : by === 'kanabo' ? 0.95 : 0.75,
      alpha: lit ? 0.5 : 1,
    };
  if (n === THRUST) {
    /* estocada: uma agulha comprida, com o ar se abrindo em volta da ponta */
    const h = hold(side, n, p, slant),
      X = h.x + cos(h.a) * tip,
      Y = sh + h.y + sin(h.a) * tip * flat,
      turn = Math.atan2(sin(h.a) * flat, cos(h.a));
    lance(x, X, Y, turn, -46, 20 + 8 * age, { ...look, wide: 11, lead: 0.5 });
    for (const s of [-1, 1])
      lance(x, X, Y, turn + s * 0.3, -30, -2, { ...look, wide: 5, seed: 9 + s, alpha: look.alpha * 0.8 });
    if (!lit) sparks(x, X, Y, turn, 1.1, 9, 30, age, paint, 4, n);
    return;
  }
  if (overhead(side, n)) {
    /* por sobre a cabeça: a pincelada desce à frente do corpo e se afina para trás */
    const h = hold(side, n, p, slant),
      dir = side === 'down' ? 1 : -1,
      end = sh + h.y + (tip + 5) * h.long * dir * 0.86,
      long = Math.max(10, 50 * p);
    for (const s of [-1, 1])
      swoosh(x, (u, v) => [h.x + cos(h.a) * tip * u + s * v, end - dir * long * (1 - u)], {
        ...look,
        long,
        wide: thick * 0.62,
        lead: 1,
        seed: look.seed + s,
      });
    if (!lit) sparks(x, h.x + cos(h.a) * tip, end, dir * 1.57, 1.8, 9, 30, age, paint, 6, n);
    return;
  }
  const cx = side === 'side' ? 1 : 0,
    out = tip + 12,
    a0 = angleOf(side, n, Math.max(0, p - 0.95), slant),
    a1 = angleOf(side, n, p, slant);
  swoosh(
    x,
    (u, v) => {
      const a = a0 + (a1 - a0) * u,
        r = out - v;
      return [cx + cos(a) * r, sh + 5 + sin(a) * r * flat];
    },
    { ...look, long: Math.abs(a1 - a0) * out, wide: thick, lead: 0.5 },
  );
  if (lit) return;
  /* faíscas, flocos ou brasas que se soltam da ponta, no sentido do corte */
  sparks(
    x,
    cx + cos(a1) * out,
    sh + 5 + sin(a1) * out * flat,
    a1 + Math.sign(a1 - a0) * 1.2,
    1.3,
    by === 'kanabo' ? 13 : 9,
    34,
    age,
    paint,
    by === 'kanabo' ? -10 : 8,
    n,
  );
}

/** a naginata girando em volta do corpo; front: a metade que passa na frente dele */
export function whirl(x: Ctx, sh: number, k: number, front: boolean): void {
  const a = whirlAt(k),
    half = front ? 1 : -1,
    fade = k > 0.86 ? (1 - k) / 0.14 : Math.min(1, k / 0.1),
    paint = GLOW.naginata,
    [white, bright, deep] = paint,
    Y = sh + 11,
    flat = 0.46;
  /* o meio da haste fica no meio do corpo; cada metade do giro é pintada na sua vez */
  x.save();
  x.beginPath();
  x.rect(-90, front ? Y : Y - 90, 180, 90);
  x.clip();
  for (const [end, r0, wide] of [
    [0, 44, 15],
    [Math.PI, 32, 10],
    [0.5, 54, 5],
  ] as const)
    crescent(x, 0, Y, r0, a + end - 2.5, a + end, flat, {
      paint,
      wide,
      age: 1 - fade,
      seed: r0 + Math.floor(k * 14),
      lead: 0.8,
      ink: 0.6,
      alpha: 0.55 + 0.45 * fade,
    });
  put(x, 'naginata', 0, Y, { a, long: 1 }, flat, half);
  x.restore();
  /* lascas de gelo levadas pelo vento, cada uma com a sua esteira */
  for (let i = 0; i < 24; i++) {
    const b = a * 0.9 + i * 2.4,
      r = 26 + ((i * 13) % 36) + 10 * k,
      up = ((i * 7) % 30) - 8;
    if (Math.sign(sin(b) || 1) !== half) continue;
    for (let j = 0; j < 7; j++)
      dot(
        x,
        rgba(j < 2 ? white : j < 4 ? bright : deep, fade * (1 - j / 7)),
        cos(b - j * 0.045) * r,
        Y + sin(b - j * 0.045) * r * flat - up,
        j < 2 && i % 3 === 0 ? 2 : 1,
      );
  }
}
/** a bainha da katana na cintura, do lado esquerdo; held: ela está na mão, e a bainha, vazia */
function sheath(x: Ctx, side: Side, hip: number, held: boolean): void {
  const [ax, ay, bx, by] =
    side === 'side'
      ? [6, hip - 4, -13, hip + 5]
      : side === 'down'
        ? [6, hip - 4, 14, hip + 11]
        : [-6, hip - 4, -14, hip + 11];
  const seg = (u: number, c: string, s: number, o = 0) =>
    R(x, c, ax + (bx - ax) * u - o, ay + (by - ay) * u - o, s, s);
  for (let i = 0; i <= 20; i++) seg(i / 20, INK, 5, 1);
  for (let i = 0; i <= 20; i++) {
    const metal = i > 17 || i === 5;
    seg(i / 20, metal ? '#c79a48' : '#2c2a4a', 3);
    seg(i / 20, metal ? '#f0d080' : '#5c62a0', 1);
  }
  if (held) return;
  /* o cabo aparece na frente da cintura */
  for (let i = 1; i <= 7; i++) seg(-i / 20, INK, 5, 1);
  seg(0, '#d8a848', 3);
  for (let i = 1; i <= 6; i++) seg(-i / 20, i % 2 ? '#8a2c34' : '#e4cfa0', 3);
}

/** a arma guardada: a katana na cintura, as grandes atravessadas nas costas */
export function stowed(x: Ctx, by: WeaponId, side: Side, sh: number, hip: number, held: boolean): void {
  if (by === 'katana') return sheath(x, side, hip, held);
  if (held) return;
  const a = -Math.PI / 2 + (side === 'side' ? -0.42 : side === 'down' ? 0.56 : -0.56),
    mid = by === 'naginata' ? 4 : 10,
    X = side === 'side' ? -6 : 0,
    Y = sh + 9;
  put(x, by, X - cos(a) * mid, Y - sin(a) * mid, { a, long: 1 }, 1);
}

/** a arma sozinha, em pé na diagonal, num quadrado de lado size: para o inventário e a loja */
export function emblem(x: Ctx, by: WeaponId, size: number): void {
  const a = -Math.PI / 4,
    [from, to] = { katana: [-6, 23], naginata: [-23, 34], kanabo: [-9, 29] }[by] as [number, number],
    long = Math.min(1.25, ((size - 7) * Math.SQRT2) / (to - from)),
    mid = ((from + to) / 2) * long;
  put(x, by, size / 2 - 1 - cos(a) * mid, size / 2 - 1 - sin(a) * mid, { a, long }, 1);
}
