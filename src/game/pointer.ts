import { calm } from '../state/game';

/** posição do mouse, de -1 a 1; fica no centro em telas de toque */
export const pointer = { x: 0, y: 0 };

if (!calm)
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  });
