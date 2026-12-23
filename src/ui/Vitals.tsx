import { useEffect, useRef } from 'react';
import { portrait } from '../pixel/portrait';
import { game } from '../state/game';
import { stats, worth } from '../state/stats';
import { vitals } from '../state/vitals';

/** lado do quadradinho com o rosto, em pontos do retrato */
const FACE = 80;

function Bar({ kind, name, value }: { kind: 'life' | 'stamina'; name: string; value: number }) {
  const full = worth(kind, stats.use()[kind]);
  const width = { width: `${(value / full) * 100}%` };
  return (
    <div
      className={`bar-box ${kind} ${value <= full * 0.25 ? 'low' : ''}`}
      role="meter"
      aria-label={name}
      aria-valuemin={0}
      aria-valuemax={full}
      aria-valuenow={value}
    >
      {/* o que acabou de ser perdido ainda aparece por um instante */}
      <i className="lost" style={width} />
      <i className="left" style={width} />
    </div>
  );
}

/** Rosto de quem joga, com a vida e a estamina. */
export function Vitals({ shown }: { shown: boolean }) {
  const { hero } = game.use(),
    { life, stamina, tired } = vitals.use();
  const face = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const image = portrait(hero, 'calm');
    if (image) face.current?.getContext('2d')?.drawImage(image, -32, -32);
  }, [hero]);

  return (
    <div className={`vitals ${shown ? '' : 'off'}`}>
      <canvas ref={face} width={FACE} height={FACE} aria-hidden="true" />
      <div>
        <Bar kind="life" name="Vida" value={life} />
        {/* a chave nova recomeça o tremor a cada vez que falta estamina */}
        <div key={tired} className={tired ? 'tired' : ''}>
          <Bar kind="stamina" name="Estamina" value={stamina} />
        </div>
      </div>
    </div>
  );
}
