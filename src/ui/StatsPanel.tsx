import { STAT_TEXT } from '../art/trainingScript';
import { EMBER_TEXT } from '../art/cityScript';
import { LIGHT_TEXT } from '../art/lightScript';
import { empowered, game, meditates } from '../state/game';
import { light, shineOf } from '../state/light';
import { saveNow } from '../state/save';
import { STATS, TOP, costOf, stats, worth, type Stat } from '../state/stats';
import { raise } from '../state/vitals';
import { Icon } from './Icon';
import { useSheet } from './useSheet';

const show = (stat: Stat, level: number) =>
  stat === 'strength' ? `+${worth(stat, level)}%` : `${worth(stat, level)}`;

function Row({ stat }: { stat: Stat }) {
  const s = stats.use(),
    level = s[stat],
    top = level >= TOP,
    cost = costOf(level),
    can = !top && s.xp >= cost,
    { name, about } = STAT_TEXT[stat];
  return (
    <li className={`stat ${stat}`}>
      <span className="stat-seal">
        <Icon name={stat} />
      </span>
      <div className="stat-text">
        <b>{name}</b>
        <small>{about}</small>
        {/* a chave nova faz os quadradinhos brilharem quando o nível sobe */}
        <span key={level} className="stat-level" role="img" aria-label={`Nível ${level} de ${TOP}`}>
          {Array.from({ length: TOP }, (_, i) => (
            <i key={i} className={i < level ? 'on' : ''} />
          ))}
        </span>
        <span className="stat-worth">
          {show(stat, level)}
          {!top && <em> → {show(stat, level + 1)}</em>}
        </span>
      </div>
      <button
        aria-disabled={!can}
        aria-label={top ? `${name} no máximo` : `Melhorar ${name} por ${cost} de experiência`}
        onClick={() => {
          if (!can || !raise(stat)) return;
          /* a primeira melhoria cumpre a missão do treino */
          if (game.get().quest === 'train') game.set({ quest: 'free' });
          saveNow();
        }}
      >
        {top ? (
          'Máximo'
        ) : (
          <>
            Melhorar
            <small>{cost} EXP</small>
          </>
        )}
      </button>
    </li>
  );
}

/** o poder de luz, que não se compra: só mostra o nível e abre a tela dele */
function LightRow({ onOpen }: { onOpen: () => void }) {
  const { level } = light.use();
  return (
    <li className="stat light">
      <span className="stat-seal">
        <Icon name="light" />
      </span>
      <div className="stat-text">
        <b>{LIGHT_TEXT.name}</b>
        <small>{LIGHT_TEXT.about}</small>
        <span className="stat-level" role="img" aria-label={`Nível ${level} de ${TOP}`}>
          {Array.from({ length: TOP }, (_, i) => (
            <i key={i} className={i < level ? 'on' : ''} />
          ))}
        </span>
        <span className="stat-worth">+{shineOf(level)}%</span>
      </div>
      <button onClick={onOpen}>Ver</button>
    </li>
  );
}

/** Atributos: gastar a experiência do treino. O jogo fica parado enquanto a tela está aberta. */
export function StatsPanel({ onClose, onLight }: { onClose: () => void; onLight: () => void }) {
  const { xp } = stats.use();
  const close = useSheet('c', onClose);

  return (
    <div className="pause" role="dialog" aria-modal="true" aria-label="Atributos">
      <div className="pause-box pixel-box stats">
        <h2>Atributos</h2>
        <p className="stats-xp" role="status">
          Experiência <b>{xp}</b>
        </p>
        <ul>
          {STATS.map((k) => (
            <Row key={k} stat={k} />
          ))}
          {meditates(game.get().quest) && <LightRow onOpen={onLight} />}
        </ul>
        {empowered() && <p className="stats-ember">{EMBER_TEXT}</p>}
        <p className="pause-note">Treine nos troncos para ganhar experiência.</p>
        <nav>
          <button ref={close} onClick={onClose}>
            Fechar
          </button>
        </nav>
      </div>
    </div>
  );
}
