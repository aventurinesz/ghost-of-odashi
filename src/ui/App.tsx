import { useEffect } from 'react';
import { game } from '../state/game';
import { settings } from '../state/settings';
import { Captions } from './Captions';
import { ChooseScreen } from './ChooseScreen';
import { FilmControls } from './FilmControls';
import { HomeScreen } from './HomeScreen';
import { TitleScreen } from './TitleScreen';
import { useDirector } from './useDirector';

export function App() {
  const { stage, director } = useDirector();
  const { mode, free } = game.use();
  const cinema = mode === 'film' || (mode === 'home' && !free);
  const { captions } = settings.use();

  /* qualquer tecla abre o portão */
  useEffect(() => {
    if (mode !== 'gate' || !director) return;
    const open = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab' || e.key === 'Shift') return;
      e.preventDefault();
      director.openTitle();
    };
    window.addEventListener('keydown', open);
    return () => window.removeEventListener('keydown', open);
  }, [mode, director]);

  return (
    <main
      className={`game ${cinema ? 'is-film' : ''} ${mode === 'choose' || mode === 'home' ? 'is-pixel' : ''} ${captions === 'big' ? 'big-captions' : ''}`}
    >
      <div ref={stage} className="stage" aria-hidden="true" />
      <div className="bar top" />
      <div className="bar bottom" />
      {mode === 'loading' && <p className="notice">Carregando...</p>}
      {mode === 'failed' && (
        <p className="notice" role="alert">
          O jogo não abriu neste navegador. Atualize a página ou tente outro navegador.
        </p>
      )}
      {mode === 'gate' && (
        <button className="gate" onClick={() => director?.openTitle()}>
          <span>Toque ou pressione qualquer tecla</span>
        </button>
      )}
      {mode === 'title' && director && <TitleScreen director={director} />}
      {mode === 'film' && director && <FilmControls director={director} />}
      {mode === 'choose' && director && <ChooseScreen director={director} />}
      {mode === 'home' && director && <HomeScreen director={director} />}
      <Captions />
    </main>
  );
}
