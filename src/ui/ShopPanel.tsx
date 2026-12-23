import { WEAPONS, type WeaponId } from '../art/arsenal';
import { audio } from '../audio/AudioDirector';
import { game } from '../state/game';
import { FOR_SALE, arsenal, buy } from '../state/purse';
import { saveNow } from '../state/save';
import { Coins } from './Coins';
import { Glyph } from './Glyph';
import { ItemIcon } from './ItemIcon';
import { Moves } from './Moves';
import { useSheet } from './useSheet';

/** A barraca da vendedora: as armas, a história de cada uma e o preço. */
export function ShopPanel({ onClose }: { onClose: () => void }) {
  const state = game.use(),
    { coins } = state,
    mine = arsenal(state),
    close = useSheet('e', onClose),
    take = (id: WeaponId) => {
      if (!buy(id)) return;
      audio.success();
      saveNow();
    };
  return (
    <div className="pause" role="dialog" aria-modal="true" aria-label="Loja">
      <div className="pause-box pixel-box shop">
        <h2>Loja de armas</h2>
        <Coins n={coins} />
        <ul className="wares">
          {FOR_SALE.map((id) => {
            const { name, kind, about, price } = WEAPONS[id],
              owned = mine.includes(id),
              short = price - coins;
            return (
              <li key={id} className="ware">
                <ItemIcon id={id} />
                <h3>{name}</h3>
                <small>{kind}</small>
                <p>{about}</p>
                <Moves id={id} />
                <button disabled={owned || short > 0} onClick={() => take(id)}>
                  {owned ? (
                    'Já é sua'
                  ) : (
                    <>
                      Comprar <Glyph name="coin" /> {price}
                      {short > 0 && ` (faltam ${short})`}
                    </>
                  )}
                </button>
              </li>
            );
          })}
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
