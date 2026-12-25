import { TAU, cl, cos, floor, hash, sin, type Ctx } from '../art/util';
import { SUMI, bow, crescent, dot, dustRing, ease, enso, lance, rgba, sparks, type Paint } from './brush';
import { R, glow } from './draw';
import { LEAF } from './springsArt';

/* A ESPADA DO VENTO: os golpes do caçador experiente, em tinta, vento verde e folhas de bordo. u vai de 0 a 1. */
export const WIND: Paint = ['244,255,248', '126,232,186', '20,122,98'];
const AIR = '60,214,160';

/** uma folha que gira; f: em que ponto do giro está */
function leaf(x: Ctx, X: number, Y: number, f: number, i: number, a = 1): void {
  if (a <= 0.05) return;
  const T = LEAF[i % 3]!,
    k = floor(f) % 4;
  x.globalAlpha = cl(a);
  R(x, T[0], X, Y + 1, k === 1 ? 1 : 3, k === 3 ? 1 : 2);
  R(x, T[1], X, Y, k === 1 ? 2 : 3, k === 3 ? 2 : 1);
  R(x, T[2], X + (k > 1 ? 1 : 0), Y, 1, 1);
  x.globalAlpha = 1;
}

/** folhas que explodem de um ponto: é assim que ele some e reaparece */
export function leafBurst(x: Ctx, X: number, Y: number, u: number, n = 34, far = 62): void {
  if (u <= 0 || u >= 1) return;
  glow(x, X, Y - 20, 52, AIR, 0.6 * (1 - u));
  dustRing(x, X, Y, far * 0.6, u, 8, ['206,232,220', '120,156,142', '52,76,72']);
  for (let i = 0; i < n; i++) {
    const a = hash(i, 1) * TAU + u * 2.4 * (i % 2 ? 1 : -1),
      r = far * (0.3 + hash(i, 2) * 0.7) * ease(u * 1.2);
    leaf(
      x,
      X + cos(a) * r,
      Y - 20 + sin(a) * r * 0.7 - 14 * sin(u * 3) + u * u * 34,
      u * 16 + i,
      i,
      (1 - u) * 1.8,
    );
  }
  for (let i = 0; i < 3; i++)
    crescent(x, X, Y - 18, 12 + 26 * ease(u), i * 2.1 + u * 5, i * 2.1 + 1.5 + u * 5, 0.8, {
      paint: WIND,
      wide: 6 * (1 - u) + 1,
      age: u,
      seed: i,
      ink: 0.3,
    });
}

/** o vento que gira em volta dele na segunda fase; k: a força, de 0 a 1 */
export function windAura(x: Ctx, X: number, Y: number, t: number, k: number): void {
  if (k <= 0) return;
  glow(x, X, Y - 22, 54, AIR, 0.34 * k);
  for (let i = 0; i < 3; i++) {
    const a = t * (3.4 - i * 0.5) + i * 2.1;
    crescent(x, X, Y - 6 - i * 13, 21 + i * 3, a, a + 1.7, 0.4, {
      paint: WIND,
      wide: 4,
      age: 0.3 + 0.2 * sin(t * 4 + i),
      seed: i + 4,
      ink: 0,
      alpha: 0.75 * k,
    });
  }
  for (let i = 0; i < 11; i++) {
    const v = (t * 0.5 + hash(i, 1)) % 1,
      a = t * 3.2 + i * 1.9,
      r = 18 + 10 * v;
    leaf(x, X + cos(a) * r, Y - v * 58 + sin(a) * r * 0.36, t * 9 + i, i, k * sin(v * Math.PI) * 1.4);
  }
}

/** aviso no chão: a linha por onde a lâmina vai passar */
export function omenLine(x: Ctx, X0: number, Y0: number, X1: number, Y1: number, u: number): void {
  const long = Math.hypot(X1 - X0, Y1 - Y0) || 1,
    dx = (X1 - X0) / long,
    dy = (Y1 - Y0) / long,
    wide = 9 * (1 - ease(u) * 0.8);
  for (let r = 0; r < long; r += 2) {
    const X = X0 + dx * r,
      Y = Y0 + dy * r,
      on = r / long < u * 1.8;
    if (!on) break;
    /* as duas beiradas se fecham até virar o fio da lâmina */
    for (const s of [-1, 1])
      dot(x, rgba(WIND[u > 0.7 ? 0 : 1], 0.35 + 0.6 * u), X - dy * wide * s, Y + dx * wide * s, 2);
    dot(x, rgba(SUMI, 0.4), X, Y, 2);
    if (u > 0.66) dot(x, rgba('255,255,255', (u - 0.66) * 3), X, Y - 1, 1);
  }
}
/** aviso no chão: o círculo que o vento vai varrer */
export function omenRing(x: Ctx, X: number, Y: number, r: number, u: number, t: number): void {
  enso(x, X, Y, r, 1, WIND, 0.4 + 0.5 * u, 6, 0.62);
  enso(x, X, Y, r * (1 - u * 0.86), 1, WIND, 0.3 + 0.5 * u, 11, 0.62);
  for (let i = 0; i < 26; i++) {
    /* o ar é puxado para o meio, e leva as folhas */
    const v = (t * 1.3 + hash(i, 1)) % 1,
      a = hash(i, 2) * TAU + v * 2.6 + t,
      q = r * (1 - v) + 8;
    leaf(x, X + cos(a) * q, Y + sin(a) * q * 0.62 - v * 8, t * 12 + i, i, sin(v * Math.PI) * 1.3);
    lance(x, X, Y, a, q, q + 12, { paint: WIND, wide: 2, age: 0.4, seed: i, ink: 0, alpha: v });
  }
}

/** o corte que fica no ar depois que ele passa: um fio branco que se abre em verde */
export function windCut(
  x: Ctx,
  X0: number,
  Y0: number,
  X1: number,
  Y1: number,
  u: number,
  seed = 1,
  wide = 15,
): void {
  if (u <= 0 || u >= 1) return;
  const long = Math.hypot(X1 - X0, Y1 - Y0) || 1,
    turn = Math.atan2(Y1 - Y0, X1 - X0),
    /* lance() já achata a altura */
    flat = Math.atan2(sin(turn) / 0.92, cos(turn)),
    stretch = long / Math.hypot(cos(flat), sin(flat) * 0.92),
    go = ease(u * 6);
  glow(x, (X0 + X1) / 2, (Y0 + Y1) / 2, long * 0.55, AIR, 0.5 * (1 - u));
  lance(x, X0, Y0, flat, 0, stretch * go, {
    paint: WIND,
    wide: wide * (1 - u) + 1,
    age: u ** 1.5,
    seed,
    lead: 0.1,
    ink: 0.9,
  });
  lance(x, X0, Y0, flat, 0, stretch * go, {
    paint: ['255,255,255', '255,255,255', '190,255,226'],
    wide: 3 * (1 - u) + 1,
    age: u ** 3,
    seed: seed + 5,
    ink: 0,
    lead: 0,
  });
  for (let i = 0; i < 5; i++) {
    const k = (i + 0.5) / 5;
    if (k > go) continue;
    sparks(x, X0 + (X1 - X0) * k, Y0 + (Y1 - Y0) * k, turn + 1.57, 1.1, 4, 26, u, WIND, 8, seed + i);
    sparks(x, X0 + (X1 - X0) * k, Y0 + (Y1 - Y0) * k, turn - 1.57, 1.1, 4, 26, u, WIND, 8, seed + i + 9);
  }
}

/** a lâmina de vento que voa */
export function windMoon(x: Ctx, X: number, Y: number, dx: number, dy: number, u: number, t: number): void {
  if (u >= 1) return;
  const turn = Math.atan2(dy, dx),
    late = cl((u - 0.7) / 0.3),
    size = 14 + 9 * Math.min(1, u * 5);
  glow(x, X, Y, 40, AIR, 0.55 * (1 - late));
  for (const [k, wide, ink] of [
    [1, 13, 0.85],
    [0.8, 5, 0],
  ] as const)
    bow(x, X - dx * size * 0.7, Y - dy * size * 0.65, size * k * 1.15, turn, 1.5, 0.96, {
      paint: WIND,
      wide,
      age: late,
      seed: (floor(t * 16) >> 1) + wide,
      ink,
    });
  for (let i = 0; i < 5; i++) {
    const v = (t * 3 + hash(i, 6)) % 1,
      s = (hash(i, 3) - 0.5) * 1.8;
    lance(x, X - dy * size * s, Y + dx * size * s, turn, -12 - v * 34, -8 - v * 12, {
      paint: WIND,
      wide: 3,
      age: 0.2 + v * 0.7,
      seed: i,
      ink: 0.3,
    });
    leaf(
      x,
      X - dx * (14 + v * 38) - dy * size * s,
      Y - dy * (14 + v * 38) + dx * size * s,
      t * 14 + i,
      i,
      1 - v - late,
    );
  }
}

/** o redemoinho: arcos que giram e sobem, com folhas dentro */
export function gale(x: Ctx, X: number, Y: number, r: number, u: number, t: number): void {
  if (u <= 0 || u >= 1) return;
  const open = ease(u * 2.4),
    fade = (1 - u) ** 0.8;
  glow(x, X, Y - 24, r * 1.25, AIR, 0.7 * fade);
  if (u < 0.16) glow(x, X, Y - 10, r * 0.7, '236,255,246', 1 - u * 6);
  dustRing(x, X, Y, r * 1.1, u, 18, ['206,232,220', '120,156,142', '52,76,72']);
  for (let i = 0; i < 9; i++) {
    const h = i / 9,
      a = u * 13 - h * 2.4 + i * 2.2,
      q = r * open * (0.55 + 0.45 * abs01(h));
    crescent(x, X, Y - h * 78 * open, q, a, a + 2, 0.5, {
      paint: WIND,
      wide: 12 * fade + 2,
      age: u ** 1.3,
      seed: i + 1,
      ink: 0.5,
      lead: 0.6,
    });
  }
  for (let i = 0; i < 46; i++) {
    const h = hash(i, 1),
      a = u * 11 + hash(i, 2) * TAU,
      q = r * open * (0.4 + hash(i, 3) * 0.7);
    leaf(x, X + cos(a) * q, Y - h * 84 * open + sin(a) * q * 0.5, t * 15 + i, i, fade * 1.6);
  }
}
const abs01 = (h: number): number => 1 - Math.abs(h - 0.4);

/** a entrada da clareira durante a luta: uma cortina de folhas que o vento segura */
export function curtain(x: Ctx, X: number, Y: number, t: number): void {
  for (let i = 0; i < 26; i++) {
    const v = (t * 0.6 + hash(i, 1)) % 1;
    leaf(
      x,
      X + (hash(i, 2) - 0.5) * 54 + sin(t * 3 + i) * 5,
      Y - v * 44,
      t * 10 + i,
      i,
      sin(v * Math.PI) * 1.5,
    );
  }
  glow(x, X, Y - 16, 34, AIR, 0.22 + 0.06 * sin(t * 3));
}

/** a defesa dele: lâmina contra golpe */
export function clash(x: Ctx, X: number, Y: number, u: number): void {
  if (u <= 0 || u >= 1) return;
  glow(x, X, Y, 26, '236,255,246', 1 - u);
  for (let i = 0; i < 4; i++) {
    const a = 0.6 + i * 1.57;
    lance(x, X, Y, a, 3 + 10 * u, 13 + 14 * ease(u), { paint: WIND, wide: 4, age: u, seed: i, ink: 0.2 });
  }
  sparks(x, X, Y, 0, TAU, 18, 40, u, ['255,250,220', '255,206,120', '176,96,40'], 18, 4);
}
