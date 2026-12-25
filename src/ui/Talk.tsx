import { useCallback, useEffect, useState } from 'react';
import { audio } from '../audio/AudioDirector';
import type { Face } from '../pixel/portrait';
import { calm } from '../state/game';
import { Portrait } from './Portrait';

/** milésimos de segundo por letra */
const PER_LETTER = 30;

interface Props {
  who: string;
  /** de quem é o retrato */
  face: Face;
  text: string;
  /** a voz sai distorcida, e as letras também */
  warped?: boolean;
  onNext: () => void;
}

/** Uma fala, que aparece letra por letra. Apertar uma vez mostra tudo; apertar de novo passa adiante. */
export function Talk({ who, face, text, warped = false, onNext }: Props) {
  const [shown, setShown] = useState(calm ? text.length : 0);
  const whole = shown >= text.length;

  useEffect(() => {
    if (whole) return;
    const timer = window.setTimeout(() => {
      setShown(shown + 1);
      if (shown % 3 === 0 && text[shown] !== ' ') audio.voice(who, warped);
    }, PER_LETTER);
    return () => window.clearTimeout(timer);
  }, [shown, whole, text, who, warped]);

  const press = useCallback(() => {
    if (whole) onNext();
    else setShown(text.length);
  }, [whole, onNext, text]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k !== 'e' && k !== 'enter' && k !== ' ') return;
      /* o botão não repete o clique, nem com a tecla segurada */
      e.preventDefault();
      if (!e.repeat) press();
    };
    const up = (e: KeyboardEvent) => e.key === ' ' && e.preventDefault();
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', up);
    };
  }, [press]);

  return (
    <button
      className={`talk pixel-box ${warped ? 'warped' : ''}`}
      autoFocus
      aria-label={`${who}: ${text}`}
      onClick={press}
    >
      <Portrait who={face} talking={!whole} />
      <b>{who}</b>
      <span className="said">
        {text.slice(0, shown)}
        {/* o resto já ocupa lugar, para as palavras não pularem de linha */}
        <span className="unsaid">{text.slice(shown)}</span>
      </span>
      <i className={whole ? '' : 'unsaid'}>
        <kbd>E</kbd> Continuar
      </i>
    </button>
  );
}
