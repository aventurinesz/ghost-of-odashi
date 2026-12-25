import { EMBER_TEXT } from '../art/cityScript';
import { ART_TEXT, LIGHT_TEXT } from '../art/lightScript';
import { empowered, game, mastered } from '../state/game';
import { ARTS, harmonyFor, light, shineOf } from '../state/light';
import { TOP } from '../state/stats';
import { choose } from './Arts';
import { Icon } from './Icon';
import { useSheet } from './useSheet';

/** O poder de luz: o nível, a harmonia da meditação e as três habilidades. */
export function LightPanel({ onClose }: { onClose: () => void }) {
  const { level, harmony, art } = light.use(),
    { quest } = game.use(),
    close = useSheet('h', onClose),
    top = level >= TOP,
    need = harmonyFor(level);
  return (
    <div className="pause" role="dialog" aria-modal="true" aria-label={LIGHT_TEXT.name}>
      <div className="pause-box pixel-box stats lights">
        <h2>{LIGHT_TEXT.name}</h2>
        <div className="stat light">
          <span className="stat-seal">
            <Icon name="light" />
          </span>
          <div className="stat-text">
            <b>Nível {level}</b>
            <small>Fortalece os golpes de luz e as habilidades</small>
            <span className="stat-level" role="img" aria-label={`Nível ${level} de ${TOP}`}>
              {Array.from({ length: TOP }, (_, i) => (
                <i key={i} className={i < level ? 'on' : ''} />
              ))}
            </span>
            <span className="stat-worth">+{shineOf(level)}%</span>
          </div>
        </div>
        <div className="harmony">
          <span>Harmonia</span>
          <span className="harmony-bar">
            <i style={{ width: `${top ? 100 : (harmony / need) * 100}%` }} />
          </span>
          <span>{top ? 'Máximo' : `${harmony}/${need}`}</span>
        </div>
        {mastered(quest) && (
          <ul className="art-cards">
            {ARTS.map((a, i) => (
              <li key={a}>
                <button aria-pressed={a === art} onClick={() => choose(a)}>
                  <Icon name={a} />
                  <b>{ART_TEXT[a].name}</b>
                  <em>
                    {ART_TEXT[a].kind} · tecla {i + 1}
                  </em>
                  <span>{ART_TEXT[a].about}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {empowered() && <p className="stats-ember">{EMBER_TEXT}</p>}
        <p className="pause-note">Medite nas pedras do Vale das Termas para juntar harmonia.</p>
        <nav>
          <button ref={close} onClick={onClose}>
            Fechar
          </button>
        </nav>
      </div>
    </div>
  );
}
