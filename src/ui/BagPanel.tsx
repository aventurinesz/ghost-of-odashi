import { useEffect, useRef, useState } from 'react';
import { ITEMS, carried, type ItemId } from '../art/bag';
import { ITEM, paintItem } from '../pixel/itemIcon';
import { game } from '../state/game';
import { useSheet } from './useSheet';

/** quantos espaços a sacola mostra */
const SLOTS = 12;

function ItemIcon({ id }: { id: ItemId }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const x = canvas.current?.getContext('2d');
    if (x) paintItem(x, id);
  }, [id]);
  return <canvas ref={canvas} width={ITEM} height={ITEM} aria-hidden="true" />;
}

/** Inventário: o que se carrega. O jogo fica parado enquanto a tela está aberta. */
export function BagPanel({ onClose }: { onClose: () => void }) {
  const things = carried(game.use()),
    [picked, setPicked] = useState(things[0]?.id),
    close = useSheet('i', onClose),
    item = picked && ITEMS[picked];
  return (
    <div className="pause" role="dialog" aria-modal="true" aria-label="Inventário">
      <div className="pause-box pixel-box bag-box">
        <h2>Inventário</h2>
        <ul className="slots">
          {Array.from({ length: SLOTS }, (_, i) => {
            const thing = things[i];
            return (
              <li key={i}>
                {thing && (
                  <button
                    aria-label={`${ITEMS[thing.id].name}${thing.count > 1 ? `, ${thing.count}` : ''}`}
                    aria-pressed={picked === thing.id}
                    onClick={() => setPicked(thing.id)}
                    onPointerEnter={() => setPicked(thing.id)}
                    onFocus={() => setPicked(thing.id)}
                  >
                    <ItemIcon id={thing.id} />
                    {thing.count > 1 && <b>{thing.count}</b>}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <div className="bag-about" role="status">
          {item ? (
            <>
              <b>{item.name}</b>
              {item.tag && <em>{item.tag}</em>}
              <p>{item.about}</p>
            </>
          ) : (
            <p>Você ainda não carrega nada.</p>
          )}
        </div>
        <nav>
          <button ref={close} onClick={onClose}>
            Fechar
          </button>
        </nav>
      </div>
    </div>
  );
}
