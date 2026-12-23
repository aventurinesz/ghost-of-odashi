import { useEffect, useRef, useState } from 'react';
import type { Director } from '../game/Director';
import { game } from '../state/game';

const nextPaint = () => new Promise<void>((ok) => requestAnimationFrame(() => setTimeout(ok, 30)));

/** Carrega o Phaser e a pintura procedural depois que a tela de carregamento já apareceu. */
export function useDirector() {
  const stage = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const [director, setDirector] = useState<Director>();

  useEffect(() => {
    if (started.current || !stage.current) return;
    started.current = true;
    const parent = stage.current;
    void (async () => {
      try {
        await nextPaint();
        const mod = await import('../game/Director');
        const d = new mod.Director(parent);
        if (import.meta.env.DEV) Object.assign(window, { director: d });
        setDirector(d);
      } catch (e) {
        console.error(e);
        game.set({ mode: 'failed' });
      }
    })();
  }, []);

  return { stage, director };
}
