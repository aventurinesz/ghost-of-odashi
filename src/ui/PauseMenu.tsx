import { useEffect, useRef, useState, type KeyboardEvent as Keys } from 'react';
import { GOALS } from '../art/goals';
import type { Director } from '../game/Director';
import { game } from '../state/game';
import { OptionsPanel } from './OptionsPanel';
import { useFullscreen } from './useFullscreen';

/** Pausa: o jogo congela, e daqui se chega às opções e à tela de entrada. */
export function PauseMenu({ director }: { director: Director }) {
  const { quest } = game.use();
  const [options, setOptions] = useState(false);
  const full = useFullscreen();
  const menu = useRef<HTMLElement>(null);
  const goal = GOALS[quest];

  useEffect(() => {
    if (!options) menu.current?.querySelector('button')?.focus({ preventScroll: true });
  }, [options]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.repeat) return;
      if (options) setOptions(false);
      else director.pauseGame(false);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [options, director]);

  const onKeyDown = (e: Keys) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = [...(menu.current?.querySelectorAll('button') ?? [])],
      i = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  };

  return (
    <div className="pause" role="dialog" aria-modal="true" aria-label="Pausa">
      <div className="pause-box pixel-box">
        <h2>{options ? 'Opções' : 'Pausa'}</h2>
        {options ? (
          <OptionsPanel onClose={() => setOptions(false)} />
        ) : (
          <>
            {goal && (
              <p className="pause-goal">
                <small>Objetivo</small>
                {goal}
              </p>
            )}
            <nav ref={menu} onKeyDown={onKeyDown}>
              <button onClick={() => director.pauseGame(false)}>Continuar</button>
              <button onClick={() => setOptions(true)}>Opções</button>
              {full.supported && (
                <button onClick={full.toggle}>{full.on ? 'Sair da tela cheia' : 'Tela cheia'}</button>
              )}
              <button onClick={() => director.openTitle()}>Voltar à tela de entrada</button>
            </nav>
            <p className="pause-note">O jogo salva sozinho enquanto você anda.</p>
          </>
        )}
      </div>
    </div>
  );
}
