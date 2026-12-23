/** Atalhos matemáticos e de canvas usados por toda a pintura procedural. */
export const { sin, cos, min, max, abs, floor, pow } = Math;
export const TAU = Math.PI * 2;

export type Ctx = CanvasRenderingContext2D;
export type Pt = [number, number];

export const cl = (x: number, a = 0, b = 1): number => min(b, max(a, x));
export const lerp = (a: number, b: number, u: number): number => a + (b - a) * u;

/** smoothstep: 0 antes de a, 1 depois de b, curva suave no meio */
export const ss = (a: number, b: number, x: number): number => {
  const u = cl((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};

/** ruído determinístico: a mesma entrada dá sempre o mesmo valor em [0, 1) */
export const hash = (a: number, b = 0): number => {
  const s = sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - floor(s);
};

export const mk = (w: number, h: number): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  c.width = max(1, w | 0);
  c.height = max(1, h | 0);
  return c;
};

/**
 * Folha para desenhos feitos ponto a ponto, guardada na memória comum. Na placa de vídeo, milhares de
 * pontinhos de uma vez, ou ler os pontos de volta, travavam o jogo.
 */
export const sheet = (w: number, h: number): HTMLCanvasElement => {
  const c = mk(w, h);
  c.getContext('2d', { willReadFrequently: true });
  return c;
};

export const ctxOf = (c: HTMLCanvasElement): Ctx => {
  const x = c.getContext('2d');
  if (!x) throw new Error('Canvas 2D indisponível neste navegador');
  return x;
};

const hex = (s: string): number[] => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));

/** mistura duas cores #rrggbb e devolve rgba() */
export const mix = (a: string, b: string, u: number, al = 1): string => {
  const p = hex(a);
  const q = hex(b);
  return `rgba(${p.map((v, i) => Math.round(lerp(v, q[i]!, u)))},${al})`;
};
