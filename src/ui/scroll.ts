import { LANDMARKS, type AreaId } from '../art/places';
import { TAU, cl, ctxOf, hash, mk, sheet, ss, type Ctx } from '../art/util';
import { chart, landOf } from '../pixel/atlas';
import { cloud } from '../pixel/draw';
import { PLANS, SOIL, type Mark, type Plan } from '../pixel/plans';
import { INK, mark } from './scrollMarks';

/*
 * O MAPA ANTIGO: papel envelhecido, aquarela e nanquim, como os mapas do Japão feudal. Nada aqui é foto do
 * cenário: o rio, as trilhas e as casas são desenhados de novo, a partir da planta de cada área.
 */
type Rgb = readonly [number, number, number];
const PAPER: Rgb = [231, 212, 168];
/** cor da tinta, força da aguada e grossura do contorno */
const WASH: Record<number, [Rgb, number, number]> = {
  [SOIL.water]: [[66, 112, 132], 0.78, 1.1],
  [SOIL.road]: [[243, 228, 188], 0.88, 0.75],
  [SOIL.pave]: [[186, 174, 152], 0.74, 0.9],
  [SOIL.gap]: [[168, 178, 172], 0.5, 1.5],
  [SOIL.cliff]: [[190, 178, 146], 0.4, 0],
  [SOIL.field]: [[212, 172, 74], 0.72, 1],
  [SOIL.ash]: [[104, 88, 76], 0.62, 0.5],
  [SOIL.wood]: [[106, 128, 88], 0.6, 0],
};
const GRASS: Rgb = [176, 172, 116];
const DRIFT: Rgb = [240, 236, 220];

/** suaviza um campo de números, para as margens ficarem macias */
function blur(f: Float32Array, w: number, h: number, r: number): void {
  const row = new Float32Array(Math.max(w, h)),
    pass = (n: number, at: number, step: number) => {
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += f[at + cl(i, 0, n - 1) * step]!;
      for (let i = 0; i < n; i++) {
        row[i] = sum / (r * 2 + 1);
        sum += f[at + Math.min(n - 1, i + r + 1) * step]! - f[at + Math.max(0, i - r) * step]!;
      }
      for (let i = 0; i < n; i++) f[at + i * step] = row[i]!;
    };
  for (let y = 0; y < h; y++) pass(w, y * w, 1);
  for (let x = 0; x < w; x++) pass(h, x, w);
}

/** o papel é mais largo que a área: k é a escala, e ox, onde a área começa */
interface View {
  k: number;
  ox: number;
}
/** o chão em qualquer ponto do papel; fora da área, a paisagem da beirada continua */
const beyond = (plan: Plan, X: number, Y: number): number =>
  plan.soil(cl(X, 0, plan.w - 1), cl(Y, 0, plan.h - 1));
/** a beirada desfiada do papel */
const torn = (near: number, n: number, u: number): number => 255 * cl(near - (1 + n * 9) * u);

/** quanto a tinta já some perto da beirada do papel */
const margin = (X: number, Y: number, W: number, H: number, n: number): number => {
  const d = Math.min(X, Y, W - X, H - Y) / Math.min(W, H);
  return ss(0.004, 0.05, d + (n - 0.5) * 0.03);
};

/** o papel, com a aguada de cada tipo de chão e o contorno a nanquim */
function* ground(x: Ctx, W: number, H: number, plan: Plan, u: number, { k, ox }: View): Generator<void> {
  const G = 2.5,
    gw = Math.ceil(W / G) + 3,
    gh = Math.ceil(H / G) + 3,
    fields = new Map<number, Float32Array>(),
    grain = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) {
    for (let i = 0; i < gw; i++) {
      const s = beyond(plan, (i * G - ox) / k, (j * G) / k);
      grain[j * gw + i] = cloud(i, j, 34, 5) * 0.6 + cloud(i, j, 9, 8) * 0.4;
      if (s === SOIL.land) continue;
      let f = fields.get(s);
      if (!f) fields.set(s, (f = new Float32Array(gw * gh)));
      f[j * gw + i] = 1;
    }
    if (j % 6 === 5) yield;
  }
  for (const f of fields.values()) {
    blur(f, gw, gh, 1);
    blur(f, gw, gh, 1);
    yield;
  }
  const layers = [...fields].map(([s, f]) => ({ f, wash: WASH[s]! })),
    base = plan.snow ? DRIFT : GRASS,
    BAND = 24;
  for (let top = 0; top < H; top += BAND) {
    const h = Math.min(BAND, H - top),
      image = x.createImageData(W, h),
      d = image.data;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < W; i++) {
        const Y = j + top,
          /* a mão que treme um pouco */
          a = cl(
            (i + Math.sin(Y * 0.07) * 0.9 * u + Math.sin(Y * 0.023 + i * 0.011) * 1.4 * u) / G,
            0,
            gw - 2,
          ),
          b = cl(
            (Y + Math.sin(i * 0.061) * 0.9 * u + Math.sin(i * 0.019 + Y * 0.013) * 1.4 * u) / G,
            0,
            gh - 2,
          ),
          p = a | 0,
          q = b | 0,
          s = a - p,
          t = b - q,
          o = q * gw + p,
          at = (f: Float32Array) =>
            (f[o]! * (1 - s) + f[o + 1]! * s) * (1 - t) + (f[o + gw]! * (1 - s) + f[o + gw + 1]! * s) * t,
          n = at(grain),
          m = margin(i, Y, W, H, n);
        let R = PAPER[0],
          Gr = PAPER[1],
          B = PAPER[2],
          ink = 0;
        const tint = ([cr, cg, cb]: Rgb, v: number) => {
          R += (cr - R) * v;
          Gr += (cg - Gr) * v;
          B += (cb - B) * v;
        };
        tint(base, m * (0.3 + n * 0.6));
        for (const { f, wash } of layers) {
          const v = at(f);
          if (v < 0.02) continue;
          const [color, force, line] = wash,
            full = ss(0.4, 0.6, v);
          /* a tinta se junta na margem, como na aquarela de verdade */
          tint(color, m * full * cl(force * (0.72 + n * 0.5) + 0.3 * (1 - ss(0.6, 0.98, v))));
          if (line) ink = Math.max(ink, line * (1 - ss(0.05, 0.17, Math.abs(v - 0.5))) * (0.45 + n * 0.75));
        }
        tint([52, 36, 28], m * cl(ink * 0.86));
        /* manchas do tempo, beirada queimada e fibras do papel */
        const edge = Math.min(i, Y, W - i, H - Y),
          near = edge / Math.min(W, H),
          old = 1 - 0.34 * (1 - ss(0, 0.07, near + (n - 0.5) * 0.05)) - 0.1 * ss(0.6, 0.85, n),
          g = (Math.random() - 0.5) * 9,
          e = (j * W + i) * 4;
        d[e] = R * old + g;
        d[e + 1] = Gr * old * (0.96 + 0.04 * old) + g;
        d[e + 2] = B * old * (0.86 + 0.14 * old) + g;
        d[e + 3] = torn(edge, n, u);
      }
    x.putImageData(image, 0, top);
    yield;
  }
}

/** ondas no rio, névoa nas fendas, arrozal, e os riscos da pedra na beira dos precipícios */
function* strokes(x: Ctx, W: number, H: number, plan: Plan, u: number, { k, ox }: View): Generator<void> {
  const soil = (X: number, Y: number) =>
    X < 2 || Y < 2 || X > W - 2 || Y > H - 2 ? -1 : beyond(plan, (X - ox) / k, Y / k);
  x.save();
  x.lineCap = 'round';
  const whole = (X: number, Y: number, r: number, s: number) =>
    soil(X - r, Y) === s && soil(X + r, Y) === s && soil(X, Y) === s;
  let row = 0;
  for (let Y = 8 * u; Y < H; Y += 9 * u, row++) {
    for (let X = (row % 2) * 13 * u + 6 * u; X < W; X += 26 * u) {
      const a = X + (hash(row, X) - 0.5) * 9 * u;
      if (whole(a, Y, 7 * u, SOIL.water)) {
        x.strokeStyle = 'rgba(28,58,78,.55)';
        x.lineWidth = 0.9 * u;
        x.beginPath();
        x.moveTo(a - 7 * u, Y);
        x.quadraticCurveTo(a - 3.5 * u, Y - 4 * u, a, Y);
        x.quadraticCurveTo(a + 3.5 * u, Y - 4 * u, a + 7 * u, Y);
        x.stroke();
      } else if (whole(a, Y, 3 * u, SOIL.field)) {
        x.strokeStyle = 'rgba(92,66,24,.8)';
        x.lineWidth = 0.9 * u;
        for (let i = -9; i < 13; i += 5.5) {
          if (soil(a + i * u, Y) !== SOIL.field) continue;
          x.beginPath();
          x.moveTo(a + i * u, Y + 3 * u);
          x.lineTo(a + i * u, Y - 2 * u);
          x.moveTo(a + (i - 2) * u, Y - 1.5 * u);
          x.lineTo(a + i * u, Y + 1.5 * u);
          x.lineTo(a + (i + 2) * u, Y - 1.5 * u);
          x.stroke();
        }
      }
    }
    if (row % 4 === 0) yield;
  }
  /* riscos do penhasco, para baixo da beirada */
  for (let X = 3 * u; X < W; X += 4.2 * u) {
    let last = soil(X, 3);
    for (let Y = 4; Y < H; Y += 3) {
      const now = soil(X, Y);
      if (now === SOIL.gap && last !== SOIL.gap && last !== -1 && last !== SOIL.cliff) {
        const long = (10 + hash(X, Y) * 20) * u;
        x.strokeStyle = 'rgba(58,44,38,.72)';
        x.lineWidth = (0.7 + hash(Y, X)) * u;
        x.beginPath();
        x.moveTo(X, Y);
        x.quadraticCurveTo(X + 2 * u, Y + long * 0.5, X - 1.5 * u + hash(X, 2) * 3 * u, Y + long);
        x.stroke();
      }
      last = now;
    }
  }
  yield;
  /* névoa em volutas */
  let mist = 0;
  for (let i = 0; i < 600 && mist < W / (24 * u); i++) {
    const X = hash(i, 41) * W,
      Y = hash(i, 42) * H,
      r = (9 + hash(i, 43) * 8) * u;
    if (
      ![-3, 0, 3].every((a) => soil(X + a * r, Y) === SOIL.gap && soil(X + a * r, Y - r * 2.6) === SOIL.gap)
    )
      continue;
    mist++;
    x.strokeStyle = 'rgba(78,84,84,.5)';
    x.fillStyle = 'rgba(246,238,214,.55)';
    x.lineWidth = u;
    x.beginPath();
    x.moveTo(X - r * 2.8, Y);
    x.arc(X - r * 1.3, Y - r * 0.2, r * 0.8, Math.PI, -0.4);
    x.arc(X, Y - r * 0.6, r * 1.1, Math.PI * 1.1, -0.2);
    x.arc(X + r * 1.5, Y - r * 0.2, r * 0.75, Math.PI * 1.2, 0);
    x.lineTo(X + r * 3, Y);
    x.fill();
    x.stroke();
  }
  x.restore();
}

/** uma montanha em aguada: neve no alto, riscos na encosta e o pé sumindo na névoa */
function mountain(
  x: Ctx,
  X: number,
  base: number,
  w: number,
  h: number,
  row: number,
  i: number,
  u: number,
): void {
  const top = base - h,
    ridge: [number, number][] = [];
  for (let s = 0; s <= 16; s++) {
    const a = s / 16,
      up = (1 - Math.abs(a * 2 - 1)) ** 1.25;
    ridge.push([
      X + (a - 0.5) * 2 * w,
      base - h * up + (hash(s, i * 7 + row) - 0.5) * h * 0.09 * (1 - up * 0.6),
    ]);
  }
  const wash = x.createLinearGradient(0, top, 0, base);
  wash.addColorStop(0, ['#a7aca4', '#8d9792', '#74807e'][row]!);
  wash.addColorStop(0.55, ['#cbc4a8', '#b9b79f', '#a5a795'][row]!);
  wash.addColorStop(1, 'rgba(226,208,166,.0)');
  x.beginPath();
  ridge.forEach(([a, b], s) => (s ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.closePath();
  x.fillStyle = wash;
  x.fill();
  /* neve no alto */
  x.save();
  x.clip();
  x.beginPath();
  x.moveTo(X - w * 0.34, top - 4);
  for (let s = 0; s <= 8; s++)
    x.lineTo(X - w * 0.34 + (s / 8) * w * 0.68, top + h * (s % 2 ? 0.36 : 0.2) * (0.8 + hash(s, i) * 0.4));
  x.lineTo(X + w * 0.34, top - 4);
  x.fillStyle = 'rgba(250,246,234,.9)';
  x.fill();
  x.restore();
  x.strokeStyle = INK;
  x.lineWidth = (0.8 + row * 0.35) * u;
  x.beginPath();
  ridge.slice(1, -1).forEach(([a, b], s) => (s ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.stroke();
  /* riscos da encosta, do lado da sombra */
  x.lineWidth = 0.7 * u;
  x.strokeStyle = 'rgba(47,33,27,.45)';
  x.beginPath();
  for (let s = 0; s < 9; s++) {
    const a = X + w * (0.04 + s * 0.055),
      b = top + h * (0.14 + s * 0.085);
    x.moveTo(a, b);
    x.lineTo(a + w * 0.05, b + h * (0.12 + hash(s, i) * 0.12));
  }
  x.stroke();
}
/** as montanhas do norte, uma atrás da outra, e os picos distantes que saem da névoa */
function peaks(x: Ctx, W: number, H: number, plan: Plan, u: number, { k, ox }: View): void {
  if (!plan.ridge) return;
  const foot = plan.ridge(plan.w / 2) * k;
  x.save();
  x.lineJoin = 'round';
  for (let row = 0; row < 3; row++) {
    const n = Math.round(((4 + row) * W) / (plan.w * k));
    for (let i = -1; i <= n; i++)
      mountain(
        x,
        ((i + 0.5 + (hash(i, row + 60) - 0.5) * 0.5) / n) * W,
        foot * (0.62 + row * 0.2),
        (W / n) * (0.72 + hash(i, row + 61) * 0.3),
        foot * (0.5 + hash(i, row + 62) * 0.24),
        row,
        i,
        u,
      );
  }
  if (plan.snow)
    for (let i = 0; i < 14; i++) {
      const w = (58 + hash(i, 71) * 62) * u,
        room = ox - w * 1.1,
        X = w * 0.6 + hash(i, 72) * (room - w * 0.6),
        base = foot + (H - foot) * (0.3 + (i / 14) * 0.68);
      if (room > w * 0.6)
        mountain(
          x,
          i % 2 ? X : W - X,
          base,
          w,
          w * (0.95 + hash(i, 73) * 0.5),
          i < 5 ? 0 : i < 10 ? 1 : 2,
          i + 20,
          u,
        );
    }
  x.restore();
}

/** nuvem dourada em faixas, como nos biombos: só cobre o que não importa */
function goldCloud(x: Ctx, X: number, Y: number, w: number, u: number): void {
  const h = w * 0.085,
    bars: [number, number, number][] = [
      [0, 0, 1],
      [0.16, 1, 0.92],
      [-0.12, 2, 0.8],
    ];
  const gold = x.createLinearGradient(X - w / 2, Y, X + w / 2, Y + h * 3);
  gold.addColorStop(0, '#d9ad55');
  gold.addColorStop(0.5, '#f0d899');
  gold.addColorStop(1, '#d2a24a');
  x.save();
  for (const line of [true, false]) {
    x.beginPath();
    for (const [dx, j, l] of bars)
      x.roundRect(X - (w * l) / 2 + dx * w, Y + j * h, w * l, h * 1.04, h * 0.52);
    if (line) {
      x.strokeStyle = 'rgba(94,62,26,.85)';
      x.lineWidth = 2 * u;
      x.stroke();
    } else {
      x.fillStyle = gold;
      x.fill();
    }
  }
  x.restore();
}
function clouds(x: Ctx, W: number, H: number, plan: Plan, area: AreaId, u: number, { k, ox }: View): void {
  const spots = LANDMARKS[area],
    placed: [number, number][] = [];
  for (let i = 0; i < 260 && placed.length < 3 + W / (260 * u); i++) {
    const w = (90 + hash(i, 51) * 70) * u,
      X = hash(i, 52) * W,
      Y = hash(i, 53) * H,
      rests = [-0.55, -0.3, 0, 0.3, 0.6].every((a) =>
        [-0.05, 0.14, 0.32].every((b) => {
          const p = X + a * w,
            q = Y + b * w;
          if (p < 0 || p > W || q < 0 || q > H) return true;
          const s = beyond(plan, (p - ox) / k, q / k);
          return (
            s === SOIL.gap ||
            s === SOIL.cliff ||
            s === SOIL.wood ||
            p < ox - 8 * u ||
            p > ox + plan.w * k + 8 * u
          );
        }),
      );
    if (!rests || placed.some(([a, b]) => Math.abs(a - X) < w && Math.abs(b - Y) < w * 0.7)) continue;
    if (spots.some(([a, b]) => Math.abs(ox + a * k - X) < w * 0.8 && Math.abs(b * k + 20 * u - Y) < w * 0.45))
      continue;
    placed.push([X, Y]);
    goldCloud(x, X, Y, w, u);
  }
}

/** a mata que continua para os lados, além da área */
function woods(plan: Plan, W: number, { k, ox }: View): Mark[] {
  const list: Mark[] = [];
  if (plan.snow) return list;
  let row = 0;
  for (let y = 60; y < plan.h + 40; y += 36, row++)
    for (let x = -ox / k - 20 + (row % 2) * 22; x < (W - ox) / k + 20; x += 44) {
      if (x > -14 && x < plan.w + 14) continue;
      const s = beyond(plan, x, y),
        far = Math.max(-x, x - plan.w);
      if (s !== SOIL.wood && s !== SOIL.land) continue;
      if (plan.ridge && y < plan.ridge(cl(x, 0, plan.w)) + 30) continue;
      /* clareiras, para a mata respirar */
      if (far > 60 && cloud(x + 4000, y + 900, 190, 9) < 0.42) continue;
      list.push(['pine', x + (hash(row, x) - 0.5) * 18, y + (hash(x, row) - 0.5) * 14, 50]);
    }
  return list;
}

/** dentro de casa: a sala, redesenhada em nanquim sobre o papel */
function* room(x: Ctx, W: number, H: number, area: AreaId, u: number, { k, ox }: View): Generator<void> {
  const wide = landOf(area).w * k;
  let image: HTMLCanvasElement | undefined;
  while (!(image = chart(area, 14))) yield;
  const c = sheet(W, H),
    y = ctxOf(c);
  y.imageSmoothingEnabled = true;
  y.imageSmoothingQuality = 'high';
  y.drawImage(image, ox, 0, wide, H);
  const from = y.getImageData(0, 0, W, H).data,
    tone = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++)
    tone[i] = (from[i * 4]! * 0.32 + from[i * 4 + 1]! * 0.56 + from[i * 4 + 2]! * 0.12) / 255;
  blur(tone, W, H, 1);
  yield;
  const BAND = 24;
  for (let top = 0; top < H; top += BAND) {
    const h = Math.min(BAND, H - top),
      out = x.createImageData(W, h),
      d = out.data;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < W; i++) {
        const Y = j + top,
          o = Y * W + i,
          l = tone[o]!,
          a = (tone[o + (i < W - 2 ? 2 : 0)] ?? l) - (tone[o - (i > 1 ? 2 : 0)] ?? l),
          b = (tone[Y < H - 2 ? o + W * 2 : o] ?? l) - (tone[Y > 1 ? o - W * 2 : o] ?? l),
          ink = ss(0.1, 0.3, Math.hypot(a, b)) * 0.8,
          /* a luz em poucos degraus, como aguadas sobrepostas */
          lit = 0.5 + 0.5 * (Math.round(l ** 0.55 * 6) / 6),
          n = cloud(i, Y, 60 * (W / 900), 5),
          /* a sala se desmancha no papel, sem borda reta */
          m = ss(0.015, 0.1, Math.min(i - ox, Y, ox + wide - i, H - Y) / H + (n - 0.5) * 0.09),
          g = (Math.random() - 0.5) * 9,
          edge = Math.min(i, Y, W - i, H - Y),
          near = edge / Math.min(W, H),
          old = 1 - 0.34 * (1 - ss(0, 0.07, near + (n - 0.5) * 0.05)),
          e = (j * W + i) * 4;
        for (let q = 0; q < 3; q++) {
          const own = (from[o * 4 + q]! / 255 / Math.max(0.05, l)) ** 0.34,
            v = PAPER[q]! * (1 + (cl(own * lit, 0, 1.08) - 1) * m);
          d[e + q] = (v + ([47, 33, 27][q]! - v) * ink * m) * old + g;
        }
        d[e + 3] = torn(edge, n, u);
      }
    x.putImageData(out, 0, top);
    yield;
  }
}

/** o nome de cada lugar, numa tira de papel */
function names(x: Ctx, W: number, H: number, area: AreaId, u: number, { k, ox }: View): void {
  const placed: [number, number, number, number][] = [],
    size = 13.5 * u,
    h = size * 1.5;
  x.save();
  x.font = `700 ${size}px 'Shippori Mincho', serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  for (const [X, Y, , name] of [...LANDMARKS[area]].sort((a, b) => a[1] - b[1])) {
    const w = x.measureText(name).width + 15 * u,
      a = cl(ox + X * k, w / 2 + 16 * u, W - w / 2 - 16 * u);
    let b = Math.min(Y * k + 58 * k + 11 * u, H - h);
    for (const [c, d, e] of placed)
      if (Math.abs(a - c) < (w + e) / 2 + 3 * u && Math.abs(b - d) < h + 3 * u) b = d + h + 4 * u;
    placed.push([a, b, w, h]);
    x.shadowColor = 'rgba(40,24,14,.45)';
    x.shadowBlur = 4 * u;
    x.shadowOffsetY = 1.5 * u;
    x.fillStyle = '#f6e9c8';
    x.fillRect(a - w / 2, b - h / 2, w, h);
    x.shadowColor = 'transparent';
    x.strokeStyle = INK;
    x.lineWidth = u;
    x.strokeRect(a - w / 2, b - h / 2, w, h);
    x.fillStyle = '#a5322a';
    x.fillRect(a - w / 2, b - h / 2, 3 * u, h);
    x.fillStyle = INK;
    x.fillText(name, a + 1.5 * u, b + size * 0.06);
  }
  x.restore();
}

/** a rosa dos ventos e o carimbo de quem fez o mapa */
function signs(x: Ctx, W: number, H: number, u: number): void {
  const r = 19 * u,
    X = W - 52 * u,
    Y = 46 * u;
  x.save();
  x.strokeStyle = INK;
  x.lineWidth = u;
  x.beginPath();
  x.arc(X, Y, r, 0, TAU);
  x.fillStyle = 'rgba(246,233,200,.92)';
  x.fill();
  x.stroke();
  x.beginPath();
  x.arc(X, Y, r * 0.82, 0, TAU);
  x.stroke();
  for (let i = 0; i < 8; i++) {
    const long = i % 2 ? 0.42 : 0.76,
      a = (i / 8) * TAU - TAU / 4;
    for (const s of [-1, 1]) {
      x.beginPath();
      x.moveTo(X, Y);
      x.lineTo(X + Math.cos(a) * r * long, Y + Math.sin(a) * r * long);
      x.lineTo(X + Math.cos(a + s * 0.5) * r * 0.24, Y + Math.sin(a + s * 0.5) * r * 0.24);
      x.closePath();
      x.fillStyle = i === 0 ? '#a5322a' : s > 0 ? INK : '#e9d6a6';
      x.fill();
    }
  }
  /* carimbo vermelho, com uma flor de cerejeira */
  const s = 28 * u,
    a = 32 * u,
    b = H - 26 * u - s;
  x.globalAlpha = 0.86;
  x.fillStyle = '#b0352b';
  x.beginPath();
  x.roundRect(a, b, s, s, 3 * u);
  x.fill();
  x.fillStyle = '#f3e3bd';
  for (let i = 0; i < 5; i++) {
    const q = (i / 5) * TAU - TAU / 4;
    x.beginPath();
    x.ellipse(
      a + s / 2 + Math.cos(q) * s * 0.2,
      b + s / 2 + Math.sin(q) * s * 0.2,
      s * 0.17,
      s * 0.12,
      q,
      0,
      TAU,
    );
    x.fill();
  }
  x.fillStyle = '#b0352b';
  x.beginPath();
  x.arc(a + s / 2, b + s / 2, s * 0.08, 0, TAU);
  x.fill();
  x.restore();
}

/** o papel, com as cores, é pintado em até tantos pontos; o traço vai por cima, no tamanho da tela */
const FINE = 9e5;
function* paint(x: Ctx, area: AreaId, u: number, v: View): Generator<void> {
  const { width: W, height: H } = x.canvas,
    plan = PLANS[area],
    q = Math.min(1, Math.sqrt(FINE / (W * H))),
    c = mk(W * q, H * q),
    small: View = { k: v.k * q, ox: v.ox * q },
    y = ctxOf(c),
    base = plan
      ? ground(y, c.width, c.height, plan, u * q, small)
      : room(y, c.width, c.height, area, u * q, small);
  x.imageSmoothingQuality = 'high';
  /* o papel em branco aparece na hora */
  x.fillStyle = `rgb(${PAPER.join()})`;
  x.fillRect(0, 4 * u, W, H - 8 * u);
  for (const _ of base) yield;
  x.clearRect(0, 0, W, H);
  x.drawImage(c, 0, 0, W, H);
  /* daqui em diante, a tinta só pega onde há papel */
  x.globalCompositeOperation = 'source-atop';
  if (plan) {
    peaks(x, W, H, plan, u, v);
    yield* strokes(x, W, H, plan, u, v);
    const list = [...plan.marks(), ...woods(plan, W, v)].sort((a, b) => a[2] - b[2]);
    for (let i = 0; i < list.length; i++) {
      const [kind, X, foot, w, h] = list[i]!;
      mark(x, [kind, X + v.ox / v.k, foot, w, h], v.k, u, plan.snow, i);
      if (i % 8 === 7) yield;
    }
    clouds(x, W, H, plan, area, u, v);
  }
  /* no celular deitado, os nomes tapariam o mapa */
  if (H / u > 480) names(x, W, H, area, u, v);
  signs(x, W, H, u);
}

let before = 0;
let sheetNow: { key: string; c: HTMLCanvasElement; job: Generator<void> | undefined } | undefined;
/** o mapa antigo de uma área, no papel de W por H; em branco até a tinta secar */
export function scroll(area: AreaId, W: number, H: number, u: number, v: View): HTMLCanvasElement {
  const key = `${area} ${W} ${H}`;
  if (sheetNow?.key !== key) {
    const c = mk(W, H);
    sheetNow = { key, c, job: paint(ctxOf(c), area, u, v) };
  }
  /* se o computador está lento, cada quadro adianta mais a pintura */
  const now = performance.now(),
    end = now + cl((now - before) * 0.6, 24, 160);
  before = now;
  while (sheetNow.job && performance.now() < end) if (sheetNow.job.next().done) sheetNow.job = undefined;
  return sheetNow.c;
}
