import { useEffect, useRef, useState } from 'react';
import type { Who } from '../pixel/people';
import { PORTRAIT, portrait } from '../pixel/portrait';
import { calm } from '../state/game';

/** Retrato de quem fala: mexe a boca enquanto as letras aparecem e pisca de vez em quando. */
export function Portrait({ who, talking }: { who: Who; talking: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [open, setOpen] = useState(false);
  const [shut, setShut] = useState(false);

  useEffect(() => {
    if (!talking || calm) return;
    const timer = window.setInterval(() => setOpen((o) => !o), 110);
    return () => {
      window.clearInterval(timer);
      setOpen(false);
    };
  }, [talking]);

  useEffect(() => {
    if (calm) return;
    const timer = window.setTimeout(() => setShut(!shut), shut ? 130 : 1800 + Math.random() * 2600);
    return () => window.clearTimeout(timer);
  }, [shut]);

  const look = shut ? 'blink' : open ? 'talk' : 'calm';
  useEffect(() => {
    const image = portrait(who, look);
    if (image) canvas.current?.getContext('2d')?.drawImage(image, 0, 0);
  }, [who, look]);

  return (
    <canvas ref={canvas} className="portrait" width={PORTRAIT.w} height={PORTRAIT.h} aria-hidden="true" />
  );
}
