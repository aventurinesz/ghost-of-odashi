import { GOALS, SPEND } from '../art/goals';
import { LESSONS } from '../art/trainingScript';
import { PADDIES } from '../pixel/rice';
import { game } from '../state/game';
import { cheapest, stats } from '../state/stats';

/** O objetivo, abaixo da vida e da estamina: uma linha de texto e, quando dá para contar, o progresso. */
export function Goal({ shown }: { shown: boolean }) {
  const { quest, reaped, lesson } = game.use(),
    s = stats.use(),
    cost = cheapest(s) ?? 0,
    /* a experiência já basta: falta gastar */
    rich = quest === 'train' && s.xp >= cost,
    text = rich ? SPEND : quest === 'lesson' ? LESSONS[lesson]?.objetivo : GOALS[quest];
  if (!text) return null;
  const count: [number, number] | undefined =
    quest === 'go'
      ? [reaped, PADDIES.length]
      : quest === 'lesson'
        ? [lesson, LESSONS.length]
        : quest === 'train' && !rich
          ? [s.xp, cost]
          : undefined;
  return (
    /* a chave nova faz o texto entrar outra vez quando o objetivo muda */
    <section key={text} className={`goal ${shown ? '' : 'off'}`} aria-label="Objetivo">
      <p role="status">{text}</p>
      {count && (
        <div>
          <span>
            <i style={{ width: `${(count[0] / count[1]) * 100}%` }} />
          </span>
          {count[0]}/{count[1]}
        </div>
      )}
    </section>
  );
}
