import { useEffect, useRef } from 'react';
import { AREA_NAMES, LANDMARKS } from '../art/places';
import { cl, type Ctx } from '../art/util';
import { bearings } from '../game/compass';
import { areaOf, chart, indoors, landOf } from '../pixel/atlas';
import { allied, game } from '../state/game';
import { radar, type Dot } from '../state/radar';
import { BLUE, GOLD, beacon, dusk, foe, heading, hero, pointer, seal } from './chartArt';
import { useSheet } from './useSheet';

/** teclas que passeiam pelo mapa */
const WALK: Record<string, readonly [number, number]> = {
  arrowleft: [-1, 0],
  a: [-1, 0],
  arrowright: [1, 0],
  d: [1, 0],
  arrowup: [0, -1],
  w: [0, -1],
  arrowdown: [0, 1],
  s: [0, 1],
};
/** o maior aumento, em relação ao mapa que enche o pergaminho */
const NEAR = 2.2;

/** antes de Arashi dizer quem é, a casa dele não tem o nome dele */
const known = (name: string): string =>
  name === 'Casa do caçador' && allied(game.get().quest) ? 'Casa do Arashi' : name;

/** o nome de um lugar, embaixo do medalhão */
function label(x: Ctx, X: number, Y: number, size: number, name: string): void {
  x.save();
  x.font = `700 ${size}px 'Shippori Mincho', serif`;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.lineJoin = 'round';
  x.shadowColor = 'rgba(14,8,14,.9)';
  x.shadowBlur = size * 0.5;
  x.lineWidth = size * 0.28;
  x.strokeStyle = 'rgba(20,12,18,.92)';
  x.strokeText(name, X, Y);
  x.shadowColor = 'transparent';
  x.fillStyle = '#fff0cf';
  x.fillText(name, X, Y);
  x.restore();
}

/** a beirada escurece um pouco, como dentro da moldura do minimapa */
function shade(x: Ctx, W: number, H: number, n: number): void {
  for (const [a, b, c, d] of [
    [0, 0, n, 0],
    [W, 0, W - n, 0],
    [0, 0, 0, n],
    [0, H, 0, H - n],
  ] as const) {
    const g = x.createLinearGradient(a, b, c, d);
    g.addColorStop(0, 'rgba(12,7,14,.6)');
    g.addColorStop(1, 'rgba(12,7,14,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
  }
}

/** O mapa aberto: o mesmo cenário do minimapa, em panorama. Arrasta para passear e aproxima com a roda do mouse. */
export function MapPanel({ onClose }: { onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    zoom = useRef<(by: number) => void>(() => {}),
    close = useSheet('m', onClose),
    area = areaOf(radar.land);

  useEffect(() => {
    const c = canvas.current,
      x = c?.getContext('2d');
    if (!c || !x || !area) return;
    const { w, h } = landOf(area),
      held = new Set<string>(),
      fingers = new Map<number, Dot>();
    let id = 0,
      last = performance.now(),
      cx = radar.body?.x ?? w / 2,
      cy = radar.body?.y ?? h / 2,
      /* 1 enche o pergaminho; menos que isso mostra a área inteira */
      near = window.innerWidth < 600 ? 1.5 : 1,
      goal = near,
      least = 1,
      /* pontos do jogo em cada ponto da tela */
      per = 1;
    const paint = (now: number) => {
      id = requestAnimationFrame(paint);
      const box = c.closest<HTMLElement>('.map-box')!,
        dt = Math.min(0.1, (now - last) / 1000),
        t = now / 1000,
        dpr = Math.min(2, window.devicePixelRatio || 1),
        /* o mapa vai de um lado ao outro da tela, sempre em panorama; só no celular em pé ele é mais alto */
        rest = box.offsetHeight - c.offsetHeight + 24,
        across = box.clientWidth - 44,
        tall = Math.min(Math.max(150, window.innerHeight - rest), across * (across < 600 ? 1.3 : 1 / 1.75)),
        W = Math.round(across * dpr),
        H = Math.round(tall * dpr);
      last = now;
      if (W < 2 || H < 2) return;
      if (c.width !== W || c.height !== H) {
        c.width = W;
        c.height = H;
        c.style.width = `${W / dpr}px`;
        c.style.height = `${H / dpr}px`;
      }
      const full = Math.max(W / w, H / h);
      least = Math.min(W / w, H / h) / full;
      goal = cl(goal, least, NEAR);
      near += (goal - near) * (1 - Math.exp(-dt * 12));
      const k = full * near,
        u = dpr * cl(Math.min(across, tall * 1.75) / 900, 0.8, 1.25);
      per = dpr / k;
      for (const key of held) {
        cx += WALK[key]![0] * dt * 520 * per;
        cy += WALK[key]![1] * dt * 520 * per;
      }
      const a = W / 2 / k,
        b = H / 2 / k;
      cx = w <= a * 2 ? w / 2 : cl(cx, a, w - a);
      cy = h <= b * 2 ? h / 2 : cl(cy, b, h - b);
      const on = ({ x: X, y: Y }: Dot): [number, number] => [W / 2 + (X - cx) * k, H / 2 + (Y - cy) * k];
      x.fillStyle = '#171a22';
      x.fillRect(0, 0, W, H);
      const image = chart(area, 14);
      if (image) {
        x.imageSmoothingEnabled = true;
        x.imageSmoothingQuality = 'high';
        if (near < 0.995) {
          /* o que sobra dos lados é o próprio cenário, desfocado e escuro */
          x.filter = `blur(${Math.round(14 * dpr)}px) brightness(.42)`;
          x.drawImage(image, (W - w * full) / 2, (H - h * full) / 2, w * full, h * full);
          x.filter = 'none';
        }
        x.drawImage(image, ...on({ x: 0, y: 0 }), w * k, h * k);
      }
      dusk(
        x,
        W,
        H,
        radar.gloom * (indoors(area) ? 0.25 : 0.65),
        game.get().quest === 'attack' && area === 'village',
      );
      shade(x, W, H, 26 * u);
      const { main, side } = bearings(area),
        { body } = radar,
        busy = [...main, ...side, ...(body ? [body] : [])].map(on);
      for (const [X, Y, sign, plain] of LANDMARKS[area]) {
        const name = known(plain);
        const [p, q] = on({ x: X, y: Y });
        if (q < 0 || q > H) continue;
        if (!busy.some(([m, n]) => Math.hypot(m - p, n - q) < 18 * u)) seal(x, p, q, 12 * u, sign);
        /* o nome desce um pouco se um marcador cairia em cima dele */
        let low = q + 23 * u;
        for (const [m, n] of [...busy].sort((a, b) => a[1] - b[1]))
          if (Math.abs(m - p) < name.length * 4.5 * u && Math.abs(n - low) < 20 * u) low = n + 22 * u;
        /* sem espaço embaixo, o nome vai para cima do medalhão */
        label(x, p, low > H - 10 * u ? q - 22 * u : low, 14.5 * u, name);
      }
      for (const f of radar.foes()) foe(x, ...on(f), 5 * u, t);
      if (body) hero(x, ...on({ x: body.x, y: body.y - 8 }), 9.5 * u, heading(body, dt));
      /* missões fora do que aparece: uma seta na beirada mostra para que lado estão */
      const m = 24 * u;
      for (const [list, color, r] of [
        [side, BLUE, 7],
        [main, GOLD, 8.5],
      ] as const)
        for (const spot of list) {
          const [p, q] = on(spot),
            X = cl(p, m, W - m),
            Y = cl(q, m, H - m);
          if (X === p && Y === q) beacon(x, p, q, r * u, color, t);
          else pointer(x, X, Y, Math.atan2(q - Y, p - X), (r + 2) * u, color);
        }
    };
    id = requestAnimationFrame(paint);

    zoom.current = (by) => (goal = cl(goal * by, least, NEAR));
    const wheel = (e: WheelEvent) => {
        e.preventDefault();
        zoom.current(Math.exp(-cl(e.deltaY, -120, 120) * 0.0022));
      },
      down = (e: PointerEvent) => {
        c.setPointerCapture(e.pointerId);
        fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      },
      move = (e: PointerEvent) => {
        const from = fingers.get(e.pointerId);
        if (!from) return;
        const other = [...fingers].find(([n]) => n !== e.pointerId)?.[1],
          share = other ? 0.5 : 1;
        cx -= (e.clientX - from.x) * per * share;
        cy -= (e.clientY - from.y) * per * share;
        /* dois dedos: abre para aproximar, fecha para afastar */
        if (other) {
          const gap = (d: Dot) => Math.max(20, Math.hypot(d.x - other.x, d.y - other.y));
          zoom.current(gap({ x: e.clientX, y: e.clientY }) / gap(from));
        }
        fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      },
      up = (e: PointerEvent) => fingers.delete(e.pointerId),
      press = (e: KeyboardEvent) => {
        const key = e.key.toLowerCase();
        if (key in WALK) {
          e.preventDefault();
          held.add(key);
        } else if (key === '+' || key === '=') zoom.current(1.3);
        else if (key === '-') zoom.current(1 / 1.3);
      },
      release = (e: KeyboardEvent) => held.delete(e.key.toLowerCase()),
      drop = () => held.clear();
    c.addEventListener('wheel', wheel, { passive: false });
    c.addEventListener('pointerdown', down);
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    window.addEventListener('keydown', press);
    window.addEventListener('keyup', release);
    window.addEventListener('blur', drop);
    return () => {
      cancelAnimationFrame(id);
      c.removeEventListener('wheel', wheel);
      c.removeEventListener('pointerdown', down);
      c.removeEventListener('pointermove', move);
      c.removeEventListener('pointerup', up);
      c.removeEventListener('pointercancel', up);
      window.removeEventListener('keydown', press);
      window.removeEventListener('keyup', release);
      window.removeEventListener('blur', drop);
    };
  }, [area]);

  return (
    <div className="pause" role="dialog" aria-modal="true" aria-label="Mapa">
      <div className="map-box">
        <h2>{area ? AREA_NAMES[area] : 'Mapa'}</h2>
        <div className="map-sheet">
          <canvas
            ref={canvas}
            role="img"
            aria-label={
              area && `Mapa com ${LANDMARKS[area].map(([, , , name]) => known(name)).join(', ') || 'a sala'}`
            }
          />
          <div className="map-zoom">
            <button aria-label="Aproximar" title="Aproximar" onClick={() => zoom.current(1.3)}>
              +
            </button>
            <button aria-label="Afastar" title="Afastar" onClick={() => zoom.current(1 / 1.3)}>
              −
            </button>
          </div>
        </div>
        <div className="map-foot">
          <ul className="map-key">
            <li className="you">Você</li>
            <li className="main">Missão principal</li>
            <li className="side">Missão secundária</li>
            <li className="foe">Inimigo</li>
          </ul>
          <button className="map-close" ref={close} onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
