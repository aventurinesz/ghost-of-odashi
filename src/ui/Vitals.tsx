import { useEffect, useRef, useState } from 'react';
import { portrait } from '../pixel/portrait';
import { armed, calm, game, travels } from '../state/game';
import { cheapest, stats, worth } from '../state/stats';
import { vitals } from '../state/vitals';
import { Bloom } from './Bloom';
import { Coins } from './Coins';

/** o pedaço do retrato que cabe no medalhão: cabelo, rosto e gola */
const FACE = { x: 7, y: 9, size: 124 };

function Bar({ kind, name, value, full }: { kind: string; name: string; value: number; full: number }) {
  const width = { width: `${Math.min(1, value / full) * 100}%` };
  return (
    <div
      className={`bar-box ${kind}`}
      role="meter"
      aria-label={name}
      aria-valuemin={0}
      aria-valuemax={full}
      aria-valuenow={Math.min(value, full)}
    >
      {/* o que acabou de ser perdido ainda aparece por um instante */}
      <i className="lost" style={width} />
      <i className="left" style={width} />
    </div>
  );
}

/** Medalhão com quem joga: pisca de vez em quando e fecha os olhos quando se machuca. */
function Medal({ life, low }: { life: number; low: boolean }) {
  const { hero } = game.use(),
    canvas = useRef<HTMLCanvasElement>(null),
    before = useRef(life),
    [shut, setShut] = useState(false),
    [hurt, setHurt] = useState(false);

  useEffect(() => {
    const lost = life < before.current;
    before.current = life;
    if (lost) setHurt(true);
  }, [life]);
  useEffect(() => {
    if (!hurt) return;
    const timer = window.setTimeout(() => setHurt(false), 380);
    return () => window.clearTimeout(timer);
  }, [hurt, life]);
  useEffect(() => {
    if (calm) return;
    const timer = window.setTimeout(() => setShut(!shut), shut ? 130 : 2400 + Math.random() * 3200);
    return () => window.clearTimeout(timer);
  }, [shut]);

  const look = shut || hurt ? 'blink' : 'calm';
  useEffect(() => {
    const image = portrait(hero, look),
      { x, y, size } = FACE;
    if (image) canvas.current?.getContext('2d')?.drawImage(image, x, y, size, size, 0, 0, size, size);
  }, [hero, look]);

  return (
    <div className={`medal ${hurt ? 'hurt' : ''} ${low ? 'low' : ''}`}>
      <canvas ref={canvas} width={FACE.size} height={FACE.size} aria-hidden="true" />
    </div>
  );
}

/** Rosto de quem joga, com a vida, a estamina e a experiência. */
export function Vitals({ shown }: { shown: boolean }) {
  const { life, stamina, tired } = vitals.use(),
    s = stats.use(),
    { quest, coins } = game.use(),
    most = worth('life', s.life),
    low = life <= most * 0.25,
    /* a experiência enche até o preço da próxima melhoria; com tudo no máximo, fica cheia */
    cost = cheapest(s),
    full = cost === undefined || s.xp >= cost;

  return (
    <div className={`vitals ${shown ? '' : 'off'}`}>
      <Medal life={life} low={low} />
      <div className="bars">
        <Bar kind={`life ${low ? 'low' : ''}`} name="Vida" value={life} full={most} />
        {/* a chave nova recomeça o tremor a cada vez que falta estamina */}
        <div key={tired} className={tired ? 'tired' : ''}>
          <Bar kind="stamina" name="Estamina" value={stamina} full={worth('stamina', s.stamina)} />
        </div>
        <Bar
          kind={`xp ${full ? 'full' : ''}`}
          name="Experiência para a próxima melhoria"
          value={cost === undefined ? 1 : s.xp}
          full={cost ?? 1}
        />
        <div className="extras">
          {(coins > 0 || armed(quest)) && <Coins n={coins} />}
          {travels(quest) && <Bloom />}
        </div>
      </div>
    </div>
  );
}
