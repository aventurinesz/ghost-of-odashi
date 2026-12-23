import { useEffect, useState } from 'react';
import { GOALS } from '../art/goals';
import type { Director } from '../game/Director';
import { walk, type Act, type Way } from '../game/walk';
import { game } from '../state/game';
import { Controls } from './Controls';
import { Gear } from './Gear';
import { PauseMenu } from './PauseMenu';
import { Talk } from './Talk';
import { Vitals } from './Vitals';
import { WalkPad } from './WalkPad';

const KEYS: Record<string, Way | undefined> = {
  arrowleft: 'left',
  a: 'left',
  arrowright: 'right',
  d: 'right',
  arrowup: 'up',
  w: 'up',
  arrowdown: 'down',
  s: 'down',
};
const ACT_KEYS: Record<string, Act | undefined> = {
  shift: 'dodge',
  /* cinco toques no Shift abrem um aviso do Windows; o L faz o mesmo sem isso */
  l: 'dodge',
  ' ': 'jump',
  j: 'punch',
  k: 'strong',
  e: 'talk',
  enter: 'talk',
};
const ACTS: [Act, string][] = [
  ['strong', 'Forte'],
  ['jump', 'Salto'],
  ['dodge', 'Esquiva'],
  ['punch', 'Soco'],
];
/** Falas, dica de controles e botões de andar para telas de toque. */
export function HomeScreen({ director }: { director: Director }) {
  const { talk, free, near, card, paused, quest } = game.use(),
    goal = GOALS[quest],
    /* durante uma conversa, os comandos descansam */
    playing = free && !talk && !paused;
  const [walked, setWalked] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const down = (e: KeyboardEvent) => {
      const act = ACT_KEYS[e.key.toLowerCase()];
      if (act && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (!e.repeat) walk.ask(act);
        return;
      }
      const way = KEYS[e.key.toLowerCase()];
      if (!way || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      walk.press(way);
      setWalked(true);
    };
    const up = (e: KeyboardEvent) => {
      const way = KEYS[e.key.toLowerCase()];
      if (way) walk.release(way);
    };
    /* mouse, fora dos botões da tela: esquerdo dá um soco, direito dá o ataque forte, na direção do ponteiro */
    let touch = false;
    const pointer = (e: PointerEvent) => void (touch = e.pointerType !== 'mouse');
    const click = (e: MouseEvent) => {
      if (touch || (e.target as Element).closest('button')) return;
      const spot = { x: e.clientX, y: e.clientY };
      if (e.button === 0) walk.ask('punch', spot);
      if (e.button === 2) walk.ask('strong', spot);
    };
    /* sem o menu do navegador, que apareceria por cima do jogo */
    const menu = (e: MouseEvent) => e.preventDefault();
    window.addEventListener('pointerdown', pointer);
    window.addEventListener('mousedown', click);
    window.addEventListener('contextmenu', menu);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', walk.clear);
    return () => {
      walk.clear();
      window.removeEventListener('pointerdown', pointer);
      window.removeEventListener('mousedown', click);
      window.removeEventListener('contextmenu', menu);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', walk.clear);
    };
  }, [playing]);

  useEffect(() => {
    if (paused) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.repeat) director.pauseGame(true);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [paused, director]);

  return (
    <>
      {card && (
        <p className="days" role="status">
          {card}
        </p>
      )}
      <Vitals shown={free && !talk} />
      {goal && (
        <p key={goal} className={`goal pixel-box ${playing ? '' : 'off'}`}>
          {goal}
        </p>
      )}
      {talk && !paused && <Talk key={talk.text} {...talk} onNext={() => director.advance()} />}
      {playing && near && (
        <button className="prompt pixel-box" onPointerDown={() => walk.ask('talk')}>
          <b>E</b> {near}
        </button>
      )}
      {playing && (
        <>
          <div className={`hint pixel-box ${walked ? 'gone' : ''}`}>
            <Controls />
          </div>
          <WalkPad onWalk={() => setWalked(true)} />
          <div className="acts">
            {ACTS.map(([act, label]) => (
              <button
                key={act}
                className={act}
                onPointerDown={() => walk.ask(act)}
                onContextMenu={(e) => e.preventDefault()}
              >
                {label}
              </button>
            ))}
          </div>
        </>
      )}
      {paused ? (
        <PauseMenu director={director} />
      ) : (
        <button
          className="to-menu"
          aria-label="Pausa e configurações"
          onClick={() => director.pauseGame(true)}
        >
          <Gear />
        </button>
      )}
    </>
  );
}
