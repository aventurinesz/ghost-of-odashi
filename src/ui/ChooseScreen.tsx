import { useEffect, useRef, type KeyboardEvent } from 'react';
import { HEROES } from '../art/homeScript';
import type { Director } from '../game/Director';
import { Portrait } from './Portrait';
import { game, type Hero } from '../state/game';

const ORDER: Hero[] = ['odashi', 'atsu'];

/** Cada metade da tela é o botão de um personagem. */
export function ChooseScreen({ director }: { director: Director }) {
  const { hero, leaving } = game.use();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    box.current?.querySelector('button')?.focus({ preventScroll: true });
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    box.current?.querySelectorAll('button')[e.key === 'ArrowLeft' ? 0 : 1]?.focus();
  };
  const point = (h: Hero) => {
    if (!leaving) game.set({ hero: h });
  };

  return (
    <section className={`choose ${leaving ? 'out' : ''}`} aria-label="Escolha de personagem">
      <h2 className="pixel-box">
        Escolha seu personagem<small>A história é a mesma com os dois</small>
      </h2>
      <div className="heroes" ref={box} onKeyDown={onKeyDown}>
        {ORDER.map((h) => (
          <button
            key={h}
            className={hero === h ? 'chosen' : ''}
            onFocus={() => point(h)}
            onPointerEnter={() => point(h)}
            onClick={() => director.choose(h)}
          >
            <div className="card pixel-box">
              <Portrait who={h} talking={false} />
              <b>{HEROES[h].name}</b>
              <span>{HEROES[h].about}</span>
              {HEROES[h].details.map(([what, text]) => (
                <span key={what} className="trait">
                  <i>{what}</i> {text}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
