import { useEffect, useState } from 'react';
import { audio } from '../audio/AudioDirector';
import { game } from '../state/game';
import {
  DEFAULTS,
  settings,
  type Challenge,
  type Pace,
  type Quality,
  type Settings,
  type Shake,
} from '../state/settings';
import { Help } from './Controls';
import { Tabs } from './Tabs';
import { useFullscreen } from './useFullscreen';

type Page = 'sound' | 'screen' | 'play' | 'keys';
const PAGES: [Page, string][] = [
  ['sound', 'Som'],
  ['screen', 'Tela'],
  ['play', 'Jogo'],
  ['keys', 'Controles'],
];

type Volume = 'volume' | 'music' | 'effects' | 'voices';
/** cada volume e o som que serve de amostra; a música já está tocando */
const VOLUMES: [Volume, string, (() => void)?][] = [
  ['volume', 'Volume geral', () => audio.knock(true)],
  ['music', 'Música'],
  ['effects', 'Efeitos', () => audio.knock(true)],
  ['voices', 'Vozes', () => audio.voice('Matsumai')],
];
const QUALITIES: [Quality, string][] = [
  ['low', 'Baixa'],
  ['mid', 'Média'],
  ['high', 'Alta'],
];
const SHAKES: [Shake, string][] = [
  ['normal', 'Normal'],
  ['soft', 'Fraco'],
  ['off', 'Desligado'],
];
const PACES: [Pace, string][] = [
  ['normal', 'Normal'],
  ['fast', 'Rápida'],
  ['instant', 'Instantânea'],
];
const CHALLENGES: [Challenge, string][] = [
  ['story', 'História'],
  ['normal', 'Normal'],
  ['hard', 'Difícil'],
];
const ABOUT: Record<Challenge, string> = {
  story: 'Você recebe metade do dano.',
  normal: 'O desafio como ele foi pensado.',
  hard: 'Você recebe 50% a mais de dano.',
};
type Switch = 'yes' | 'no';
const flag = (on: boolean): Switch => (on ? 'yes' : 'no');

/** Com o jogo em pausa o som para; aqui ele volta, para se ouvir o que está mudando. */
function Sound({ s }: { s: Settings }) {
  useEffect(() => {
    if (!game.get().paused) return;
    const hear = () => audio.pause(document.hidden);
    hear();
    const timer = window.setInterval(() => audio.feed(), 300);
    document.addEventListener('visibilitychange', hear);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', hear);
      if (game.get().paused) audio.pause(true);
    };
  }, []);
  return VOLUMES.map(([key, label, sample]) => (
    <label key={key} className="volume">
      <span>{label}</span>
      <input
        type="range"
        min={0}
        max={100}
        step={5}
        value={s[key]}
        aria-valuetext={`${s[key]}%`}
        onChange={(e) => settings.set({ [key]: e.target.valueAsNumber })}
        onPointerUp={sample}
        onKeyUp={(e) => e.key.startsWith('Arrow') && sample?.()}
      />
      <output>{s[key]}</output>
    </label>
  ));
}

function Screen({ s }: { s: Settings }) {
  const full = useFullscreen();
  return (
    <>
      <Tabs
        name="quality"
        legend="Qualidade da imagem"
        options={QUALITIES}
        value={s.quality}
        onChange={(quality) => settings.set({ quality, chosen: true })}
      />
      <Tabs
        name="shake"
        legend="Tremor da tela"
        options={SHAKES}
        value={s.shake}
        onChange={(shake) => settings.set({ shake })}
      />
      {full.supported && (
        <Tabs
          name="full"
          legend="Tela cheia"
          options={[
            ['no', 'Não'],
            ['yes', 'Sim'],
          ]}
          value={flag(full.on)}
          onChange={(v) => v !== flag(full.on) && full.toggle()}
        />
      )}
    </>
  );
}

function Play({ s }: { s: Settings }) {
  return (
    <>
      <Tabs
        name="challenge"
        legend="Dificuldade"
        options={CHALLENGES}
        value={s.challenge}
        onChange={(challenge) => settings.set({ challenge })}
      />
      <p className="about" aria-live="polite">
        {ABOUT[s.challenge]}
      </p>
      <Tabs
        name="pace"
        legend="Velocidade das falas"
        options={PACES}
        value={s.pace}
        onChange={(pace) => settings.set({ pace })}
      />
      <Tabs
        name="big"
        legend="Tamanho do texto"
        options={[
          ['no', 'Normal'],
          ['yes', 'Grande'],
        ]}
        value={flag(s.big)}
        onChange={(v) => settings.set({ big: v === 'yes' })}
      />
      <Tabs
        name="subtitles"
        legend="Legendas do filme"
        options={[
          ['yes', 'Mostrar'],
          ['no', 'Esconder'],
        ]}
        value={flag(s.subtitles)}
        onChange={(v) => settings.set({ subtitles: v === 'yes' })}
      />
    </>
  );
}

export function OptionsPanel({ onClose }: { onClose: () => void }) {
  const s = settings.use();
  const [page, setPage] = useState<Page>('sound');
  const plain = (Object.keys(DEFAULTS) as (keyof Settings)[]).every(
    (k) => k === 'chosen' || k === 'quality' || s[k] === DEFAULTS[k],
  );

  return (
    <div className="options">
      <div className="pages">
        <Tabs name="page" legend="Páginas das opções" options={PAGES} value={page} onChange={setPage} focus />
      </div>
      <div className="page">
        {page === 'sound' && <Sound s={s} />}
        {page === 'screen' && <Screen s={s} />}
        {page === 'play' && <Play s={s} />}
        {page === 'keys' && <Help />}
      </div>
      <div className="ends">
        <button onClick={onClose}>Voltar</button>
        <button disabled={plain && !s.chosen} onClick={() => settings.set(DEFAULTS)}>
          Restaurar padrão
        </button>
      </div>
    </div>
  );
}
