const CONTROLS: [string, string][] = [
  ['Setas ou W A S D', 'andar'],
  ['Espaço', 'salto'],
  ['J ou botão esquerdo', 'soco'],
  ['K ou botão direito', 'ataque forte'],
  ['Shift ou L', 'esquiva'],
  ['E', 'conversar e abrir portas'],
  ['Esc', 'pausa'],
];

/** Lista das teclas, na dica do começo. */
export function Controls() {
  return (
    <ul className="keys">
      {CONTROLS.map(([key, what]) => (
        <li key={key}>
          <b>{key}</b> {what}
        </li>
      ))}
    </ul>
  );
}
