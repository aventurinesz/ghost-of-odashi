import { useEffect, useRef, type CSSProperties } from 'react';
import { AID_TEXT, MATE_NAME } from '../art/mateScript';
import { walk } from '../game/walk';
import { portrait } from '../pixel/portrait';
import { AIDS, mate } from '../state/mate';
import { Icon } from './Icon';

/** o pedaço do retrato que cabe no medalhão */
const FACE = { x: 7, y: 9, size: 124 };

/** O companheiro de grupo: o rosto dele e as duas habilidades, cada uma com o seu descanso. */
export function Party() {
  const state = mate.use(),
    canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const image = portrait('veteran', 'calm'),
      { x, y, size } = FACE;
    if (image) canvas.current?.getContext('2d')?.drawImage(image, x, y, size, size, 0, 0, size, size);
  }, []);
  return (
    <div
      className={`party ${state.out ? 'out' : ''}`}
      role="group"
      aria-label={`Habilidades de ${MATE_NAME}`}
    >
      <div className="medal">
        <canvas ref={canvas} width={FACE.size} height={FACE.size} aria-hidden="true" />
      </div>
      {AIDS.map((a) => (
        <button
          key={a}
          className={`aid ${a} ${state[a] ? '' : 'full'}`}
          style={{ '--rest': `${state[a] * 360}deg` } as CSSProperties}
          title={`${AID_TEXT[a].name} (${AID_TEXT[a].key}): ${AID_TEXT[a].about}`}
          aria-label={AID_TEXT[a].name}
          onPointerDown={() => walk.ask(a)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <Icon name={a} />
          <b>{AID_TEXT[a].key}</b>
        </button>
      ))}
      <span className="party-name">{MATE_NAME}</span>
    </div>
  );
}
