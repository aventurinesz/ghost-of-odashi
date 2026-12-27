import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { HEROES } from '../art/homeScript';
import type { Director } from '../game/Director';
import { game } from '../state/game';
import { readSave } from '../state/save';
import { OptionsPanel } from './OptionsPanel';
import { useFullscreen } from './useFullscreen';

type Page = 'menu' | 'options' | 'again';

export function TitleScreen({ director }: { director: Director }) {
  const { titleReady, leaving } = game.use();
  const [saved] = useState(readSave);
  const [page, setPage] = useState<Page>('menu');
  const full = useFullscreen();
  const menu = useRef<HTMLElement>(null);
  /** botão que recebe o foco ao voltar para o menu */
  const back = useRef('');

  useEffect(() => {
    if (!titleReady || page === 'options') return;
    const from = back.current && menu.current?.querySelector<HTMLElement>(`[data-id=${back.current}]`);
    (from || menu.current?.querySelector('button'))?.focus({ preventScroll: true });
    back.current = '';
  }, [titleReady, page]);

  const close = () => {
    back.current = page === 'options' ? 'options' : 'new';
    setPage('menu');
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (page !== 'menu' && e.key === 'Escape') {
      close();
      return;
    }
    if (page === 'options' || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
    e.preventDefault();
    const items = [...(menu.current?.querySelectorAll('button') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  };

  return (
    <section
      className={`title ${titleReady ? 'in' : ''} ${leaving ? 'out' : ''}`}
      aria-label="Tela de entrada"
      onKeyDown={onKeyDown}
    >
      <h1>
        <b className="small">Ghost Of</b> <b>Odashi</b>
      </h1>
      {page === 'options' && (
        <div className="pause">
          <div className="pause-box pixel-box wide">
            <h2>Opções</h2>
            <OptionsPanel onClose={close} />
          </div>
        </div>
      )}
      {page === 'again' && (
        <nav className="menu" ref={menu}>
          <p>Começar de novo? O jogo salvo com {saved && HEROES[saved.hero].name} será substituído.</p>
          <button onClick={close}>Voltar</button>
          <button onClick={() => director.newGame()}>Começar de novo</button>
        </nav>
      )}
      {page === 'menu' && (
        <nav className="menu" ref={menu}>
          {saved && (
            <button onClick={() => director.resume(saved)}>Continuar com {HEROES[saved.hero].name}</button>
          )}
          <button data-id="new" onClick={() => (saved ? setPage('again') : director.newGame())}>
            Novo jogo
          </button>
          <button data-id="options" onClick={() => setPage('options')}>
            Opções
          </button>
          {full.supported && (
            <button onClick={full.toggle}>{full.on ? 'Sair da tela cheia' : 'Tela cheia'}</button>
          )}
        </nav>
      )}
    </section>
  );
}
