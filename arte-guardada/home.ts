import { fill, halo, vignette } from './effects';
import { fade, out, petals, resetFrame } from './frame';
import { HOUSE_W, WALK_Y, futonBase, house, houseFront, houseLife, houseLight, quilt } from './house';
import { BODY, person, type PersonPose, type Who } from './people';
import { H, W, g } from './surface';
import { TAU, cl, lerp, max, min, sin, ss } from './util';
import { world } from './world';

export type Hero = Exclude<Who, 'mother'>;

function clean() {
  resetFrame();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}

/** Fim do sonho: as duas crianças entre as sakuras. Quem está em destaque abre os olhos. */
export function paintChoose(t: number, focus: Record<Hero, number>, leaving: number): void {
  clean();
  const hor = H * 0.46;
  world(g, W, H, { cz: 60 + t * 0.35, ch: 2.6, hor, t, sunY: 0.16 });
  fill('#fff1ee', 0.34);
  const gap = min(W * 0.24, H * 0.36),
    s = min(H * 0.00118, W * 0.0026),
    feet = H * 0.79;
  for (const [who, side] of [
    ['odashi', -1],
    ['atsu', 1],
  ] as const) {
    const f = focus[who],
      X = W / 2 + side * gap,
      z = s * (1 + f * 0.09);
    if (f > 0.02) halo(feet - 330 * z, H * 0.21 * lerp(0.8, 1, f), t, f * 0.9, 0, X);
    g.fillStyle = 'rgba(80,30,60,.25)';
    g.beginPath();
    g.ellipse(X, feet, 80 * z, 13 * z, 0, 0, TAU);
    g.fill();
    g.save();
    g.translate(X, feet);
    g.scale(z, z);
    person(g, who, { t: t + side, dir: -side * 0.35, eyes: f });
    g.restore();
  }
  petals(t, 110);
  out.bloom = 0.24;
  out.motes = 1;
  fade(0xfffaf4, 1 - ss(0, 1.4, t));
  if (leaving >= 0) fade(0x050103, ss(0.1, 1.2, leaving));
}

export interface Actor extends Omit<PersonPose, 't'> {
  x: number;
  y: number;
}
export interface HomeView {
  t: number;
  who: Hero;
  /** centro da câmera, em unidades da casa, e aproximação */
  cam: { x: number; y: number; z: number };
  /** 'lying' = deitado, 'sitting' = sentado na cama, 'up' = de pé */
  pose: 'lying' | 'sitting' | 'up';
  hero: Actor;
  mother: Actor;
  /** coberta: 0 estendida, 1 dobrada */
  quilt: number;
  /** pálpebras de quem acorda: 0 fechadas, 1 abertas */
  lids: number;
}

export const FUTON = { x: 640, y: 880 };

/** px por unidade da casa: em telas muito largas a casa cresce para preencher tudo */
const unit = () => max(H / 1000, W / HOUSE_W);

/** mantém a câmera dentro da casa */
export function clampCamera(c: HomeView['cam']): HomeView['cam'] {
  const S = unit() * c.z,
    hw = W / 2 / S,
    hh = H / 2 / S;
  return { x: cl(c.x, hw, HOUSE_W - hw), y: cl(c.y, hh, 1000 - hh), z: c.z };
}

function actor(who: Who, a: Actor, t: number) {
  g.fillStyle = 'rgba(30,12,16,.3)';
  g.beginPath();
  g.ellipse(a.x, a.y, 56, 11, 0, 0, TAU);
  g.fill();
  g.save();
  g.translate(a.x, a.y);
  g.scale(BODY, BODY);
  person(g, who, { ...a, t });
  g.restore();
}

export function paintHome(o: HomeView): void {
  clean();
  const { t, who, hero, mother, pose } = o,
    k = unit(),
    cam = clampCamera(o.cam),
    S = k * cam.z,
    F = FUTON;
  g.setTransform(S, 0, 0, S, W / 2 - cam.x * S, H / 2 - cam.y * S);
  g.drawImage(house(k), 0, 0, HOUSE_W, 1000);
  houseLife(g, t);
  actor('mother', mother, t);

  futonBase(g, F.x, F.y);
  if (pose === 'lying') {
    g.save();
    /* deitado: o corpo gira e a coberta esconde do ombro para baixo */
    g.translate(F.x + 14, F.y - 56);
    g.rotate(-Math.PI / 2 + 0.06);
    g.scale(BODY, BODY);
    g.translate(0, 410);
    person(g, who, { t: t * 0.6, eyes: hero.eyes, arms: false });
    g.restore();
  } else if (pose === 'sitting') actor(who, hero, t);
  quilt(g, F.x, F.y, o.quilt, sin(t * 1.4) * 2);
  if (pose === 'up') actor(who, hero, t);

  houseFront(g, t);
  houseLight(g, t);
  g.setTransform(1, 0, 0, 1, 0, 0);
  vignette('30,8,10', 0.42);

  if (o.lids < 1) {
    fill('#fff1ee', 0.3 * (1 - o.lids));
    /* pálpebras: duas curvas escuras que se afastam */
    const a = lerp(-0.02, 0.85, o.lids) * H,
      b = a * 0.35;
    g.fillStyle = '#050103';
    for (const s of [-1, 1]) {
      const edge = H / 2 + s * b,
        far = H / 2 + s * a * 1.25;
      g.beginPath();
      g.moveTo(-2, H / 2 + s * H);
      g.lineTo(-2, edge);
      g.quadraticCurveTo(W / 2, far, W + 2, edge);
      g.lineTo(W + 2, H / 2 + s * H);
      g.fill();
    }
    if (o.lids <= 0) fill('#050103', 1);
  }
  petals(t, 0);
  out.bloom = 0.2;
  out.motes = 0.55 * o.lids;
}

export { HOUSE_W, WALK_Y };
