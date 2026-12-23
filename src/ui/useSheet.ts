import { useEffect, useRef } from 'react';

/** Tela aberta por cima do jogo parado: fecha com Esc ou com a tecla que a abriu. Devolve o botão de fechar. */
export function useSheet(letter: string, onClose: () => void) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => close.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!e.repeat && (e.key === 'Escape' || e.key.toLowerCase() === letter)) onClose();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [letter, onClose]);
  return close;
}
