import { useCallback, useEffect, useState } from 'react';

export function useFullscreen() {
  const root = document.documentElement;
  const [on, setOn] = useState(false);
  useEffect(() => {
    const sync = () => setOn(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  const toggle = useCallback(() => {
    const done = document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen();
    done.catch(() => {
      /* o navegador pode recusar; o jogo segue na janela */
    });
  }, [root]);
  return { on, toggle, supported: typeof root.requestFullscreen === 'function' };
}
