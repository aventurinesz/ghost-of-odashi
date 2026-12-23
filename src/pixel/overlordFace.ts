import { TAU, cos, hash, sin, type Ctx } from '../art/util';
import type { Tones } from './draw';
import {
  GOLD,
  bead,
  cord,
  fade,
  fill,
  inside,
  line,
  lock,
  smear,
  soft,
  stroke,
  type Mood,
  type Sitter,
} from './easel';

/* O RETRATO do Yurai-chefe: com a máscara inteira e, depois da segunda fase, com metade dela partida. */
const BONE: Tones = ['#5a3f34', '#a5876a', '#dcc7a2', '#f6ead0'];
const IRON: Tones = ['#0e0a11', '#231c29', '#453a4e', '#85788f'];
const HAIR: Tones = ['#2c2634', '#6b6378', '#b3acbf', '#f3f0f6'];
const FIRE: Tones = ['#4c0f10', '#b3341a', '#ff8636', '#ffe592'];
const FLESH: Tones = ['#1c060b', '#4a1016', '#86221f', '#c8482c'];

const MASK =
  'M41 47 C39 57 40 66 44 73 L49 79 L82 79 L87 73 C91 66 91 57 89 47 C80 41 72 43 65 47 C58 43 50 41 41 47Z';
/** a parte da máscara que caiu, do lado direito, com a beirada quebrada */
const BROKEN = 'M66 38 L70 49 L65 55 L71 62 L66 69 L71 74 L68 84 L96 84 L96 38Z';
const JAW = 'M46 78 L51 92 C56 100 60 102 65.5 102 C71 102 75 100 80 92 L85 78 C78 82 53 82 46 78Z';

/** fileiras de placas de ferro costuradas com cordão vermelho */
function plates(x: Ctx, pts: (u: number, v: number) => [number, number], rows: number, cols: number): void {
  for (let j = 0; j < rows; j++) {
    const at = (u: number, v: number) =>
        pts(u, v)
          .map((n) => n.toFixed(2))
          .join(' '),
      a = j / rows,
      b = (j + 1) / rows,
      d = `M${at(0, a)} L${at(0.5, a)} L${at(1, a)} L${at(1, b)} L${at(0.5, b)} L${at(0, b)}Z`;
    fill(x, d, fade(x, ...pts(0, a), ...pts(1, b), [0, IRON[2]!], [0.4, IRON[1]!], [1, IRON[0]!]));
    for (let i = 0; i <= cols; i++) {
      const u = i / cols;
      line(x, `M${at(u, a)}L${at(u, b)}`, 0.45, IRON[0]!);
      if (i < cols) {
        const m = u + 0.5 / cols;
        line(x, `M${at(m, a + 0.1 / rows)}L${at(m, b - 0.35 / rows)}`, 1.1, j % 2 ? '#8e1f22' : '#c23a2a');
        line(
          x,
          `M${at(m - 0.1 / cols, a + 0.1 / rows)}L${at(m - 0.1 / cols, a + 0.5 / rows)}`,
          0.4,
          '#f08a62',
        );
      }
    }
    line(x, `M${at(0, b)} L${at(0.5, b)} L${at(1, b)}`, 1.5, GOLD[0]!);
    line(x, `M${at(0, b)} L${at(0.5, b)} L${at(1, b)}`, 0.8, GOLD[2]!);
  }
}

function horn(x: Ctx, s: 1 | -1, whole: boolean): void {
  const X = (n: number) => 65 + s * n,
    d = whole
      ? `M${X(10)} 34 C${X(26)} 34 ${X(42)} 24 ${X(38)} 4 C${X(48)} 24 ${X(40)} 44 ${X(13)} 42Z`
      : `M${X(10)} 34 C${X(18)} 34 ${X(24)} 32 ${X(28)} 28 L${X(29)} 33 L${X(33)} 33 L${X(31)} 38 C${X(26)} 41 ${X(20)} 42 ${X(13)} 42Z`;
  fill(x, d, fade(x, X(10), 40, X(40), 8, [0, GOLD[0]!], [0.4, GOLD[2]!], [0.75, GOLD[3]!], [1, GOLD[1]!]));
  inside(x, d, () => {
    for (let i = 0; i < 12; i++)
      line(
        x,
        `M${X(12 + i * 2.6)} ${44 - i * i * 0.2} L${X(15 + i * 2.6)} ${28 - i * 2}`,
        0.5,
        GOLD[0]!,
        0.5,
      );
    smear(x, `M${X(13)} 36 C${X(28)} 36 ${X(40)} 26 ${X(39.4)} 10`, 1.8, '#fffbe0', 0.6);
    if (!whole) soft(x, X(30), 33, 6, 6, '#ff7a34', 0.8);
  });
  line(x, d, 0.9, '#2a1608');
}

/** olho aceso no fundo da máscara */
function ember(x: Ctx, X: number, Y: number, s: 1 | -1, shut: boolean): void {
  const P = (n: number) => X + s * n,
    d = `M${P(-8)} ${Y + 3.4} C${P(-5)} ${Y - 2} ${P(3)} ${Y - 5} ${P(9)} ${Y - 5.6} C${P(8)} ${Y + 1} ${P(2)} ${Y + 6} ${P(-8)} ${Y + 3.4}Z`;
  smear(x, d, 3, BONE[0]!, 0.9);
  fill(x, d, '#0a0406');
  if (shut) {
    line(x, `M${P(-6)} ${Y + 3} C${P(-1)} ${Y + 3} ${P(4)} ${Y} ${P(7)} ${Y - 3}`, 1, '#ff7a34');
    return;
  }
  inside(x, d, () => {
    soft(x, P(0), Y, 9, 7, '#d2452c', 1);
    soft(x, P(0.5), Y, 5, 4.4, '#ffb04a', 1);
    soft(x, P(0.6), Y, 2.6, 2.6, '#fff6d8', 1);
    line(x, `M${P(0.6)} ${Y - 3.4}V${Y + 3.4}`, 0.9, '#3c0c14');
  });
  soft(x, P(0), Y, 14, 10, '#ff7a34', 0.35);
}

/** o olho por baixo da máscara: ainda é o de alguém */
function human(x: Ctx, X: number, Y: number, shut: boolean): void {
  soft(x, X, Y, 12, 9, FLESH[0]!, 0.9);
  if (shut) {
    line(x, `M${X - 7} ${Y} C${X - 2} ${Y + 3.4} ${X + 3} ${Y + 3.4} ${X + 7} ${Y - 1}`, 1.4, '#12040a');
    return;
  }
  const d = `M${X - 7} ${Y + 0.6} C${X - 3} ${Y - 5} ${X + 4} ${Y - 5} ${X + 7.4} ${Y - 1.4} C${X + 4} ${Y + 4} ${X - 3} ${Y + 4} ${X - 7} ${Y + 0.6}Z`;
  fill(x, d, fade(x, X, Y - 4, X, Y + 4, [0, '#a5968c'], [1, '#f2e6d4']));
  inside(x, d, () => {
    soft(x, X + 0.4, Y - 0.4, 4.6, 4.8, '#7a2a10', 1);
    soft(x, X + 0.4, Y - 0.4, 3.6, 3.8, '#ff9a3c', 1);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      line(
        x,
        `M${X + 0.4 + cos(a) * 1.4} ${Y - 0.4 + sin(a) * 1.4}L${X + 0.4 + cos(a) * 3.3} ${Y - 0.4 + sin(a) * 3.3}`,
        0.35,
        i % 2 ? '#ffe592' : '#8e2c14',
      );
    }
    x.fillStyle = '#100406';
    x.beginPath();
    x.arc(X + 0.4, Y - 0.4, 1.5, 0, TAU);
    x.fill();
    x.fillStyle = '#ffffff';
    x.fillRect(X - 1.4, Y - 2.2, 1.3, 1.3);
    fill(
      x,
      `M${X - 8} ${Y - 6}H${X + 8}V${Y - 2.6}C${X + 3} ${Y - 3.8} ${X - 3} ${Y - 3.4} ${X - 8} ${Y}Z`,
      '#1c060b',
      0.6,
    );
  });
  line(x, `M${X - 7} ${Y + 0.6} C${X - 3} ${Y - 5} ${X + 4} ${Y - 5} ${X + 7.4} ${Y - 1.4}`, 1.5, '#12040a');
  line(
    x,
    `M${X - 6} ${Y + 1.4} C${X - 3} ${Y + 4.4} ${X + 4} ${Y + 4.4} ${X + 7} ${Y - 0.8}`,
    0.7,
    '#ff8636',
  );
}

const sitter = (torn: boolean) =>
  function* (x: Ctx, m: Mood): Generator<void> {
    const mane = torn ? FIRE : HAIR;
    /* a juba, atrás do elmo */
    for (const s of [1, -1] as const) {
      const X = (n: number) => 65 + s * n;
      if (torn)
        for (let i = 0; i < 5; i++)
          lock(
            x,
            [
              X(16 + i * 3),
              40 + i * 9,
              X(34 + i * 2),
              34 + i * 8,
              X(38 + i * 3),
              20 + i * 10,
              X(34 + i * 4),
              6 + i * 13,
            ],
            [
              X(18 + i * 2),
              54 + i * 9,
              X(44 + i * 2),
              46 + i * 8,
              X(48 + i),
              26 + i * 10,
              X(37 + i * 4),
              5 + i * 13,
            ],
            16,
            mane,
            60 + i + s,
            0.5,
          );
      lock(
        x,
        [X(22), 44, X(34), 60, X(30), 90, X(44), 118],
        [X(26), 40, X(50), 62, X(46), 92, X(58), 120],
        44,
        mane,
        40 + s,
        0.4,
      );
      yield;
      lock(
        x,
        [X(18), 60, X(26), 80, X(22), 100, X(30), 122],
        [X(26), 56, X(38), 80, X(36), 100, X(46), 124],
        40,
        mane,
        44 + s,
        0.45,
      );
      yield;
    }
    /* peito e ombreiras */
    fill(x, 'M28 128 C30 108 44 100 65 100 C86 100 100 108 102 128Z', FLESH[0]!);
    plates(x, (u, v) => [30 + u * 70, 105 + v * 25 - sin(u * Math.PI) * 5], 3, 13);
    yield;
    for (const s of [1, -1] as const) {
      if (torn && s > 0) {
        /* o ombro nu, rachado e em brasa */
        const d = 'M88 128 C88 112 96 104 106 105 C116 107 122 118 122 128Z';
        fill(x, d, fade(x, 90, 104, 118, 128, [0, FLESH[3]!], [0.4, FLESH[2]!], [1, FLESH[0]!]));
        inside(x, d, () => {
          for (const c of [
            'M96 106 L100 113 L97 119 L103 127',
            'M100 113 L108 116 L111 124',
            'M108 116 L115 112',
          ])
            for (const [w, k] of [
              [2.6, '#d2452c'],
              [1.3, '#ff9a3c'],
              [0.6, '#fff0b8'],
            ] as const)
              line(x, c, w, k, 0.9);
        });
        line(x, d, 0.9, '#0d0609');
      } else {
        const X = (n: number) => 65 + s * n;
        plates(x, (u, v) => [X(26 + u * 30 + v * 3), 101 + v * 28 + u * 9 - sin(u * 3) * 3], 4, 6);
        cord(x, `M${X(26)} 100 C${X(38)} 96 ${X(50)} 102 ${X(57)} 111`, 3, GOLD[2]!, GOLD[0]!);
      }
      yield;
    }
    /* abas do elmo, dos dois lados do rosto */
    for (const s of [1, -1] as const) {
      const X = (n: number) => 65 + s * n;
      plates(x, (u, v) => [X(22 + u * 13 + v * (4 + u * 5)), 45 + v * 38 - u * 3 + u * v * 5], 5, 3);
      yield;
    }
    /* rosto e pescoço nas sombras */
    fill(x, 'M43 44 H88 V80 C86 96 76 104 65 104 C54 104 45 96 43 80Z', FLESH[0]!);
    /* boca: escura, com brasa no fundo quando fala */
    const gape = m.open ? 6 : 0;
    fill(x, `M48 74 H83 L79 ${90 + gape} H52Z`, '#0a0305');
    if (m.open) {
      soft(x, 65.5, 84, 15, 7, '#d2452c', 0.95);
      soft(x, 65.5, 84, 9, 4, '#ffc45c', 0.9);
    }
    x.save();
    x.translate(0, gape);
    fill(x, JAW, fade(x, 50, 80, 82, 100, [0, BONE[2]!], [0.5, BONE[1]!], [1, BONE[0]!]));
    inside(x, JAW, () => {
      soft(x, 58, 92, 9, 7, BONE[3]!, 0.7);
      soft(x, 80, 90, 10, 12, BONE[0]!, 0.8);
      smear(x, 'M58 86 C60 94 71 94 73 86', 2, BONE[0]!, 0.7);
      for (const d of ['M54 82 L57 90 L55 95', 'M76 84 L73 92 L75 98', 'M65 95 L65.6 101'])
        line(x, d, 0.5, BONE[0]!, 0.9);
      stroke(x, [61, 98, 63, 90, 68, 90, 70, 98], 1.4, '#8e1f22', 0.8, true);
    });
    line(x, JAW, 0.9, '#1c0f10');
    /* presas de baixo */
    for (const [a, h] of [
      [51.5, 9],
      [57, 4.4],
      [61, 3.6],
      [65.4, 3.6],
      [69.8, 3.6],
      [74, 4.4],
      [79.4, 9],
    ] as const) {
      const d = `M${a - 1.9} 82.6 Q${a - 1} ${82 - h * 0.6} ${a} ${82 - h} Q${a + 1.2} ${82 - h * 0.6} ${a + 1.9} 82.6Z`;
      fill(x, d, fade(x, a - 2, 0, a + 2, 0, [0, '#fffaf0'], [1, BONE[1]!]));
      line(x, d, 0.5, BONE[0]!);
    }
    x.restore();
    yield;

    /* o que há por baixo da máscara */
    if (torn) {
      const d = 'M64 40 H89 C91 56 90 68 86 76 L80 81 L64 80Z';
      fill(x, d, fade(x, 64, 44, 90, 78, [0, FLESH[2]!], [0.6, FLESH[1]!], [1, FLESH[0]!]));
      inside(x, d, () => {
        soft(x, 76, 71, 9, 6, FLESH[3]!, 0.6);
        soft(x, 69, 62, 4, 10, FLESH[3]!, 0.5);
        for (const c of [
          'M88 50 L83 53 L86 57',
          'M84 70 L79 73 L81 79',
          'M72 44 L75 49 L72 52',
          'M88 64 L83 67 L84 70',
        ])
          for (const [w, k] of [
            [2, '#d2452c'],
            [0.9, '#ffb04a'],
          ] as const)
            line(x, c, w, k, 0.9);
        smear(x, 'M69 53 C74 49 82 49 87 53', 2.6, '#12040a', 1);
      });
      human(x, 78, 60, m.shut);
      stroke(x, [71, 77, 75, 79.6, 80, 79, 84, 75.4], 1.2, '#12040a', 0.9, true);
      yield;
    }
    /* a máscara de osso */
    x.save();
    if (torn) {
      const half = new Path2D(BROKEN),
        rest = new Path2D();
      rest.rect(-200, -200, 600, 600);
      rest.addPath(half);
      x.clip(rest, 'evenodd');
    }
    fill(x, MASK, fade(x, 42, 44, 90, 78, [0, BONE[3]!], [0.45, BONE[2]!], [1, BONE[1]!]));
    inside(x, MASK, () => {
      soft(x, 88, 66, 14, 24, BONE[0]!, 0.75);
      soft(x, 52, 70, 8, 6, BONE[3]!, 0.9);
      soft(x, 79, 71, 6, 4, BONE[3]!, 0.6);
      /* testa franzida */
      for (const s of [1, -1] as const) {
        const X = (n: number) => 65 + s * n;
        smear(x, `M${X(2)} 57 C${X(6)} 53 ${X(14)} 50 ${X(23)} 47`, 4.4, BONE[0]!, 0.85);
        stroke(x, [X(1.6), 55, X(6), 50, X(14), 47.6, X(23), 44.6], 2.6, BONE[3]!, 0.9);
        smear(x, `M${X(5)} 68 C${X(9)} 70 ${X(12)} 74 ${X(12)} 79`, 2, BONE[0]!, 0.8);
        smear(x, `M${X(23)} 60 C${X(20)} 66 ${X(16)} 68 ${X(13)} 69`, 2, BONE[0]!, 0.6);
        /* pintura de guerra */
        stroke(x, [X(10), 68, X(12), 72, X(15), 75, X(20), 76], 2.6, '#a8262a', 0.9);
        stroke(x, [X(13), 66.6, X(16), 69, X(19), 71, X(23), 71], 1.8, '#a8262a', 0.8);
      }
      for (const d of ['M61 46 C62 50 62 52 61 55', 'M69 46 C68 50 68 52 69 55', 'M65 45 V53'])
        smear(x, d, 1.4, BONE[0]!, 0.7);
      stroke(x, [65, 43, 63, 47, 67, 50, 65, 55], 2.4, '#a8262a', 0.9);
      /* nariz */
      stroke(x, [65, 57, 63.6, 63, 63.6, 67, 64, 70], 2.6, BONE[3]!, 0.9, true);
      fill(x, 'M59.6 72 C61 69 64 70.4 64.6 73Z M70.4 72 C69 69 66 70.4 65.4 73Z', '#1a0a0c');
      /* rachaduras do tempo */
      for (const d of ['M47 46 L50 51 L48 56', 'M84 74 L81 70 L83 66', 'M56 78 L58 74 L56 71'])
        line(x, d, 0.6, BONE[0]!, 0.95);
      for (let i = 0; i < 70; i++) {
        x.fillStyle = i % 3 ? BONE[1]! : BONE[3]!;
        x.globalAlpha = 0.5;
        x.fillRect(41 + hash(i, 1) * 48, 44 + hash(i, 2) * 35, 0.7, 0.7);
      }
      x.globalAlpha = 1;
    });
    line(x, MASK, 0.9, '#1c0f10');
    ember(x, 53.6, 60, -1, m.shut);
    ember(x, 77, 60, 1, m.shut);
    /* dentes de cima */
    for (const [a, h] of [
      [54, 7],
      [58.6, 3.4],
      [62.8, 3],
      [67.2, 3],
      [71.4, 3.4],
      [76, 7],
    ] as const) {
      const d = `M${a - 2} 77.4 Q${a - 1} ${78 + h * 0.6} ${a} ${78 + h} Q${a + 1.2} ${78 + h * 0.6} ${a + 2} 77.4Z`;
      fill(x, d, fade(x, a - 2, 0, a + 2, 0, [0, '#fffaf0'], [1, BONE[1]!]));
      line(x, d, 0.5, BONE[0]!);
    }
    x.restore();
    if (torn) {
      /* a beirada quebrada, em brasa */
      const edge = 'M66 42 L70 49 L65 55 L71 62 L66 69 L71 74 L69 79';
      line(x, edge, 2.4, '#d2452c', 0.9);
      line(x, edge, 1.1, '#ffd070');
    }
    yield;

    /* o elmo: cúpula de gomos, faixa de ouro e brasão */
    const dome = 'M38 45 C36 26 48 13 65 12 C82 13 94 26 92 45 C84 38 74 36 65 36 C56 36 46 38 38 45Z';
    fill(x, dome, fade(x, 42, 16, 92, 44, [0, IRON[3]!], [0.25, IRON[2]!], [0.7, IRON[1]!], [1, IRON[0]!]));
    inside(x, dome, () => {
      for (let i = -5; i <= 5; i++) {
        line(x, `M65 11 C${65 + i * 4} 18 ${65 + i * 5.6} 30 ${65 + i * 5.6} 46`, 1.5, IRON[0]!, 0.9);
        line(x, `M64.4 11 C${64.2 + i * 4} 18 ${64 + i * 5.6} 30 ${64 + i * 5.6} 46`, 0.5, IRON[3]!, 0.7);
        for (const j of [20, 25, 30]) bead(x, 65 + i * (j - 8) * 0.24, j + Math.abs(i) * 0.4, 0.6, GOLD);
      }
      soft(x, 52, 22, 9, 8, '#d8d0e4', 0.5);
    });
    line(x, dome, 0.9, '#0d0609');
    yield;
    horn(x, -1, true);
    horn(x, 1, !torn);
    yield;
    const brim =
      'M36 47 C46 38 56 35.4 65 35.4 C74 35.4 84 38 94 47 L93 51 C84 43 74 40.6 65 40.6 C56 40.6 46 43 37 51Z';
    fill(x, brim, fade(x, 36, 36, 94, 50, [0, GOLD[3]!], [0.35, GOLD[2]!], [1, GOLD[0]!]));
    line(x, brim, 0.8, '#2a1608');
    fill(
      x,
      'M57 38 L65 22 L73 38 L65 44Z',
      fade(x, 57, 24, 73, 44, [0, GOLD[3]!], [0.5, GOLD[2]!], [1, GOLD[0]!]),
    );
    line(x, 'M57 38 L65 22 L73 38 L65 44Z', 0.8, '#2a1608');
    bead(x, 65, 35.4, 4, ['#3c0c14', '#961d22', '#ff5a34', '#ffd9b0']);
    /* brasas soltas no ar */
    for (let i = 0; i < (torn ? 46 : 16); i++) {
      const X = 14 + hash(i, 21) * 102,
        Y = 6 + hash(i, 22) * 112;
      if (Math.abs(X - 65) < 26 && Y > 14) continue;
      soft(x, X, Y, 2.2, 2.2, '#ff7a34', 0.9);
      x.fillStyle = '#ffe592';
      x.fillRect(X - 0.4, Y - 0.4, 0.9, 0.9);
    }
  };

export const OVERLORD_SITTERS: Record<'overlord' | 'overlordTorn', Sitter> = {
  overlord: { back: ['#170810', '#7c2a26'], paint: sitter(false) },
  overlordTorn: { back: ['#22070a', '#b8481f'], paint: sitter(true) },
};
