import { useEffect, useRef } from 'react';
import { PORTS, type Port } from '../art/yuraiScript';
import { VIEW, paintPort } from '../pixel/portIcon';
import { game } from '../state/game';
import { useSheet } from './useSheet';

function Scenery({ id }: { id: Port }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const x = canvas.current?.getContext('2d');
    if (x) paintPort(x, id);
  }, [id]);
  return <canvas ref={canvas} width={VIEW.w} height={VIEW.h} aria-hidden="true" />;
}

/** O braço de luz vai abrir um portal: escolher para onde. */
export function TravelPanel({ onClose }: { onClose: () => void }) {
  const { travel } = game.use(),
    close = useSheet('t', onClose),
    go = (id: Port) => {
      game.set({ going: id });
      onClose();
    };
  return (
    <div className="pause" role="dialog" aria-modal="true" aria-label="Abrir um portal">
      <div className="pause-box pixel-box travel">
        <h2>Abrir um portal</h2>
        <ul className="ports">
          {(Object.keys(PORTS) as Port[]).map((id) => (
            <li key={id}>
              <button disabled={id === travel} onClick={() => go(id)}>
                <Scenery id={id} />
                <b>{PORTS[id].name}</b>
                <span>{id === travel ? 'Você está aqui.' : PORTS[id].about}</span>
              </button>
            </li>
          ))}
        </ul>
        <nav>
          <button ref={close} onClick={onClose}>
            Fechar
          </button>
        </nav>
      </div>
    </div>
  );
}
