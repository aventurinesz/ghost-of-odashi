import { useEffect, useRef } from 'react';
import { ICON, paintIcon } from '../pixel/statIcon';
import type { Stat } from '../state/stats';

/** Um dos desenhos de 16 por 16 pontos de pixel/statIcon.ts. */
export function Icon({ name }: { name: Stat }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const x = canvas.current?.getContext('2d');
    if (x) paintIcon(x, name);
  }, [name]);
  return <canvas ref={canvas} width={ICON} height={ICON} aria-hidden="true" />;
}
