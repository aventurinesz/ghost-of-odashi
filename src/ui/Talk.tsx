import { useCallback, useEffect, useState } from 'react';
import { audio } from '../audio/AudioDirector';
import type { Face } from '../pixel/portrait';
import { PACE, settings } from '../state/settings';
import { Portrait } from './Portrait';

/** a voz soa a cada tanto tempo, seja qual for a velocidade, em milésimos de segundo */
const SYLLABLE = 90;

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
  const pace = PACE[settings.use().pace];
  const [shown, setShown] = useState(pace ? 0 : text.length);
  const whole = shown >= text.length;

  /* a fala inteira de uma vez ainda tem um som, para se saber quem fala */
  useEffect(() => {
    if (!PACE[settings.get().pace]) audio.voice(who, warped);
  }, [who, warped]);

  useEffect(() => {
    if (whole) return;
    const timer = window.setTimeout(() => {
      setShown(shown + 1);
      if (shown % Math.round(SYLLABLE / (pace || SYLLABLE)) === 0 && text[shown] !== ' ')
        audio.voice(who, warped);
    }, pace);
    return () => window.clearTimeout(timer);
  }, [shown, whole, text, who, warped, pace]);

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
