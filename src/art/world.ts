import {
  TAU,
  abs,
  cl,
  ctxOf,
  floor,
  hash,
  lerp,
  max,
  min,
  mix,
  mk,
  pow,
  sin,
  ss,
  type Ctx,
  type Pt,
} from './util';
import { CHW, GAP, PAD, SH, combo, crown, part, rowOf, rows, scr, scx, strips, treeM, trunk } from './forest';
import { ground, props } from './ground';

function makeCloud(seed: number) {
  const c = mk(512, 200),
    x = ctxOf(c);
  for (let i = 0; i < 46; i++) {
    const u = hash(seed, i),
      r = 18 + hash(seed, i + 99) * 46 * sin(u * 3.14),
      px = 40 + u * 432,
      py = 140 - hash(seed, i + 50) * 70 * sin(u * 3.14);
    const q = x.createRadialGradient(px, py - r * 0.2, 0, px, py, r);
    q.addColorStop(0, 'rgba(255,250,246,.55)');
    q.addColorStop(0.6, 'rgba(255,226,226,.25)');
    q.addColorStop(1, 'rgba(255,214,222,0)');
    x.fillStyle = q;
    x.fillRect(px - r, py - r, r * 2, r * 2);
  }
  return c;
}
const clouds = [1, 2, 3, 4].map(makeCloud);
export interface WorldView {
  /** câmera: lateral, avanço e altura */
  cx?: number;
  cz?: number;
  ch?: number;
  /** linha do horizonte, em px */
  hor?: number;
  t?: number;
  /** 0 = sonho, 1 = carmesim */
  dusk?: number;
  /** eclipse: 0 a 1 */
  ecl?: number;
  /** altura do sol sobre o horizonte */
  sunY?: number;
}
export function world(x: Ctx, w: number, h: number, o: WorldView) {
  const { cx = 0, cz = 0, ch = 8, hor = h * 0.45, t = 0, dusk = 0, ecl = 0, sunY = 0.2 } = o,
    f = h * 0.95;
  let q = x.createLinearGradient(0, 0, 0, hor + h * 0.02);
  const sky: [number, string, string][] = [
    [0, '#4f8fd6', '#12020a'],
    [0.4, '#9cc6ee', '#3a0613'],
    [0.75, '#fbd3d8', '#8d1420'],
    [1, '#fff0dc', '#e8452f'],
  ];
  sky.forEach(([p, a, b]) => q.addColorStop(p, mix(a, b, dusk)));
  x.fillStyle = q;
  x.fillRect(0, 0, w, h);
  const sx = w / 2,
    sy = hor - h * sunY,
    sr = h * 0.2;
  q = x.createRadialGradient(sx, sy, sr * 0.8, sx, sy, h * 0.85);
  q.addColorStop(0, mix('#fffaf0', '#ff4030', dusk, 0.85));
  q.addColorStop(0.35, mix('#ffe6dc', '#a01020', dusk, 0.35));
  q.addColorStop(1, mix('#ffe6dc', '#a01020', dusk, 0));
  x.fillStyle = q;
  x.fillRect(0, 0, w, h);
  x.fillStyle = mix('#fffdf6', '#ff7a50', dusk);
  x.beginPath();
  x.arc(sx, sy, sr, 0, TAU);
  x.fill();
  if (ecl > 0) {
    x.fillStyle = '#0d0206';
    x.beginPath();
    x.arc(sx + (1 - ecl) * sr * 2.1, sy - (1 - ecl) * sr * 0.6, sr * 0.97, 0, TAU);
    x.save();
    x.clip();
    x.beginPath();
    x.arc(sx, sy, sr * 1.01, 0, TAU);
    x.fill();
    x.restore();
  }
  x.globalAlpha = lerp(0.95, 0.28, dusk);
  for (let i = 0; i < 9; i++) {
    const s = (0.7 + hash(i, 4) * 1.1) * h * 0.75,
      px = (((hash(i, 1) * 1.6 + t * 0.0035 * (1 + hash(i, 2))) % 1.6) - 0.3) * max(w, h * 1.4) - s * 0.2,
      py = hor - h * (0.1 + hash(i, 3) * 0.38);
    x.drawImage(clouds[i % 4], px, py, s, s * 0.34);
  }
  x.globalAlpha = 1;
  for (let l = 0; l < 3; l++) {
    x.fillStyle = mix(['#c9c3e0', '#c4a9cb', '#d3a2bd'][l], ['#4a0a16', '#33060f', '#22040b'][l], dusk);
    x.beginPath();
    x.moveTo(0, hor + 4);
    for (let i = 0; i <= 90; i++) {
      const u = (((i / 90 - 0.5) * w) / h) * 1.4 + cx * 0.0008 * (l + 1),
        m =
          (0.055 + 0.032 * sin(u * 3.1 + l * 2.2) + 0.017 * sin(u * 7.7 + l * 5) + 0.006 * sin(u * 21 + l)) *
          (1.25 - l * 0.3),
        fu = l ? 0 : 0.17 * pow(max(0, 1 - abs(u + 0.62) / 0.5), 1.55);
      x.lineTo((i / 90) * w, hor - h * max(m, min(fu, 0.148 + 0.003 * sin(u * 70))));
    }
    x.lineTo(w, hor + 4);
    x.fill();
  }
  q = x.createLinearGradient(0, hor, 0, h);
  q.addColorStop(0, '#fde0de');
  q.addColorStop(0.12, '#f3aec2');
  q.addColorStop(1, '#b8557f');
  x.fillStyle = q;
  x.fillRect(0, hor, w, h - hor);
  const low = 1 - ss(4, 9, ch),
    haze = (a: number) => {
      if (a <= 0) return;
      const q = x.createLinearGradient(0, hor - h * 0.05, 0, hor + h * 0.13);
      q.addColorStop(0, 'rgba(255,238,226,0)');
      q.addColorStop(0.4, `rgba(255,238,226,${0.6 * a})`);
      q.addColorStop(1, 'rgba(255,238,226,0)');
      x.fillStyle = q;
      x.fillRect(0, hor - h * 0.05, w, h * 0.18);
    };
  ground(x, w, h, cx, cz, ch, hor, f);
  /* sombras longas: o sol está atrás das árvores */
  if (low > 0) {
    for (let k = floor((cz + 50) / 2.7); k * 2.7 > cz + 2; k--) {
      const z = k * 2.7 - cz,
        p = f / z,
        hw = w / 2 / p + 5;
      x.fillStyle = `rgba(70,26,66,${0.3 * low * (1 - ss(28, 50, z))})`;
      for (let i = floor((cx - hw) / CHW + 0.5); i <= floor((cx + hw) / CHW + 0.5); i++)
        for (const a of rows[rowOf(k, i)]) {
          let X = (i - 0.5) * CHW + a.x;
          if (abs(X) < GAP || abs(X - cx) > hw) continue;
          X = part(X, z);
          const z2 = max(2.4, z - 4.5),
            p2 = f / z2,
            X2 = X * 1.16,
            q = (X: number, p: number): Pt => [w / 2 + (X - cx) * p, hor + ch * p];
          x.beginPath();
          x.moveTo(...q(X - 0.24, p));
          x.lineTo(...q(X + 0.24, p));
          x.lineTo(...q(X2 + 0.5, p2));
          x.lineTo(...q(X2 - 0.5, p2));
          x.fill();
          const [ex, ey] = q(X, p);
          x.beginPath();
          x.ellipse(ex, ey, p * 1.1, p * 0.2, 0, 0, TAU);
          x.fill();
        }
    }
  }
  const Z = cl(f / 950, 0.3, 1.4); /* as trocas de nitidez acompanham o tamanho da tela */
  for (let k = floor((cz + 640) / 2.7); k * 2.7 > cz + 1.6; k--) {
    const z = k * 2.7 - cz,
      p = f / z,
      q = z / Z;
    /* muito longe as fileiras se sobrepõem: metade, depois três quartos, somem aos poucos */
    const al = (1 - ss(540, 640, z)) * (k % 2 ? 1 - ss(170, 215, q) : k % 4 ? 1 - ss(250, 300, q) : 1);
    if (al < 0.004) continue;
    /* névoa distribuída entre as fileiras, para nenhuma árvore mudar de cor de repente */
    if (low > 0 && z > 18 && z < 66) {
      x.globalAlpha = 1;
      haze(((low * 2.7) / 24) * pow(sin(((z - 18) / 48) * 3.1416), 2));
    }
    if (hor + (ch - 7) * p > h) continue;
    const near = ss(1.6, 2, z),
      e1 = ss(13, 21, z),
      e2 = ss(32, 44, q),
      hw = w / 2 / p + PAD,
      gy = hor + ch * p;
    for (let i = floor((cx - hw) / CHW + 0.5); i <= floor((cx + hw) / CHW + 0.5); i++) {
      const R = rowOf(k, i),
        x0 = (i - 0.5) * CHW;
      if (e2 < 1)
        for (const a of rows[R]) {
          let X = x0 + a.x;
          if (abs(X) < GAP) continue;
          X = part(X, z);
          const s = a.s * p,
            sw = s * a.w,
            px = w / 2 + (X - cx) * p - sw / 2,
            py = gy - s * 0.985;
          if (px > w || px + sw < 0) continue;
          if (e1 < 1) {
            const [ti, ci] = combo(a.c),
              fl = a.i % 2;
            if (near < 1) {
              scx.setTransform(1, 0, 0, 1, 0, 0);
              scx.clearRect(0, 0, 640, 640);
              if (fl) scx.setTransform(-1, 0, 0, 1, 640, 0);
              scx.drawImage(trunk[ti], 0, 0);
              scx.drawImage(crown[ci], 0, 0);
              x.globalAlpha = near;
              x.drawImage(scr, px, py, sw, s);
            } else {
              x.globalAlpha = 1;
              x.save();
              x.translate(px + sw / 2, py);
              if (fl) x.scale(-1, 1);
              x.drawImage(trunk[ti], -sw / 2, 0, sw, s);
              x.drawImage(crown[ci], -sw / 2, 0, sw, s);
              x.restore();
            }
          }
          if (e1 > 0.004) {
            x.globalAlpha = e1;
            x.drawImage(treeM[a.i], px, py, sw, s);
          }
        }
      if (e2 > 0.004) {
        const S = (l: number, v: number) => {
            if (v > 0.004) {
              x.globalAlpha = v * al;
              x.drawImage(
                strips[l][i === 0 ? 1 : 0][R],
                w / 2 + (x0 - PAD - cx) * p,
                gy - SH * p,
                (CHW + PAD * 2) * p,
                SH * p,
              );
            }
          },
          m = q < 100 ? 0 : q < 200 ? 1 : 2,
          v = [ss(62, 86, q), ss(125, 165, q), ss(260, 330, q)][m];
        if (e2 < 1) S(0, e2);
        else {
          if (v < 1) S(m, 1);
          S(m + 1, v);
        }
      }
    }
    if (low > 0 && z < 38) {
      x.globalAlpha = near * low * (1 - ss(26, 38, z));
      const m = min(16, floor(w / p / 1.1) + 3);
      for (let j = 0; j < m; j++) {
        const q = hash(k * 1.3, j + 40),
          X = j < 4 ? (j % 2 ? 1 : -1) * (1.95 + q * 0.75) : (j % 2 ? 1 : -1) * (2.3 + (j >> 1) * 1.05 + q);
        const s = (0.5 + hash(j, k * 5) * 0.55) * p;
        x.drawImage(
          props[floor(hash(k, j * 3) * 6)],
          w / 2 + (X - cx) * p - s * 0.8,
          hor + (ch * f) / max(0.5, z - 0.4) - s * 0.98,
          s * 1.6,
          s,
        );
      }
    }
  }
  x.globalAlpha = 1;
  haze(1 - low);
  if (dusk > 0) {
    x.save();
    x.globalCompositeOperation = 'multiply';
    q = x.createLinearGradient(0, hor - h * 0.05, 0, h);
    q.addColorStop(0, '#ffffff');
    q.addColorStop(0.1, mix('#ffffff', '#ff7a5c', dusk));
    q.addColorStop(0.35, mix('#ffffff', '#e0405a', dusk));
    q.addColorStop(1, mix('#ffffff', '#5c1230', dusk));
    x.fillStyle = q;
    x.fillRect(0, hor - h * 0.05, w, h);
    x.restore();
  }
}
