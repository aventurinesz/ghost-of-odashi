import { GOALS } from '../art/goals';
import { LESSONS } from '../art/trainingScript';
import { PADDIES } from '../pixel/rice';
import { game } from '../state/game';
import { cheapest, stats } from '../state/stats';
import { Icon } from './Icon';

/** quadradinhos do que já foi feito */
function Steps({ name, done, all }: { name: string; done: number; all: number }) {
  return (
    <div className="goal-steps">
      {Array.from({ length: all }, (_, i) => (
        <i key={i} className={i < done ? 'done' : ''} />
      ))}
      {name} {done}/{all}
    </div>
  );
}

/** experiência juntada para a próxima melhoria */
function Experience() {
  const s = stats.use(),
    cost = cheapest(s);
  if (cost === undefined) return <div className="goal-steps">Atributos no máximo!</div>;
  return (
    <div className="goal-xp">
      <span>
        <i style={{ width: `${Math.min(1, s.xp / cost) * 100}%` }} />
      </span>
      EXP {s.xp}/{cost}
    </div>
  );
}

/** Quadro do objetivo, abaixo da vida e da estamina: o que fazer agora e quanto já foi feito. */
export function Goal({ shown }: { shown: boolean }) {
  const { quest, reaped, lesson } = game.use(),
    text = quest === 'lesson' ? LESSONS[lesson]?.objetivo : GOALS[quest];
  if (!text || quest === 'none') return null;
  return (
    /* a chave nova faz o quadro se abrir outra vez quando o objetivo muda */
    <section key={text} className={`goal ${shown ? '' : 'off'}`} aria-label="Objetivo">
      <span className="goal-seal">
        <Icon name={quest} />
      </span>
      <div className="goal-text">
        <small>Objetivo</small>
        <p role="status">{text}</p>
        {quest === 'go' && <Steps name="Plantações" done={reaped} all={PADDIES.length} />}
        {quest === 'lesson' && <Steps name="Aula" done={lesson} all={LESSONS.length} />}
        {quest === 'train' && <Experience />}
      </div>
    </section>
  );
}
