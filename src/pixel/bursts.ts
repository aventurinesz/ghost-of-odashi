import type { WeaponId } from '../art/arsenal';
import { TAU, cos, sin, type Ctx } from '../art/util';
import { INK, R, glow } from './draw';
import { GLOW } from './weapons';

/* OS CLARÕES: a força do braço de luz, os golpes carregados e o impacto de cada arma. u vai de 0 a 1. */
const rgba = (c: string, a: number) => `rgba(${c},${Math.max(0, a).toFixed(2)})`;
const ease = (u: number) => 1 - (1 - u) ** 3;

/** o soco de luz: anéis que se abrem na direção dele */
export function palmBlast(x: Ctx, X: number, Y: number, dx: number, dy: number, u: number): void {
  if (u <= 0 || u >= 1) return;
  const open = ease(u),
    fade = (1 - u) ** 0.8,
    turn = Math.atan2(dy, dx);
  glow(x, X + dx * 10, Y + dy * 8, 30 + 38 * open, '90,170,255', 0.85 * fade);
  for (const [off, size, c] of [
    [0, 1.1, '90,170,255'],
    [9, 0.95, '159,226,255'],
    [18, 0.7, '255,255,255'],
    [27, 0.42, '159,226,255'],
  ] as const) {
    const cx = X + dx * (6 + off * open),
      cy = Y + dy * (6 + off * open) * 0.85;
    for (let i = 0; i < 38; i++) {
      const a = (i / 38) * TAU,
        /* anel visto quase de lado, atravessado na direção do golpe */
        p = cos(a) * (3 + 5 * open) * size,
        q = sin(a) * (6 + 18 * open) * size;
      R(
        x,
        rgba(c, fade),
        cx + p * cos(turn) - q * sin(turn),
        cy + (p * sin(turn) + q * cos(turn)) * 0.9,
        2,
        2,
      );
    }
  }
  /* raios que correm para a frente */
  for (let i = 0; i < 16; i++) {
    const s = (i / 15 - 0.5) * 1.5,
      far = open * (22 + ((i * 7) % 5) * 7);
    for (let j = 0; j < 4; j++)
      R(
        x,
        rgba(i % 2 ? '255,255,255' : '159,226,255', fade * (1 - j / 5)),
        X + cos(turn + s) * (far - j * 2),
        Y + sin(turn + s) * (far - j * 2) * 0.9,
        fade > 0.5 && !j ? 2 : 1,
        2,
      );
  }
}

/** a onda do salto duplo: um disco de força azul que se abre embaixo dos pés */
export function liftWave(x: Ctx, X: number, Y: number, u: number): void {
  if (u <= 0 || u >= 1) return;
  const open = ease(u),
    fade = (1 - u) ** 0.8;
  glow(x, X, Y, 24 + 26 * open, '80,160,255', 0.8 * fade);
  for (const [k, c, lift] of [
    [1, '159,226,255', 0],
    [0.68, '255,255,255', 3],
    [0.4, '90,170,255', 7],
  ] as const)
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * TAU,
        r = (7 + 25 * open) * k;
      R(x, rgba(c, fade), X + cos(a) * r, Y + sin(a) * r * 0.42 + lift * open, 2, 2);
    }
  /* riscos de luz que descem do braço */
  for (let i = 0; i < 9; i++) {
    const s = (i - 4) * 3.4;
    for (let j = 0; j < 8 * fade; j++)
      R(
        x,
        rgba('200,236,255', fade * (1 - j / 9)),
        X + s * (1 + open),
        Y - 6 + open * 12 + j * 1.6 - Math.abs(s) * 0.4,
        1,
        2,
      );
  }
}

/** o fogo do Yurai-chefe em volta de um golpe de luz: um anel de brasas; flat: deitado no chão */
export function embers(x: Ctx, X: number, Y: number, r: number, u: number, flat = false): void {
  if (u <= 0 || u >= 1) return;
  const open = ease(u);
  glow(x, X, Y, r * 1.3, '255,130,60', 0.35 * (1 - u));
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * TAU + i * 0.7,
      far = r * open * (0.75 + ((i * 7) % 5) * 0.11);
    R(
      x,
      rgba(i % 3 ? '255,138,60' : '255,229,146', 1 - u),
      X + cos(a) * far,
      Y + sin(a) * far * (flat ? 0.42 : 0.9) - u * 8,
      i % 2 ? 2 : 3,
      2,
    );
  }
}

/** LUA AZUL, o golpe carregado da katana: uma lua crescente que voa na direção (dx, dy) */
export function moon(x: Ctx, X: number, Y: number, dx: number, dy: number, u: number, t: number): void {
  if (u >= 1) return;
  const turn = Math.atan2(dy, dx),
    fade = u > 0.65 ? (1 - u) / 0.35 : 1,
    size = 14 + 14 * Math.min(1, u * 5),
    c = cos(turn),
    s = sin(turn),
    dot = (p: number, q: number, color: string, w = 2) =>
      R(x, color, X + p * c - q * s, Y + (p * s + q * c) * 0.92, w, w);
  glow(x, X, Y, 50, '70,140,255', 0.75 * fade);
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48 - 0.5) * 2.7,
      w = 11 * cos(a * 1.12) ** 0.8 || 0;
    for (let j = 0; j < w; j += 1.5) {
      const v = j / w;
      dot(
        cos(a) * size - j - size * 0.6,
        sin(a) * size,
        rgba(GLOW.katana[v < 0.3 ? 0 : v < 0.65 ? 1 : 2], fade * (1 - v * 0.55)),
      );
    }
  }
  /* poeira de luz que fica para trás */
  for (let i = 0; i < 18; i++) {
    const v = (t * 2.6 + i * 0.37) % 1;
    dot(
      -8 - v * 34,
      sin(i * 2.3) * size * (0.9 - v * 0.3),
      rgba(i % 2 ? GLOW.katana[0] : GLOW.katana[1], fade * (1 - v)),
      v < 0.4 ? 2 : 1,
    );
  }
}

/** uma rachadura do VULCÃO: o chão se abre, pedras saltam e o fogo sobe */
export function eruption(x: Ctx, X: number, Y: number, u: number, big = 1): void {
  if (u <= 0 || u >= 1) return;
  const open = ease(Math.min(1, u * 1.6)),
    fade = u < 0.45 ? 1 : 1 - (u - 0.45) / 0.55,
    [white, bright, deep] = GLOW.kanabo;
  /* buraco e rachaduras em brasa */
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + X;
    for (let r = 2; r < 20 * open * big; r += 1.6) {
      const b = a + sin(r * 0.7 + i) * 0.22;
      R(x, r < 9 ? rgba(bright, fade) : rgba('58,20,18', fade), X + cos(b) * r, Y + sin(b) * r * 0.45, 2, 2);
    }
  }
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * TAU,
      r = (6 + 22 * open) * big;
    R(x, rgba(i % 3 ? bright : white, fade * 0.8), X + cos(a) * r, Y + sin(a) * r * 0.42, 2, 2);
  }
  glow(x, X, Y - 10, 44 * big, '255,130,50', 0.7 * fade);
  /* coluna de fogo */
  const high = 40 * big * sin(Math.min(1, u * 1.7) * Math.PI * 0.62);
  for (let j = 0; j < high; j += 2) {
    const v = j / high,
      w = (8 * (1 - v) ** 0.7 + 1.5) * big * (0.4 + 0.6 * fade),
      wave = sin(j * 0.3 + u * 26) * 2.4 * v;
    for (let o = -w; o <= w; o += 2) {
      const q = Math.abs(o) / w;
      R(
        x,
        rgba(q < 0.35 - v * 0.3 ? white : q < 0.75 - v * 0.3 ? bright : deep, fade * (1 - v * 0.55)),
        X + o + wave,
        Y - j,
        2,
        2,
      );
    }
  }
  /* pedras e brasas */
  for (let i = 0; i < 12; i++) {
    const s = ((i * 7) % 12) / 11 - 0.5,
      up = (46 + ((i * 5) % 7) * 9) * u - 92 * u * u,
      a = X + s * 58 * u * big,
      b = Y - 4 - up;
    if (up < -6) continue;
    if (i % 3) R(x, rgba(i % 2 ? white : bright, fade), a, b, 2, 2);
    else {
      R(x, INK, a - 2, b - 2, 5, 5);
      R(x, '#6e5a58', a - 1, b - 1, 3, 3);
      R(x, '#a89088', a - 1, b - 1, 2, 1);
    }
  }
}

/** a martelada da clava no chão: um anel de poeira e brasas */
export function thump(x: Ctx, X: number, Y: number, u: number): void {
  if (u <= 0 || u >= 1) return;
  const open = ease(u),
    [white, bright] = GLOW.kanabo;
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * TAU,
      r = 6 + 30 * open;
    R(x, rgba(i % 3 ? bright : white, 1 - u), X + cos(a) * r, Y + sin(a) * r * 0.42, 2, 2);
    if (i % 4 === 0)
      R(x, rgba('226,206,190', 0.7 * (1 - u)), X + cos(a) * r * 0.8, Y + sin(a) * r * 0.34 - u * 10, 4, 3);
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.3;
    for (let r = 3; r < 17 * open; r += 1.7)
      R(x, rgba('58,24,22', 0.8 * (1 - u)), X + cos(a) * r, Y + sin(a + sin(r) * 0.2) * r * 0.45, 2, 1);
  }
}

/** a força se juntando enquanto se segura o ataque; full: de 0 a 1, já pode soltar */
export function gather(x: Ctx, by: WeaponId, X: number, Y: number, full: number, t: number): void {
  const [white, bright, deep] = GLOW[by],
    ready = full >= 1,
    beat = ready ? 0.75 + 0.25 * sin(t * 16) : full;
  glow(x, X, Y - 20, 26 + 22 * full, deep, 0.5 * beat);
  /* círculo no chão, que se completa quando a força está pronta */
  for (let i = 0; i < 44 * full; i++) {
    const a = (i / 44) * TAU - Math.PI / 2;
    R(x, rgba(ready ? white : bright, 0.9 * beat + 0.1), X + cos(a) * 20, Y + sin(a) * 8.5, 2, 2);
  }
  if (ready)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + t * 3;
      R(x, rgba(bright, 0.9), X + cos(a) * 25, Y + sin(a) * 10.5, 3, 2);
    }
  /* o ar é puxado para dentro; com ela pronta, sobe em volta do corpo */
  for (let i = 0; i < 18; i++) {
    const v = (t * (ready ? 1.7 : 1.3) + i * 0.217) % 1,
      a = i * 2.4;
    if (ready)
      R(x, rgba(i % 2 ? white : bright, 1 - v), X + cos(a) * 17, Y + sin(a) * 6 - v * 44, i % 3 ? 1 : 2, 3);
    else
      R(
        x,
        rgba(i % 2 ? white : bright, v * (0.3 + 0.7 * full)),
        X + cos(a) * 36 * (1 - v),
        Y - 20 + sin(a) * 30 * (1 - v),
        v > 0.6 ? 2 : 1,
        v > 0.6 ? 2 : 1,
      );
  }
}

/** onde a arma acertou */
export function impact(
  x: Ctx,
  by: WeaponId,
  X: number,
  Y: number,
  turn: number,
  strong: boolean,
  u: number,
): void {
  const [white, bright, deep] = GLOW[by],
    fade = 1 - u,
    open = ease(u),
    big = strong ? 1.45 : 1;
  if (by === 'katana') {
    /* um talho fino atravessado, com faíscas para os lados */
    const long = 26 * big * (0.5 + 0.5 * open);
    for (let i = -long; i <= long; i += 1.4) {
      const w = 1 + 2.4 * (1 - Math.abs(i) / long) * fade,
        a = turn + 1.1;
      R(x, rgba(Math.abs(i) < long * 0.6 ? white : bright, fade), X + cos(a) * i, Y + sin(a) * i, w, w);
    }
  } else if (by === 'naginata') {
    /* estrela de gelo de seis pontas */
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.26,
        long = 15 * big * (0.4 + 0.6 * open);
      for (let r = long * u * 0.7; r < long; r += 1.5)
        R(x, rgba(r < long * 0.6 ? white : bright, fade), X + cos(a) * r, Y + sin(a) * r, 2, 2);
      for (const s of [-0.5, 0.5])
        R(x, rgba(bright, fade), X + cos(a + s * 0.6) * long * 0.7, Y + sin(a + s * 0.6) * long * 0.7, 2, 2);
    }
  } else {
    /* anel de choque com fogo */
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU,
        r = (4 + 17 * open) * big;
      R(x, rgba(i % 3 ? bright : white, fade), X + cos(a) * r, Y + sin(a) * r * 0.9, 3, 3);
      if (i % 2) R(x, rgba(deep, fade), X + cos(a) * r * 0.72, Y + sin(a) * r * 0.65, 2, 2);
    }
  }
  /* lascas que voam na direção do golpe */
  for (let i = 0; i < 9; i++) {
    const a = turn + (i / 8 - 0.5) * 2.2,
      r = open * (14 + ((i * 5) % 4) * 6) * big;
    R(
      x,
      rgba(i % 2 ? white : bright, fade),
      X + cos(a) * r,
      Y + sin(a) * r + (by === 'kanabo' ? u * u * 14 : u * u * 5),
      i % 3 ? 2 : 3,
      2,
    );
  }
}
