import { beat, evils, fill, halo, sunbeams, vignette } from './effects';
import { figure, softWorld } from './figure';
import { fade, out, petals, resetFrame } from './frame';
import { orbit } from './orb';
import { PET } from './petals';
import { captionAt } from './script';
import { H, W, g } from './surface';
import { abs, cl, cos, lerp, max, min, pow, sin, ss } from './util';
import { world } from './world';

const MIST = '#1c0e22';
/** a noite entre um quadro e outro */
const VEIL = 0x140a1c;
const INK = 0x100206;
const BLOOD = 0xff2a35;
const BLACK = 0x050103;

/** 1. sonho, voo sobre as sakuras e aparição */
function dream(t: number) {
  const rise = ss(5.5, 14, t),
    cz = t * 3.1 + max(0, t - 6) * 2.2,
    ch = lerp(2.6, 13, rise),
    hor = H * lerp(0.56, 0.5, rise) + ss(17, 26, t) * H * 0.09,
    sunY = lerp(0.12, 0.25, rise),
    ap = ss(17, 20.5, t);
  world(g, W, H, { cx: sin(t * 0.12) * 3 * rise, cz, ch, hor, t, sunY });
  sunbeams(W / 2, hor - H * sunY, t, 0.75);
  if (ap) {
    const a = ap * (1 - ss(21, 26, t) * 0.6),
      q = g.createLinearGradient(W / 2 - H * 0.14, 0, W / 2 + H * 0.14, 0);
    q.addColorStop(0, 'rgba(255,250,235,0)');
    q.addColorStop(0.5, `rgba(255,252,240,${0.85 * a})`);
    q.addColorStop(1, 'rgba(255,250,235,0)');
    g.fillStyle = q;
    g.fillRect(W / 2 - H * 0.14, 0, H * 0.28, hor + H * 0.12);
    halo(hor - H * 0.25, H * 0.235 * lerp(0.7, 1, ap), t, ap * 0.9, 0);
    figure({
      t,
      uy: 360,
      sy: hor - H * 0.13 + (1 - ap) * H * 0.1 + sin(t) * H * 0.004,
      view: lerp(3600, 1500, ss(18, 27.5, t)),
      alpha: ap,
      sil: 1 - ss(19.5, 23, t),
      glow: 0.55,
      fit: false,
    });
  }
  const clear = ss(0.8, 6, t);
  fill(MIST, 1 - clear);
  petals(t, 170, 0, 1, lerp(0.75, 1, clear));
  fade(VEIL, ss(26, 27, t));
  out.bloom = 0.32 * clear;
}

/** 2. rosto e cabelos */
function face(t: number) {
  const u = ss(27, 33.6, t);
  softWorld({ cz: 150, ch: 14, h01: 0.8, t, sunY: 0.42 }, 1.05 + u * 0.05);
  figure({
    t,
    ux: lerp(16, 0, u),
    uy: lerp(28, 8, u),
    view: lerp(330, 265, u),
    eyes: ss(30, 31.3, t) * (1 - 0.92 * Math.exp(-pow((t - 32.5) / 0.09, 2))),
    glow: 0.22,
  });
  petals(t, 60);
  fade(VEIL, 1 - ss(27, 28.4, t));
  fade(VEIL, ss(33.1, 33.6, t));
  out.bloom = 0.26;
}

/** 3. vestes: a câmera sobe da barra até o colo, e a esfera surge */
function attire(t: number) {
  const u = ss(33.6, 40.4, t),
    dk = ss(38.6, 40.6, t);
  softWorld({ cz: 150, ch: 14, h01: lerp(0.4, 0.7, u), t, sunY: 0.25, dusk: dk * 0.7 }, 1.12);
  figure({
    t,
    ux: lerp(-60, 0, u),
    uy: lerp(690, 215, u),
    view: lerp(560, 470, u),
    eyes: 1,
    orbA: ss(38.6, 40.2, t),
    rx: 168,
    cy: 190,
    dusk: dk * 0.5,
    red: dk * 0.7,
    glow: 0.2,
  });
  petals(t, 70, dk * 0.4);
  fade(VEIL, 1 - ss(33.6, 34.5, t));
  fade(INK, ss(40, 40.6, t));
  out.bloom = 0.26;
}

/** 4. a esfera gira em torno dela até ocupar a tela */
function sphere(t: number) {
  const u = ss(40.6, 48.4, t),
    b = beat(t),
    sh = b * H * 0.0022,
    O = orbit(t, 168, 190),
    near = ss(45.2, 47.8, t);
  softWorld({ cz: 150, ch: 14, h01: 0.75, t, sunY: 0.4, dusk: 1 }, 1.15);
  fill('#100206', 0.35);
  figure({
    t,
    ux: O.x * lerp(0.3, 1, near),
    uy: lerp(lerp(84, 112, u), O.y, near),
    view: lerp(lerp(500, 440, u), 190, near),
    sx: W / 2 + sin(t * 61) * sh,
    sy: H * 0.47 + cos(t * 53) * sh,
    eyes: 1,
    look: cl(O.x / 60, -2, 2) * (1 - near),
    rx: 168,
    cy: 190,
    orbA: 1,
    pulse: b,
    dusk: 0.75,
    red: 1,
    glow: 0.3 + b * 0.12,
  });
  vignette('10,0,4', 0.85);
  petals(t, 45, 0.85);
  fade(INK, 1 - ss(40.6, 42, t));
  fade(BLOOD, ss(48.15, 48.4, t) * 0.9);
  out.bloom = 0.42 + b * 0.18;
}

/** 5. o mundo sob o peso dos males */
function eclipse(t: number) {
  const u = ss(48.4, 58, t),
    b = beat(t),
    hor = H * 0.62,
    view = lerp(1150, 1750, u),
    k = H / view,
    O = orbit(t, 215, 230),
    ex = W / 2 + O.x * k,
    ey = hor - H * 0.17 + (O.y - 360) * k;
  world(g, W, H, {
    cz: 200 + t * 1.2,
    ch: 12,
    hor,
    t,
    dusk: lerp(0.75, 1, ss(48.4, 52, t)),
    ecl: ss(49, 54.5, t),
    sunY: 0.27,
  });
  halo(hor - H * 0.27, H * 0.255, t, 0.8, 1);
  evils(t, hor, u, true, undefined, ex, ey);
  figure({
    t,
    uy: 360,
    sy: hor - H * 0.17 + sin(t) * H * 0.004,
    view,
    eyes: 1 - ss(54, 55.2, t),
    rx: 215,
    cy: 230,
    orbA: 1,
    pulse: b,
    dusk: 0.85,
    red: 1,
    glow: 0.3,
    fit: false,
  });
  evils(t, hor, u, false, undefined, ex, ey);
  vignette('8,0,3', 0.8);
  petals(t * 1.5, 170, 0.9, 1.5);
  fade(BLOOD, (1 - ss(48.4, 49.4, t)) * 0.9);
  fade(BLACK, ss(56.6, 58.2, t));
  out.bloom = 0.42 + b * 0.12;
}

/** 6. silêncio: uma única pétala */
function silence(t: number) {
  fill('#050103', 1);
  const u = (t - 58.3) / 6.2,
    s = H * 0.05;
  g.save();
  g.translate(W / 2 + sin(u * 7) * H * 0.13, lerp(-0.05, 0.8, u) * H);
  g.rotate(sin(u * 7 + 0.8) * 0.9 + u * 2);
  g.scale(1, 0.5 + 0.5 * abs(cos(t * 1.3)));
  g.globalAlpha = 1 - ss(62.6, 64, t);
  g.shadowColor = '#ff9dbb';
  g.shadowBlur = H * 0.03;
  g.drawImage(PET[0]!, -s / 2, -s / 2, s, s);
  g.restore();
  out.bloom = 0.3;
}

/** até aqui o céu é claro na pintura, e o jogo o mostra ao luar */
export const MOONLIT = 40.6;

/** Pinta o instante t da cutscene. É determinístico: o mesmo t dá sempre a mesma imagem. */
export function paintFilm(t: number, captions: boolean): void {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  resetFrame();
  if (t < 27) dream(t);
  else if (t < 33.6) face(t);
  else if (t < 40.6) attire(t);
  else if (t < 48.4) sphere(t);
  else if (t < 58.3) eclipse(t);
  else silence(t);

  /* faixa escura que dá leitura à legenda */
  const c = captions && t < 58 ? captionAt(t) : undefined;
  if (c) {
    const q = g.createLinearGradient(0, H * 0.66, 0, H);
    q.addColorStop(0, 'rgba(50,8,30,0)');
    q.addColorStop(1, 'rgba(50,8,30,.62)');
    g.globalAlpha = min(ss(c.from, c.from + 1, t), 1 - ss(c.to - 0.7, c.to, t));
    g.fillStyle = q;
    g.fillRect(0, H * 0.66, W, H * 0.34);
    g.globalAlpha = 1;
  }
}
