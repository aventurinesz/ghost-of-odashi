import { GOALS, HUNTED, IN_NOKORI, IN_VALLEY, RECALL, ROUNDS, SPEND } from '../art/goals';
import { HUNTS } from '../art/cityScript';
import { TASKS } from '../art/smithScript';
import { LESSONS } from '../art/trainingScript';
import { PADDIES } from '../pixel/rice';
import { game, relicsLeft } from '../state/game';
import { light } from '../state/light';
import { TOP, cheapest, stats } from '../state/stats';
import { TASK_IDS } from '../state/tasks';

/** O objetivo, abaixo da vida e da estamina: uma linha de texto, o progresso e, menores, as missões secundárias. */
export function Goal({ shown }: { shown: boolean }) {
  const { quest, reaped, lesson, count: done, tasks, met } = game.use(),
    s = stats.use(),
    { level } = light.use(),
    cost = cheapest(s) ?? 0,
    /* a experiência já basta: falta gastar */
    rich = quest === 'train' && s.xp >= cost,
    hunted = quest === 'hunt' && done >= ROUNDS,
    side = TASK_IDS.filter((id) => (tasks[id] ?? -1) >= 0),
    /* entre uma caçada e outra, na cidade */
    orders =
      quest === 'yurai' &&
      HUNTS.some((id) => tasks[id] !== -1) &&
      !HUNTS.some((id) => (tasks[id] ?? -1) >= 0),
    recall = quest === 'yurai' && HUNTS.every((id) => tasks[id] === -1),
    text = rich
      ? SPEND
      : hunted
        ? HUNTED
        : quest === 'lesson'
          ? LESSONS[lesson]?.objetivo
          : recall
            ? RECALL
            : quest === 'south' && met.includes('springs-seen')
              ? IN_VALLEY
              : quest === 'nokori' && met.includes('nokori-seen')
                ? relicsLeft().length
                  ? IN_NOKORI
                  : undefined
                : GOALS[orders ? 'city' : quest];
  if (!text && !side.length) return null;
  const count: [number, number] | undefined =
    quest === 'go'
      ? [reaped, PADDIES.length]
      : quest === 'focus'
        ? [level, TOP]
        : quest === 'lesson'
          ? [lesson, LESSONS.length]
          : quest === 'train' && !rich
            ? [s.xp, cost]
            : quest === 'blade' || (quest === 'hunt' && !hunted)
              ? [done, ROUNDS]
              : undefined;
  return (
    /* a chave nova faz o texto entrar outra vez quando o objetivo muda */
    <section key={text} className={`goal ${shown ? '' : 'off'}`} aria-label="Objetivo">
      {text && <p role="status">{text}</p>}
      {count && (
        <div>
          <span>
            <i style={{ width: `${(count[0] / count[1]) * 100}%` }} />
          </span>
          {count[0]}/{count[1]}
        </div>
      )}
      {side.length > 0 && (
        <ul>
          {side.map((id) => {
            const { todo, back, total } = TASKS[id],
              n = tasks[id]!;
            return (
              <li key={id}>
                {n >= total ? back : todo}
                {n < total && total > 1 && ` ${n}/${total}`}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
