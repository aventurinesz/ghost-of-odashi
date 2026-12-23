import { useState, type PointerEvent } from 'react';
import { walk } from '../game/walk';

const SIGNS = [
  ['up', '▲', 0, -1],
  ['left', '◀', -1, 0],
  ['right', '▶', 1, 0],
  ['down', '▼', 0, 1],
] as const;
/** perto do centro, em pontos da tela, ninguém anda */
const DEAD = 14;

/** Direcional para telas de toque: o dedo desliza de uma direção para outra, inclusive nas diagonais. */
export function WalkPad({ onWalk }: { onWalk: () => void }) {
  const [[x, y], setWay] = useState([0, 0]);

  const go = (a: number, b: number) => {
    walk.steer(a, b);
    if (a !== x || b !== y) setWay([a, b]);
  };
  const aim = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect(),
      dx = e.clientX - r.left - r.width / 2,
      dy = e.clientY - r.top - r.height / 2;
    if (Math.hypot(dx, dy) < DEAD) return go(0, 0);
    /* oito direções */
    const a = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI) / 4;
    go(Math.round(Math.cos(a)), Math.round(Math.sin(a)));
  };

  return (
    <div
      className="pads"
      role="group"
      aria-label="Direcional para andar"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        aim(e);
        onWalk();
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) aim(e);
      }}
      onPointerUp={() => go(0, 0)}
      onPointerCancel={() => go(0, 0)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {SIGNS.map(([name, sign, a, b]) => (
        <span key={name} className={`${name} ${(a && a === x) || (b && b === y) ? 'on' : ''}`}>
          {sign}
        </span>
      ))}
    </div>
  );
}
