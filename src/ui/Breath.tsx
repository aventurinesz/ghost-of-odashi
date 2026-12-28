import { useEffect } from 'react';
import { walk } from '../game/walk';

const KEYS = ['e', ' ', 'enter', 'j', 'f'];

/** Meditando ou forjando: qualquer tecla de ação, clique ou toque marca o tempo. */
export function Breath({ hint, onStop }: { hint: string; onStop: () => void }) {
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
      <span>{hint}</span>
      <button onClick={onStop}>Parar</button>
    </div>
  );
}
