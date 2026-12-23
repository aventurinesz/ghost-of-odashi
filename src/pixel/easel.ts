import { sin, min, TAU, type Ctx, cl, lerp, hash, mix } from '../art/util';
import type { Tones } from './draw';

/*
 * O CAVALETE dos retratos: pincéis, cabelo, rosto, roupa e enfeites com que cada pessoa é pintada.
 */
/** momento do rosto: olhos fechados, boca aberta */
export interface Mood {
  shut: boolean;
  open: boolean;
}
/** curva: começo, dois pontos de controle e fim */
export type Curve = readonly [number, number, number, number, number, number, number, number];

/* ---------- pincéis ---------- */
export const fill = (x: Ctx, d: string, c: string | CanvasGradient, a = 1): void => {
  x.globalAlpha = a;
  x.fillStyle = c;
  x.fill(new Path2D(d));
  x.globalAlpha = 1;
};
export const line = (x: Ctx, d: string, w: number, c: string, a = 1): void => {
  x.globalAlpha = a;
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = x.lineJoin = 'round';
  x.stroke(new Path2D(d));
  x.globalAlpha = 1;
};
/** traço de bordas macias, para dobras e sombras */
export const smear = (x: Ctx, d: string, w: number, c: string, a: number): void => {
  for (let k = 5; k > 0; k--) line(x, d, (w * k) / 5, c, a / 3.2);
};
/** mancha macia de luz ou sombra */
export const soft = (x: Ctx, X: number, Y: number, rx: number, ry: number, c: string, a: number): void => {
  const q = x.createRadialGradient(0, 0, 0, 0, 0, 1);
  q.addColorStop(0, mix(c, c, 0, a));
  q.addColorStop(0.5, mix(c, c, 0, a * 0.55));
  q.addColorStop(1, mix(c, c, 0, 0));
  x.save();
  x.translate(X, Y);
  x.scale(rx, ry);
  x.fillStyle = q;
  x.fillRect(-1, -1, 2, 2);
  x.restore();
};
export const inside = (x: Ctx, d: string, paint: () => void): void => {
  x.save();
  x.clip(new Path2D(d));
  paint();
  x.restore();
};
export const fade = (x: Ctx, a: number, b: number, c: number, d: number, ...stops: [number, string][]) => {
  const q = x.createLinearGradient(a, b, c, d);
  for (const [k, color] of stops) q.addColorStop(k, color);
  return q;
};
export const at = (c: Curve, t: number): [number, number] => {
  const u = 1 - t,
    a = u * u * u,
    b = 3 * u * u * t,
    d = 3 * u * t * t,
    e = t * t * t;
  return [a * c[0] + b * c[2] + d * c[4] + e * c[6], a * c[1] + b * c[3] + d * c[5] + e * c[7]];
};
/** pincelada que começa cheia e termina em ponta */
export function stroke(
  x: Ctx,
  c: Curve,
  w: number,
  color: string | CanvasGradient,
  a = 1,
  both = false,
): void {
  const N = 14,
    left: [number, number][] = [],
    right: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      [px, py] = at(c, t),
      [qx, qy] = at(c, min(1, t + 0.02)),
      [ox, oy] = at(c, t - (t > 0.98 ? 0.02 : 0)),
      dx = t > 0.98 ? px - ox : qx - px,
      dy = t > 0.98 ? py - oy : qy - py,
      l = Math.hypot(dx, dy) || 1,
      r = (w / 2) * (both ? sin(Math.PI * cl(t, 0.04, 0.96)) : (1 - t) ** 0.55 * min(1, 0.45 + t * 5));
    left.push([px - (dy / l) * r, py + (dx / l) * r]);
    right.push([px + (dy / l) * r, py - (dx / l) * r]);
  }
  x.globalAlpha = a;
  x.fillStyle = color;
  x.beginPath();
  for (const [X, Y] of [...left, ...right.reverse()]) x.lineTo(X, Y);
  x.fill();
  x.globalAlpha = 1;
}
/**
 * Mecha de cabelo entre duas curvas, da raiz à ponta, com os fios pintados um a um.
 * shine diz em que altura da mecha bate a luz.
 */
export function lock(
  x: Ctx,
  A: Curve,
  B: Curve,
  n: number,
  T: Tones,
  seed: number,
  shine = 0.35,
  power = 1,
): void {
  const root = at(A, 0),
    tip = at(A, 1),
    ink = T[0]!;
  x.beginPath();
  for (let i = 0; i <= 16; i++) x.lineTo(...at(A, i / 16));
  for (let i = 16; i >= 0; i--) x.lineTo(...at(B, i / 16));
  x.closePath();
  x.fillStyle = fade(x, ...root, ...tip, [0, T[0]!], [shine, T[1]!], [1, T[0]!]);
  x.fill();
  x.strokeStyle = ink;
  x.lineWidth = 0.7;
  x.stroke();
  for (let i = 0; i < n; i++) {
    const u = hash(seed, i),
      b = hash(seed + 3, i),
      c = A.map((v, k) => lerp(v, B[k]!, cl(u + (hash(i, k + seed) - 0.5) * 0.12))) as unknown as Curve,
      peak = cl(shine + (hash(i, seed + 7) - 0.5) * 0.16, 0.08, 0.86),
      /* a luz vem da esquerda: o lado de lá da mecha fica mais escuro */
      top = b * power > 0.62 ? T[3]! : b > 0.3 ? T[2]! : T[1]!;
    stroke(
      x,
      c,
      0.45 + hash(i, seed + 5) * 0.9,
      fade(
        x,
        c[0],
        c[1],
        c[6],
        c[7],
        [0, T[0]!],
        [peak * 0.45, T[1]!],
        [peak, top],
        [min(0.95, peak + 0.2), T[1]!],
        [1, T[b > 0.5 ? 1 : 0]!],
      ),
      0.85,
    );
  }
}

/** cabelo de senhora, preso no alto */
export function chignon(x: Ctx, T: Tones, seed: number, full: number): void {
  lock(x, [54, 18, 48, -2 - full, 80, -4 - full, 78, 17], [58, 20, 58, 10, 72, 8, 75, 19], 40, T, seed, 0.45);
  lock(x, [53, 17, 56, 8, 74, 6, 80, 16], [56, 24, 62, 20, 72, 20, 78, 23], 22, T, seed + 1, 0.4);
}
export function swept(x: Ctx, T: Tones, seed: number, full: number): void {
  /* laterais cheias, puxadas da testa para o coque */
  lock(x, [43, 62, 30 - full, 42, 38, 18, 62, 16], [46, 54, 45, 40, 52, 30, 64, 20], 58, T, seed, 0.5);
  lock(
    x,
    [87, 62, 100 + full, 42, 92, 18, 70, 16],
    [84, 53, 86, 40, 80, 30, 68, 20],
    54,
    T,
    seed + 1,
    0.5,
    0.86,
  );
  lock(x, [46, 50, 46, 36, 54, 24, 64, 17], [66, 32, 66, 28, 66, 22, 67, 18], 34, T, seed + 2, 0.5);
  lock(x, [84, 50, 86, 36, 78, 24, 69, 17], [66, 32, 66, 28, 67, 22, 67, 18], 34, T, seed + 3, 0.5, 0.86);
  /* fios soltos junto das orelhas */
  stroke(x, [44, 56, 41, 66, 43, 74, 40.6, 84], 1.5, T[1]!);
  stroke(x, [45, 56, 43.4, 64, 45, 70, 43.4, 78], 0.8, T[2]!);
  stroke(x, [86.6, 56, 89, 66, 87, 74, 89.6, 82], 1.5, T[1]!);
}

/* ---------- rosto ---------- */
export interface Head {
  /** contorno do rosto */
  shape: string;
  /** pele: sombra funda, sombra, tom, luz, brilho */
  skin: Tones;
  /** olho: escuro, meio, claro */
  iris: Tones;
  brow: string;
  browW: number;
  /** quanto a sobrancelha sobe para fora */
  arch: number;
  /** altura e largura dos olhos */
  eyeH: number;
  eyeW: number;
  lip: string;
  lipDark: string;
  /** largura da boca e quanto ela sorri */
  mouth: number;
  smile: number;
  blush: number;
  /** cílios longos */
  lashes?: boolean;
  /** rugas, de 0 a 1 */
  age?: number;
  /** nariz: quão forte ele é */
  nose: number;
}
export const YOUTH =
  'M41.5 48 C41 60 42.5 69 46.5 76 C51 83 59 89.5 65.5 89.5 C72 89.5 79.5 83 83 76 C86.5 69 87 60 86.5 48 C85 32 76 24 64 24 C52 24 43 32 41.5 48Z';
export const WOMAN =
  'M42.5 48 C42 60 43 68 47 75.5 C51.5 83 60 89.5 65.7 89.5 C71.5 89.5 79 83 82.5 75.5 C86 68 86.2 60 85.8 48 C84.5 32 76 24 64 24 C52 24 44 32 42.5 48Z';
export const MAN =
  'M41 48 C40.5 62 41.5 71 45 78 C48.5 85 57 92 65.5 92 C74 92 81 85 84 78 C87 71 87.5 62 87 48 C85.5 32 76 24 64 24 C52 24 42.5 32 41 48Z';

export const LASH = '#1a0f14';
export function eye(x: Ctx, X: number, Y: number, w: number, p: Head, m: Mood, out: -1 | 1): void {
  const h = p.eyeH,
    a = w / 2,
    old = p.age ?? 0,
    /* o canto de fora é um pouco mais alto */
    L = out < 0 ? -0.7 : 0.7,
    Q = -L;
  x.save();
  x.translate(X, Y);
  soft(x, 0, -h * 0.55, a * 1.35, h * 0.95, p.skin[1]!, 0.5);
  soft(x, out * a * 0.7, h * 0.7, a * 0.9, h * 0.5, p.skin[1]!, 0.35);
  if (m.shut) {
    const d = `M${-a} ${L * 0.6} C${-a * 0.4} ${h * 0.55} ${a * 0.4} ${h * 0.55} ${a} ${Q * 0.6}`;
    smear(x, d, 3, p.skin[1]!, 0.5);
    line(x, d, 1.25, LASH);
    if (p.lashes)
      for (const k of [0.62, 0.82, 1])
        stroke(
          x,
          [out * a * k, 0.6, out * a * k, 1.6, out * (a * k + 1), 2, out * (a * k + 1.8), 1.9],
          0.7,
          LASH,
        );
  } else {
    const white = `M${-a} ${L} C${-a * 0.6} ${-h * 0.62} ${a * 0.55} ${-h * 0.66} ${a} ${Q} C${a * 0.55} ${h * 0.56} ${-a * 0.5} ${h * 0.58} ${-a} ${L}Z`;
    fill(x, white, fade(x, 0, -h / 2, 0, h / 2, [0, '#a99a98'], [0.4, '#e9e0d6'], [1, '#f6efe4']));
    inside(x, white, () => {
      const r = h * 0.5,
        ix = 0.5;
      x.fillStyle = p.iris[0]!;
      x.beginPath();
      x.ellipse(ix, -0.2, r * 0.98, r * 1.06, 0, 0, TAU);
      x.fill();
      x.fillStyle = fade(x, 0, -r, 0, r, [0, p.iris[0]!], [0.45, p.iris[1]!], [1, p.iris[2]!]);
      x.beginPath();
      x.ellipse(ix, -0.1, r * 0.82, r * 0.92, 0, 0, TAU);
      x.fill();
      /* raios da íris */
      for (let i = 0; i < 14; i++) {
        const q = (i / 14) * TAU;
        line(
          x,
          `M${ix + Math.cos(q) * r * 0.42} ${sin(q) * r * 0.45}L${ix + Math.cos(q) * r * 0.78} ${sin(q) * r * 0.86}`,
          0.25,
          p.iris[i % 2 ? 2 : 0]!,
          0.6,
        );
      }
      x.fillStyle = '#0c070b';
      x.beginPath();
      x.ellipse(ix, -0.1, r * 0.4, r * 0.46, 0, 0, TAU);
      x.fill();
      /* sombra da pálpebra */
      fill(
        x,
        `M${-a} ${-h}H${a}V${-h * 0.2}C${a * 0.4} ${-h * 0.42} ${-a * 0.4} ${-h * 0.42} ${-a} ${-h * 0.14}Z`,
        '#2a1820',
        0.42,
      );
      x.fillStyle = '#fffaf0';
      x.beginPath();
      x.ellipse(ix - r * 0.38, -r * 0.42, r * 0.27, r * 0.3, 0, 0, TAU);
      x.fill();
      x.globalAlpha = 0.7;
      x.beginPath();
      x.ellipse(ix + r * 0.4, r * 0.45, r * 0.15, r * 0.15, 0, 0, TAU);
      x.fill();
      x.globalAlpha = 1;
    });
    /* pálpebras e cílios */
    stroke(
      x,
      [-a * 0.7, h * 0.36, -a * 0.2, h * 0.52, a * 0.3, h * 0.52, a * 0.8, h * 0.3],
      0.7,
      p.skin[0]!,
      0.75,
      true,
    );
    fill(
      x,
      `M${-a - (out < 0 ? 0.9 : 0.1)} ${L + 0.1} C${-a * 0.6} ${-h * 0.86} ${a * 0.55} ${-h * 0.9} ${a + (out > 0 ? 0.9 : 0.1)} ${Q + 0.1} C${a * 0.55} ${-h * 0.58} ${-a * 0.55} ${-h * 0.54} ${-a} ${L + 0.5}Z`,
      LASH,
    );
    if (p.lashes)
      for (const [k, l] of [
        [0.7, 1.5],
        [0.88, 1.9],
        [1.02, 2.2],
      ] as const)
        stroke(
          x,
          [
            out * a * k,
            -h * 0.34 * (1.3 - k),
            out * (a * k + l * 0.4),
            -h * 0.36,
            out * (a * k + l * 0.8),
            -h * 0.4,
            out * (a * k + l),
            -h * 0.5,
          ],
          0.75,
          LASH,
        );
  }
  /* dobra da pálpebra */
  stroke(
    x,
    [-a * 0.9, -h * 0.5, -a * 0.4, -h * 1.02, a * 0.4, -h * 1.04, a * 0.95, -h * 0.5],
    0.65,
    p.skin[0]!,
    0.7,
    true,
  );
  if (old) {
    /* bolsas embaixo e pés de galinha */
    stroke(
      x,
      [-a * 0.8, h * 0.75, -a * 0.2, h * 1.15, a * 0.4, h * 1.1, a * 0.9, h * 0.65],
      0.8,
      p.skin[0]!,
      0.6 * old,
      true,
    );
    for (const k of [-0.5, 0.35, 1.1])
      stroke(
        x,
        [
          out * (a + 1.4),
          k * 1.2,
          out * (a + 2.6),
          k * 1.6,
          out * (a + 3.6),
          k * 2.4,
          out * (a + 4.6),
          k * 3.4,
        ],
        0.6,
        p.skin[0]!,
        0.65 * old,
        true,
      );
  }
  x.restore();
}

export function brow(x: Ctx, X: number, Y: number, w: number, p: Head, out: -1 | 1): void {
  const c: Curve = [
    X - (out * w) / 2,
    Y + 0.8,
    X - out * w * 0.1,
    Y - p.arch * 0.6,
    X + out * w * 0.25,
    Y - p.arch - 0.6,
    X + (out * w) / 2,
    Y + 0.2 - p.arch * 0.2,
  ];
  stroke(x, c, p.browW, p.brow, 0.9);
  /* fios */
  for (let i = 0; i < 16; i++) {
    const t = i / 17,
      [a, b] = at(c, t),
      s = p.browW * 0.5 * (1 - t * 0.6);
    stroke(
      x,
      [a, b + s, a + out * 0.8, b, a + out * 1.6, b - s * 0.6, a + out * 2.6, b - s * 0.7],
      0.45,
      p.brow,
      0.9,
    );
  }
}

export function face(x: Ctx, p: Head, m: Mood): void {
  const [deep, shade, base, light, glow] = p.skin as [string, string, string, string, string],
    old = p.age ?? 0;
  /* orelha do lado da luz */
  fill(x, 'M43 57 C39 53 36.6 56 37.4 61 C38 66 40.5 70 43.6 69Z', base);
  line(x, 'M43 57 C39 53 36.6 56 37.4 61 C38 66 40.5 70 43.6 69', 0.7, deep);
  smear(x, 'M42 59 C39.5 57.5 38.8 60 40.4 63 C41 65 41 66 42.4 66.6', 1.4, deep, 0.7);

  fill(x, p.shape, fade(x, 42, 40, 88, 80, [0, light], [0.45, base], [1, shade]));
  inside(x, p.shape, () => {
    /* volume: testa, maçãs do rosto, queixo e o lado da sombra */
    soft(x, 57, 45, 20, 13, glow, 0.5);
    soft(x, 89, 62, 15, 36, deep, 0.62);
    soft(x, 82, 82, 16, 13, deep, 0.42);
    soft(x, 44, 82, 9, 12, shade, 0.6);
    soft(x, 51, 69, 9, 6, glow, 0.55);
    soft(x, 78, 69, 6, 4.5, light, 0.4);
    soft(x, 65, 85, 6.5, 4, light, 0.6);
    soft(x, 66, 92, 15, 4.5, deep, 0.5);
    /* rosado do rosto */
    soft(x, 51, 71, 9, 5, p.lip, p.blush);
    soft(x, 79, 71, 7.5, 5, p.lip, p.blush);
    soft(x, 67.5, 71, 4, 3.4, p.lip, p.blush * 0.6);
    /* sombra que o cabelo faz na testa */
    fill(x, 'M38 22H92V46C80 41 72 45 64 42 C56 45 48 42 38 50Z', deep, 0.32);
  });
  /* olhos fundos ao lado do nariz */
  soft(x, 61.5, 59, 4, 6, shade, 0.7);
  soft(x, 72, 59, 3.6, 6, deep, 0.4);

  eye(x, 54, 62, p.eyeW, p, m, -1);
  eye(x, 77.6, 62, p.eyeW * 0.88, p, m, 1);
  brow(x, 53.4, 53.4 - (p.eyeH - 6.4) * 0.6, p.eyeW + 2.6, p, -1);
  brow(x, 78, 53.4 - (p.eyeH - 6.4) * 0.6, p.eyeW * 0.88 + 2.2, p, 1);

  /* nariz: dorso, ponta e narinas */
  const n = p.nose;
  smear(x, 'M69.4 58 C69 63 70.6 67 71.4 70.6', 2.6 * n, deep, 0.42);
  stroke(x, [66.2, 58, 66, 62, 66.4, 66, 66.8, 70], 1.7, glow, 0.6, true);
  soft(x, 67.3, 71.4, 2.6 * n, 2.1, glow, 0.8);
  smear(x, 'M63.6 74.6 C65.4 75.8 69 76 71.2 74.4', 1.8, deep, 0.5);
  stroke(x, [63, 74.4, 63.6, 73.4, 64.8, 73.8, 65.6, 74.8], 1.05, deep, 0.95, true);
  stroke(x, [69, 74.8, 69.8, 73.7, 71, 73.4, 71.8, 74.2], 1.05, deep, 0.95, true);
  stroke(x, [72.4, 74, 73.4, 72.6, 73, 71, 71.9, 70.4], 0.7, deep, 0.7 * n, true);
  stroke(x, [62.5, 74, 61.7, 72.8, 62, 71.4, 62.8, 70.8], 0.6, deep, 0.5 * n, true);
  soft(x, 67.2, 77, 1.6, 1.6, shade, 0.6);

  /* boca */
  const c = 67,
    y = 80.6,
    a = p.mouth / 2,
    s = p.smile;
  if (m.open) {
    const o = `M${c - a * 0.86} ${y - s * 0.6} C${c - a * 0.3} ${y - 1.2} ${c + a * 0.3} ${y - 1.2} ${c + a * 0.86} ${y - s * 0.6} C${c + a * 0.55} ${y + 4.4} ${c - a * 0.55} ${y + 4.4} ${c - a * 0.86} ${y - s * 0.6}Z`;
    fill(x, o, '#3c1218');
    inside(x, o, () => {
      fill(x, `M${c - a} ${y - 2}H${c + a}V${y + 0.7}H${c - a}Z`, '#efe6d8');
      soft(x, c, y + 3.6, a * 0.7, 1.8, '#c0605a', 0.95);
    });
    line(x, o, 0.75, p.lipDark);
    stroke(
      x,
      [c - a * 0.7, y + 3.5, c - a * 0.2, y + 5, c + a * 0.3, y + 5, c + a * 0.7, y + 3.4],
      1.2,
      p.lip,
      0.8,
      true,
    );
  } else {
    /* lábio de cima, em sombra, e o de baixo, com brilho */
    fill(
      x,
      `M${c - a} ${y - s} C${c - a * 0.5} ${y - 1.5} ${c - a * 0.25} ${y - 2} ${c} ${y - 1.4} C${c + a * 0.25} ${y - 2} ${c + a * 0.5} ${y - 1.5} ${c + a} ${y - s} C${c + a * 0.4} ${y + 0.9} ${c - a * 0.4} ${y + 0.9} ${c - a} ${y - s}Z`,
      p.lip,
      0.8,
    );
    fill(
      x,
      `M${c - a * 0.8} ${y - s * 0.4} C${c - a * 0.4} ${y + 3.1} ${c + a * 0.4} ${y + 3.1} ${c + a * 0.8} ${y - s * 0.4} C${c + a * 0.3} ${y + 0.9} ${c - a * 0.3} ${y + 0.9} ${c - a * 0.8} ${y - s * 0.4}Z`,
      p.lip,
      0.62,
    );
    stroke(
      x,
      [c - a, y - s, c - a * 0.4, y + 0.9, c + a * 0.4, y + 0.9, c + a, y - s],
      1,
      p.lipDark,
      1,
      true,
    );
    line(
      x,
      `M${c - a} ${y - s}L${c - a - 0.5} ${y - s - 0.4}M${c + a} ${y - s}L${c + a + 0.4} ${y - s - 0.4}`,
      0.8,
      p.lipDark,
    );
    soft(x, c - 1, y + 1.5, a * 0.4, 0.8, glow, 0.8);
  }
  smear(
    x,
    `M${c - a * 0.5} ${y + (m.open ? 5.6 : 3.8)} C${c - 1} ${y + (m.open ? 6.4 : 4.6)} ${c + 1} ${y + (m.open ? 6.4 : 4.6)} ${c + a * 0.5} ${y + (m.open ? 5.6 : 3.8)}`,
    1.6,
    deep,
    0.4,
  );

  if (old) {
    /* o tempo no rosto: testa, bochechas e boca */
    for (const [v, w] of [
      [47.6, 15],
      [44, 12],
    ] as const) {
      stroke(x, [66 - w, v + 0.8, 60, v - 0.8, 71, v - 0.8, 66 + w, v + 0.6], 0.9, deep, 0.55 * old, true);
      stroke(x, [66 - w, v + 1.7, 60, v + 0.2, 71, v + 0.2, 66 + w, v + 1.6], 0.7, glow, 0.4 * old, true);
    }
    stroke(x, [61, 72.4, 57.4, 75, 56.4, 79, 57.2, 82.6], 1.1, deep, 0.75 * old, true);
    stroke(x, [73.6, 72.4, 77, 75, 77.6, 79, 76.6, 82.6], 1.1, deep, 0.75 * old, true);
    stroke(x, [65.4, 53, 65, 55, 65.2, 56, 65.8, 57.4], 0.8, deep, 0.6 * old, true);
    stroke(x, [68.8, 53, 69.2, 55, 69, 56, 68.6, 57.4], 0.8, deep, 0.6 * old, true);
  }
  line(x, p.shape, 0.7, deep, 0.9);
}

export function neck(x: Ctx, [deep, shade, base, light]: Tones, w = 0): void {
  const d = `M${54 - w} 76 C${55 - w} 88 ${54 - w} 93 ${49 - w} 98 L64 124 L${83 + w} 98 C${78 + w} 93 ${77 + w} 88 ${77 + w} 76Z`;
  fill(x, d, fade(x, 50, 0, 82, 0, [0, light!], [0.4, base!], [1, shade!]));
  inside(x, d, () => {
    /* sombra do queixo, tendões e clavículas */
    fill(x, 'M44 74H90V90C82 97 72 100 65 99 C58 98 52 93 44 84Z', deep!, 0.62);
    smear(x, 'M59 94 C60 100 62 106 64.5 110', 2, shade!, 0.8);
    smear(x, 'M75 92 C73 100 69 106 66.5 110', 2.6, deep!, 0.6);
    smear(x, 'M50 101 C56 101 60 104 63 108', 1.8, deep!, 0.45);
    soft(x, 57, 101, 4, 4, light!, 0.7);
  });
  line(x, d, 0.7, deep!);
}

/* ---------- roupa ---------- */
export interface Robe {
  /** roupa, do escuro ao claro */
  cloth: Tones;
  /** golas, de dentro para fora: [cor, sombra] */
  bands: [string, string][];
  /** estampa, pintada por cima do pano e por baixo das dobras */
  print?: (x: Ctx) => void;
  /** ombros mais largos */
  wide?: number;
}
export function robe(x: Ctx, { cloth, bands, print, wide = 0 }: Robe): void {
  const [ink, dark, base, light] = cloth as [string, string, string, string],
    a = 8 - wide,
    b = 122 + wide,
    whole = `M${a} 128 C${a + 1} 112 ${a + 9} 104 ${a + 23} 100 C40 97 47 95 51 91 L65 116 L79 91 C84 95 92 97 ${b - 23} 100 C${b - 9} 104 ${b - 1} 112 ${b} 128Z`,
    over = `M79 90 C84 95 92 97 ${b - 23} 100 C${b - 9} 104 ${b - 1} 112 ${b} 128 H50 L56 117 C66 110 74 102 79 90Z`;
  const panel = (d: string) => {
    fill(x, d, fade(x, a, 96, b, 122, [0, light], [0.35, base], [1, dark]));
    inside(x, d, () => {
      print?.(x);
      /* a trama do tecido */
      for (let i = 0; i < 60; i++) line(x, `M${a} ${90 + i * 0.7}H${b}`, 0.16, i % 2 ? ink : light, 0.22);
      /* dobras que descem dos ombros */
      for (const [f, w, o] of [
        ['M34 99 C31 106 30 114 32 126', 4, 0.6],
        ['M45 97 C42 106 44 114 48 124', 3.2, 0.5],
        ['M21 104 C19 111 18 118 20 126', 3.4, 0.5],
        ['M92 99 C98 106 99 114 96 126', 4.6, 0.7],
        ['M107 104 C111 111 111 118 109 126', 3.6, 0.6],
        ['M82 100 C80 108 76 116 70 124', 3, 0.5],
      ] as const)
        smear(x, f, w, ink, o);
      for (const f of [
        'M30 101 C27 108 27 114 28 124',
        'M41 99 C38 107 40 115 43 124',
        'M88 100 C93 107 94 114 91 125',
      ])
        smear(x, f, 1.7, light, 0.5);
      soft(x, 27, 101, 17, 6, light, 0.6);
      soft(x, 116, 122, 26, 24, ink, 0.6);
      smear(x, 'M51 92 C54 101 58 110 64 118', 9, ink, 0.4);
    });
    line(x, d, 0.9, ink);
  };
  const band = (d: string, [c, s]: [string, string]) => {
    line(x, d, 6.4, '#1a1014');
    line(x, d, 5.2, s);
    line(x, d, 3.6, c);
    smear(x, d, 1.6, '#fff4dc', 0.2);
  };
  const n = bands.length;
  panel(whole);
  bands.forEach((c, i) => {
    const k = (i - n + 1) * 3.6;
    band(`M${50.6 - k} ${90 - k * 0.2} C${52 - k} 100 ${59 - k} 110 ${70 - k} 122`, c);
  });
  panel(over);
  bands.forEach((c, i) => {
    const k = (i - n + 1) * 3.6;
    band(`M${79.4 + k} ${89.4 - k * 0.2} C${77 + k} 101 ${67 + k} 111 ${50 + k} 124`, c);
  });
}

/* estampas */
export const waves = (c: string, a: number) => (x: Ctx) => {
  for (let j = 0; j < 8; j++)
    for (let i = 0; i < 14; i++)
      for (const r of [4.6, 3, 1.5]) {
        const X = i * 9.4 + (j % 2) * 4.7,
          Y = 98 + j * 4.4;
        line(x, `M${X - r} ${Y}A${r} ${r} 0 0 1 ${X + r} ${Y}`, 0.6, c, a);
      }
};
export const crosses = (c: string, a: number) => (x: Ctx) => {
  /* ponto de sashiko: linhas de costura que se cruzam */
  for (let i = 0; i < 24; i++)
    for (let j = 0; j < 8; j++) {
      const X = i * 5.6 + (j % 2) * 2.8,
        Y = 94 + j * 4.6;
      line(x, `M${X - 1.4} ${Y}h2.8M${X} ${Y - 1.4}v2.8`, 0.55, c, a);
    }
};
export const stripes = (c: string, a: number) => (x: Ctx) => {
  for (let i = 0; i < 40; i++)
    line(x, `M${i * 3.4} 88 C${i * 3.4 - 2} 104 ${i * 3.4 - 1} 114 ${i * 3.4} 128`, i % 3 ? 0.4 : 1, c, a);
};
export const petals = (c: string, d: string) => (x: Ctx) => {
  for (let i = 0; i < 22; i++) {
    const X = 6 + ((i * 37) % 118),
      Y = 98 + ((i * 17) % 28),
      r = 1.7 + hash(i, 2) * 1.2,
      q = hash(i, 5) * TAU;
    for (let k = 0; k < 5; k++) {
      const b = q + (k / 5) * TAU;
      x.fillStyle = c;
      x.globalAlpha = 0.85;
      x.beginPath();
      x.ellipse(X + Math.cos(b) * r, Y + sin(b) * r, r * 0.85, r * 0.55, b, 0, TAU);
      x.fill();
    }
    x.globalAlpha = 1;
    x.fillStyle = d;
    x.fillRect(X - 0.5, Y - 0.5, 1, 1);
  }
};

/* ---------- enfeites ---------- */
/** cordão ou fita com volume */
export const cord = (x: Ctx, d: string, w: number, c: string, dark: string): void => {
  line(x, d, w + 1, '#1a1014');
  line(x, d, w, dark);
  line(x, d, w * 0.55, c);
};
export const bead = (x: Ctx, X: number, Y: number, r: number, T: Tones): void => {
  x.fillStyle = '#1a1014';
  x.beginPath();
  x.arc(X, Y, r + 0.6, 0, TAU);
  x.fill();
  const q = x.createRadialGradient(X - r * 0.35, Y - r * 0.4, 0, X, Y, r);
  T.forEach((c, i) => q.addColorStop(1 - i / (T.length - 1), c));
  x.fillStyle = q;
  x.beginPath();
  x.arc(X, Y, r, 0, TAU);
  x.fill();
};
export const GOLD: Tones = ['#5e3d16', '#a8752c', '#dba948', '#fbe3a0'];
export const CORAL: Tones = ['#4e1414', '#96281f', '#cf4a34', '#f6a27c'];

export const SKIN: Tones = ['#8a4a3c', '#c58466', '#e6b48e', '#f3cda8', '#fce3c4'];
export const FAIR: Tones = ['#935448', '#cf9078', '#efc4a2', '#f9dabb', '#ffeed8'];

/* ---------- pessoas ---------- */
/** pinta aos poucos: cada yield é uma pausa, para o jogo não travar enquanto isso */
export type Paint = (x: Ctx, m: Mood) => Generator<void>;
export interface Sitter {
  /** fundo: cor de longe e a luz atrás da cabeça */
  back: [string, string];
  paint: Paint;
}
