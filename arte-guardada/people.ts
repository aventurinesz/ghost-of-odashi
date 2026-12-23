import { FACE } from './goddess';
import { P2, both, flower, lin, ribbon } from './shapes';
import { TAU, abs, cos, lerp, max, sin, type Ctx, type Pt } from './util';

/* PERSONAGENS: Odashi, Atsu e a mãe. As cores e medidas de cada um ficam em LOOKS. */
export type Who = 'odashi' | 'atsu' | 'mother';

interface Look {
  /** distância da cabeça aos pés: quanto maior, mais alta a pessoa */
  feet: number;
  shoulder: number;
  hair: [string, string, string];
  iris: [string, string];
  robe: [string, string];
  trim: string;
  obi: [string, string];
  eyeScale: number;
}

const LOOKS: Record<Who, Look> = {
  odashi: {
    feet: 410,
    shoulder: 50,
    hair: ['#14131f', '#2b2a40', '#55587a'],
    iris: ['#2a1a16', '#8a5a3a'],
    robe: ['#2c4170', '#4a68a0'],
    trim: '#e9e2d0',
    obi: ['#7d2733', '#b04450'],
    eyeScale: 1.12,
  },
  atsu: {
    feet: 396,
    shoulder: 47,
    hair: ['#5a2f1c', '#8a5030', '#c98a58'],
    iris: ['#4a2412', '#c07a3c'],
    robe: ['#b83a4c', '#e2707a'],
    trim: '#fff0dc',
    obi: ['#b98a34', '#ecc873'],
    eyeScale: 1.18,
  },
  mother: {
    feet: 590,
    shoulder: 54,
    hair: ['#2a1a1a', '#4a3029', '#7d5a4a'],
    iris: ['#3a2018', '#94643f'],
    robe: ['#4d6b58', '#7d9b80'],
    trim: '#f3e6d2',
    obi: ['#6d3a52', '#9a5a74'],
    eyeScale: 1.02,
  },
};

/** unidades do desenho para unidades da casa (1000 = altura da tela) */
export const BODY = 0.72;

const DOME = 'M-55,24C-68,-12 -65,-50 -44,-73C-22,-95 22,-95 44,-73C65,-50 68,-12 55,24';
const FRINGE: Record<Who, Path2D> = {
  /* pontas soltas */
  odashi: P2(
    DOME + 'L49,-8L45,14L37,-18L29,-3L19,-24L8,-2L-2,-26L-13,-3L-20,-22L-31,-2L-37,-20L-45,14L-49,-8Z',
  ),
  /* franja reta e macia */
  atsu: P2(
    DOME + 'C51,6 49,-10 44,-19Q34,-3 22,-11Q12,-2 2,-12Q-9,-2 -20,-11Q-33,-3 -44,-19C-49,-10 -51,6 -55,24Z',
  ),
  /* repartido ao meio e preso */
  mother: P2(DOME + 'C52,2 44,-24 20,-44Q8,-54 1,-62Q-6,-52 -19,-42C-44,-22 -52,2 -55,24Z'),
};
const HEAD_BACK = P2(DOME + 'C50,58 26,72 0,72C-26,72 -50,58 -55,24Z');

export interface PersonPose {
  t: number;
  /** para onde olha: -1 esquerda, 0 frente, 1 direita */
  dir?: number;
  /** passos dados; stride é o tamanho da passada, 0 a 1 */
  step?: number;
  stride?: number;
  /** 0 = de pé, 1 = ajoelhado */
  kneel?: number;
  eyes?: number;
  /** abertura da boca, 0 a 1 */
  mouth?: number;
  /** de costas para nós */
  back?: boolean;
  /** falso = braços debaixo da coberta */
  arms?: boolean;
}

/** quanto a cabeça desce sobre os ombros */
const NECK = 13;

function eye(x: Ctx, o: number, look: number, L: Look, who: Who) {
  x.save();
  x.translate(21.5, 11);
  x.scale(L.eyeScale, L.eyeScale);
  const top = lerp(4.5, who === 'mother' ? -8 : -9.8, o),
    bot = lerp(5, 7.5, o);
  if (o > 0.05) {
    x.save();
    x.beginPath();
    x.moveTo(-12, 2.5);
    x.bezierCurveTo(-8, top, 5, top - 1.5, 12.5, 0);
    x.bezierCurveTo(10, bot, -6, bot + 1.5, -12, 2.5);
    x.fillStyle = '#fffafa';
    x.fill();
    x.clip();
    x.fillStyle = lin(x, 0, -9, 0, 9, [
      [0, L.iris[0]],
      [1, L.iris[1]],
    ]);
    x.beginPath();
    x.ellipse(look, -0.6, 7, 8.4, 0, 0, TAU);
    x.fill();
    x.fillStyle = '#1a0d0c';
    x.beginPath();
    x.ellipse(look, -0.8, 2.8, 3.9, 0, 0, TAU);
    x.fill();
    x.fillStyle = '#fff';
    x.beginPath();
    x.ellipse(look - 2.6, -3.6, 2.1, 2.6, 0, 0, TAU);
    x.fill();
    x.beginPath();
    x.arc(look + 2.8, 3.4, 1.1, 0, TAU);
    x.fill();
    x.restore();
  }
  x.fillStyle = L.hair[0];
  x.beginPath();
  x.moveTo(-12.5, 3);
  x.bezierCurveTo(-8, top - 0.6, 5, top - 2.8, 13, -1);
  if (who !== 'odashi') x.lineTo(16.5, -3);
  x.lineTo(12.5, 1);
  x.bezierCurveTo(5, top + 1.4, -7, top + 1.9, -12.5, 3);
  x.fill();
  /* sobrancelha */
  x.strokeStyle = L.hair[1];
  x.lineCap = 'round';
  x.lineWidth = who === 'odashi' ? 2.8 : 1.7;
  x.beginPath();
  x.moveTo(-10, -15.5);
  x.quadraticCurveTo(3, who === 'odashi' ? -19 : -21, 13, -16.5);
  x.stroke();
  x.restore();
}

function hairBehind(x: Ctx, who: Who, t: number, d: number, L: Look) {
  const shade = lin(x, 0, -90, 0, 190, [
    [0, L.hair[1]],
    [0.4, L.hair[0]],
    [1, L.hair[1]],
  ]);
  const lock = (sp: Pt[], w: number, end = 0.3) =>
    ribbon(x, sp, (u) => w * sin(0.5 + u * 2.3) * (1 - u * (1 - end)) + 0.5, shade, L.hair[0], 0.8);
  if (who === 'odashi') {
    /* rabo de cavalo alto, amarrado com um cordão vermelho */
    for (let i = 0; i < 4; i++) {
      const sp: Pt[] = [];
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        sp.push([
          -d * 9 + (d > 0 ? -1 : 1) * u * (38 + i * 10) + sin(t * 1.6 - u * 3 + i) * 4 * u,
          -88 - sin(u * 2.4) * (30 - i * 5) + u * u * (30 + i * 12),
        ]);
      }
      lock(sp, 20);
    }
  } else if (who === 'atsu') {
    x.beginPath();
    x.moveTo(-54, -20);
    const s = sin(t * 1.2) * 3;
    x.bezierCurveTo(-72, 50, -66 + s, 120, -58 + s, 176);
    x.quadraticCurveTo(-40 + s, 190, -20 + s, 180);
    x.quadraticCurveTo(0 + s, 194, 22 + s, 180);
    x.quadraticCurveTo(42 + s, 190, 58 + s, 176);
    x.bezierCurveTo(66 + s, 120, 72, 50, 54, -20);
    x.fillStyle = shade;
    x.fill();
  } else {
    /* coque com palito de ouro */
    x.fillStyle = L.hair[0];
    x.beginPath();
    x.ellipse(-d * 12, -94, 34, 25, 0, 0, TAU);
    x.fill();
    x.strokeStyle = L.hair[2];
    x.lineWidth = 1.4;
    for (const r of [0.45, 0.75]) {
      x.beginPath();
      x.ellipse(-d * 12, -94, 34 * r, 25 * r, 0, 3.4, 5.9);
      x.stroke();
    }
    x.strokeStyle = '#dfb35c';
    x.lineWidth = 3.4;
    x.beginPath();
    x.moveTo(-d * 12 - 42, -84);
    x.lineTo(-d * 12 + 42, -106);
    x.stroke();
    x.fillStyle = '#c4303f';
    x.beginPath();
    x.arc(-d * 12 + 43, -106, 6, 0, TAU);
    x.fill();
  }
  x.fillStyle = L.hair[0];
  x.fill(HEAD_BACK);
}

/** Desenha a pessoa com os pés no ponto (0, 0). */
export function person(x: Ctx, who: Who, o: PersonPose) {
  const { t, dir = 0, step = 0, stride = 0, kneel = 0, eyes = 1, mouth = 0, back = false, arms = true } = o,
    L = LOOKS[who],
    adult = who === 'mother',
    waist = lerp(84, L.feet, adult ? 0.36 : 0.4),
    F = lerp(L.feet, waist + 74, kneel),
    hem = F - 20 * (1 - kneel),
    SH = L.shoulder,
    ph = step * Math.PI,
    breath = sin(t * 1.7) * 1.2,
    bob = -abs(sin(ph)) * 5 * stride;
  x.save();
  x.translate(0, -F + bob);
  x.lineJoin = 'round';
  x.lineCap = 'round';
  const line = 'rgba(38,20,34,.55)';

  if (!back) {
    x.save();
    x.translate(0, breath + NECK);
    hairBehind(x, who, t, dir, L);
    x.restore();
  }

  /* pés com meias tabi */
  if (kneel < 0.6)
    for (const s of [-1, 1]) {
      const a = ph + (s > 0 ? Math.PI : 0),
        fx = s * 17 + cos(a) * 20 * stride * (dir || 1),
        fy = F - 7 - max(0, sin(a)) * 13 * stride - bob;
      x.fillStyle = '#e8c4b4';
      x.fillRect(fx - 7, fy - 26, 14, 24);
      x.fillStyle = '#faf6ee';
      x.beginPath();
      x.ellipse(fx + dir * 5, fy, 17, 8, 0, 0, TAU);
      x.fill();
      x.strokeStyle = line;
      x.lineWidth = 1;
      x.stroke();
    }

  /* parte de baixo da roupa */
  const swing = cos(ph) * 9 * stride,
    hw = lerp(who === 'odashi' ? 66 : adult ? 58 : 54, 92, kneel);
  const skirt = () => {
    x.beginPath();
    x.moveTo(-SH + 6, waist);
    x.bezierCurveTo(-SH - 6 - kneel * 34, lerp(waist, hem, 0.4), -hw - swing, hem - 50, -hw - swing, hem);
    x.quadraticCurveTo(0, hem + 14, hw - swing, hem);
    x.bezierCurveTo(hw - swing, hem - 50, SH + 6 + kneel * 34, lerp(waist, hem, 0.4), SH - 6, waist);
    x.closePath();
  };
  skirt();
  const low: [string, string] = who === 'odashi' ? ['#4a4654', '#77717f'] : L.robe;
  x.fillStyle = lin(x, -hw, 0, hw, 0, [
    [0, low[0]],
    [0.45, low[1]],
    [1, low[0]],
  ]);
  x.fill();
  x.save();
  x.clip();
  if (who === 'odashi') {
    /* hakama: calça larga de pregas */
    x.strokeStyle = 'rgba(24,20,34,.5)';
    x.lineWidth = 2;
    for (let i = -3; i <= 3; i++) {
      x.beginPath();
      x.moveTo(i * 9, waist);
      x.quadraticCurveTo(i * 13, lerp(waist, hem, 0.5), i * 19 - swing, hem + 14);
      x.stroke();
    }
    x.fillStyle = 'rgba(20,16,30,.35)';
    x.beginPath();
    x.moveTo(0, lerp(waist, hem, 0.35));
    x.lineTo(-7 - swing, hem + 14);
    x.lineTo(9 - swing, hem + 14);
    x.fill();
  } else {
    if (who === 'atsu') {
      for (const [a, b, r] of [
        [-32, 0.62, 12],
        [22, 0.45, 10],
        [34, 0.82, 13],
        [-6, 0.86, 10],
        [-22, 0.28, 7],
      ] as const)
        flower(x, a - swing * b, lerp(waist, hem, b), r, a);
    } else {
      /* estampa miúda de ondas */
      x.strokeStyle = 'rgba(243,230,210,.3)';
      x.lineWidth = 1.4;
      for (let j = 0; j < 14; j++)
        for (let i = -4; i <= 4; i++) {
          x.beginPath();
          x.arc(i * 24 + (j % 2) * 12, waist + j * 24, 9, Math.PI, TAU);
          x.stroke();
        }
    }
    /* abertura cruzada do quimono */
    if (!back) {
      x.strokeStyle = L.trim;
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(16, waist);
      x.quadraticCurveTo(22, lerp(waist, hem, 0.5), 6 - swing, hem + 14);
      x.stroke();
    }
    x.strokeStyle = who === 'atsu' ? '#ecc873' : '#6d3a52';
    x.lineWidth = 11;
    x.beginPath();
    x.moveTo(-hw - 10 - swing, hem);
    x.quadraticCurveTo(0, hem + 15, hw + 10 - swing, hem);
    x.stroke();
  }
  x.restore();
  skirt();
  x.strokeStyle = line;
  x.lineWidth = 1.3;
  x.stroke();
  if (adult && !back) {
    /* avental de linho */
    x.beginPath();
    x.moveTo(-32, waist + 12);
    x.lineTo(32, waist + 12);
    x.quadraticCurveTo(44, lerp(waist, hem, 0.5), 40 - swing, lerp(waist, hem, 0.76));
    x.quadraticCurveTo(0, lerp(waist, hem, 0.8), -40 - swing, lerp(waist, hem, 0.76));
    x.quadraticCurveTo(-44, lerp(waist, hem, 0.5), -32, waist + 12);
    x.fillStyle = '#f2ebdf';
    x.fill();
    x.stroke();
  }

  x.translate(0, breath);
  /* tronco */
  x.beginPath();
  x.moveTo(-18, 78);
  x.quadraticCurveTo(-SH + 2, 82, -SH - 2, 104);
  x.lineTo(-SH + 5, waist + 6);
  x.lineTo(SH - 5, waist + 6);
  x.lineTo(SH + 2, 104);
  x.quadraticCurveTo(SH - 2, 82, 18, 78);
  x.closePath();
  x.fillStyle = lin(x, -SH, 0, SH, 0, [
    [0, L.robe[0]],
    [0.5, L.robe[1]],
    [1, L.robe[0]],
  ]);
  x.fill();
  x.stroke();

  /* pescoço e golas cruzadas */
  if (!back) {
    x.fillStyle = '#f6d3c4';
    x.beginPath();
    x.moveTo(-14, 52);
    x.lineTo(14, 52);
    x.lineTo(20, 84);
    x.lineTo(0, 118);
    x.lineTo(-20, 84);
    x.fill();
    for (const s of [1, -1])
      for (const [w, c] of [
        [17, L.trim],
        [8, who === 'mother' ? '#c98f9f' : '#ffffff'],
      ] as const) {
        x.strokeStyle = c;
        x.lineWidth = w;
        x.lineCap = 'butt';
        x.beginPath();
        x.moveTo(s * 20, 74);
        x.quadraticCurveTo(s * 18, 108, -s * 20, waist - 14);
        x.stroke();
      }
  } else {
    x.fillStyle = '#f6d3c4';
    x.fillRect(-13, 56, 26, 28);
  }

  /* faixa obi */
  x.lineCap = 'round';
  const oh = adult ? 30 : 19;
  x.beginPath();
  x.moveTo(-SH + 3, waist - oh);
  x.quadraticCurveTo(0, waist - oh + 7, SH - 3, waist - oh);
  x.lineTo(SH - 2, waist + 14);
  x.quadraticCurveTo(0, waist + 22, -SH + 2, waist + 14);
  x.closePath();
  x.fillStyle = lin(x, -SH, 0, SH, 0, [
    [0, L.obi[0]],
    [0.5, L.obi[1]],
    [1, L.obi[0]],
  ]);
  x.fill();
  x.strokeStyle = line;
  x.lineWidth = 1.2;
  x.stroke();
  x.strokeStyle = who === 'atsu' ? '#c4303f' : '#e6c27a';
  x.lineWidth = 3.4;
  x.beginPath();
  x.moveTo(-SH + 3, waist - 3);
  x.quadraticCurveTo(0, waist + 4, SH - 3, waist - 3);
  x.stroke();
  if (back) {
    /* laço nas costas */
    x.fillStyle = L.obi[1];
    x.strokeStyle = line;
    x.beginPath();
    x.roundRect(-28, waist - 44, 56, 58, 9);
    x.fill();
    x.stroke();
  }

  /* braços: mangas largas que balançam com o passo */
  if (arms)
    both(x, (s) => {
      const arm = (waist + (adult ? 22 : 12) - 92) * (back ? 0.7 : 1);
      x.save();
      x.translate(SH - 10, 92);
      x.rotate(-0.1 - cos(ph) * 0.3 * stride * s + (back ? -0.1 + sin(t * 3 + s) * 0.05 : kneel * 0.4));
      x.fillStyle = '#ffe4d8';
      x.beginPath();
      x.ellipse(17, arm + 5, 9, 12, 0, 0, TAU);
      x.fill();
      x.strokeStyle = 'rgba(150,80,80,.6)';
      x.lineWidth = 1;
      x.stroke();
      x.beginPath();
      x.moveTo(-12, -5);
      x.bezierCurveTo(8, -12, 20, 8, 25, 34);
      x.lineTo(36, arm - 5);
      x.quadraticCurveTo(39, arm + 28, 26, arm + 34);
      x.quadraticCurveTo(4, arm + 38, 0, arm + 18);
      x.lineTo(-8, 40);
      x.closePath();
      x.fillStyle = lin(x, -10, 0, 36, 40, [
        [0, L.robe[0]],
        [0.55, L.robe[1]],
        [1, L.robe[0]],
      ]);
      x.fill();
      x.strokeStyle = line;
      x.lineWidth = 1.3;
      x.stroke();
      if (who === 'atsu') flower(x, 19, arm + 10, 9, 1);
      if (who === 'odashi') {
        x.strokeStyle = 'rgba(233,226,208,.75)';
        x.lineWidth = 2.4;
        x.beginPath();
        x.moveTo(34, arm + 18);
        x.quadraticCurveTo(18, arm + 26, 3, arm + 14);
        x.stroke();
      }
      x.restore();
    });

  x.translate(0, NECK);
  if (back) {
    hairBehind(x, who, t, 0, L);
    x.strokeStyle = L.hair[2];
    x.globalAlpha *= 0.5;
    x.lineWidth = 1.4;
    for (let i = -4; i <= 4; i++) {
      x.beginPath();
      x.moveTo(i * 11, 58 - abs(i) * 5);
      x.quadraticCurveTo(i * 13, -20, i * 4, -78);
      x.stroke();
    }
    x.restore();
    return;
  }

  /* cabeça; o rosto desliza para o lado do olhar */
  const d = dir * 8;
  x.fillStyle = '#ffeae0';
  x.fill(FACE);
  x.save();
  x.clip(FACE);
  x.fillStyle = 'rgba(214,120,120,.26)';
  x.fillRect(-60, -80, 120, 74);
  both(x, () => {
    const q = x.createRadialGradient(29, 29, 0, 29, 29, 15);
    q.addColorStop(0, 'rgba(246,112,112,.36)');
    q.addColorStop(1, 'rgba(246,112,112,0)');
    x.fillStyle = q;
    x.fillRect(12, 12, 36, 36);
  });
  x.translate(d, 0);
  both(x, (s) => {
    x.save();
    x.translate(21.5, 0);
    x.scale(1 - 0.14 * max(0, s * dir), 1);
    x.translate(-21.5, 0);
    eye(x, eyes, dir * 2 * s, L, who);
    x.restore();
  });
  x.strokeStyle = 'rgba(180,96,92,.85)';
  x.lineWidth = 1;
  x.beginPath();
  x.moveTo(-1 + dir * 2, 29);
  x.quadraticCurveTo(1.8 + dir * 2, 31.5, 2.6 + dir * 2, 29.6);
  x.stroke();
  if (mouth > 0.08) {
    x.fillStyle = '#a83a48';
    x.beginPath();
    x.ellipse(0, 46, 6.5, 1 + mouth * 5.5, 0, 0, TAU);
    x.fill();
  } else {
    x.strokeStyle = adult ? '#b8384c' : '#a85058';
    x.lineWidth = adult ? 2.4 : 1.8;
    x.beginPath();
    x.moveTo(-7, 44.5);
    x.quadraticCurveTo(0, 49, 7, 44.5);
    x.stroke();
  }
  x.restore();
  x.strokeStyle = '#b06a62';
  x.lineWidth = 0.9;
  x.stroke(FACE);

  /* cabelo da frente */
  if (who === 'atsu')
    both(x, (s) => {
      const sp: Pt[] = [];
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        sp.push([50 + sin(u * 3) * 6 + sin(t * 1.3 + s - u * 3) * 3 * u, -22 + u * 138]);
      }
      ribbon(x, sp, (u) => 17 * (1 - u * 0.55), L.hair[1], L.hair[0], 0.8);
    });
  x.save();
  x.translate(d * 0.25, 0);
  x.fillStyle = lin(x, 0, -92, 0, 24, [
    [0, L.hair[0]],
    [0.5, L.hair[1]],
    [1, L.hair[0]],
  ]);
  const fringe = FRINGE[who];
  x.fill(fringe);
  x.save();
  x.clip(fringe);
  x.strokeStyle = L.hair[2];
  x.globalAlpha *= 0.55;
  x.lineWidth = 5;
  x.beginPath();
  x.ellipse(0, -14, 46, 46, 0, 3.75, 5.67);
  x.stroke();
  x.lineWidth = 1;
  for (let i = -8; i <= 8; i++) {
    x.beginPath();
    x.moveTo(i * 2, -92);
    x.quadraticCurveTo(i * 7, -64, i * 6.6, -8);
    x.stroke();
  }
  x.restore();
  x.strokeStyle = L.hair[0];
  x.lineWidth = 1.2;
  x.stroke(fringe);
  if (who === 'odashi') {
    x.strokeStyle = '#c4303f';
    x.lineWidth = 6;
    x.beginPath();
    x.moveTo(-10 - d * 1.3, -90);
    x.lineTo(10 - d * 1.3, -91);
    x.stroke();
  } else if (who === 'atsu') {
    /* laço vermelho */
    x.translate(40, -66);
    x.rotate(0.55);
    x.fillStyle = '#d8404e';
    x.strokeStyle = '#8d1a2c';
    x.lineWidth = 1.2;
    both(x, () => {
      x.beginPath();
      x.moveTo(0, 0);
      x.bezierCurveTo(10, -20, 32, -18, 28, 0);
      x.bezierCurveTo(32, 16, 10, 16, 0, 0);
      x.fill();
      x.stroke();
    });
    x.beginPath();
    x.arc(0, 0, 6, 0, TAU);
    x.fill();
    x.stroke();
  }
  x.restore();
  x.restore();
}
