import { useEffect, useRef } from 'react';
import { PETALS } from '../art/spiritScript';
import { flower } from '../pixel/flower';
import { doubting, game } from '../state/game';
import { PETALS_MAX, light } from '../state/light';

/** A flor de Matsumai: quantas pétalas ela ainda tem para dar. Com a dúvida de Kurogane, ela fica cinza. */
export function Bloom() {
  const { bloom } = light.use(),
    { quest, met } = game.use(),
    doubt = doubting(quest, met),
    canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const x = canvas.current?.getContext('2d');
    if (x) flower(x, bloom, doubt);
  }, [bloom, doubt]);
  return (
    <div
      className={`bloom ${doubt ? 'doubt' : ''}`}
      role="status"
      aria-label={`${PETALS.name}: ${bloom} de ${PETALS_MAX}`}
    >
      {/* a chave nova faz a flor pulsar quando ganha ou perde uma pétala */}
      <canvas key={`${bloom}${doubt}`} ref={canvas} width={23} height={23} aria-hidden="true" />
    </div>
  );
}
