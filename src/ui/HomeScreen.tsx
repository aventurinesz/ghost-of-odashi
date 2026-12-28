import { useCallback, useEffect, useState } from 'react';
import { WEAPONS } from '../art/arsenal';
import { audio } from '../audio/AudioDirector';
import type { Director } from '../game/Director';
import { walk, type Act, type Way } from '../game/walk';
import { allied, armed, game, mastered, meditates, trained, travels } from '../state/game';
import { ARTS } from '../state/light';
import { arsenal, swap } from '../state/purse';
import { saveNow } from '../state/save';
import { cheapest, stats } from '../state/stats';
import { Arts, choose, nextArt } from './Arts';
import { BagPanel } from './BagPanel';
import { Breath } from './Breath';
import { Controls } from './Controls';
import { Glyph } from './Glyph';
import { Goal } from './Goal';
import { ItemIcon } from './ItemIcon';
import { LightPanel } from './LightPanel';
import { MapPanel } from './MapPanel';
import { MiniMap } from './MiniMap';
import { Party } from './Party';
import { PauseMenu } from './PauseMenu';
import { ShopPanel } from './ShopPanel';
import { Strings } from './Strings';
import { StatsPanel } from './StatsPanel';
import { Talk } from './Talk';
import { TravelPanel } from './TravelPanel';
import { Vitals } from './Vitals';
import { WalkPad } from './WalkPad';

const KEYS: Record<string, Way | undefined> = {
  arrowleft: 'left',
  a: 'left',
  arrowright: 'right',
  d: 'right',
  arrowup: 'up',
  w: 'up',
  arrowdown: 'down',
  s: 'down',
};
const ACT_KEYS: Record<string, Act | undefined> = {
  shift: 'dodge',
  /* cinco toques no Shift abrem um aviso do Windows; o L faz o mesmo sem isso */
  l: 'dodge',
  ' ': 'jump',
  j: 'punch',
  k: 'strong',
  e: 'talk',
  t: 'portal',
  f: 'light',
  z: 'wind',
  x: 'storm',
  enter: 'talk',
};
type Sheet = 'stats' | 'light' | 'bag' | 'shop' | 'travel' | 'map';
const ACTS: [Act, string][] = [
  ['strong', 'Forte'],
  ['jump', 'Salto'],
  ['dodge', 'Esquiva'],
  ['punch', 'Soco'],
];
/** a próxima arma vai para a mão */
function change(): void {
  if (!swap()) return;
  audio.slice(true);
  saveNow();
}

/** Falas, dica de controles e botões de andar para telas de toque. */
export function HomeScreen({ director }: { director: Director }) {
  const state = game.use(),
    { talk, free, near, paused, quest, captionOn, shop, travel, weapon } = state,
    many = arsenal(state).length > 1,
    skilled = mastered(quest),
    /* durante uma conversa, os comandos descansam */
    playing = free && !talk && !paused;
  const [walked, setWalked] = useState(false);
  /* atributos e inventário usam a pausa: o jogo fica parado atrás deles */
  const [sheet, setSheet] = useState<Sheet>();
  const learning = quest === 'lesson' || quest === 'train' || trained(quest),
    s = stats.use(),
    ready = s.xp >= (cheapest(s) ?? Infinity);
  const openSheet = useCallback(
    (which: Sheet) => {
      setSheet(which);
      director.pauseGame(true);
    },
    [director],
  );
  const closeSheet = useCallback(() => {
    setSheet(undefined);
    game.set({ shop: false, travel: undefined });
    director.pauseGame(false);
  }, [director]);
  /* a vendedora abriu a barraca */
  useEffect(() => {
    if (shop && playing) openSheet('shop');
  }, [shop, playing, openSheet]);
  /* o braço de luz vai abrir um portal */
  useEffect(() => {
    if (travel && playing) openSheet('travel');
  }, [travel, playing, openSheet]);

  useEffect(() => {
    if (!playing) return;
    const key = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const letter = e.key.toLowerCase();
      if (letter === 'c' && learning) openSheet('stats');
      if (letter === 'i') openSheet('bag');
      if (letter === 'm') openSheet('map');
      if (letter === 'q') change();
      if (letter === 'h' && meditates(quest)) openSheet('light');
      if (!skilled) return;
      const art = ARTS[Number(letter) - 1];
      if (letter === 'r') nextArt();
      else if (art) choose(art);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [playing, learning, quest, skilled, openSheet]);

  useEffect(() => {
    if (!playing) return;
    /* as habilidades miram no ponteiro só se ele estiver em uso */
    let mouse: { x: number; y: number; at: number } | undefined;
    const down = (e: KeyboardEvent) => {
      const act = ACT_KEYS[e.key.toLowerCase()];
      if (act && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        if (e.repeat) return;
        walk.ask(
          act,
          ['light', 'wind', 'storm'].includes(act) && mouse && e.timeStamp - mouse.at < 3000
            ? mouse
            : undefined,
        );
        if (act === 'punch') walk.grasp();
        return;
      }
      const way = KEYS[e.key.toLowerCase()];
      if (!way || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault();
      walk.press(way);
      setWalked(true);
    };
    const up = (e: KeyboardEvent) => {
      const way = KEYS[e.key.toLowerCase()];
      if (ACT_KEYS[e.key.toLowerCase()] === 'punch') walk.loose();
      if (way) walk.release(way);
    };
    /* mouse, fora dos botões da tela: esquerdo dá um soco, direito dá o ataque forte, na direção do ponteiro */
    let touch = false;
    const pointer = (e: PointerEvent) => void (touch = e.pointerType !== 'mouse');
    const click = (e: MouseEvent) => {
      if (touch || (e.target as Element).closest('button')) return;
      const spot = { x: e.clientX, y: e.clientY };
      if (e.button === 0) {
        walk.ask('punch', spot);
        walk.grasp(spot);
      }
      if (e.button === 2) walk.ask('strong', spot);
    };
    const move = (e: MouseEvent) => {
        if (!touch) mouse = { x: e.clientX, y: e.clientY, at: e.timeStamp };
        walk.point({ x: e.clientX, y: e.clientY });
      },
      release = (e: MouseEvent) => {
        if (!touch && e.button === 0) walk.loose();
      };
    /* sem o menu do navegador, que apareceria por cima do jogo */
    const menu = (e: MouseEvent) => e.preventDefault();
    window.addEventListener('pointerdown', pointer);
    window.addEventListener('mousedown', click);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', release);
    window.addEventListener('contextmenu', menu);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', walk.clear);
    return () => {
      walk.clear();
      window.removeEventListener('pointerdown', pointer);
      window.removeEventListener('mousedown', click);
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', release);
      window.removeEventListener('contextmenu', menu);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', walk.clear);
    };
  }, [playing]);

  useEffect(() => {
    if (paused) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.repeat) director.pauseGame(true);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [paused, director]);

  return (
    <>
      <Vitals shown={free && !talk} />
      <Goal shown={playing} />
      <MiniMap shown={playing} onOpen={() => openSheet('map')} />
      {talk && !paused && <Talk key={talk.text} {...talk} onNext={() => director.advance()} />}
      {state.breathing && !paused && (
        <Breath
          hint="Aperte quando o círculo de luz tocar o traço"
          onStop={() => game.set({ breathing: false })}
        />
      )}
      {state.forging && !paused && (
        <Breath hint="Bata quando o fogo tocar o anel" onStop={() => game.set({ forging: false })} />
      )}
      {state.song && !paused && <Strings {...state.song} />}
      {playing && near && (
        <button className="prompt pixel-box" onPointerDown={() => walk.ask('talk')}>
          <b>E</b> {near}
        </button>
      )}
      {playing && (
        <>
          <div className={`hint pixel-box ${walked ? 'gone' : ''} ${captionOn ? 'aside' : ''}`}>
            <Controls />
          </div>
          <WalkPad onWalk={() => setWalked(true)} />
          {skilled && walked && <Arts />}
          {allied(quest) && walked && <Party />}
          <div className="acts">
            {ACTS.map(([act, label]) => (
              <button
                key={act}
                className={act}
                onPointerDown={() => {
                  walk.ask(act);
                  if (act === 'punch') walk.grasp();
                }}
                onPointerUp={() => act === 'punch' && walk.loose()}
                onPointerCancel={() => act === 'punch' && walk.loose()}
                onContextMenu={(e) => e.preventDefault()}
              >
                {act === 'punch' && armed(quest) ? WEAPONS[weapon].name : label}
              </button>
            ))}
          </div>
        </>
      )}
      {paused && sheet === 'stats' ? (
        <StatsPanel onClose={closeSheet} onLight={() => setSheet('light')} />
      ) : paused && sheet === 'light' ? (
        <LightPanel onClose={closeSheet} />
      ) : paused && sheet === 'bag' ? (
        <BagPanel onClose={closeSheet} />
      ) : paused && sheet === 'shop' ? (
        <ShopPanel onClose={closeSheet} />
      ) : paused && sheet === 'travel' ? (
        <TravelPanel onClose={closeSheet} />
      ) : paused && sheet === 'map' ? (
        <MapPanel onClose={closeSheet} />
      ) : paused ? (
        <PauseMenu director={director} />
      ) : (
        <div className={`tools ${playing ? '' : 'alone'}`}>
          <button
            title="Pausa (Esc)"
            aria-label="Pausa e configurações"
            onClick={() => director.pauseGame(true)}
          >
            <Glyph name="gear" />
          </button>
          {playing && (
            <button title="Inventário (I)" aria-label="Inventário" onClick={() => openSheet('bag')}>
              <Glyph name="bag" />
            </button>
          )}
          {playing && many && (
            <button className="swap" title="Trocar de arma (Q)" aria-label="Trocar de arma" onClick={change}>
              <ItemIcon id={weapon} />
            </button>
          )}
          {playing && travels(quest) && (
            <button
              className={quest === 'travel' ? 'ready' : ''}
              title="Abrir um portal (T)"
              aria-label="Abrir um portal"
              onClick={() => walk.ask('portal')}
            >
              <Glyph name="portal" />
            </button>
          )}
          {playing && learning && (
            <button
              className={ready ? 'ready' : ''}
              title="Atributos (C)"
              aria-label={ready ? 'Atributos: dá para melhorar' : 'Atributos'}
              onClick={() => openSheet('stats')}
            >
              <Glyph name="level" />
            </button>
          )}
        </div>
      )}
    </>
  );
}
