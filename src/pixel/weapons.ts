import type { WeaponId } from '../art/arsenal';
import { cos, sin, type Ctx } from '../art/util';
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

/** comprimento da arma, da mão à ponta, e a grossura do rastro */
const TRAIL: Record<WeaponId, { tip: number; thick: number }> = {
  katana: { tip: 22, thick: 9 },
  naginata: { tip: 32, thick: 12 },
  kanabo: { tip: 27, thick: 14 },
};
const rgba = (c: string, a: number) => `rgba(${c},${a.toFixed(2)})`;

/** o rastro que a arma deixa no ar */
export function trail(x: Ctx, side: Side, sh: number, n: number, k: number, slant: number): void {
  const by = wielded(n);
  if (!by || n === WHIRL || k < 0.16 || k > 0.84) return;
  const p = passed(k),
    fade = k < 0.45 ? 1 : 1 - (k - 0.45) / 0.39,
    [white, bright, deep] = GLOW[by],
    { tip, thick } = TRAIL[by],
    flat = side === 'side' ? 1 : 0.8;
  if (n === THRUST) {
    /* riscos retos que acompanham a ponta e um clarão no fim */
    const h = hold(side, n, p, slant),
      c = cos(h.a),
      s = sin(h.a);
    for (const o of [-6, -3, 0, 3, 6]) {
      const long = (o ? 22 - Math.abs(o) * 1.6 : 34) * fade;
      for (let i = 0; i < long; i++) {
        const r = tip + 6 - Math.abs(o) * 1.4 - i;
        R(
          x,
          rgba(o ? bright : white, fade * (1 - i / long)),
          h.x + c * r - s * o,
          sh + h.y + s * r * flat + c * o,
          2,
          o ? 1 : 2,
        );
      }
    }
    for (let i = 0; i < 10; i++) {
      const a = h.a + (i / 9 - 0.5) * 2.4,
        r = 4 + (1 - fade) * (12 + (i % 3) * 5);
      R(
        x,
        rgba(i % 2 ? white : bright, fade),
        h.x + c * tip + cos(a) * r,
        sh + h.y + s * tip * flat + sin(a) * r,
        2,
        2,
      );
    }
    return;
  }
  if (overhead(side, n)) {
    /* por sobre a cabeça: uma lua em pé, que desce à frente do corpo e se afina para trás */
    const h = hold(side, n, p, slant),
      dir = side === 'down' ? 1 : -1,
      end = h.y + (tip + 3) * h.long * dir * 0.86,
      rows = Math.max(6, 40 * p);
    for (let i = 0; i < rows; i++) {
      const u = i / rows,
        w = thick * 0.85 * (1 - u) ** 0.8;
      for (let o = -w; o <= w; o += 1.6) {
        const q = Math.abs(o) / (w + 0.01);
        /* a frente é redonda */
        if (i < q * q * 7) continue;
        R(
          x,
          rgba(q < 0.3 ? white : q < 0.7 ? bright : deep, fade * (i < 9 ? 0.95 : 0.7) * (1 - u) ** 0.9),
          h.x + cos(h.a) * tip * (1 - u) + o,
          sh + end - dir * i,
          2,
          2,
        );
      }
    }
    return;
  }
  const cx = side === 'side' ? 1 : 0,
    out = tip + 11,
    tail = Math.max(0, p - 0.9),
    steps = Math.round(out * 1.5);
  for (let i = 0; i <= steps; i++) {
    const u = i / steps,
      a = angleOf(side, n, tail + (p - tail) * u, slant),
      w = 1 + thick * u * sin(Math.min(1, u * 1.1) * Math.PI * 0.86);
    for (let j = 0; j < w; j += 1.6) {
      const v = j / w,
        r = out - j;
      R(
        x,
        rgba(
          v < 0.22 ? white : v < 0.6 ? bright : deep,
          fade * (v < 0.22 ? 0.4 + 0.6 * u : u * (0.85 - v * 0.6)),
        ),
        cx + cos(a) * r,
        sh + 5 + sin(a) * r * flat,
        2,
        2,
      );
    }
    /* faíscas, flocos ou brasas que se soltam da ponta */
    if (i % 7 === 3) {
      const r = out + 2 + (1 - fade) * (6 + (i % 5) * 3);
      R(
        x,
        rgba(i % 2 ? white : bright, fade * u),
        cx + cos(a) * r,
        sh + 5 + sin(a) * r * flat + (by === 'kanabo' ? -(1 - fade) * 9 : 0),
        i % 3 ? 1 : 2,
        i % 3 ? 1 : 2,
      );
    }
  }
}

/** a naginata girando em volta do corpo; front: a metade que passa na frente dele */
export function whirl(x: Ctx, sh: number, k: number, front: boolean): void {
  const a = whirlAt(k),
    half = front ? 1 : -1,
    fade = k > 0.86 ? (1 - k) / 0.14 : Math.min(1, k / 0.1),
    [white, bright, deep] = GLOW.naginata,
    Y = sh + 11,
    flat = 0.46;
  /* o meio da haste fica no meio do corpo */
  for (const [end, r0] of [
    [0, 38],
    [Math.PI, 27],
  ] as const)
    for (let i = 0; i < 64; i++) {
      const u = 1 - i / 64,
        b = a + end - i * 0.036;
      if (Math.sign(sin(b) || 1) !== half) continue;
      for (let j = 0; j < 8 * u; j += 1.7)
        R(
          x,
          rgba(j < 2 ? white : j < 5 ? bright : deep, fade * u * (j < 2 ? 0.95 : 0.6)),
          cos(b) * (r0 + 4 - j),
          Y + sin(b) * (r0 + 4 - j) * flat,
          2,
          2,
        );
    }
  put(x, 'naginata', 0, Y, { a, long: 1 }, flat, half);
  /* flocos levados pelo vento */
  for (let i = 0; i < 26; i++) {
    const b = a * 0.8 + i * 2.4,
      r = 24 + ((i * 13) % 32) + 8 * k;
    if (Math.sign(sin(b) || 1) !== half) continue;
    R(
      x,
      rgba(i % 3 ? white : bright, fade * 0.9),
      cos(b) * r,
      Y + sin(b) * r * flat - ((i * 7) % 26) + 8,
      i % 4 ? 1 : 2,
      i % 4 ? 1 : 2,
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
