import type { CSSProperties } from 'react';
import { ART_TEXT } from '../art/lightScript';
import { audio } from '../audio/AudioDirector';
import { walk } from '../game/walk';
import { ARTS, light, type Art } from '../state/light';
import { saveNow } from '../state/save';
import { Icon } from './Icon';

/** escolhe a habilidade de luz que o botão usa */
export function choose(art: Art): void {
  if (light.get().art === art) return;
  light.set({ art });
  audio.pick();
  saveNow();
}
export const nextArt = (): void => choose(ARTS[(ARTS.indexOf(light.get().art) + 1) % ARTS.length]!);

/** A habilidade de luz escolhida, com o descanso dela, e as três ao lado para trocar. */
export function Arts() {
  const { art, rest } = light.use();
  return (
    <div className="arts">
      <div className="art-list" role="group" aria-label="Escolher a habilidade de luz">
        {ARTS.map((a, i) => (
          <button
            key={a}
            aria-pressed={a === art}
            title={`${ART_TEXT[a].name} (${i + 1})`}
            aria-label={`${ART_TEXT[a].name}, ${ART_TEXT[a].kind}`}
            onClick={() => choose(a)}
          >
            <Icon name={a} />
            <b>{i + 1}</b>
          </button>
        ))}
      </div>
      <button
        className={`art-use ${rest ? '' : 'full'}`}
        style={{ '--rest': `${rest * 360}deg` } as CSSProperties}
        title={`Usar ${ART_TEXT[art].name} (F)`}
        aria-label={`Usar ${ART_TEXT[art].name}`}
        onPointerDown={() => walk.ask('light')}
        onContextMenu={(e) => e.preventDefault()}
      >
        <Icon name={art} />
        <b>F</b>
      </button>
      <span className="art-name">{ART_TEXT[art].name}</span>
    </div>
  );
}
