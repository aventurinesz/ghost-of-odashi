import { settings, type CaptionMode, type Quality } from '../state/settings';
import { Tabs } from './Tabs';

const CAPTIONS: [CaptionMode, string][] = [
  ['normal', 'Normal'],
  ['big', 'Grandes'],
  ['off', 'Sem legenda'],
];
const QUALITIES: [Quality, string][] = [
  ['low', 'Baixo'],
  ['mid', 'Médio'],
  ['high', 'Alto'],
];

export function OptionsPanel({ onClose }: { onClose: () => void }) {
  const s = settings.use();
  return (
    <div className="options">
      <label className="volume">
        Volume
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={s.volume}
          autoFocus
          onChange={(e) => settings.set({ volume: e.target.valueAsNumber })}
        />
      </label>
      <Tabs
        name="captions"
        legend="Legendas"
        options={CAPTIONS}
        value={s.captions}
        onChange={(captions) => settings.set({ captions })}
      />
      <Tabs
        name="quality"
        legend="Qualidade"
        options={QUALITIES}
        value={s.quality}
        onChange={(quality) => settings.set({ quality, chosen: true })}
      />
      <button onClick={onClose}>Voltar</button>
    </div>
  );
}
