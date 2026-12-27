import { game } from '../state/game';
import { settings } from '../state/settings';

export function Captions() {
  const { mode, caption, captionOn, near } = game.use();
  const { subtitles } = settings.use();
  /* no jogo, os avisos importam: só as legendas do filme podem sumir */
  if (mode !== 'home' && !(mode === 'film' && subtitles)) return null;
  return (
    <p className={`caption ${captionOn ? 'on' : ''} ${near ? 'above' : ''}`} aria-live="polite">
      {caption}
    </p>
  );
}
