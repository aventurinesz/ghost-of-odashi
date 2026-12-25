import { useEffect } from 'react';
import { walk } from '../game/walk';
import { game } from '../state/game';

const KEYS = ['e', ' ', 'enter', 'j', 'f'];

/** Meditando: qualquer tecla de ação, clique ou toque acompanha a respiração. */
export function Breath() {
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!KEYS.includes(e.key.toLowerCase()) || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      if (!e.repeat) walk.ask('talk');
    };
    const touch = (e: PointerEvent) => {
      if (!(e.target as Element).closest('button')) walk.ask('talk');
    };
    window.addEventListener('keydown', key);
    window.addEventListener('pointerdown', touch);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('pointerdown', touch);
    };
  }, []);
  return (
    <div className="prompt pixel-box breath">
      <span>Aperte quando o círculo de luz tocar o traço</span>
      <button onClick={() => game.set({ breathing: false })}>Parar</button>
    </div>
  );
}
