import { game } from '../state/game';
import { settings } from '../state/settings';

export function Captions() {
  const { mode, caption, captionOn } = game.use();
  const { captions } = settings.use();
  if ((mode !== 'film' && mode !== 'home') || captions === 'off') return null;
  return (
    <p className={`caption ${captionOn ? 'on' : ''}`} aria-live="polite">
      {caption}
    </p>
  );
}
