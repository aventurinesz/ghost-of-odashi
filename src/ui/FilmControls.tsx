import { useEffect, useRef, useState } from 'react';
import type { Director } from '../game/Director';
import { game } from '../state/game';
import { useFullscreen } from './useFullscreen';

/** Controles da cutscene: aparecem ao mover o mouse, tocar ou focar, e somem sozinhos. */
export function FilmControls({ director }: { director: Director }) {
  const { paused, muted } = game.use();
  const [shown, setShown] = useState(true);
  const timer = useRef(0);
  const full = useFullscreen();

  useEffect(() => {
    const poke = () => {
      setShown(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setShown(false), 2600);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') director.openChoose();
      else if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) {
        e.preventDefault();
        director.togglePause();
        poke();
      }
    };
    poke();
    window.addEventListener('pointermove', poke);
    window.addEventListener('pointerdown', poke);
    window.addEventListener('focusin', poke);
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer.current);
      window.removeEventListener('pointermove', poke);
      window.removeEventListener('pointerdown', poke);
      window.removeEventListener('focusin', poke);
      window.removeEventListener('keydown', onKey);
    };
  }, [director]);

  return (
    <div className={`controls ${shown || paused ? 'shown' : ''}`}>
      <button onClick={() => director.togglePause()}>{paused ? 'Continuar' : 'Pausar'}</button>
      <button onClick={() => director.toggleMute()}>Som: {muted ? 'desligado' : 'ligado'}</button>
      {full.supported && <button onClick={full.toggle}>Tela cheia</button>}
      <button onClick={() => director.openChoose()}>Pular</button>
    </div>
  );
}
