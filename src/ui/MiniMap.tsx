import { useEffect, useRef, useState } from 'react';
import { AREA_NAMES, LANDMARKS, type AreaId } from '../art/places';
import { TAU, cl } from '../art/util';
import { bearings } from '../game/compass';
import { areaOf, chart, indoors, landOf } from '../pixel/atlas';
import { game } from '../state/game';
import { radar, type Dot } from '../state/radar';
import {
  BLUE,
  GOLD,
  PAD,
  RIM,
  beacon,
  bezel,
  dusk,
  foe,
  gateway,
  heading,
  hero,
  pointer,
  seal,
} from './chartArt';

/** quanto do mapa cabe do centro à beirada, em pontos do jogo */
const REACH = 250;
/** perto do fim do mapa, o centro para antes, para não mostrar só o vazio */
const HOLD = 0.62;
const hold = (n: number, size: number, r: number): number => (size < r * 2 ? size / 2 : cl(n, r, size - r));

/** Minimapa redondo: o lugar de verdade, visto do alto, com quem joga, as missões, os inimigos e os pontos importantes. */
export function MiniMap({ shown, onOpen }: { shown: boolean; onOpen: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    [area, setArea] = useState<AreaId>();

  useEffect(() => {
    const c = canvas.current,
      x = c?.getContext('2d');
    if (!c || !x || !shown) return;
    let id = 0,
      last = performance.now(),
      /* aparece aos poucos quando a pintura do lugar fica pronta */
      clear = 0,
      here: AreaId | undefined;
    const paint = (now: number) => {
      id = requestAnimationFrame(paint);
      const dt = Math.min(0.1, (now - last) / 1000),
        t = now / 1000,
        { land, body, foes, gloom } = radar,
        place = areaOf(land);
      last = now;
      if (!place || !body) return;
      if (place !== here) {
        here = place;
        clear = 0;
        setArea(place);
      }
      const size = Math.round(c.clientWidth * Math.min(3, window.devicePixelRatio || 1));
      if (!size) return;
      if (c.width !== size) c.width = c.height = size;
      const { w, h } = landOf(place),
        m = size / 2,
        r = m - size * (PAD + RIM),
        /* tamanhos de setas e desenhos, para a tela de 180 pontos */
        u = size / 180,
        reach = Math.min(REACH, Math.max(w, h) * 0.3),
        k = r / reach,
        cx = hold(body.x, w, reach * HOLD),
        cy = hold(body.y - 12, h, reach * HOLD),
        on = ({ x: X, y: Y }: Dot): [number, number] => [m + (X - cx) * k, m + (Y - cy) * k];
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, size, size);
      x.save();
      x.beginPath();
      x.arc(m, m, r + 1, 0, TAU);
      x.clip();
      const night = x.createRadialGradient(m, m, 0, m, m, r);
      night.addColorStop(0, '#26303a');
      night.addColorStop(1, '#10131c');
      x.fillStyle = night;
      x.fillRect(0, 0, size, size);
      const image = chart(place);
      if (image) {
        clear = Math.min(1, clear + dt * 2.5);
        x.globalAlpha = clear;
        x.imageSmoothingEnabled = true;
        x.imageSmoothingQuality = 'high';
        const [X, Y] = on({ x: 0, y: 0 });
        x.drawImage(image, X, Y, w * k, h * k);
        x.globalAlpha = 1;
      }
      dusk(
        x,
        size,
        size,
        gloom * (indoors(place) ? 0.25 : 0.65),
        game.get().quest === 'attack' && place === 'village',
      );
      const { main, side, portal } = bearings(place),
        /* o desenho do lugar dá vez ao ponto da missão */
        busy = [...main, ...side, ...(portal ? [portal] : []), body].map(on);
      for (const [X, Y, sign] of LANDMARKS[place]) {
        const [a, b] = on({ x: X, y: Y });
        if (Math.hypot(a - m, b - m) > r || busy.some(([p, q]) => Math.hypot(p - a, q - b) < 11 * u))
          continue;
        seal(x, a, b, 7.5 * u, sign);
      }
      if (portal) gateway(x, ...on(portal), 7 * u, t);
      for (const f of foes()) {
        const [a, b] = on(f);
        if (Math.hypot(a - m, b - m) < r) foe(x, a, b, 3.4 * u, t);
      }
      hero(x, ...on({ x: body.x, y: body.y - 8 }), 6 * u, heading(body, dt));
      x.restore();
      x.drawImage(bezel(size), 0, 0);
      /* por cima da moldura: missões perto pulsam, e as distantes apontam o caminho, uma seta para cada lado */
      const turns: number[] = [];
      for (const [list, color, s] of [
        [main, GOLD, 5.6],
        [side, BLUE, 4.6],
      ] as const)
        for (const p of list) {
          const [a, b] = on(p),
            away = Math.hypot(a - m, b - m),
            edge = r - 12 * u;
          if (away <= edge) beacon(x, a, b, s * u, color, t);
          else {
            const turn = Math.atan2(b - m, a - m);
            if (turns.some((o) => Math.cos(o - turn) > 0.9)) continue;
            turns.push(turn);
            pointer(x, m + Math.cos(turn) * edge, m + Math.sin(turn) * edge, turn, (s + 1.4) * u, color);
          }
        }
    };
    id = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(id);
  }, [shown]);

  return (
    <button
      className={`minimap ${shown ? '' : 'off'}`}
      title="Mapa (M)"
      aria-label={`Abrir o mapa${area ? `: ${AREA_NAMES[area]}` : ''}`}
      disabled={!shown}
      onClick={onOpen}
    >
      <canvas ref={canvas} aria-hidden="true" />
      {area && <span key={area}>{AREA_NAMES[area]}</span>}
    </button>
  );
}
