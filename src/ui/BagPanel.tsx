import { useState } from 'react';
import { WEAPONS } from '../art/arsenal';
import { ITEMS, carried } from '../art/bag';
import { audio } from '../audio/AudioDirector';
import { game } from '../state/game';
import { arsenal, equip } from '../state/purse';
import { saveNow } from '../state/save';
import { Coins } from './Coins';
import { ItemIcon } from './ItemIcon';
import { Moves } from './Moves';
import { useSheet } from './useSheet';

/** quantos espaços a sacola mostra */
const SLOTS = 12;

/** Inventário: o que se carrega. O jogo fica parado enquanto a tela está aberta. */
export function BagPanel({ onClose }: { onClose: () => void }) {
  const state = game.use(),
    things = carried(state),
    [picked, setPicked] = useState(things[0]?.id),
    close = useSheet('i', onClose),
    item = picked && ITEMS[picked],
    arm = arsenal(state).find((id) => id === picked),
    inUse = arm === state.weapon,
    hold = () => {
      if (!arm) return;
      equip(arm);
      audio.slice(true);
      saveNow();
    };
  return (
    <div className="pause" role="dialog" aria-modal="true" aria-label="Inventário">
      <div className="pause-box pixel-box bag-box">
        <h2>Inventário</h2>
        <Coins n={state.coins} />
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
                    {thing.id === state.weapon && <i aria-label="em uso" />}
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
              {arm ? (
                <button disabled={inUse} onClick={hold}>
                  {inUse ? 'Em uso' : 'Usar'}
                </button>
              ) : (
                item.tag && <em>{item.tag}</em>
              )}
              {arm && <small>{WEAPONS[arm].kind}</small>}
              <p>{item.about}</p>
              {arm && <Moves id={arm} />}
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
