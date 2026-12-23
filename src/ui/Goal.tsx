import { useEffect, useRef } from 'react';
import { GOALS } from '../art/goals';
import { ICON, paintGoal } from '../pixel/goalIcon';
import { PADDIES } from '../pixel/rice';
import { game } from '../state/game';

/** Quadro do objetivo, abaixo da vida e da estamina: o que fazer agora e quanto já foi feito. */
export function Goal({ shown }: { shown: boolean }) {
  const { quest, reaped } = game.use(),
    text = GOALS[quest];
  const icon = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const x = icon.current?.getContext('2d');
    if (x) paintGoal(x, quest);
  }, [quest]);

  if (!text) return null;
  return (
    /* a chave nova faz o quadro se abrir outra vez quando o objetivo muda */
    <section key={quest} className={`goal ${shown ? '' : 'off'}`} aria-label="Objetivo">
      <span className="goal-seal">
        <canvas ref={icon} width={ICON} height={ICON} aria-hidden="true" />
      </span>
      <div className="goal-text">
        <small>Objetivo</small>
        <p role="status">{text}</p>
        {quest === 'go' && (
          <div className="goal-steps">
            {PADDIES.map((_, i) => (
              <i key={i} className={i < reaped ? 'done' : ''} />
            ))}
            Plantações {reaped}/{PADDIES.length}
          </div>
        )}
      </div>
    </section>
  );
}
