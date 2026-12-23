import { armed, game, radiant } from '../state/game';

const CONTROLS: [string, string][] = [
  ['Setas ou W A S D', 'andar'],
  ['Espaço', 'salto'],
  ['J ou botão esquerdo', 'soco'],
  ['K ou botão direito', 'ataque forte'],
  ['Shift ou L', 'esquiva'],
  ['E', 'conversar e abrir portas'],
  ['I', 'inventário'],
  ['C', 'atributos'],
  ['Esc', 'pausa'],
];

/** Lista das teclas, na dica do começo. */
export function Controls() {
  const { quest } = game.use(),
    /* o que se aprende na história muda o que as teclas fazem */
    now: Record<string, string> = {
      ...(radiant(quest) && { salto: 'salto; no ar, de novo: salto duplo' }),
      ...(armed(quest) && { soco: 'katana e soco de luz' }),
    };
  return (
    <ul className="keys">
      {CONTROLS.map(([key, what]) => (
        <li key={key}>
          <b>{key}</b> {now[what] ?? what}
        </li>
      ))}
    </ul>
  );
}
