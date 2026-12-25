import { TAU, hash, type Ctx } from '../art/util';
import type { Mark, MarkKind } from '../pixel/plans';

/* OS DESENHOS DO MAPA ANTIGO: cada casa, árvore e ponte em traço de nanquim e aquarela. */
export const INK = '#2f211b';
const TILE = '#74828a';
const STRAW = '#c29a57';
const WALL = '#f2e5c3';
const RED = '#b04a35';
const SNOW = '#f7f3e6';

/** traço e tinta de uma forma */
function form(x: Ctx, fill: string | undefined, trace: () => void, line = true): void {
  x.beginPath();
  trace();
  if (fill) {
    x.fillStyle = fill;
    x.fill();
  }
  if (line) x.stroke();
}
const lines = (x: Ctx, list: readonly (readonly [number, number, number, number])[]): void => {
  x.beginPath();
  for (const [a, b, c, d] of list) {
    x.moveTo(a, b);
    x.lineTo(c, d);
  }
  x.stroke();
};

interface Tier {
  wall: number;
  high: number;
  roof: number;
  top: number;
  color: string;
  paint?: string;
}
/** um andar: parede e, por cima, o telhado de beirais curvos. Devolve onde começa o andar de cima */
function tier(
  x: Ctx,
  y: number,
  { wall, high, roof, top, color, paint = WALL }: Tier,
  snow: boolean,
): number {
  const eave = y - high,
    w = wall * 1.24,
    lw = x.lineWidth;
  form(x, paint, () => x.rect(-wall, eave, wall * 2, high));
  const outline = () => {
    x.moveTo(-w, eave + roof * 0.1);
    x.quadraticCurveTo(-top - (w - top) * 0.3, eave - roof * 0.36, -top, eave - roof);
    x.lineTo(top, eave - roof);
    x.quadraticCurveTo(top + (w - top) * 0.3, eave - roof * 0.36, w, eave + roof * 0.1);
    x.quadraticCurveTo(0, eave - roof * 0.03, -w, eave + roof * 0.1);
    x.closePath();
  };
  form(x, color, outline);
  x.save();
  x.beginPath();
  outline();
  x.clip();
  if (snow) {
    x.fillStyle = SNOW;
    x.globalAlpha = 0.86;
    x.fillRect(-w, eave - roof, w * 2, roof * 0.72);
    x.globalAlpha = 1;
  }
  /* as fileiras de telhas, ou a palha */
  x.lineWidth = lw * 0.55;
  x.globalAlpha = snow ? 0.4 : 0.65;
  const n = Math.max(5, Math.round((w * 2) / (lw * 4.5)));
  lines(
    x,
    Array.from({ length: n }, (_, i) => {
      const u = ((i + 0.5) / n) * 2 - 1;
      return [u * top, eave - roof, u * w, eave + roof * 0.1] as const;
    }),
  );
  x.restore();
  /* a cumeeira, em traço grosso */
  x.lineWidth = lw * 2.1;
  lines(x, [[-top * 1.05, eave - roof, top * 1.05, eave - roof]]);
  x.lineWidth = lw;
  return eave - roof * 0.82;
}
function door(x: Ctx, w: number, h: number, color = '#5d4433'): void {
  form(x, color, () => x.rect(-w / 2, -h, w, h));
}
function windows(x: Ctx, w: number, h: number): void {
  for (const s of [-1, 1]) {
    form(x, '#d9b676', () => x.rect(s * w * 0.32 - w * 0.08, -h * 0.72, w * 0.16, h * 0.34));
    lines(x, [[s * w * 0.32, -h * 0.72, s * w * 0.32, -h * 0.38]]);
  }
}
const home = (color: string) => (x: Ctx, w: number, snow: boolean) => {
  tier(x, 0, { wall: w * 0.46, high: w * 0.3, roof: w * 0.4, top: w * 0.36, color }, snow);
  windows(x, w, w * 0.3);
  door(x, w * 0.18, w * 0.21);
};

type Draw = (x: Ctx, w: number, snow: boolean, h: number, seed: number) => void;
const DRAW: Record<MarkKind, Draw> = {
  thatch: home(STRAW),
  tile: home(TILE),
  shop: (x, w, snow) => {
    const y = tier(
      x,
      0,
      { wall: w * 0.46, high: w * 0.26, roof: w * 0.15, top: w * 0.44, color: TILE },
      snow,
    );
    tier(x, y, { wall: w * 0.4, high: w * 0.2, roof: w * 0.28, top: w * 0.32, color: TILE }, snow);
    windows(x, w, w * 0.24);
    form(x, '#34506e', () => x.rect(-w * 0.17, -w * 0.22, w * 0.34, w * 0.1));
    lines(x, [
      [-w * 0.06, -w * 0.22, -w * 0.06, -w * 0.12],
      [w * 0.06, -w * 0.22, w * 0.06, -w * 0.12],
    ]);
  },
  store: (x, w, snow) => {
    tier(x, 0, { wall: w * 0.44, high: w * 0.46, roof: w * 0.3, top: w * 0.34, color: '#5a646c' }, snow);
    lines(x, [[-w * 0.44, -w * 0.14, w * 0.44, -w * 0.14]]);
    door(x, w * 0.24, w * 0.28);
  },
  forge: (x, w, snow) => {
    for (const s of [-0.3, 0.26]) form(x, '#8b8378', () => x.rect(w * s, -w * 0.86, w * 0.1, w * 0.34));
    tier(x, 0, { wall: w * 0.47, high: w * 0.28, roof: w * 0.36, top: w * 0.4, color: TILE }, snow);
    form(x, '#d8662c', () => x.ellipse(0, 0, w * 0.17, w * 0.2, 0, Math.PI, TAU));
    form(x, '#f6c860', () => x.ellipse(0, 0, w * 0.09, w * 0.11, 0, Math.PI, TAU), false);
    /* fumaça em volutas */
    for (const s of [-0.25, 0.31])
      form(x, undefined, () => {
        x.moveTo(w * s, -w * 0.88);
        x.bezierCurveTo(w * (s + 0.14), -w * 0.98, w * (s - 0.12), -w * 1.06, w * (s + 0.06), -w * 1.18);
        x.bezierCurveTo(w * (s + 0.16), -w * 1.24, w * (s + 0.18), -w * 1.1, w * (s + 0.08), -w * 1.12);
      });
  },
  castle: (x, w, snow) => {
    form(x, '#a39a8a', () => {
      x.moveTo(-w * 0.5, 0);
      x.quadraticCurveTo(-w * 0.42, -w * 0.08, -w * 0.38, -w * 0.2);
      x.lineTo(w * 0.38, -w * 0.2);
      x.quadraticCurveTo(w * 0.42, -w * 0.08, w * 0.5, 0);
      x.closePath();
    });
    const lw = x.lineWidth;
    x.lineWidth = lw * 0.6;
    for (let j = 0; j < 3; j++)
      for (let i = -6; i < 6; i++)
        form(x, undefined, () =>
          x.rect((i + (j % 2) * 0.5) * w * 0.066, -w * (0.2 - j * 0.066), w * 0.066, w * 0.066),
        );
    x.lineWidth = lw;
    let y = -w * 0.2;
    for (const [a, high, roof] of [
      [0.33, 0.14, 0.13],
      [0.25, 0.12, 0.12],
      [0.17, 0.12, 0.17],
    ] as const) {
      const from = y;
      y = tier(
        x,
        y,
        { wall: w * a, high: w * high, roof: w * roof, top: w * a * 0.72, color: TILE, paint: '#fbf4de' },
        snow,
      );
      for (let i = -2; i <= 2; i++)
        form(
          x,
          '#5d4433',
          () => x.rect(i * w * a * 0.34 - w * 0.012, from - w * 0.075, w * 0.024, w * 0.045),
          false,
        );
    }
    for (const s of [-1, 1])
      form(x, '#e0b04c', () => x.ellipse(s * w * 0.13, y - w * 0.045, w * 0.014, w * 0.03, s * 0.5, 0, TAU));
  },
  temple: (x, w, snow) => {
    form(x, '#b9ae98', () => x.rect(-w * 0.52, -w * 0.07, w * 1.04, w * 0.07));
    tier(
      x,
      -w * 0.07,
      { wall: w * 0.46, high: w * 0.25, roof: w * 0.44, top: w * 0.26, color: '#64736d' },
      snow,
    );
    for (let i = -3; i <= 3; i++)
      form(x, RED, () => x.rect(i * w * 0.14 - w * 0.015, -w * 0.32, w * 0.03, w * 0.25));
    form(x, '#a39a8a', () => x.rect(-w * 0.1, -w * 0.08, w * 0.2, w * 0.08));
  },
  pagoda: (x, w, snow) => {
    let y = 0;
    for (let i = 0; i < 5; i++) {
      const a = w * (0.36 - i * 0.043);
      y = tier(
        x,
        y,
        { wall: a, high: w * 0.17, roof: w * 0.17, top: a * 0.7, color: '#64736d', paint: '#c9634a' },
        snow,
      );
    }
    lines(x, [[0, y, 0, y - w * 0.4]]);
    for (let i = 1; i < 5; i++) lines(x, [[-w * 0.04, y - w * 0.07 * i, w * 0.04, y - w * 0.07 * i]]);
  },
  shrine: (x, w, snow) => {
    tier(
      x,
      0,
      { wall: w * 0.4, high: w * 0.38, roof: w * 0.48, top: w * 0.24, color: '#64736d', paint: '#c9634a' },
      snow,
    );
    door(x, w * 0.26, w * 0.28);
  },
  torii: (x, w) => {
    for (const s of [-1, 1])
      form(x, RED, () => {
        x.moveTo(s * w * 0.38, 0);
        x.lineTo(s * w * 0.33, -w * 0.62);
        x.lineTo(s * w * 0.42, -w * 0.62);
        x.lineTo(s * w * 0.47, 0);
        x.closePath();
      });
    form(x, RED, () => x.rect(-w * 0.44, -w * 0.52, w * 0.88, w * 0.07));
    form(x, '#7e3226', () => {
      x.moveTo(-w * 0.6, -w * 0.8);
      x.quadraticCurveTo(0, -w * 0.68, w * 0.6, -w * 0.8);
      x.lineTo(w * 0.54, -w * 0.65);
      x.quadraticCurveTo(0, -w * 0.57, -w * 0.54, -w * 0.65);
      x.closePath();
    });
  },
  well: (x, w) => {
    if (w < 6) return;
    form(x, '#a39a8a', () => x.ellipse(0, -w * 0.1, w * 0.34, w * 0.17, 0, 0, TAU));
    form(x, '#4a7187', () => x.ellipse(0, -w * 0.14, w * 0.24, w * 0.1, 0, 0, TAU));
    lines(x, [
      [-w * 0.32, -w * 0.12, -w * 0.32, -w * 0.72],
      [w * 0.32, -w * 0.12, w * 0.32, -w * 0.72],
    ]);
    form(x, STRAW, () => {
      x.moveTo(-w * 0.54, -w * 0.66);
      x.lineTo(-w * 0.3, -w * 1);
      x.lineTo(w * 0.3, -w * 1);
      x.lineTo(w * 0.54, -w * 0.66);
      x.closePath();
    });
  },
  stall: (x, w) => {
    form(x, '#a67b4a', () => x.rect(-w * 0.42, -w * 0.24, w * 0.84, w * 0.24));
    lines(x, [
      [-w * 0.44, 0, -w * 0.44, -w * 0.62],
      [w * 0.44, 0, w * 0.44, -w * 0.62],
    ]);
    for (let i = 0; i < 6; i++)
      form(x, i % 2 ? '#f2e5c3' : '#b04a35', () => {
        const a = -w * 0.54 + (i * w * 1.08) / 6,
          b = a + (w * 1.08) / 6;
        x.moveTo(a * 0.86, -w * 0.78);
        x.lineTo(b * 0.86, -w * 0.78);
        x.lineTo(b, -w * 0.52);
        x.quadraticCurveTo((a + b) / 2, -w * 0.45, a, -w * 0.52);
        x.closePath();
      });
  },
  ruin: (x, w) => {
    form(x, '#6d5d52', () => {
      x.moveTo(-w * 0.5, 0);
      for (const [a, b] of [
        [-0.5, 0.3],
        [-0.36, 0.22],
        [-0.28, 0.42],
        [-0.12, 0.16],
        [0.04, 0.34],
        [0.14, 0.12],
        [0.34, 0.26],
        [0.46, 0.1],
      ] as const)
        x.lineTo(a * w, -b * w);
      x.lineTo(w * 0.5, 0);
      x.closePath();
    });
    x.lineWidth *= 1.7;
    lines(x, [
      [-w * 0.44, 0, -w * 0.4, -w * 0.56],
      [w * 0.2, 0, w * 0.24, -w * 0.46],
      [-w * 0.42, -w * 0.4, w * 0.12, -w * 0.52],
    ]);
  },
  gate: (x, w, snow) => {
    for (const s of [-1, 1])
      form(x, '#7a5638', () => x.rect(s * w * 0.32 - w * 0.05, -w * 0.62, w * 0.1, w * 0.62));
    form(x, '#7a5638', () => x.rect(-w * 0.4, -w * 0.62, w * 0.8, w * 0.08));
    form(x, snow ? SNOW : TILE, () => {
      x.moveTo(-w * 0.58, -w * 0.62);
      x.lineTo(-w * 0.42, -w * 0.88);
      x.lineTo(w * 0.42, -w * 0.88);
      x.lineTo(w * 0.58, -w * 0.62);
      x.closePath();
    });
  },
  mine: (x, w) => {
    form(x, '#9b958a', () => {
      x.moveTo(-w * 0.6, 0);
      x.quadraticCurveTo(-w * 0.52, -w * 0.62, -w * 0.12, -w * 0.78);
      x.quadraticCurveTo(w * 0.42, -w * 0.74, w * 0.6, 0);
      x.closePath();
    });
    form(x, SNOW, () => {
      x.moveTo(-w * 0.38, -w * 0.58);
      x.quadraticCurveTo(-w * 0.1, -w * 0.92, w * 0.36, -w * 0.56);
      x.quadraticCurveTo(w * 0.14, -w * 0.62, 0, -w * 0.54);
      x.quadraticCurveTo(-w * 0.2, -w * 0.64, -w * 0.38, -w * 0.58);
    });
    form(x, '#241a18', () => x.rect(-w * 0.22, -w * 0.44, w * 0.44, w * 0.44));
    for (const s of [-1, 1])
      form(x, '#8a6038', () => x.rect(s * w * 0.23 - w * 0.035, -w * 0.48, w * 0.07, w * 0.48));
    form(x, '#8a6038', () => x.rect(-w * 0.32, -w * 0.54, w * 0.64, w * 0.09));
  },
  grave: (x, w) => {
    form(x, '#a8a294', () => x.rect(-w * 0.5, -w * 0.3, w, w * 0.3));
    form(x, '#bdb7a8', () => x.rect(-w * 0.28, -w * 1.25, w * 0.56, w * 0.95));
  },
  boat: (x, w) => {
    form(x, '#96683c', () => {
      x.moveTo(-w * 0.5, -w * 0.18);
      x.quadraticCurveTo(0, -w * 0.05, w * 0.56, -w * 0.26);
      x.quadraticCurveTo(w * 0.4, w * 0.04, 0, w * 0.04);
      x.quadraticCurveTo(-w * 0.36, w * 0.04, -w * 0.5, -w * 0.18);
    });
    lines(x, [[0, -w * 0.08, 0, -w * 0.9]]);
    form(x, WALL, () => {
      x.moveTo(-w * 0.26, -w * 0.84);
      x.lineTo(w * 0.26, -w * 0.84);
      x.quadraticCurveTo(w * 0.36, -w * 0.5, w * 0.26, -w * 0.22);
      x.lineTo(-w * 0.26, -w * 0.22);
      x.quadraticCurveTo(-w * 0.16, -w * 0.5, -w * 0.26, -w * 0.84);
    });
    lines(x, [
      [-w * 0.2, -w * 0.64, w * 0.31, -w * 0.64],
      [-w * 0.19, -w * 0.43, w * 0.32, -w * 0.43],
    ]);
  },
  posts: (x, w) => {
    form(x, '#a67b4a', () => x.rect(-w * 0.45, -w * 2.1, w * 0.9, w * 2.1));
    form(x, '#dcbf86', () => x.ellipse(0, -w * 2.1, w * 0.45, w * 0.22, 0, 0, TAU));
    lines(x, [[-w * 0.45, -w * 1.1, w * 0.45, -w * 0.95]]);
  },
  fire: (x, w) => {
    lines(x, [
      [-w * 0.5, 0, w * 0.45, -w * 0.22],
      [w * 0.5, 0, -w * 0.45, -w * 0.22],
    ]);
    form(x, '#d8662c', () => {
      x.moveTo(0, -w * 1.1);
      x.bezierCurveTo(w * 0.1, -w * 0.7, w * 0.5, -w * 0.6, w * 0.32, -w * 0.18);
      x.quadraticCurveTo(0, w * 0.02, -w * 0.32, -w * 0.18);
      x.bezierCurveTo(-w * 0.46, -w * 0.6, -w * 0.08, -w * 0.6, 0, -w * 1.1);
    });
  },
  fence: (x, w) => {
    const n = Math.round(w / (x.lineWidth * 7)),
      h = x.lineWidth * 8;
    lines(x, [
      [-w / 2, -h * 0.35, w / 2, -h * 0.35],
      [-w / 2, -h * 0.7, w / 2, -h * 0.7],
      ...Array.from({ length: n + 1 }, (_, i) => {
        const a = -w / 2 + (i / n) * w;
        return [a, 0, a, -h * (0.95 + (i % 2) * 0.12)] as const;
      }),
    ]);
  },
  pavilion: (x, w, snow) => {
    for (const s of [-0.36, -0.12, 0.12, 0.36]) lines(x, [[w * s, 0, w * s, -w * 0.5]]);
    form(x, '#a67b4a', () => x.rect(-w * 0.44, -w * 0.12, w * 0.88, w * 0.12));
    x.translate(0, -w * 0.42);
    tier(x, 0, { wall: w * 0.4, high: w * 0.04, roof: w * 0.4, top: w * 0.08, color: STRAW }, snow);
  },
  bridge: (x, w, _snow, h) => {
    const arc = h * 0.34;
    form(x, '#c0935c', () => {
      x.moveTo(-w / 2, -h);
      x.quadraticCurveTo(0, -h - arc, w / 2, -h);
      x.lineTo(w / 2, 0);
      x.quadraticCurveTo(0, -arc, -w / 2, 0);
      x.closePath();
    });
    const lw = x.lineWidth;
    x.lineWidth = lw * 0.55;
    for (let i = 1; i < 10; i++) {
      const u = (i / 10) * 2 - 1,
        up = arc * 0.5 * (1 - u * u);
      lines(x, [[(u * w) / 2, -h - up, (u * w) / 2, -up]]);
    }
    /* corrimão vermelho */
    for (const y of [-h, 0]) {
      for (const [color, k] of [
        [INK, 4.4],
        [RED, 2.4],
      ] as const) {
        x.strokeStyle = color;
        x.lineWidth = lw * k;
        form(x, undefined, () => {
          x.moveTo(-w * 0.54, y);
          x.quadraticCurveTo(0, y - arc, w * 0.54, y);
        });
      }
    }
  },
  crossing: (x, w, _snow, h) => {
    form(x, '#c0935c', () => x.rect(-w / 2, -h, w, h));
    const lw = x.lineWidth;
    x.lineWidth = lw * 0.55;
    lines(
      x,
      Array.from({ length: 7 }, (_, i) => [-w / 2, -h * ((i + 1) / 8), w / 2, -h * ((i + 1) / 8)] as const),
    );
    x.lineWidth = lw * 2.4;
    lines(x, [
      [-w / 2, -h * 1.06, -w / 2, h * 0.06],
      [w / 2, -h * 1.06, w / 2, h * 0.06],
    ]);
  },
  stairs: (x, w, _snow, h) => {
    form(x, '#cbbfa4', () => x.rect(-w / 2, -h, w, h), false);
    const n = Math.round(h / (x.lineWidth * 4));
    lines(x, [
      [-w / 2, 0, -w / 2, -h],
      [w / 2, 0, w / 2, -h],
      ...Array.from({ length: n }, (_, i) => [-w / 2, (-h * i) / n, w / 2, (-h * i) / n] as const),
    ]);
  },
  pine: (x, w, snow, _h, seed) => {
    const tall = w * (1.75 + hash(seed, 3) * 0.35);
    lines(x, [[0, 0, 0, -tall * 0.3]]);
    for (let i = 0; i < 4; i++) {
      const a = w * (0.46 - i * 0.095),
        y = -tall * (0.14 + i * 0.2),
        up = tall * 0.32;
      form(x, ['#4f6b4c', '#5d7a56', '#6b8860', '#7a966a'][i], () => {
        x.moveTo(-a, y);
        x.quadraticCurveTo(-a * 0.3, y - up * 0.45, 0, y - up);
        x.quadraticCurveTo(a * 0.3, y - up * 0.45, a, y);
        x.quadraticCurveTo(a * 0.5, y + up * 0.12, 0, y - up * 0.04);
        x.quadraticCurveTo(-a * 0.5, y + up * 0.12, -a, y);
      });
      if (snow)
        form(
          x,
          SNOW,
          () => {
            x.moveTo(-a * 0.78, y - up * 0.12);
            x.quadraticCurveTo(-a * 0.24, y - up * 0.5, 0, y - up * 0.95);
            x.quadraticCurveTo(a * 0.04, y - up * 0.5, -a * 0.12, y - up * 0.26);
            x.closePath();
          },
          false,
        );
    }
  },
  sakura: (x, w, _snow, _h, seed) => {
    const lw = x.lineWidth;
    x.lineWidth = lw * 2.6;
    form(x, undefined, () => {
      x.moveTo(0, 0);
      x.quadraticCurveTo(-w * 0.05, -w * 0.3, w * 0.04, -w * 0.5);
      x.moveTo(0, -w * 0.28);
      x.lineTo(-w * 0.22, -w * 0.52);
      x.moveTo(w * 0.02, -w * 0.34);
      x.lineTo(w * 0.24, -w * 0.56);
    });
    x.lineWidth = lw;
    /* nuvens de flores: contorno recortado */
    for (const [a, b, r, c] of [
      [-0.26, -0.58, 0.23, '#d58d8c'],
      [0.27, -0.6, 0.22, '#dc9a96'],
      [0, -0.8, 0.27, '#ecb9b0'],
    ] as const)
      form(x, c, () => {
        for (let i = 0; i <= 9; i++) {
          const q = (i / 9) * TAU + seed,
            X = a * w + Math.cos(q) * r * w,
            Y = b * w + Math.sin(q) * r * w * 0.78,
            m = q - TAU / 18;
          if (!i) x.moveTo(X, Y);
          else
            x.quadraticCurveTo(a * w + Math.cos(m) * r * w * 1.28, b * w + Math.sin(m) * r * w * 1.02, X, Y);
        }
      });
    x.fillStyle = '#a84a55';
    for (let i = 0; i < 9; i++)
      x.fillRect((hash(i, seed) - 0.5) * w * 0.8, -w * (0.45 + hash(seed, i) * 0.48), lw * 1.4, lw * 1.4);
  },
  bush: (x, w) =>
    form(x, '#7d9463', () => {
      x.moveTo(-w * 0.5, 0);
      x.bezierCurveTo(-w * 0.62, -w * 0.36, -w * 0.2, -w * 0.46, -w * 0.14, -w * 0.38);
      x.bezierCurveTo(0, -w * 0.72, w * 0.34, -w * 0.52, w * 0.28, -w * 0.34);
      x.bezierCurveTo(w * 0.6, -w * 0.38, w * 0.6, 0, w * 0.5, 0);
      x.closePath();
    }),
  rock: (x, w, snow) => {
    form(x, '#a39d90', () => {
      x.moveTo(-w * 0.5, 0);
      x.lineTo(-w * 0.42, -w * 0.34);
      x.lineTo(-w * 0.1, -w * 0.56);
      x.lineTo(w * 0.3, -w * 0.44);
      x.lineTo(w * 0.5, 0);
      x.closePath();
    });
    if (snow)
      form(x, SNOW, () => {
        x.moveTo(-w * 0.42, -w * 0.34);
        x.lineTo(-w * 0.1, -w * 0.56);
        x.lineTo(w * 0.3, -w * 0.44);
        x.quadraticCurveTo(w * 0.04, -w * 0.32, -w * 0.42, -w * 0.34);
      });
    lines(x, [[-w * 0.06, -w * 0.3, w * 0.04, -w * 0.06]]);
  },
};

const sprites = new Map<string, { c: HTMLCanvasElement; w: number; h: number }>();
/** um desenho no mapa; k é a escala do papel, e u, a do traço. As árvores, que são muitas, viram carimbos */
export function mark(
  x: Ctx,
  [kind, X, base, w, h = 0]: Mark,
  k: number,
  u: number,
  snow: boolean,
  i: number,
): void {
  const size = w * k,
    draw = (y: Ctx, seed: number) => {
      y.strokeStyle = INK;
      y.lineWidth = u * (size < 26 * u ? 0.7 : 1);
      y.lineJoin = y.lineCap = 'round';
      DRAW[kind](y, size, snow, h * k, seed);
    };
  if (kind !== 'pine' && kind !== 'bush' && kind !== 'rock') {
    x.save();
    x.translate(X * k, base * k);
    draw(x, i);
    x.restore();
    return;
  }
  const seed = i % 4,
    key = `${kind}${seed}${snow}${size.toFixed(1)}`;
  let s = sprites.get(key);
  if (!s) {
    if (sprites.size > 60) sprites.clear();
    const c = document.createElement('canvas'),
      a = Math.ceil(size * 0.75 + 4),
      b = Math.ceil(size * 2.4 + 4);
    c.width = a * 2;
    c.height = b + Math.ceil(size * 0.2 + 4);
    const y = c.getContext('2d')!;
    y.translate(a, b);
    draw(y, seed);
    sprites.set(key, (s = { c, w: a, h: b }));
  }
  x.drawImage(s.c, X * k - s.w, base * k - s.h);
}
