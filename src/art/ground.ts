import { TAU, abs, cos, ctxOf, floor, hash, lerp, max, min, mk, sin, type Ctx } from './util';
import { shrink } from './forest';

/* ---- chão: textura vista de cima (12x12 unidades), projetada em perspectiva ---- */
const GU = 12,
  GS = 2048;
function makeGround(path: boolean) {
  const c = mk(GS, GS),
    x = ctxOf(c),
    S = GS;
  let n = 1;
  const r = () => hash(path ? 41.3 : 77.7, n++);
  const wrap = (X: number, Y: number, R: number, fn: () => void) => {
    for (const a of [-S, 0, S])
      for (const b of [-S, 0, S])
        if (X + a > -R && X + a < S + R && Y + b > -R && Y + b < S + R) {
          x.save();
          x.translate(X + a, Y + b);
          fn();
          x.restore();
        }
  };
  const soft = (col: string) => {
    const o = mk(128, 128),
      q = ctxOf(o),
      d = q.createRadialGradient(64, 64, 0, 64, 64, 64);
    d.addColorStop(0, col);
    d.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
    q.fillStyle = d;
    q.fillRect(0, 0, 128, 128);
    return o;
  };
  x.fillStyle = '#8a8462';
  x.fillRect(0, 0, S, S);
  const B = ['rgba(98,122,70,.75)', 'rgba(126,96,84,.6)', 'rgba(150,160,96,.6)', 'rgba(226,140,168,.5)'].map(
    soft,
  );
  for (let i = 0; i < 260; i++) {
    const R = 70 + r() * 190,
      k = i % 4,
      X = r() * S,
      Y = r() * S;
    wrap(X, Y, R, () => x.drawImage(B[k], -R, -R * 0.8, R * 2, R * 1.6));
  }
  /* capim */
  x.lineCap = 'round';
  for (let i = 0; i < 9000; i++) {
    const X = r() * S,
      Y = r() * S,
      l = 9 + r() * 20,
      a = -1.57 + (r() - 0.5) * 1.5;
    x.strokeStyle = ['#5f7a45', '#7d9a56', '#9db56c', '#4d663a', '#b7c884'][i % 5];
    x.lineWidth = 1.5 + r() * 2;
    x.beginPath();
    x.moveTo(X, Y);
    x.quadraticCurveTo(X + cos(a) * l * 0.4, Y + sin(a) * l * 0.7, X + cos(a) * l, Y + sin(a) * l);
    x.stroke();
  }
  const edge = (y: number, s: number) =>
    S / 2 + s * (292 + 26 * sin((y / S) * TAU * 2 + s) + 14 * sin((y / S) * TAU * 5 + s * 2));
  if (path) {
    const lane = (g: number) => {
      x.beginPath();
      for (let y = -20; y <= S + 20; y += 16) x.lineTo(edge(y, -1) - g, y);
      for (let y = S + 20; y >= -20; y -= 16) x.lineTo(edge(y, 1) + g, y);
      x.closePath();
    };
    lane(34);
    x.fillStyle = 'rgba(96,68,62,.55)';
    x.fill();
    lane(8);
    x.fillStyle = '#6d4c4a';
    x.fill();
    for (let i = 0; i < 5000; i++) {
      const Y = r() * S,
        X = lerp(edge(Y, -1) - 20, edge(Y, 1) + 20, r());
      x.fillStyle = ['#8b6660', '#543734', '#a58078', '#5d6f43'][i % 4];
      x.fillRect(X, Y, 2 + r() * 4, 2 + r() * 3);
    }
    /* lajes irregulares de pedra */
    const RN = 14,
      rh = S / RN;
    for (let k = 0; k < RN; k++) {
      const m = 3 + Number(k % 3 === 1),
        off = (k % 2) * 0.12;
      let a = 0;
      for (let j = 0; j < m; j++) {
        const b = j === m - 1 ? 1 : (j + 1) / m + (r() - 0.5) * 0.12 + off * 0.3,
          y0 = k * rh + 7 + r() * 8,
          y1 = (k + 1) * rh - 7 - r() * 8,
          L = (y: number) => edge(y, -1) + 10,
          Rr = (y: number) => edge(y, 1) - 10,
          X = (u: number, y: number) => lerp(L(y), Rr(y), u);
        const A = a + 0.018,
          Bb = b - 0.018,
          pt = [
            [X(A, y0) + r() * 16, y0 + r() * 12],
            [X((A + Bb) / 2, y0), y0 - r() * 7],
            [X(Bb, y0) - r() * 16, y0 + r() * 12],
            [X(Bb, (y0 + y1) / 2) + r() * 5, (y0 + y1) / 2],
            [X(Bb, y1) - r() * 18, y1 - r() * 12],
            [X((A + Bb) / 2, y1), y1 + r() * 6],
            [X(A, y1) + r() * 18, y1 - r() * 12],
            [X(A, (y0 + y1) / 2) - r() * 5, (y0 + y1) / 2],
          ];
        const shp = (dx: number, dy: number) => {
          x.beginPath();
          for (let i = 0; i < 8; i++) {
            const p = pt[i],
              q = pt[(i + 1) % 8],
              mx = (p[0] + q[0]) / 2 + dx,
              my = (p[1] + q[1]) / 2 + dy;
            i ? x.quadraticCurveTo(p[0] + dx, p[1] + dy, mx, my) : x.moveTo(mx, my);
          }
          x.quadraticCurveTo(
            pt[0][0] + dx,
            pt[0][1] + dy,
            (pt[0][0] + pt[1][0]) / 2 + dx,
            (pt[0][1] + pt[1][1]) / 2 + dy,
          );
          x.closePath();
        };
        shp(3, 9);
        x.fillStyle = 'rgba(38,20,28,.75)';
        x.fill();
        const tone = ['#b3a3aa', '#a08f98', '#c4b5b8', '#94858f', '#b7a49f'][floor(r() * 5)];
        shp(0, 0);
        x.fillStyle = tone;
        x.fill();
        x.save();
        x.clip();
        for (let i = 0; i < 70; i++) {
          x.fillStyle = i % 2 ? 'rgba(255,246,244,.16)' : 'rgba(60,40,56,.15)';
          x.beginPath();
          x.ellipse(X(lerp(A, Bb, r()), y0), lerp(y0, y1, r()), 2 + r() * 13, 1 + r() * 6, r() * 3, 0, TAU);
          x.fill();
        }
        for (let i = 0; i < 2; i++) {
          let u = X(lerp(A, Bb, r()), y0),
            v = y0;
          x.strokeStyle = 'rgba(54,34,46,.5)';
          x.lineWidth = 1.6;
          x.beginPath();
          x.moveTo(u, v);
          for (let q = 0; q < 4 + r() * 4; q++) {
            u += (r() - 0.5) * 42;
            v += 12 + r() * 12;
            x.lineTo(u, v);
          }
          x.stroke();
        }
        for (let i = 0; i < 26; i++) {
          const e = pt[floor(r() * 8)];
          x.fillStyle = ['rgba(104,130,72,.7)', 'rgba(136,160,92,.6)'][i % 2];
          x.beginPath();
          x.arc(e[0] + (r() - 0.5) * 44, e[1] + (r() - 0.5) * 28, 2 + r() * 6, 0, TAU);
          x.fill();
        }
        x.restore();
        shp(0, 0);
        x.strokeStyle = 'rgba(255,242,240,.42)';
        x.lineWidth = 2.4;
        x.stroke();
        a = b;
      }
    }
    /* tufos invadindo a borda */
    for (let i = 0; i < 1500; i++) {
      const Y = r() * S,
        s = i % 2 ? 1 : -1,
        X = edge(Y, s) + s * (r() * 46 - 14),
        l = 12 + r() * 18,
        a = -1.57 - s * (0.3 + r() * 0.7);
      x.strokeStyle = ['#66834a', '#86a45c', '#a9c077'][i % 3];
      x.lineWidth = 2 + r() * 1.6;
      x.beginPath();
      x.moveTo(X, Y);
      x.lineTo(X + cos(a) * l, Y + sin(a) * l);
      x.stroke();
    }
  }
  /* tapete de pétalas, em montes levados pelo vento */
  const cx = [];
  for (let i = 0; i < 46; i++) cx.push([r() * S, r() * S, 60 + r() * 170]);
  for (let i = 0; i < 9500; i++) {
    let X, Y;
    if (i % 5 < 3) {
      const q = cx[i % 46],
        a = r() * TAU,
        d = q[2] * r();
      X = q[0] + cos(a) * d;
      Y = q[1] + sin(a) * d * 0.7;
    } else {
      X = r() * S;
      Y = r() * S;
    }
    X = (X + S) % S;
    Y = (Y + S) % S;
    const mid = path && X > edge(Y, -1) + 24 && X < edge(Y, 1) - 24;
    if (mid && r() < 0.62) continue;
    const k = 5 + r() * 6,
      a = r() * TAU;
    x.fillStyle = 'rgba(70,30,50,.28)';
    x.beginPath();
    x.ellipse(X + 2, Y + 3, k, k * 0.62, a, 0, TAU);
    x.fill();
    x.fillStyle = ['#ffd3df', '#f7adc4', '#ffe9ee', '#ee94b2', '#ffc2d3'][i % 5];
    x.beginPath();
    x.ellipse(X, Y, k, k * 0.62, a, 0, TAU);
    x.fill();
  }
  /* luz filtrada pelas copas */
  const dk = soft('rgba(74,30,72,.5)'),
    lt = soft('rgba(255,238,214,.55)');
  for (let i = 0; i < 46; i++) {
    const R = 70 + r() * 150,
      X = r() * S,
      Y = r() * S;
    wrap(X, Y, R, () => x.drawImage(i % 2 ? dk : lt, -R, -R * 0.6, R * 2, R * 1.2));
  }
  return [c, shrink(c, 512), shrink(shrink(c, 512), 128)];
}
const GP = makeGround(true),
  GN = makeGround(false);
export function ground(
  x: Ctx,
  w: number,
  h: number,
  cx: number,
  cz: number,
  ch: number,
  hor: number,
  f: number,
) {
  let y = Math.ceil(hor + max(2, (f * ch) / 95));
  for (; y < h;) {
    const st = max(1, min(2, (h / 500) | 0)),
      z0 = (f * ch) / (y - hor),
      z1 = (f * ch) / (y + st - hor),
      p = f / ((z0 + z1) / 2),
      lv = p * GU > 900 ? 0 : p * GU > 230 ? 1 : 2,
      T = GP[lv].width / GU,
      tw = GU * p;
    let v = (cz + z1) % GU;
    const sh = max(0.6, min((z0 - z1) * T, GU * T * 0.5)),
      sy = min((GU - v) * T - sh, GU * T - sh);
    const a = floor((cx - w / 2 / p) / GU + 0.5),
      b = floor((cx + w / 2 / p) / GU + 0.5);
    for (let i = a; i <= b; i++)
      x.drawImage(
        (i === 0 ? GP : GN)[lv],
        0,
        max(0, sy),
        GU * T,
        sh,
        w / 2 + ((i - 0.5) * GU - cx) * p,
        y,
        tw + 0.6,
        st + 0.6,
      );
    y += st;
  }
  const q = x.createLinearGradient(0, hor, 0, h);
  q.addColorStop(0, '#fde0de');
  q.addColorStop(0.08, 'rgba(249,196,210,.9)');
  q.addColorStop(0.3, 'rgba(246,176,198,.42)');
  q.addColorStop(1, 'rgba(226,120,160,.06)');
  x.fillStyle = q;
  x.fillRect(0, hor, w, h - hor);
}
/* tufos de capim, flores e pedras que ficam em pé no cenário */
export const props = [0, 1, 2, 3, 4, 5].map((id) => {
  const c = mk(160, 100),
    x = ctxOf(c);
  let n = 1;
  const r = () => hash(id * 7.7 + 2, n++);
  x.lineCap = 'round';
  if (id > 3)
    for (let i = 0; i < 3; i++) {
      const X = 46 + i * 30 + r() * 8,
        R = 15 + r() * 13;
      x.fillStyle = '#6f5d68';
      x.beginPath();
      x.ellipse(X, 92, R, R * 0.72, 0, Math.PI, TAU);
      x.fill();
      x.fillStyle = '#a8959d';
      x.beginPath();
      x.ellipse(X - 2, 91, R * 0.82, R * 0.58, 0, Math.PI, TAU);
      x.fill();
      x.fillStyle = '#d3c3c6';
      x.beginPath();
      x.ellipse(X - R * 0.25, 82, R * 0.4, R * 0.14, -0.2, 0, TAU);
      x.fill();
      x.fillStyle = '#7f9c56';
      for (let k = 0; k < 16; k++) {
        x.beginPath();
        x.arc(X + (r() - 0.5) * R * 1.8, 91 - r() * 6, 1 + r() * 2.4, 0, TAU);
        x.fill();
      }
    }
  for (let i = 0; i < (id > 3 ? 16 : 46); i++) {
    const X = 80 + (r() + r() - 1) * 62,
      l = 20 + r() * 50 * (1 - abs(X - 80) / 90),
      a = (X - 80) * 0.009 + (r() - 0.5) * 0.5;
    x.strokeStyle = ['#4f6b3a', '#6d8c4b', '#8fae60', '#b3cb80'][i % 4];
    x.lineWidth = 1.6 + r() * 1.8;
    x.beginPath();
    x.moveTo(X, 98);
    x.quadraticCurveTo(X + sin(a) * l * 0.3, 98 - l * 0.6, X + sin(a) * l, 98 - l);
    x.stroke();
  }
  if (id === 1 || id === 3)
    for (let i = 0; i < 7; i++) {
      const X = 30 + r() * 100,
        Y = 34 + r() * 34;
      x.fillStyle = id === 1 ? '#fff8fb' : '#a9b8f2';
      for (let k = 0; k < 5; k++) {
        x.beginPath();
        x.arc(X + cos(k * 1.257) * 3.6, Y + sin(k * 1.257) * 3.6, 2.8, 0, TAU);
        x.fill();
      }
      x.fillStyle = '#f0c14f';
      x.beginPath();
      x.arc(X, Y, 2, 0, TAU);
      x.fill();
    }
  for (let i = 0; i < 22; i++) {
    x.fillStyle = ['#ffd3df', '#f29ab7'][i % 2];
    x.beginPath();
    x.ellipse(80 + (r() - 0.5) * 130, 95 - r() * 5, 3, 1.8, r() * 3, 0, TAU);
    x.fill();
  }
  return c;
});
