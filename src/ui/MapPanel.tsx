import { useEffect, useRef } from 'react';
import { AREA_NAMES, LANDMARKS } from '../art/places';
import { cl } from '../art/util';
import { bearings } from '../game/compass';
import { areaOf, landOf } from '../pixel/atlas';
import { game, travels } from '../state/game';
import { radar, type Dot } from '../state/radar';
import { BLUE, GOLD, beacon, foe, gateway, heading, hero } from './chartArt';
import { scroll } from './scroll';
import { useSheet } from './useSheet';

/** O mapa aberto: um pergaminho antigo da área inteira, com os nomes dos lugares. */
export function MapPanel({ onClose }: { onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null),
    close = useSheet('m', onClose),
    { quest } = game.use(),
    area = areaOf(radar.land);

  useEffect(() => {
    const c = canvas.current,
      x = c?.getContext('2d');
    if (!c || !x || !area) return;
    let id = 0;
    const { w, h } = landOf(area);
    const paint = (now: number) => {
      id = requestAnimationFrame(paint);
      const box = c.closest<HTMLElement>('.map-box')!,
        t = now / 1000,
        dpr = Math.min(2, window.devicePixelRatio || 1),
        /* o papel vai de um lado ao outro da tela, e a área fica no meio dele */
        rest = box.offsetHeight - c.offsetHeight + 24,
        across = box.clientWidth - 44,
        /* sempre em panorama; só no celular em pé ele ocupa o que der */
        tall = Math.min(Math.max(150, window.innerHeight - rest), across < 600 ? 1e4 : across / 1.75),
        fit = Math.min(across / w, tall / h),
        W = Math.round(across * dpr),
        H = Math.round(h * fit * dpr);
      if (W < 2 || H < 2) return;
      if (c.width !== W || c.height !== H) {
        c.width = W;
        c.height = H;
        c.style.width = `${W / dpr}px`;
        c.style.height = `${H / dpr}px`;
      }
      const k = H / h,
        ox = (W - w * k) / 2,
        /* em mapas estreitos, os desenhos diminuem */
        u = dpr * cl(Math.min(w * k, H) / dpr / 520, H / dpr < 330 ? 0.55 : across < 600 ? 0.72 : 0.92, 1.25),
        on = ({ x: X, y: Y }: Dot): [number, number] => [ox + X * k, Y * k];
      x.clearRect(0, 0, W, H);
      x.drawImage(scroll(area, W, H, u, { k, ox }), 0, 0);
      const { main, side, portal } = bearings(area);
      if (portal) gateway(x, ...on(portal), 12 * u, t);
      for (const f of radar.foes()) foe(x, ...on(f), 4.5 * u, t);
      for (const p of side) beacon(x, ...on(p), 7 * u, BLUE, t, '#1d5f96');
      for (const p of main) beacon(x, ...on(p), 8.5 * u, GOLD, t, '#a5322a');
      const { body } = radar;
      if (body) hero(x, ox + body.x * k, (body.y - 8) * k, 9 * u, heading(body, 0.02), true);
    };
    id = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(id);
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
              area && `Mapa com ${LANDMARKS[area].map(([, , , name]) => name).join(', ') || 'a sala'}`
            }
          />
        </div>
        <div className="map-foot">
          <ul className="map-key">
            <li className="you">Você</li>
            <li className="main">Missão principal</li>
            <li className="side">Missão secundária</li>
            <li className="foe">Inimigo</li>
            {travels(quest) && <li className="gateway">Portal</li>}
          </ul>
          <button className="map-close" ref={close} onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
