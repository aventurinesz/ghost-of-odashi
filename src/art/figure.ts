import { ctxOf, lerp, max, min, mix, mk, ss } from './util';
import { goddess, type GoddessPose } from './goddess';
import { orbit, orbiting, type OrbState } from './orb';
import { H, W, fg, figC, g, lg, lowC } from './surface';
import { world, type WorldView } from './world';

/* desenha a figura já iluminada. ux,uy = centro da câmera em unidades da figura; view = unidades na altura */
export interface FigureView extends GoddessPose, Partial<Omit<OrbState, 't'>> {
  /** centro da câmera, em unidades da figura */
  ux?: number;
  uy?: number;
  /** quantas unidades cabem na altura da tela */
  view: number;
  /** posição desse centro na tela, em px */
  sx?: number;
  sy?: number;
  alpha?: number;
  dusk?: number;
  red?: number;
  /** 1 = silhueta de luz */
  sil?: number;
  glow?: number;
  /** falso = não recuar a câmera em telas estreitas */
  fit?: boolean;
}
export function figure(o: FigureView) {
  const { ux = 0, uy = 0, view, sx = W / 2, sy = H / 2, alpha = 1, dusk = 0, red = 0, sil = 0, glow = 0 } = o,
    k = (H / view) * (o.fit === false ? 1 : min(1, W / H / 0.62));
  const ring: OrbState = { t: o.t, rx: o.rx ?? 168, cy: o.cy ?? 190, orbA: o.orbA ?? 0, pulse: o.pulse ?? 0 };
  fg.setTransform(1, 0, 0, 1, 0, 0);
  fg.clearRect(0, 0, W, H);
  fg.setTransform(k, 0, 0, k, sx - ux * k, sy - uy * k);
  goddess(fg, o);
  fg.globalCompositeOperation = 'source-atop';
  let q;
  q = fg.createLinearGradient(0, -120, 0, 950);
  q.addColorStop(0, 'rgba(255,240,214,.1)');
  q.addColorStop(0.5, 'rgba(150,120,190,.06)');
  q.addColorStop(1, 'rgba(240,150,185,.4)');
  fg.fillStyle = q;
  fg.fillRect(-900, -400, 1800, 1700);
  if (dusk) {
    fg.globalCompositeOperation = 'source-atop';
    fg.fillStyle = mix('#200312', '#200312', 0, dusk * 0.5);
    fg.fillRect(-900, -400, 1800, 1700);
  }
  if (red) {
    const P = orbit(o.t, ring.rx, ring.cy),
      v = red * lerp(0.3, 1, ss(-0.5, 0.6, P.z));
    q = fg.createRadialGradient(P.x, P.y, 15, P.x, P.y, 300);
    q.addColorStop(0, `rgba(255,24,40,${0.62 * v})`);
    q.addColorStop(0.3, `rgba(220,14,40,${0.3 * v})`);
    q.addColorStop(1, 'rgba(160,0,30,0)');
    fg.fillStyle = q;
    fg.fillRect(-900, -400, 1800, 1700);
  }
  if (ring.orbA > 0) {
    fg.globalCompositeOperation = 'source-over';
    orbiting(fg, ring, false);
    g.save();
    g.setTransform(k, 0, 0, k, sx - ux * k, sy - uy * k);
    orbiting(g, ring, true);
    g.restore();
  }
  if (sil) {
    fg.globalCompositeOperation = 'source-atop';
    fg.fillStyle = `rgba(255,248,238,${sil})`;
    fg.fillRect(-900, -400, 1800, 1700);
  }
  fg.globalCompositeOperation = 'destination-out';
  q = fg.createLinearGradient(0, 790, 0, 960);
  q.addColorStop(0, 'rgba(0,0,0,0)');
  q.addColorStop(1, 'rgba(0,0,0,1)');
  fg.fillStyle = q;
  fg.fillRect(-900, 790, 1800, 500);
  fg.globalCompositeOperation = 'source-over';
  if (glow) {
    lg.clearRect(0, 0, lowC.width, lowC.height);
    lg.imageSmoothingQuality = 'high';
    lg.drawImage(figC, 0, 0, lowC.width, lowC.height);
    g.save();
    g.globalCompositeOperation = 'screen';
    g.globalAlpha = glow * alpha;
    g.imageSmoothingQuality = 'high';
    g.drawImage(lowC, 0, 0, W, H);
    g.restore();
  }
  g.globalAlpha = alpha;
  g.drawImage(figC, 0, 0);
  g.globalAlpha = 1;
}
const blurC = mk(1, 1),
  bg = ctxOf(blurC);
export function softWorld(o: Omit<WorldView, 'hor'> & { h01: number }, z = 1) {
  const w = 300,
    h = max(60, ((w * H) / W) | 0);
  if (blurC.width !== w || blurC.height !== h) {
    blurC.width = w;
    blurC.height = h;
  }
  world(bg, w, h, { ...o, hor: h * o.h01 });
  const s = mk(100, h / 3),
    x = ctxOf(s);
  x.imageSmoothingQuality = 'high';
  x.drawImage(blurC, 0, 0, s.width, s.height);
  g.imageSmoothingQuality = 'high';
  g.drawImage(s, ((1 - z) * W) / 2, ((1 - z) * H) / 2, W * z, H * z);
}
