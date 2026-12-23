import { TAU, cos, hash, lerp, min, pow, sin, type Ctx, type Pt } from './util';
import { P2, both, flower, lin, ribbon, smooth } from './shapes';

export const FACE = P2(
  'M-46,-30C-49,4 -46,24 -37,38C-26,53 -10,64 0,66C10,64 26,53 37,38C46,24 49,4 46,-30C40,-75 -40,-75 -46,-30Z',
);
const CAP = P2(
  'M-55,34C-67,-4 -66,-50 -44,-73C-22,-94 22,-94 44,-73C66,-50 67,-4 55,34C52,40 45,42 42,39C44,18 44,0 38,-22C36,-12 34,-8 31,-5C29,-12 27,-16 25,-20C22,-10 18,-6 13,-3C11,-10 10,-14 8,-19C5,-10 2,-5 -4,-3C-6,-10 -8,-15 -9,-20C-13,-10 -17,-6 -22,-4C-24,-12 -25,-16 -26,-21C-30,-12 -32,-8 -34,-6C-37,-12 -38,-16 -39,-22C-44,0 -44,18 -42,39C-45,42 -52,40 -55,34Z',
);
const RING = P2(
  'M-56,-44C-36,-62 36,-62 56,-44L55,-33C46,-40 42,-46 37,-40C30,-50 24,-42 18,-47C10,-52 6,-41 0,-48C-6,-41 -12,-52 -19,-46C-25,-42 -31,-50 -37,-40C-43,-46 -47,-40 -55,-33Z',
);

/* ---- traje: seda azul-noite, véus azul-água, ouro, jade e borlas vermelhas ---- */
const INK = '#141a3a',
  NAVY = '#22305f',
  TEAL = '#2c86a4',
  GOLD = '#dfb35c',
  RED = '#c4303f';
function curl(x: Ctx, X: number, Y: number, R: number, rot: number, dir: number, c: string, w: number) {
  /* arabesco: espiral com cauda */
  x.save();
  x.translate(X, Y);
  x.rotate(rot);
  x.scale(dir, 1);
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineCap = 'round';
  x.beginPath();
  for (let i = 0; i <= 26; i++) {
    const a = (i / 26) * 8.2,
      q = R * (1 - i / 29);
    x.lineTo(cos(a) * q - R, sin(a) * q);
  }
  x.stroke();
  x.beginPath();
  x.moveTo(0, 0);
  x.bezierCurveTo(R * 0.1, -R * 1.1, R * 1.3, -R * 1.5, R * 2.5, -R * 0.75);
  x.stroke();
  x.beginPath();
  x.moveTo(R * 0.25, -R * 0.75);
  x.quadraticCurveTo(R * 1.1, -R * 0.55, R * 1.35, R * 0.1);
  x.stroke();
  x.restore();
}
function tassel(x: Ctx, X: number, Y: number, l: number, a: number) {
  x.save();
  x.translate(X, Y);
  x.rotate(a);
  x.strokeStyle = RED;
  x.lineWidth = 1.6;
  x.beginPath();
  x.moveTo(0, 0);
  x.lineTo(0, l);
  x.stroke();
  x.fillStyle = '#8fe0cf';
  x.beginPath();
  x.arc(0, l * 0.55, 4.6, 0, TAU);
  x.fill();
  x.fillStyle = 'rgba(255,255,255,.75)';
  x.beginPath();
  x.arc(-1.4, l * 0.55 - 1.4, 1.4, 0, TAU);
  x.fill();
  x.fillStyle = GOLD;
  x.fillRect(-3.6, l - 1, 7.2, 5.5);
  x.fillStyle = lin(x, 0, l, 0, l + 36, [
    [0, '#d8404e'],
    [1, '#8d1a2c'],
  ]);
  x.beginPath();
  x.moveTo(-3.4, l + 4.5);
  x.quadraticCurveTo(-6, l + 22, -6.4, l + 37);
  x.lineTo(6.4, l + 37);
  x.quadraticCurveTo(6, l + 22, 3.4, l + 4.5);
  x.fill();
  x.strokeStyle = 'rgba(80,8,22,.5)';
  x.lineWidth = 0.6;
  for (let i = -2; i < 3; i++) {
    x.beginPath();
    x.moveTo(i * 1.2, l + 6);
    x.lineTo(i * 2.3, l + 36);
    x.stroke();
  }
  x.restore();
}
const silk = (x: Ctx) =>
  lin(x, 70, 135, 140, 490, [
    [0, '#2a6b95'],
    [0.22, '#4ba3c2'],
    [0.55, '#a5dfea'],
    [0.82, '#e8f9fb'],
    [1, '#ffdfe9'],
  ]);
function sleeve(x: Ctx, t: number, s: number) {
  const w = (k: number, a: number) => sin(t * 1.1 + k + s) * a;
  /* ombro e braço à mostra; a manga é solta e começa no bracelete */
  x.beginPath();
  x.moveTo(26, 86);
  x.bezierCurveTo(62, 92, 96, 98, 111, 138);
  x.lineTo(70, 154);
  x.bezierCurveTo(66, 134, 58, 120, 42, 112);
  x.closePath();
  x.fillStyle = lin(x, 40, 90, 96, 150, [
    [0, '#fff1ea'],
    [0.7, '#ffe6dc'],
    [1, '#f2c6bf'],
  ]);
  x.fill();
  x.strokeStyle = '#b06a70';
  x.lineWidth = 0.9;
  x.beginPath();
  x.moveTo(34, 87.5);
  x.bezierCurveTo(66, 93, 97, 100, 111, 138);
  x.stroke();
  const p = () => {
    x.beginPath();
    x.moveTo(69, 150);
    x.quadraticCurveTo(92, 148, 111, 134);
    x.bezierCurveTo(119, 146, 124, 158, 128, 172);
    x.bezierCurveTo(146, 226, 178, 300 + w(0, 5), 196 + w(1, 7), 470 + w(1, 10));
    x.bezierCurveTo(150 + w(2, 6), 500, 104 + w(3, 6), 492 + w(2, 8), 76 + w(3, 8), 466);
    x.bezierCurveTo(64 + w(3, 3), 400, 62, 300, 66, 232);
    x.bezierCurveTo(68, 200, 72, 176, 69, 150);
    x.closePath();
  };
  /* véu por trás, mais comprido */
  x.beginPath();
  x.moveTo(120, 170);
  x.bezierCurveTo(168, 250, 214, 360, 232 + w(0.6, 14), 540 + w(1.4, 10));
  x.bezierCurveTo(176 + w(2, 8), 520, 120, 520, 92 + w(3, 10), 500);
  x.lineTo(80, 300);
  x.closePath();
  x.fillStyle = lin(x, 120, 170, 190, 540, [
    [0, 'rgba(44,134,164,.75)'],
    [0.6, 'rgba(150,216,230,.6)'],
    [1, 'rgba(255,220,232,.35)'],
  ]);
  x.fill();
  p();
  x.fillStyle = silk(x);
  x.fill();
  x.save();
  x.clip();
  x.fillStyle = 'rgba(24,50,104,.24)';
  x.beginPath();
  x.moveTo(74, 156);
  x.bezierCurveTo(98, 230, 108, 340, 100 + w(2, 4), 500);
  x.lineTo(50, 500);
  x.lineTo(50, 240);
  x.fill();
  x.fillStyle = 'rgba(24,50,104,.15)';
  x.beginPath();
  x.moveTo(118, 150);
  x.bezierCurveTo(134, 260, 150, 380, 142 + w(1, 5), 500);
  x.lineTo(166 + w(1, 5), 500);
  x.bezierCurveTo(168, 380, 146, 250, 118, 150);
  x.fill();
  for (const [a, b, c] of [
    [126, 190, 172],
    [104, 240, 122],
  ] as const) {
    x.strokeStyle = 'rgba(255,255,255,.4)';
    x.lineWidth = 1.4;
    x.beginPath();
    x.moveTo(a, b);
    x.quadraticCurveTo(a + 18, b + 130, c + w(1, 5), 480);
    x.stroke();
  }
  curl(x, 158 + w(1, 5), 418 + w(1, 4), 17, 0.5, 1, 'rgba(255,255,255,.85)', 2);
  curl(x, 118 + w(2, 5), 440, 13, 0.2, -1, 'rgba(255,255,255,.75)', 1.7);
  curl(x, 140, 350, 10, 0.9, 1, 'rgba(255,255,255,.55)', 1.4);
  flower(x, 176 + w(1, 6), 446 + w(1, 8), 15, 0.4);
  flower(x, 100 + w(2, 5), 466 + w(1, 5), 11, 1.2);
  flower(x, 130, 398, 8, 2);
  /* barra: azul-noite entre dois fios de ouro */
  for (const [c, l, d] of [
    [NAVY, 13, 9],
    [GOLD, 2.4, 17],
    [GOLD, 2, 3],
  ] as const) {
    x.strokeStyle = c;
    x.lineWidth = l;
    x.beginPath();
    x.moveTo(204 + w(1, 7), 470 + w(1, 10) - d);
    x.bezierCurveTo(152 + w(2, 6), 500 - d, 104 + w(3, 6), 492 + w(2, 8) - d, 68 + w(3, 8), 464 - d);
    x.stroke();
  }
  x.restore();
  p();
  x.strokeStyle = 'rgba(20,40,90,.6)';
  x.lineWidth = 1.3;
  x.stroke();
  /* bracelete */
  x.lineCap = 'butt';
  for (const [c, l] of [
    ['#8a5a1c', 10],
    [GOLD, 8.4],
    [NAVY, 3.6],
  ] as const) {
    x.strokeStyle = c;
    x.lineWidth = l;
    x.beginPath();
    x.moveTo(68, 151);
    x.quadraticCurveTo(92, 149, 112.5, 134.5);
    x.stroke();
  }
  x.fillStyle = '#8fe0cf';
  x.beginPath();
  x.ellipse(93, 147, 4.6, 5.6, 0.4, 0, TAU);
  x.fill();
  x.strokeStyle = '#8a5a1c';
  x.lineWidth = 1;
  x.stroke();
}
function eye(x: Ctx, o: number, look: number) {
  x.save();
  x.translate(21.5, 10);
  x.scale(1.13, 1.18);
  const top = lerp(4.5, -9.5, o),
    bot = lerp(5, 7.5, o);
  const shp = () => {
    x.beginPath();
    x.moveTo(-12.5, 2.5);
    x.bezierCurveTo(-8, top, 5, top - 1.5, 13, -0.5);
    x.bezierCurveTo(10, bot, -6, bot + 1.5, -12.5, 2.5);
    x.closePath();
  };
  if (o > 0.03) {
    shp();
    x.fillStyle = '#fffafa';
    x.fill();
    x.save();
    x.clip();
    x.fillStyle = lin(x, 0, -9, 0, 9, [
      [0, '#17386f'],
      [0.45, '#3f8fdc'],
      [1, '#c8f4ff'],
    ]);
    x.beginPath();
    x.ellipse(look, -0.6, 6.9, 8.4, 0, 0, TAU);
    x.fill();
    x.strokeStyle = '#142c5c';
    x.lineWidth = 1.1;
    x.stroke();
    x.fillStyle = '#0d1c40';
    x.beginPath();
    x.ellipse(look, -0.8, 2.7, 3.9, 0, 0, TAU);
    x.fill();
    x.fillStyle = 'rgba(60,60,110,.3)';
    x.fillRect(-14, top - 3, 30, 6);
    x.fillStyle = '#fff';
    x.beginPath();
    x.ellipse(look - 2.6, -3.6, 2.1, 2.6, 0, 0, TAU);
    x.fill();
    x.beginPath();
    x.arc(look + 2.8, 3.4, 1.1, 0, TAU);
    x.fill();
    x.restore();
  }
  /* delineado vermelho tradicional + cílios */
  x.fillStyle = 'rgba(206,42,66,.75)';
  x.beginPath();
  x.moveTo(5, lerp(3.6, -5.6, o));
  x.quadraticCurveTo(13, lerp(2.5, -4, o), 20, -5.5);
  x.quadraticCurveTo(16, 3, 11, 2.5);
  x.fill();
  x.fillStyle = '#22304f';
  x.beginPath();
  x.moveTo(-13, 3);
  x.bezierCurveTo(-8, top - 0.6, 5, top - 2.8, 13.5, -1.5);
  x.lineTo(17.5, -3.6);
  x.quadraticCurveTo(15.5, 0.8, 12.5, 0.6);
  x.bezierCurveTo(5, top + 1.2, -7, top + 1.7, -13, 3);
  x.fill();
  x.strokeStyle = '#22304f';
  x.lineWidth = 0.9;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(9, lerp(3.2, -3.6, o));
  x.lineTo(15.5, lerp(5.5, -6.6, o));
  x.stroke();
  x.lineWidth = 0.6;
  x.strokeStyle = 'rgba(150,80,95,.75)';
  if (o > 0.2) {
    x.beginPath();
    x.moveTo(-4, bot);
    x.quadraticCurveTo(5, bot + 0.4, 11, 2.6);
    x.stroke();
  }
  x.beginPath();
  x.moveTo(-9, top - 3.5);
  x.quadraticCurveTo(2, top - 6.5, 12, top < 0 ? -6 : -0.5);
  x.stroke();
  x.strokeStyle = '#4f86c6';
  x.lineWidth = 1.8;
  x.beginPath();
  x.moveTo(-11, -15.5);
  x.quadraticCurveTo(4, -21.5, 15, -18.5);
  x.stroke();
  x.restore();
}

function hairBack(x: Ctx, t: number) {
  for (let i = 15; i >= 0; i--)
    for (const s of [-1, 1]) {
      const u0 = i / 15,
        spd = 40 + i * 21,
        len = 880 - i * 36,
        sp: Pt[] = [];
      for (let k = 0; k <= 16; k++) {
        const u = k / 16,
          a = (8 + u0 * 46) * u;
        sp.push([
          s * (10 + u0 * 32 + spd * pow(u, 1.35)) + sin(t * 0.85 + i * 0.55 + s - u * 4.6) * a,
          -52 + u0 * 42 + len * u - pow(u, 2.6) * i * 17 + cos(t * 0.7 + i * 0.8 - u * 4) * a * 0.45,
        ]);
      }
      const e = sp[16],
        c = i % 3;
      ribbon(
        x,
        sp,
        (u: number) => (34 - u0 * 4) * pow(sin(min(1, u * 1.6 + 0.35) * 1.571), 0.8) * pow(1 - u, 0.62) + 0.4,
        lin(x, 0, -40, e[0], e[1], [
          [0, ['#2f6fc4', '#3b80d2', '#2a63b4'][c]],
          [0.35, ['#5aa5e8', '#74baf0', '#4a94dc'][c]],
          [0.72, '#a8dcf8'],
          [1, '#eefaff'],
        ]),
        'rgba(32,72,140,.38)',
        0.9,
      );
      x.strokeStyle = 'rgba(235,250,255,.5)';
      x.lineWidth = 1.1;
      x.beginPath();
      smooth(
        x,
        sp.slice(1, 13).map(([a, b]) => [a + s * 4, b]),
      );
      x.stroke();
    }
}

function scarf(x: Ctx, t: number, front: boolean) {
  for (const s of [-1, 1]) {
    const sp: Pt[] = [];
    for (let k = 0; k <= 22; k++) {
      const u = k / 22;
      front
        ? sp.push([
            s * (122 + sin(u * 3.3) * 110 + u * 70 + sin(t * 0.8 - u * 5 + s) * 20 * u),
            210 + u * 560 + cos(t * 0.9 - u * 4) * 18 * u,
          ])
        : sp.push([
            s * (sin(u * 2.35) * 212 + (u > 0 ? sin(t * 0.8 - u * 5) * 7 * u : 0)),
            20 - cos(u * 2.35) * 225,
          ]);
    }
    ribbon(
      x,
      sp,
      (u: number) =>
        (front ? 24 : 22) * (front ? min(1, u * 5) * (1 - u * 0.6) : 0.45 + u * 0.5) + sin(u * 9 + t) * 4 * u,
      lin(x, 0, -190, 0, 760, [
        [0, 'rgba(214,246,250,.8)'],
        [0.5, 'rgba(140,214,230,.6)'],
        [1, 'rgba(255,222,234,.14)'],
      ]),
      'rgba(255,255,255,.55)',
      1,
    );
  }
}

function skirt(x: Ctx, t: number) {
  const w = (k: number, a: number) => sin(t * 0.9 + k) * a;
  const outer = (d: number) => {
    x.beginPath();
    x.moveTo(-50, 262);
    x.bezierCurveTo(-92, 410, -150 - d, 640, -222 - d + w(0, 12), 868 + d);
    for (let i = 0; i < 8; i++) {
      const a = -222 - d + ((i + 0.5) * (444 + 2 * d)) / 8,
        b = -222 - d + ((i + 1) * (444 + 2 * d)) / 8;
      x.quadraticCurveTo(
        a + w(i, 8),
        900 + d + (i % 2 ? 22 : -8) + w(i * 1.3, 9),
        b + (i == 7 ? w(0, 12) : w(i, 6)),
        872 + d + w(i * 1.3 + 0.6, 8),
      );
    }
    x.bezierCurveTo(150 + d, 640, 92, 410, 50, 262);
    x.closePath();
  };
  /* fitas longas que flutuam atrás */
  for (const s of [-1, 1])
    for (let i = 0; i < 2; i++) {
      const sp: Pt[] = [];
      for (let k = 0; k <= 14; k++) {
        const u = k / 14;
        sp.push([
          s * (40 + u * (210 + i * 70) + sin(t * 0.8 + i * 2 - u * 5 + s) * 22 * u),
          276 + u * (520 + i * 70) + cos(t * 0.7 + i - u * 4) * 14 * u,
        ]);
      }
      ribbon(
        x,
        sp,
        (u: number) => (26 - i * 7) * (0.5 + u * 0.9) * (1 - pow(u, 6)),
        lin(x, 0, 280, 0, 860, [
          [0, 'rgba(44,134,164,.9)'],
          [0.6, 'rgba(150,216,230,.65)'],
          [1, 'rgba(255,222,234,.2)'],
        ]),
        'rgba(255,255,255,.45)',
        1,
      );
    }
  const hems: [string, number][] = [
    [NAVY, 32],
    [TEAL, 24],
    ['#bfe9f0', 14],
  ];
  hems.forEach(([c, d]) => {
    outer(d);
    x.fillStyle = c;
    x.fill();
    x.strokeStyle = 'rgba(16,30,80,.35)';
    x.lineWidth = 1.2;
    x.stroke();
  });
  outer(0);
  x.fillStyle = lin(x, 0, 270, 0, 890, [
    [0, '#24558a'],
    [0.28, '#3f97ba'],
    [0.56, '#98d9e7'],
    [0.8, '#e4f8fb'],
    [1, '#ffd9e5'],
  ]);
  x.fill();
  x.save();
  x.clip();
  for (const s of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const e = s * (26 + i * 42) + w(i, 8);
      x.beginPath();
      x.moveTo(s * (5 + i * 9), 280);
      x.bezierCurveTo(s * (9 + i * 16), 460, s * (16 + i * 32), 680, e, 930);
      x.lineTo(e + s * (15 + i * 2), 930);
      x.bezierCurveTo(s * (26 + i * 33), 670, s * (14 + i * 16), 460, s * (5 + i * 9), 280);
      x.fillStyle = i % 2 ? 'rgba(255,255,255,.22)' : 'rgba(20,52,112,.17)';
      x.fill();
    }
  for (let i = 0; i < 13; i++) {
    const s = i % 2 ? 1 : -1,
      Y = 640 + hash(i, 4) * 190,
      X = s * (22 + hash(i, 9) * (130 + (Y - 640) * 0.35)) + w(i, 5);
    curl(
      x,
      X,
      Y,
      11 + hash(i, 6) * 13,
      hash(i, 2) * 1.2,
      s,
      i % 4 ? 'rgba(255,255,255,.8)' : 'rgba(223,179,92,.85)',
      1.8,
    );
  }
  for (let i = 0; i < 12; i++) {
    const s = i % 2 ? -1 : 1,
      Y = 700 + hash(i, 3) * 170;
    flower(x, s * (18 + hash(i, 8) * 190) + w(i, 5), Y, 8 + hash(i, 5) * 10, i);
  }
  x.restore();
  outer(0);
  x.strokeStyle = 'rgba(20,40,90,.5)';
  x.lineWidth = 1.4;
  x.stroke();
  /* sobressaia em pétalas de seda azul-noite */
  const pan = (path: () => void, g0: CanvasGradient) => {
    x.beginPath();
    path();
    x.closePath();
    x.fillStyle = g0;
    x.fill();
    x.save();
    x.clip();
    x.beginPath();
    path();
    x.closePath();
    x.strokeStyle = TEAL;
    x.lineWidth = 17;
    x.stroke();
    x.strokeStyle = GOLD;
    x.lineWidth = 5;
    x.stroke();
    x.restore();
    x.beginPath();
    path();
    x.closePath();
    x.strokeStyle = '#7d5420';
    x.lineWidth = 0.9;
    x.stroke();
  };
  const dark = lin(x, 0, 262, 0, 660, [
    [0, INK],
    [0.6, NAVY],
    [1, '#2f5f95'],
  ]);
  for (const s of [-1, 1]) {
    const tx = s * (184 + w(s, 8)),
      ty = 600 + w(s + 2, 8);
    pan(() => {
      x.moveTo(s * 50, 262);
      x.bezierCurveTo(s * 92, 350, s * 150, 450, tx, ty);
      x.bezierCurveTo(s * 112, 574, s * 52, 470, s * 14, 268);
    }, dark);
    curl(x, s * 112, 470, 13, 1.1 * s, s, GOLD, 1.7);
    curl(x, s * 78, 392, 10, 1.1 * s, s, GOLD, 1.5);
  }
  const cy = 690 + w(1.4, 9);
  pan(() => {
    x.moveTo(-40, 262);
    x.bezierCurveTo(-62, 400, -60, 540, w(1, 7), cy);
    x.bezierCurveTo(60, 540, 62, 400, 40, 262);
  }, dark);
  for (const s of [-1, 1]) {
    curl(x, s * 20, 430, 12, 0.5 * s, s, GOLD, 1.7);
    curl(x, s * 17, 520, 9, 0.6 * s, s, GOLD, 1.5);
  }
  flower(x, 0, 474, 15, 0.3, '#fff4f6', '#f28fb0');
  flower(x, 0, 566, 9, 0.9);
}

export interface GoddessPose {
  t: number;
  /** 0 = olhos fechados, 1 = abertos */
  eyes?: number;
  /** desvio horizontal do olhar */
  look?: number;
}
export function goddess(x: Ctx, o: GoddessPose) {
  const { t, eyes = 0, look = 0 } = o;
  x.lineJoin = 'round';
  scarf(x, t, false);
  hairBack(x, t);
  skirt(x, t);
  /* tronco */
  x.beginPath();
  x.moveTo(-26, 82);
  x.bezierCurveTo(-56, 90, -74, 100, -80, 130);
  x.lineTo(-58, 170);
  x.lineTo(58, 170);
  x.lineTo(80, 130);
  x.bezierCurveTo(74, 100, 56, 90, 26, 82);
  x.closePath();
  x.fillStyle = '#ffece4';
  x.fill();
  /* corpete de seda ajustado */
  const bod = () => {
    x.beginPath();
    x.moveTo(-34, 88);
    x.bezierCurveTo(-46, 100, -56, 114, -66, 134);
    x.bezierCurveTo(-66, 170, -58, 204, -49, 236);
    x.lineTo(-51, 270);
    x.lineTo(51, 270);
    x.lineTo(49, 236);
    x.bezierCurveTo(58, 204, 66, 170, 66, 134);
    x.bezierCurveTo(56, 114, 46, 100, 34, 88);
    x.closePath();
  };
  bod();
  x.fillStyle = lin(x, -66, 0, 66, 0, [
    [0, INK],
    [0.3, '#2b3b70'],
    [0.5, NAVY],
    [0.72, '#2b3b70'],
    [1, INK],
  ]);
  x.fill();
  x.strokeStyle = GOLD;
  x.lineWidth = 2;
  x.stroke();
  for (const s of [-1, 1]) {
    curl(x, s * 45, 150, 8, 0.3 * s, s, GOLD, 1.3);
    curl(x, s * 40, 214, 7, 1.2 * s, s, GOLD, 1.2);
  }
  /* pescoço e colo */
  x.beginPath();
  x.moveTo(-15, 48);
  x.bezierCurveTo(-15, 76, -22, 84, -32, 90);
  x.lineTo(0, 142);
  x.lineTo(32, 90);
  x.bezierCurveTo(22, 84, 15, 76, 15, 48);
  x.fillStyle = '#ffe9e1';
  x.fill();
  x.beginPath();
  x.moveTo(-15, 50);
  x.lineTo(15, 50);
  x.bezierCurveTo(15, 66, 14, 72, 10, 78);
  x.quadraticCurveTo(-4, 76, -15, 68);
  x.fillStyle = 'rgba(212,120,134,.42)';
  x.fill();
  x.strokeStyle = 'rgba(180,100,110,.5)';
  x.lineWidth = 0.8;
  x.beginPath();
  x.moveTo(-20, 96);
  x.quadraticCurveTo(-10, 99, -4, 104);
  x.moveTo(20, 96);
  x.quadraticCurveTo(10, 99, 4, 104);
  x.stroke();
  /* golas cruzadas: esquerda dela sobre a direita */
  const col = (s: number, d: number, c: string) => {
    x.beginPath();
    x.moveTo(s * (27 + d), 78 + d * 0.2);
    x.bezierCurveTo(s * (27 + d), 108 + d, s * (8 + d * 0.7), 134 + d, -s * 34 + s * d, 226);
    x.lineTo(-s * 34 + s * (d + 13), 236);
    x.bezierCurveTo(s * (26 + d * 0.6), 150 + d, s * (40 + d), 114 + d, s * (38 + d), 80 + d * 0.3);
    x.closePath();
    x.fillStyle = c;
    x.fill();
    x.strokeStyle = 'rgba(60,60,120,.35)';
    x.lineWidth = 0.8;
    x.stroke();
  };
  const collar: [number, string][] = [
    [13, GOLD],
    [10.5, TEAL],
    [3, GOLD],
    [0, '#f4fcff'],
  ];
  for (const s of [-1, 1]) collar.forEach(([d, c]) => col(s, d, c));
  /* obi */
  const sash = () => {
    x.beginPath();
    x.moveTo(-51, 234);
    x.quadraticCurveTo(0, 242, 51, 234);
    x.lineTo(54, 272);
    x.quadraticCurveTo(0, 282, -54, 272);
    x.closePath();
  };
  sash();
  x.fillStyle = lin(x, -54, 0, 54, 0, [
    [0, '#1f6b8a'],
    [0.35, '#56b4cc'],
    [0.6, '#8fd8e4'],
    [1, '#1f6b8a'],
  ]);
  x.fill();
  x.save();
  x.clip();
  for (const y of [238, 274]) {
    x.strokeStyle = GOLD;
    x.lineWidth = 4;
    x.beginPath();
    x.moveTo(-58, y - 3);
    x.quadraticCurveTo(0, y + 6, 58, y - 3);
    x.stroke();
  }
  for (const s of [-1, 1]) curl(x, s * 30, 259, 7, 0, s, '#fff', 1.3);
  x.restore();
  sash();
  x.strokeStyle = 'rgba(20,30,70,.7)';
  x.lineWidth = 1;
  x.stroke();
  tassel(x, -7, 266, 62, 0.1 + sin(t * 1.1) * 0.05);
  tassel(x, 8, 266, 84, -0.07 + sin(t * 1.1 + 0.6) * 0.05);
  flower(x, 0, 257, 17, 0.3, '#ffe9b0', '#c98a2e');
  x.fillStyle = '#8fe0cf';
  x.beginPath();
  x.arc(0, 257, 5, 0, TAU);
  x.fill();
  x.fillStyle = 'rgba(255,255,255,.8)';
  x.beginPath();
  x.arc(-1.6, 255.2, 1.5, 0, TAU);
  x.fill();
  both(x, (s: number) => sleeve(x, t, s));
  /* cabeça */
  x.fillStyle = '#ffeee7';
  x.fill(FACE);
  x.save();
  x.clip(FACE);
  x.fillStyle = 'rgba(222,128,146,.34)';
  x.beginPath();
  x.moveTo(-60, -40);
  x.lineTo(60, -40);
  x.lineTo(60, 2);
  x.bezierCurveTo(40, -12, 30, 2, 20, -6);
  x.bezierCurveTo(8, 4, -4, -6, -16, 1);
  x.bezierCurveTo(-28, -6, -40, 4, -60, 2);
  x.fill();
  both(x, () => {
    const q = x.createRadialGradient(28, 28, 0, 28, 28, 15);
    q.addColorStop(0, 'rgba(248,120,140,.3)');
    q.addColorStop(1, 'rgba(248,120,140,0)');
    x.fillStyle = q;
    x.fillRect(10, 10, 40, 40);
    x.fillStyle = 'rgba(222,128,146,.26)';
    x.beginPath();
    x.moveTo(50, 10);
    x.bezierCurveTo(42, 30, 28, 50, 4, 68);
    x.lineTo(50, 68);
    x.fill();
  });
  x.restore();
  x.strokeStyle = '#b06a70';
  x.lineWidth = 0.9;
  x.stroke(FACE);
  both(x, (s: number) => eye(x, eyes, look * s));
  x.strokeStyle = 'rgba(190,100,106,.85)';
  x.lineWidth = 0.9;
  x.lineCap = 'round';
  x.beginPath();
  x.moveTo(-1, 29);
  x.quadraticCurveTo(1.8, 31.5, 2.6, 29.8);
  x.stroke();
  x.fillStyle = '#d0415a';
  x.beginPath();
  x.moveTo(-7.5, 45);
  x.quadraticCurveTo(-3, 42.4, 0, 43.8);
  x.quadraticCurveTo(3, 42.4, 7.5, 45);
  x.quadraticCurveTo(0, 50.5, -7.5, 45);
  x.fill();
  x.strokeStyle = '#8d2238';
  x.lineWidth = 0.7;
  x.beginPath();
  x.moveTo(-8, 45);
  x.quadraticCurveTo(0, 46.6, 8, 45);
  x.stroke();
  x.fillStyle = 'rgba(255,235,235,.7)';
  x.beginPath();
  x.ellipse(1, 47.2, 2, 0.6, 0, 0, TAU);
  x.fill();
  /* mechas da frente */
  both(x, (s: number) => {
    for (let j = 0; j < 3; j++) {
      const sp: Pt[] = [];
      for (let k = 0; k <= 12; k++) {
        const u = k / 12;
        sp.push([
          48 + j * 5 + sin(u * 2.6) * (11 + j * 8) + sin(t * 0.95 + j + s - u * 4) * 8 * u,
          -34 + u * (262 + j * 46) + 0,
        ]);
      }
      ribbon(
        x,
        sp,
        (u: number) => (15 - j * 2) * pow(1 - u, 0.5) * min(1, 0.5 + u * 3) + 0.3,
        lin(x, 0, -30, 0, 270, [
          [0, '#3b80d2'],
          [0.4, '#6cb6ee'],
          [1, '#dcf5ff'],
        ]),
        'rgba(32,72,140,.55)',
        0.8,
      );
    }
  });
  x.fillStyle = lin(x, 0, -95, 0, 40, [
    [0, '#2f6cc0'],
    [0.45, '#4f9ce4'],
    [0.8, '#7cc3f3'],
    [1, '#a9defa'],
  ]);
  x.fill(CAP);
  x.save();
  x.clip(CAP);
  x.save();
  x.globalAlpha *= 0.38;
  x.fillStyle = '#dcf5ff';
  x.fill(RING);
  x.restore();
  x.strokeStyle = 'rgba(28,72,144,.4)';
  x.lineWidth = 0.8;
  for (let i = -12; i <= 12; i++) {
    x.beginPath();
    x.moveTo(i * 1.2, -94);
    x.bezierCurveTo(i * 4.6, -76, i * 5, -46, i * 4.3 + (i % 3), i % 2 ? 4 : -10);
    x.stroke();
  }
  x.restore();
  x.strokeStyle = '#2a5ca6';
  x.lineWidth = 1;
  x.stroke(CAP);
  /* volume do topo: risca suave e fios claros */
  x.save();
  x.clip(CAP);
  x.lineCap = 'round';
  for (const [a, b, c] of [
    [-6, -34, -46],
    [-3, -20, -26],
    [3, 22, 27],
    [6, 36, 45],
    [1, 4, 5],
  ] as const) {
    x.strokeStyle = 'rgba(190,230,255,.42)';
    x.lineWidth = 2;
    x.beginPath();
    x.moveTo(a, -88);
    x.bezierCurveTo(b * 0.6, -84, b, -66, c, -42);
    x.stroke();
  }
  x.restore();
  /* um só arranjo: uma sakura, um botão e um fio de jade */
  x.save();
  x.translate(53, -46);
  for (let j = 0; j < 2; j++) {
    x.save();
    x.translate(4 + j * 6, 8);
    x.rotate(sin(t * 1.3 + j * 0.6) * 0.08);
    const L = 50 + j * 16;
    x.strokeStyle = GOLD;
    x.lineWidth = 0.9;
    x.beginPath();
    x.moveTo(0, 0);
    x.lineTo(0, L);
    x.stroke();
    for (let k = 1; k < 4; k++) {
      x.fillStyle = k == 3 ? '#8fe0cf' : '#f6d683';
      x.beginPath();
      x.ellipse(0, (L * k) / 3, k == 3 ? 2.8 : 1.5, k == 3 ? 4.6 : 1.5, 0, 0, TAU);
      x.fill();
    }
    x.restore();
  }
  flower(x, 0, 0, 17, 0.2 + sin(t) * 0.03);
  flower(x, 12, 15, 8.5, 0.9);
  x.restore();
  scarf(x, t, true);
}
