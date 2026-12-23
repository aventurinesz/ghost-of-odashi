import { useEffect, useRef } from 'react';
import type { ItemId } from '../art/bag';
import { ITEM, paintItem } from '../pixel/itemIcon';

/** Desenho de uma coisa do inventário. */
export function ItemIcon({ id }: { id: ItemId }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const x = canvas.current?.getContext('2d');
    if (x) paintItem(x, id);
  }, [id]);
  return <canvas ref={canvas} width={ITEM} height={ITEM} aria-hidden="true" />;
}
