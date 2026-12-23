import { useEffect, useRef } from 'react';
import { STAT_TEXT } from '../art/trainingScript';
import { game } from '../state/game';
import { saveNow } from '../state/save';
import { STATS, TOP, costOf, stats, worth, type Stat } from '../state/stats';
import { raise } from '../state/vitals';
import { Icon } from './Icon';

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

/** Atributos: gastar a experiência do treino. O jogo fica parado enquanto a tela está aberta. */
export function StatsPanel({ onClose }: { onClose: () => void }) {
  const { xp } = stats.use();
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => close.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!e.repeat && (e.key === 'Escape' || e.key.toLowerCase() === 'c')) onClose();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);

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
        </ul>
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
