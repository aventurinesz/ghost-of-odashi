import { useEffect } from 'react';
import { pluck } from '../game/duet';
import { game } from '../state/game';

/** as quatro cordas, da mais grave à mais aguda, e as teclas de cada uma */
const STRINGS = [
  ['◀', 'Primeira corda', 'arrowleft', 'a'],
  ['▼', 'Segunda corda', 'arrowdown', 's'],
  ['▲', 'Terceira corda', 'arrowup', 'w'],
  ['▶', 'Quarta corda', 'arrowright', 'd'],
] as const;

/** O alaúde na mão de quem joga: setas, WASD ou toque nas cordas. */
export function Strings({ turn, lit, wrong }: { turn: boolean; lit: number | undefined; wrong: boolean }) {
  useEffect(() => {
    if (!turn) return;
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const n = STRINGS.findIndex(([, , a, b]) => a === e.key.toLowerCase() || b === e.key.toLowerCase());
      if (n < 0) return;
      e.preventDefault();
      if (!e.repeat) pluck(n);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [turn]);
  return (
    <div className={`strings pixel-box ${wrong ? 'wrong' : ''}`}>
      <p>
        {turn
          ? 'Sua vez: repita com as setas ou tocando nas cordas'
          : wrong
            ? 'Quase. Ela vai tocar de novo.'
            : 'Escute e guarde a ordem'}
      </p>
      <div>
        {STRINGS.map(([sign, name], n) => (
          <button
            key={name}
            aria-label={name}
            className={lit === n ? 'lit' : ''}
            disabled={!turn}
            onPointerDown={() => pluck(n)}
            onKeyDown={(e) => {
              if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
              e.preventDefault();
              pluck(n);
            }}
          >
            {sign}
          </button>
        ))}
      </div>
      <button className="stop" onClick={() => game.set({ song: undefined })}>
        Parar
      </button>
    </div>
  );
}
