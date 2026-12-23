import { treeM } from './forest';
import { flower, lin } from './shapes';
import { TAU, cos, ctxOf, hash, lerp, mk, sin, type Ctx } from './util';

/**
 * A CASA, vista de lado como um palco: quarto à esquerda, cozinha à direita.
 * Medidas em unidades da casa: 1000 = altura da tela.
 */
export const HOUSE_W = 3600;
/** onde a parede encontra o chão */
const BASE = 740;
/** linha por onde as pessoas andam */
export const WALK_Y = 905;
export const DOOR = 1810;
/** vão aberto para o jardim */
export const GARDEN = { x: 640, y: 190, w: 380, h: 520 };
/** bocas do fogão a lenha e panelas */
export const FIRES = [2790, 2990];
export const POT_Y = 520;
export const HEARTH = { x: 2360, y: 962 };

const WOOD = ['#3b2419', '#4d3022', '#61402c', '#7a5539'];

/** tábua com veios */
function plank(x: Ctx, X: number, Y: number, w: number, h: number, c = WOOD[1]!, seed = X + Y) {
  x.fillStyle = c;
  x.fillRect(X, Y, w, h);
  x.save();
  x.beginPath();
  x.rect(X, Y, w, h);
  x.clip();
  const wide = w > h,
    n = Math.ceil((wide ? h : w) / 9);
  x.lineWidth = 1.3;
  for (let i = 0; i < n; i++) {
    const q = (i + hash(seed, i)) * 9,
      a = (hash(i, seed) - 0.5) * 8;
    x.strokeStyle = i % 3 ? 'rgba(24,10,6,.26)' : 'rgba(255,214,164,.13)';
    x.beginPath();
    if (wide) {
      x.moveTo(X, Y + q);
      x.bezierCurveTo(X + w * 0.3, Y + q + a, X + w * 0.6, Y + q - a, X + w, Y + q);
    } else {
      x.moveTo(X + q, Y);
      x.bezierCurveTo(X + q + a, Y + h * 0.3, X + q - a, Y + h * 0.6, X + q, Y + h);
    }
    x.stroke();
  }
  x.restore();
  x.fillStyle = 'rgba(255,220,176,.2)';
  wide ? x.fillRect(X, Y, w, 2.5) : x.fillRect(X, Y, 2.5, h);
  x.fillStyle = 'rgba(16,6,4,.4)';
  wide ? x.fillRect(X, Y + h - 3, w, 3) : x.fillRect(X + w - 3, Y, 3, h);
}

function plaster(x: Ctx, X: number, w: number, a: string, b: string) {
  x.fillStyle = lin(x, 0, 170, 0, BASE, [
    [0, b],
    [0.4, a],
    [1, b],
  ]);
  x.fillRect(X, 170, w, BASE - 170);
  for (let i = 0; i < w * 1.4; i++) {
    x.fillStyle = i % 2 ? 'rgba(90,56,30,.13)' : 'rgba(255,244,214,.16)';
    x.fillRect(X + hash(i, X) * w, 170 + hash(X, i + 7) * (BASE - 170), 2 + hash(i, 3) * 7, 1.4);
  }
}

function shadowUnder(x: Ctx, X: number, w: number, y = BASE + 4) {
  x.fillStyle = 'rgba(30,12,12,.32)';
  x.beginPath();
  x.ellipse(X, y, w / 2, 13, 0, 0, TAU);
  x.fill();
}

function garden(x: Ctx) {
  const { x: X, y: Y, w, h } = GARDEN;
  x.save();
  x.beginPath();
  x.rect(X, Y, w, h);
  x.clip();
  x.fillStyle = lin(x, 0, Y, 0, Y + h, [
    [0, '#8fc3ef'],
    [0.5, '#fbdcd8'],
    [0.7, '#fff0dc'],
    [1, '#a9c07c'],
  ]);
  x.fillRect(X, Y, w, h);
  x.fillStyle = '#b9b2d6';
  x.beginPath();
  x.moveTo(X, Y + 330);
  x.quadraticCurveTo(X + 90, Y + 200, X + 170, Y + 285);
  x.quadraticCurveTo(X + 270, Y + 220, X + w, Y + 330);
  x.lineTo(X + w, Y + 380);
  x.lineTo(X, Y + 380);
  x.fill();
  x.fillStyle = lin(x, 0, Y + 350, 0, Y + h, [
    [0, '#c3cf92'],
    [1, '#7f9c56'],
  ]);
  x.fillRect(X, Y + 350, w, h);
  for (const [i, a, s] of [
    [8, -20, 210],
    [31, 130, 190],
    [22, 250, 230],
    [12, -90, 410],
    [47, 205, 440],
  ] as const)
    x.drawImage(treeM[i]!, X + a, Y + 385 + s * 0.14 - s, s, s);
  /* lanterna de pedra */
  x.save();
  x.translate(X + 190, Y + 452);
  for (const [a, b, c, d, k] of [
    [-24, -14, 48, 14, '#7d7a80'],
    [-9, -58, 18, 46, '#99959a'],
    [-22, -68, 44, 11, '#7d7a80'],
    [-16, -96, 32, 28, '#aaa5a8'],
  ] as const) {
    x.fillStyle = k;
    x.fillRect(a, b, c, d);
  }
  x.fillStyle = '#ffdf9a';
  x.fillRect(-7, -90, 14, 17);
  x.fillStyle = '#6d6a72';
  x.beginPath();
  x.moveTo(-36, -94);
  x.quadraticCurveTo(-8, -104, 0, -122);
  x.quadraticCurveTo(8, -104, 36, -94);
  x.fill();
  x.restore();
  for (let i = 0; i < 90; i++) {
    x.fillStyle = i % 2 ? '#ffd3df' : '#f7adc4';
    x.fillRect(X + hash(i, 2) * w, Y + 400 + hash(i, 5) * 70, 6, 3);
  }
  /* varanda engawa */
  plank(x, X, Y + 466, w, 26, '#a5774e');
  plank(x, X, Y + 490, w, 32, '#8a603d');
  x.restore();
}

function shoji(x: Ctx, X: number, w: number) {
  const Y = GARDEN.y,
    h = BASE - Y - 14;
  plank(x, X, Y, w, h, '#6b452c');
  const paper = lin(x, X, Y, X + w, Y + h, [
    [0, '#fff8e6'],
    [0.6, '#ffeccb'],
    [1, '#f6d9b4'],
  ]);
  x.fillStyle = paper;
  x.fillRect(X + 12, Y + 12, w - 24, h - 120);
  /* sombra dos galhos do lado de fora */
  x.save();
  x.beginPath();
  x.rect(X + 12, Y + 12, w - 24, h - 120);
  x.clip();
  x.globalAlpha = 0.17;
  x.strokeStyle = '#7a4a5c';
  x.lineWidth = 7;
  x.beginPath();
  x.moveTo(X - 10, Y + 60 + hash(X) * 60);
  x.quadraticCurveTo(X + w * 0.5, Y + 100, X + w + 10, Y + 210);
  x.stroke();
  for (let i = 0; i < 16; i++)
    flower(x, X + hash(i, X) * w, Y + 60 + hash(X, i) * 170, 10 + hash(i, 4) * 8, i, '#7a4a5c', '#7a4a5c');
  x.restore();
  x.fillStyle = '#7d5436';
  for (let i = 1; i < 4; i++) x.fillRect(X + 12 + ((w - 24) * i) / 4 - 2, Y + 12, 4, h - 120);
  for (let i = 1; i < 7; i++) x.fillRect(X + 12, Y + 12 + ((h - 120) * i) / 7 - 2, w - 24, 4);
  plank(x, X + 12, Y + h - 100, w - 24, 88, '#8f6340');
}

function alcove(x: Ctx) {
  /* tokonoma: nicho com pergaminho e arranjo de sakura */
  plaster(x, 60, 350, '#a5a07a', '#7f7a58');
  x.fillStyle = 'rgba(30,20,10,.2)';
  x.fillRect(60, 170, 46, BASE - 170);
  plank(x, 60, 690, 350, 50, '#5a3322');
  plank(x, 392, 170, 34, BASE - 170, '#6b4630');
  x.fillStyle = '#6f3246';
  x.fillRect(160, 220, 136, 370);
  x.fillStyle = '#f6edd8';
  x.fillRect(174, 268, 108, 268);
  x.fillStyle = '#c94b3a';
  x.beginPath();
  x.arc(248, 318, 22, 0, TAU);
  x.fill();
  x.strokeStyle = '#3b3038';
  x.lineCap = 'round';
  for (const [w, a, b, c, d, e, f] of [
    [8, 180, 520, 214, 450, 206, 380],
    [4, 207, 420, 236, 400, 262, 372],
    [3, 209, 392, 196, 362, 204, 336],
  ] as const) {
    x.lineWidth = w;
    x.beginPath();
    x.moveTo(a, b);
    x.quadraticCurveTo(c, d, e, f);
    x.stroke();
  }
  for (let i = 0; i < 9; i++)
    flower(x, 196 + hash(i, 3) * 70, 336 + hash(i, 8) * 78, 8, i, '#fbd0dc', '#e2708f');
  for (const y of [212, 584]) plank(x, 148, y, 160, 14, '#2c1812');
  /* vaso */
  x.strokeStyle = '#5d3a30';
  for (const [a, b, w] of [
    [382, 520, 5],
    [318, 500, 4],
    [362, 560, 3],
  ] as const) {
    x.lineWidth = w;
    x.beginPath();
    x.moveTo(348, 640);
    x.quadraticCurveTo(346, 580, a, b);
    x.stroke();
  }
  for (let i = 0; i < 13; i++) flower(x, 316 + hash(i, 1) * 68, 500 + hash(i, 6) * 84, 11, i * 2);
  x.fillStyle = lin(x, 322, 0, 374, 0, [
    [0, '#2c5a78'],
    [0.4, '#7fb4c8'],
    [1, '#24485f'],
  ]);
  x.beginPath();
  x.moveTo(338, 622);
  x.bezierCurveTo(300, 646, 322, 690, 334, 692);
  x.lineTo(362, 692);
  x.bezierCurveTo(374, 690, 396, 646, 358, 622);
  x.fill();
}

function chest(x: Ctx) {
  /* tansu: cômoda com ferragens */
  shadowUnder(x, 1390, 300);
  plank(x, 1250, 486, 280, 258, '#6d3a22');
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < (r === 1 ? 1 : 2); c++) {
      const w = r === 1 ? 256 : 124,
        X = 1262 + c * 132,
        Y = 498 + r * 80;
      plank(x, X, Y, w, 72, '#8a4e2e', r * 9 + c);
      x.strokeStyle = '#2a1510';
      x.lineWidth = 2;
      x.strokeRect(X, Y, w, 72);
      x.fillStyle = '#241c1e';
      for (const a of [X, X + w - 15]) for (const b of [Y, Y + 57]) x.fillRect(a, b, 15, 15);
      x.beginPath();
      x.arc(X + w / 2, Y + 30, 13, 0, TAU);
      x.fill();
      x.strokeStyle = '#8d8084';
      x.lineWidth = 3.5;
      x.beginPath();
      x.arc(X + w / 2, Y + 34, 14, 0.2, 2.94);
      x.stroke();
    }
  /* caixa laqueada e boneca kokeshi em cima */
  x.fillStyle = '#23151a';
  x.fillRect(1284, 446, 96, 40);
  x.fillStyle = '#d4a548';
  x.fillRect(1284, 458, 96, 3);
  flower(x, 1332, 470, 11, 0, '#f3d58e', '#c08a30');
  x.fillStyle = '#c4404c';
  x.beginPath();
  x.roundRect(1440, 420, 42, 66, 10);
  x.fill();
  flower(x, 1461, 456, 12, 0.3);
  x.fillStyle = '#ffe8d2';
  x.beginPath();
  x.arc(1461, 402, 24, 0, TAU);
  x.fill();
  x.fillStyle = '#241519';
  x.beginPath();
  x.arc(1461, 398, 25, Math.PI, TAU);
  x.fill();
  x.fillRect(1451, 404, 5, 2.5);
  x.fillRect(1466, 404, 5, 2.5);
}

function fusuma(x: Ctx) {
  /* porta de correr pintada com nuvens de ouro */
  plank(x, 1566, 190, 220, BASE - 200, '#2c1812');
  x.fillStyle = lin(x, 1576, 200, 1776, 720, [
    [0, '#e8cf94'],
    [0.5, '#d9b66c'],
    [1, '#b98d48'],
  ]);
  x.fillRect(1576, 200, 200, BASE - 220);
  x.save();
  x.beginPath();
  x.rect(1576, 200, 200, BASE - 220);
  x.clip();
  x.fillStyle = 'rgba(255,244,206,.6)';
  for (let i = 0; i < 12; i++) {
    x.beginPath();
    x.ellipse(1576 + hash(i, 2) * 200, 240 + i * 22, 66, 13, 0, 0, TAU);
    x.fill();
  }
  x.fillStyle = '#5f7d68';
  x.beginPath();
  x.moveTo(1576, 720);
  x.quadraticCurveTo(1640, 540, 1700, 640);
  x.quadraticCurveTo(1740, 580, 1776, 650);
  x.lineTo(1776, 720);
  x.fill();
  /* dois grous em voo */
  for (const [a, b, s] of [
    [1650, 420, 1],
    [1716, 500, 0.7],
  ] as const) {
    x.save();
    x.translate(a, b);
    x.scale(s, s);
    x.fillStyle = '#fffaf0';
    x.beginPath();
    x.moveTo(-44, -26);
    x.quadraticCurveTo(-8, -24, 0, 0);
    x.quadraticCurveTo(14, -30, 50, -34);
    x.quadraticCurveTo(28, -4, 6, 10);
    x.quadraticCurveTo(-20, 6, -44, -26);
    x.fill();
    x.strokeStyle = '#2a2026';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(2, 4);
    x.lineTo(40, 14);
    x.stroke();
    x.fillStyle = '#c4303f';
    x.fillRect(36, 9, 7, 5);
    x.restore();
  }
  x.restore();
  x.fillStyle = '#231418';
  x.beginPath();
  x.arc(1596, 480, 11, 0, TAU);
  x.fill();
}

function bowl(x: Ctx, X: number, Y: number, w: number, c: string, d: string) {
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(X - w / 2, Y - w * 0.42);
  x.quadraticCurveTo(X - w * 0.4, Y, X - w * 0.16, Y);
  x.lineTo(X + w * 0.16, Y);
  x.quadraticCurveTo(X + w * 0.4, Y, X + w / 2, Y - w * 0.42);
  x.fill();
  x.strokeStyle = d;
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(X - w * 0.45, Y - w * 0.3);
  x.lineTo(X + w * 0.45, Y - w * 0.3);
  x.stroke();
}
function jar(x: Ctx, X: number, Y: number, w: number, h: number, c: string, d: string) {
  x.fillStyle = lin(x, X - w / 2, 0, X + w / 2, 0, [
    [0, d],
    [0.35, c],
    [1, d],
  ]);
  x.beginPath();
  x.moveTo(X - w * 0.3, Y - h);
  x.bezierCurveTo(X - w * 0.72, Y - h * 0.7, X - w * 0.5, Y - h * 0.1, X - w * 0.28, Y);
  x.lineTo(X + w * 0.28, Y);
  x.bezierCurveTo(X + w * 0.5, Y - h * 0.1, X + w * 0.72, Y - h * 0.7, X + w * 0.3, Y - h);
  x.fill();
  x.fillStyle = 'rgba(20,8,8,.55)';
  x.fillRect(X - w * 0.3, Y - h, w * 0.6, h * 0.06);
}

function shelves(x: Ctx) {
  for (const y of [330, 450]) {
    plank(x, 1890, y, 370, 16, '#6d482f');
    for (const a of [1910, 2226]) plank(x, a, y + 14, 12, 34, '#4d3022');
  }
  const C: [string, string][] = [
    ['#e9e2d2', '#4a6f98'],
    ['#8a4a34', '#d9a066'],
    ['#54788a', '#dfeef0'],
    ['#f2ece0', '#b4434a'],
    ['#6b7a4e', '#d8dcae'],
  ];
  for (let i = 0; i < 5; i++) {
    const [c, d] = C[i]!;
    if (i % 2) jar(x, 1936 + i * 68, 330, 52, 70, c, '#3a2018');
    else {
      bowl(x, 1936 + i * 68, 330, 56, c, d);
      bowl(x, 1936 + i * 68, 314, 56, c, d);
    }
    bowl(x, 1930 + i * 72, 450, 48 + (i % 3) * 8, C[(i + 2) % 5]![0], C[(i + 2) % 5]![1]);
  }
  /* daikons e pimentas secando */
  for (let i = 0; i < 7; i++) {
    const X = 1920 + i * 52,
      l = 74 + hash(i, 4) * 34;
    x.strokeStyle = '#c9a56a';
    x.lineWidth = 2.5;
    x.beginPath();
    x.moveTo(X, 466);
    x.lineTo(X, 502);
    x.stroke();
    if (i % 3 === 2) {
      x.fillStyle = '#b8323a';
      for (let k = 0; k < 7; k++) {
        x.beginPath();
        x.ellipse(X + (k % 2 ? 7 : -7), 508 + k * 9, 4, 12, k % 2 ? -0.5 : 0.5, 0, TAU);
        x.fill();
      }
    } else {
      x.fillStyle = '#6f8f4a';
      for (const a of [-0.4, 0, 0.4]) {
        x.beginPath();
        x.ellipse(X + a * 22, 506, 5, 17, a, 0, TAU);
        x.fill();
      }
      x.fillStyle = lin(x, X - 13, 0, X + 13, 0, [
        [0, '#d9cdb4'],
        [0.4, '#fbf6e8'],
        [1, '#cbbd9f'],
      ]);
      x.beginPath();
      x.moveTo(X - 12, 520);
      x.quadraticCurveTo(X - 14, 520 + l * 0.7, X, 520 + l);
      x.quadraticCurveTo(X + 14, 520 + l * 0.7, X + 12, 520);
      x.fill();
    }
  }
}

function worktop(x: Ctx) {
  /* janela de treliça */
  plank(x, 2320, 236, 320, 250, '#4a2d1f');
  x.fillStyle = lin(x, 0, 250, 0, 472, [
    [0, '#bfe0f6'],
    [0.7, '#fff0d8'],
    [1, '#cfe0a8'],
  ]);
  x.fillRect(2334, 250, 292, 222);
  x.save();
  x.beginPath();
  x.rect(2334, 250, 292, 222);
  x.clip();
  x.drawImage(treeM[17]!, 2330, 270, 260, 260);
  x.restore();
  for (let i = 0; i < 9; i++) plank(x, 2350 + i * 32, 250, 10, 222, '#5a3827', i);
  plank(x, 2334, 354, 292, 10, '#5a3827');
  /* bancada */
  shadowUnder(x, 2480, 360);
  for (const a of [2324, 2606]) plank(x, a, 610, 26, 134, '#5a3827');
  plank(x, 2330, 684, 300, 14, '#5a3827');
  plank(x, 2308, 590, 340, 26, '#94683f');
  jar(x, 2392, 684, 60, 54, '#7a5a48', '#3a241c');
  jar(x, 2470, 684, 54, 48, '#54788a', '#243d4a');
  bowl(x, 2560, 684, 74, '#8a4a34', '#d9a066');
  plank(x, 2362, 580, 136, 11, '#d9b582');
  for (let i = 0; i < 5; i++) {
    x.fillStyle = '#f6f0de';
    x.beginPath();
    x.ellipse(2380 + i * 14, 572, 6, 11, 0.2, 0, TAU);
    x.fill();
    x.strokeStyle = '#cdbf9e';
    x.lineWidth = 1;
    x.stroke();
  }
  x.fillStyle = '#c3c8cf';
  x.beginPath();
  x.moveTo(2452, 580);
  x.lineTo(2452, 566);
  x.lineTo(2494, 570);
  x.lineTo(2500, 580);
  x.fill();
  x.fillStyle = '#3b2419';
  x.fillRect(2498, 571, 28, 8);
  bowl(x, 2584, 590, 72, '#e9e2d2', '#4a6f98');
  x.fillStyle = '#7fa04e';
  for (let i = 0; i < 6; i++) {
    x.beginPath();
    x.ellipse(2560 + i * 10, 556 - sin(i * 0.62) * 9, 12, 7, i, 0, TAU);
    x.fill();
  }
}

function stove(x: Ctx) {
  /* parede escurecida pela fumaça */
  const q = x.createRadialGradient(2890, 420, 30, 2890, 420, 330);
  q.addColorStop(0, 'rgba(30,16,12,.45)');
  q.addColorStop(1, 'rgba(30,16,12,0)');
  x.fillStyle = q;
  x.fillRect(2560, 170, 660, 570);
  shadowUnder(x, 2890, 500);
  /* kamado: fogão de barro */
  x.fillStyle = lin(x, 0, 560, 0, 750, [
    [0, '#d8c2a0'],
    [0.5, '#bfa27c'],
    [1, '#84684c'],
  ]);
  x.beginPath();
  x.moveTo(2672, 750);
  x.bezierCurveTo(2664, 640, 2676, 578, 2712, 570);
  x.lineTo(3068, 570);
  x.bezierCurveTo(3104, 578, 3116, 640, 3108, 750);
  x.fill();
  for (let i = 0; i < 260; i++) {
    x.fillStyle = i % 2 ? 'rgba(80,50,30,.2)' : 'rgba(255,240,210,.22)';
    x.fillRect(2684 + hash(i, 1) * 410, 586 + hash(i, 2) * 158, 5, 2);
  }
  x.fillStyle = '#8d7152';
  x.fillRect(2690, 566, 400, 13);
  for (const X of FIRES) {
    x.fillStyle = '#4c382c';
    x.beginPath();
    x.moveTo(X - 54, 750);
    x.lineTo(X - 54, 672);
    x.arc(X, 672, 54, Math.PI, TAU);
    x.lineTo(X + 54, 750);
    x.fill();
    x.fillStyle = '#170a08';
    x.beginPath();
    x.moveTo(X - 44, 750);
    x.lineTo(X - 44, 674);
    x.arc(X, 674, 44, Math.PI, TAU);
    x.lineTo(X + 44, 750);
    x.fill();
    /* panela de ferro com tampa de madeira */
    x.fillStyle = lin(x, X - 72, 0, X + 72, 0, [
      [0, '#1d1a1e'],
      [0.35, '#5a555c'],
      [1, '#171418'],
    ]);
    x.beginPath();
    x.moveTo(X - 62, 516);
    x.quadraticCurveTo(X - 76, 556, X - 56, 572);
    x.lineTo(X + 56, 572);
    x.quadraticCurveTo(X + 76, 556, X + 62, 516);
    x.fill();
    x.fillRect(X - 82, 546, 164, 10);
    plank(x, X - 68, 500, 136, 18, '#a97c4d');
    for (const a of [-34, 22]) plank(x, X + a, 484, 12, 18, '#7d5636');
  }
  /* lenha */
  for (let i = 0; i < 7; i++) {
    const X = 3132 + (i % 4) * 32 + (i > 3 ? 16 : 0),
      Y = 730 - (i > 3 ? 28 : 0);
    x.fillStyle = '#5a3827';
    x.beginPath();
    x.arc(X, Y, 16, 0, TAU);
    x.fill();
    x.fillStyle = '#d0a26c';
    x.beginPath();
    x.arc(X, Y, 12, 0, TAU);
    x.fill();
    x.strokeStyle = '#94683f';
    x.lineWidth = 1.4;
    x.beginPath();
    x.arc(X, Y, 6, 0, TAU);
    x.stroke();
  }
}

function pantry(x: Ctx) {
  shadowUnder(x, 3420, 320);
  /* fardos de arroz */
  for (const [X, Y] of [
    [3420, 690],
    [3524, 690],
    [3472, 602],
  ] as const) {
    x.fillStyle = '#d3b06c';
    x.beginPath();
    x.ellipse(X, Y, 54, 48, 0, 0, TAU);
    x.fill();
    x.strokeStyle = 'rgba(120,80,30,.45)';
    x.lineWidth = 1.6;
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU;
      x.beginPath();
      x.moveTo(X + cos(a) * 12, Y + sin(a) * 11);
      x.lineTo(X + cos(a) * 52, Y + sin(a) * 46);
      x.stroke();
    }
    x.strokeStyle = '#8f6a30';
    x.lineWidth = 6;
    x.beginPath();
    x.ellipse(X, Y, 30, 27, 0, 0, TAU);
    x.stroke();
  }
  /* pote d'água com concha */
  jar(x, 3312, 744, 124, 150, '#7a5240', '#33201a');
  plank(x, 3268, 586, 88, 10, '#a97c4d');
  x.strokeStyle = '#c69a62';
  x.lineWidth = 6;
  x.beginPath();
  x.moveTo(3300, 584);
  x.lineTo(3366, 548);
  x.stroke();
  /* peneira e chapéu de palha na parede */
  for (const [X, Y, r] of [
    [3300, 330, 58],
    [3452, 360, 72],
  ] as const) {
    x.fillStyle = '#cda661';
    x.beginPath();
    x.arc(X, Y, r, 0, TAU);
    x.fill();
    x.strokeStyle = 'rgba(110,70,26,.55)';
    x.lineWidth = 2;
    for (let k = r; k > 4; k -= 9) {
      x.beginPath();
      x.arc(X, Y, k, 0, TAU);
      x.stroke();
    }
  }
}

function floors(x: Ctx) {
  /* tatames em perspectiva */
  x.fillStyle = lin(x, 0, BASE, 0, 1000, [
    [0, '#a89f62'],
    [1, '#cfc588'],
  ]);
  x.fillRect(0, BASE, DOOR, 260);
  x.lineWidth = 1;
  for (let i = 0; i < 74; i++) {
    x.strokeStyle = i % 2 ? 'rgba(90,84,36,.22)' : 'rgba(255,250,200,.2)';
    const y = BASE + 260 * (i / 74) ** 1.15;
    x.beginPath();
    x.moveTo(0, y);
    x.lineTo(DOOR, y);
    x.stroke();
  }
  x.fillStyle = '#2f3f35';
  x.fillRect(0, 832, DOOR, 8);
  for (let i = 0; i < 6; i++) {
    const a = 150 + i * 330,
      f = (y: number) => 900 + (a - 900) * lerp(1, 1.16, (y - BASE) / 260);
    for (const [y0, y1, o] of [
      [BASE, 832, 0],
      [840, 1000, 165],
    ] as const) {
      x.beginPath();
      x.moveTo(f(y0) + o, y0);
      x.lineTo(f(y0) + o + 9, y0);
      x.lineTo(f(y1) + o + 11, y1);
      x.lineTo(f(y1) + o, y1);
      x.fill();
    }
  }
  /* tábuas da cozinha */
  for (let i = 0, y = BASE; y < 1000; i++) {
    const h = 24 + i * 6;
    plank(x, DOOR, y, HOUSE_W - DOOR, h, i % 2 ? '#7a5338' : '#6b472f', i + 3);
    x.fillStyle = 'rgba(20,8,4,.45)';
    for (let k = 0; k < 5; k++) x.fillRect(DOOR + ((k * 390 + i * 170) % 1790), y, 2.5, h);
    y += h;
  }
  /* encontro da parede com o chão */
  x.fillStyle = lin(x, 0, BASE, 0, BASE + 50, [
    [0, 'rgba(30,12,10,.45)'],
    [1, 'rgba(30,12,10,0)'],
  ]);
  x.fillRect(0, BASE, HOUSE_W, 50);
}

function build(k: number): HTMLCanvasElement {
  const c = mk(HOUSE_W * k, 1000 * k),
    x = ctxOf(c);
  x.scale(k, k);
  plaster(x, 0, DOOR, '#ecd9b4', '#cfb288');
  plaster(x, DOOR, HOUSE_W - DOOR, '#cda877', '#9c7750');
  floors(x);
  alcove(x);
  garden(x);
  shoji(x, 430, 210);
  shoji(x, 1020, 210);
  plank(x, 430, 704, 800, 40, '#6b452c');
  chest(x);
  fusuma(x);
  /* lambri da cozinha */
  for (let i = 0; i < 30; i++) plank(x, DOOR + 30 + i * 60, 540, 59, 200, i % 2 ? '#5a3a28' : '#64422d', i);
  plank(x, DOOR, 528, HOUSE_W - DOOR, 16, '#7a5339');
  shelves(x);
  worktop(x);
  stove(x);
  pantry(x);
  /* bandeira entalhada (ranma), vigas e pilares */
  plank(x, 0, 60, HOUSE_W, 112, '#6b472f');
  for (let i = 0; i < 15; i++) {
    const X = 40 + i * 240;
    x.fillStyle = '#2b1710';
    x.fillRect(X, 76, 204, 78);
    x.strokeStyle = '#8f6442';
    x.lineWidth = 5;
    for (let j = 0; j < 4; j++) {
      x.beginPath();
      x.arc(X + 26 + j * 51, 154, 40, Math.PI, TAU);
      x.stroke();
      x.beginPath();
      x.arc(X + 26 + j * 51, 154, 22, Math.PI, TAU);
      x.stroke();
    }
  }
  plank(x, 0, 166, HOUSE_W, 26, '#4d3022');
  plank(x, 0, 0, HOUSE_W, 64, '#3b2419');
  for (const X of [0, 410, 1226, 1540, 2276, 2656, 3180, 3560])
    plank(x, X, 60, X ? 28 : 60, BASE - 56, '#57382a', X);
  plank(x, DOOR - 26, 0, 46, BASE + 14, '#4a2d1f');
  /* penumbra do teto */
  x.fillStyle = lin(x, 0, 0, 0, 420, [
    [0, 'rgba(22,8,12,.62)'],
    [1, 'rgba(22,8,12,0)'],
  ]);
  x.fillRect(0, 0, HOUSE_W, 420);
  return c;
}

let cache: HTMLCanvasElement | undefined,
  cacheK = 0;
/** o cenário parado é pintado uma vez por tamanho de tela */
export function house(k: number): HTMLCanvasElement {
  if (!cache || cacheK !== k) {
    cache = build(k);
    cacheK = k;
  }
  return cache;
}

/** o que passa na frente das pessoas: cortina noren, chaleira e braseiro irori */
export function houseFront(x: Ctx, t: number) {
  for (let i = 0; i < 3; i++) {
    const X = DOOR + 24 + i * 78,
      s = sin(t * 0.9 + i * 0.7) * 7;
    x.fillStyle = lin(x, 0, 190, 0, 372, [
      [0, '#1f2f58'],
      [1, '#35508a'],
    ]);
    x.beginPath();
    x.moveTo(X, 188);
    x.lineTo(X + 75, 188);
    x.quadraticCurveTo(X + 75 + s * 0.3, 290, X + 73 + s, 370);
    x.lineTo(X + 2 + s, 372);
    x.quadraticCurveTo(X + s * 0.3, 290, X, 188);
    x.fill();
    flower(x, X + 38 + s * 0.5, 290, 24, 0.3, '#f6efe0', '#dcd2bc');
  }
  plank(x, DOOR + 14, 180, 256, 11, '#8f6442');
  const { x: X, y: Y } = HEARTH;
  plank(x, X - 170, Y - 26, 340, 80, '#4a2d1f');
  x.fillStyle = '#b5aba4';
  x.fillRect(X - 146, Y - 12, 292, 60);
  const q = x.createRadialGradient(X, Y + 8, 2, X, Y + 8, 90);
  q.addColorStop(0, `rgba(255,150,50,${0.85 + 0.15 * sin(t * 7)})`);
  q.addColorStop(1, 'rgba(255,90,30,0)');
  x.fillStyle = q;
  x.fillRect(X - 146, Y - 12, 292, 60);
  x.fillStyle = '#2b1a18';
  for (let i = 0; i < 6; i++) {
    x.beginPath();
    x.ellipse(X - 34 + i * 14, Y + 10 + (i % 2) * 7, 13, 7, i, 0, TAU);
    x.fill();
  }
}

/** fogo do fogão, vapor das panelas e pétalas no jardim */
export function houseLife(x: Ctx, t: number) {
  for (const X of FIRES) {
    for (let i = 0; i < 6; i++) {
      const h = (34 + hash(i, X) * 26) * (0.8 + 0.25 * sin(t * (8 + i) + i * 2)),
        a = X - 26 + i * 10;
      x.fillStyle = ['rgba(232,70,26,.85)', 'rgba(255,150,40,.85)', 'rgba(255,226,120,.85)'][i % 3]!;
      x.beginPath();
      x.moveTo(a - 11, 748);
      x.quadraticCurveTo(a - 9, 748 - h * 0.6, a + sin(t * 6 + i) * 6, 748 - h);
      x.quadraticCurveTo(a + 11, 748 - h * 0.5, a + 11, 748);
      x.fill();
    }
    x.save();
    x.globalCompositeOperation = 'screen';
    const q = x.createRadialGradient(X, 740, 10, X, 760, 210);
    q.addColorStop(0, `rgba(255,130,50,${0.42 + 0.07 * sin(t * 9 + X)})`);
    q.addColorStop(1, 'rgba(255,90,30,0)');
    x.fillStyle = q;
    x.fillRect(X - 210, 560, 420, 420);
    x.restore();
    for (let i = 0; i < 7; i++) {
      const u = (t * 0.16 + i / 7) % 1,
        px = X + sin(u * 5 + i * 2 + t * 0.4) * 24,
        py = 496 - u * 270,
        r = 18 + u * 50,
        s = x.createRadialGradient(px, py, 0, px, py, r);
      s.addColorStop(0, `rgba(255,250,242,${0.34 * sin(u * 3.14)})`);
      s.addColorStop(1, 'rgba(255,250,242,0)');
      x.fillStyle = s;
      x.fillRect(px - r, py - r, r * 2, r * 2);
    }
  }
  const G = GARDEN;
  x.save();
  x.beginPath();
  x.rect(G.x, G.y, G.w, G.h - 6);
  x.clip();
  for (let i = 0; i < 26; i++) {
    const u = (t * (0.07 + hash(i, 1) * 0.05) + hash(i, 2)) % 1;
    x.fillStyle = i % 2 ? '#ffe2ea' : '#f7a9c1';
    x.beginPath();
    x.ellipse(
      G.x - 40 + ((hash(i, 3) * 460 + u * 150) % 460),
      G.y + u * 500,
      6,
      3 + 2 * sin(t * 2 + i),
      t + i,
      0,
      TAU,
    );
    x.fill();
  }
  x.restore();
}

/** sol da manhã que entra pelo jardim e pela janela da cozinha */
export function houseLight(x: Ctx, t: number) {
  x.save();
  x.globalCompositeOperation = 'screen';
  for (const [a, w, y, r, v] of [
    [GARDEN.x, GARDEN.w, 200, 250, 0.36],
    [2334, 292, 250, 170, 0.24],
  ] as const) {
    x.fillStyle = lin(x, 0, y, 0, 1000, [
      [0, `rgba(255,232,186,${v * (0.9 + 0.1 * sin(t * 0.6))})`],
      [1, 'rgba(255,206,150,.05)'],
    ]);
    x.beginPath();
    x.moveTo(a, y);
    x.lineTo(a + w, y);
    x.lineTo(a + w + r, 1000);
    x.lineTo(a + r - 40, 1000);
    x.fill();
  }
  x.restore();
}

/** futon: a cama no chão. up vai de 0 (coberta estendida) a 1 (coberta dobrada para o pé) */
export function futonBase(x: Ctx, X: number, Y: number) {
  x.fillStyle = 'rgba(40,20,10,.3)';
  x.beginPath();
  x.ellipse(X + 190, Y + 34, 270, 26, 0, 0, TAU);
  x.fill();
  x.fillStyle = '#e8dcc8';
  x.beginPath();
  x.roundRect(X - 60, Y - 30, 500, 62, 20);
  x.fill();
  x.fillStyle = '#fffaf0';
  x.beginPath();
  x.roundRect(X - 60, Y - 42, 500, 58, 20);
  x.fill();
  x.fillStyle = '#c7d3da';
  x.beginPath();
  x.roundRect(X - 50, Y - 66, 116, 46, 20);
  x.fill();
}
export function quilt(x: Ctx, X: number, Y: number, up: number, breath: number) {
  const L = X + lerp(58, 270, up),
    T = Y - lerp(98, 74, up) - breath;
  x.beginPath();
  x.moveTo(L, Y + 26);
  x.quadraticCurveTo(L - 14, T + 30, L + 16, T + 6);
  x.bezierCurveTo(L + 60, T - 14, X + 360, T + 4, X + 430, T + 34);
  x.quadraticCurveTo(X + 458, Y, X + 444, Y + 30);
  x.closePath();
  x.fillStyle = lin(x, 0, T, 0, Y + 30, [
    [0, '#5a78b0'],
    [1, '#2c4170'],
  ]);
  x.fill();
  x.save();
  x.clip();
  for (let i = 0; i < 8; i++) flower(x, X + 80 + i * 52, Y - 38 + (i % 2) * 38, 15, i, '#fff4f6', '#f2a9c0');
  x.strokeStyle = '#f6efe0';
  x.lineWidth = 30;
  x.beginPath();
  x.moveTo(L - 4, Y + 30);
  x.quadraticCurveTo(L - 16, T + 30, L + 14, T);
  x.stroke();
  x.restore();
}
