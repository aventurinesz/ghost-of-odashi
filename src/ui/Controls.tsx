import { MATE_NAME } from '../art/mateScript';
import { allied, armed, game, mastered, radiant, travels } from '../state/game';
import { arsenal } from '../state/purse';

const CONTROLS: [string, string][] = [
  ['Setas ou W A S D', 'andar'],
  ['Espaço', 'salto'],
  ['J ou botão esquerdo', 'soco'],
  ['K ou botão direito', 'ataque forte'],
  ['Shift ou L', 'esquiva'],
  ['E', 'conversar e abrir portas'],
  ['M', 'mapa'],
  ['I', 'inventário'],
  ['C', 'atributos'],
  ['Esc', 'pausa'],
];

/** só depois de comprar uma arma */
const SWAP: [string, string] = ['Q', 'trocar de arma'];
/** só depois de aprender com Matsumai */
const PORTAL: [string, string] = ['T', 'abrir portal'];

/** só depois da primeira meditação */
const ARTS: [string, string][] = [
  ['F', 'habilidade de luz'],
  ['1, 2, 3 ou R', 'trocar de habilidade'],
  ['H', 'poder de luz'],
];

/** só com ele no grupo */
const MATE: [string, string] = ['Z e X', `chamar ${MATE_NAME}`];

/** no celular não há teclas: os botões da tela */
const touching = matchMedia('(pointer: coarse)');
const TOUCH: [string, string][] = [
  ['Setas na tela', 'andar'],
  ['Salto', 'pular'],
  ['Soco ou o nome da arma', 'atacar'],
  ['Forte', 'ataque forte'],
  ['Esquiva', 'rolar para longe'],
  ['Aviso no centro', 'conversar e abrir portas'],
  ['Mapa redondo', 'abrir o mapa'],
  ['Saco de moedas', 'inventário'],
  ['Setas douradas', 'atributos'],
  ['Engrenagem', 'pausa'],
];

/** os botões do celular, nas opções */
export function Touches() {
  return (
    <ul className="keys">
      {TOUCH.map(([key, what]) => (
        <li key={key}>
          <b>{key}</b> {what}
        </li>
      ))}
    </ul>
  );
}
/** a ajuda certa para o aparelho */
export const Help = () => (touching.matches ? <Touches /> : <Controls />);

/** Lista das teclas, na dica do começo e nas opções. */
export function Controls() {
  const state = game.use(),
    { quest } = state,
    many = arsenal(state).length > 1,
    /* o que se aprende na história muda o que as teclas fazem */
    now: Record<string, string> = {
      ...(radiant(quest) && { salto: 'salto; no ar, de novo: salto duplo' }),
      ...(armed(quest) && { soco: 'arma; segure e solte: golpe carregado' }),
    };
  return (
    <ul className="keys">
      {[
        ...CONTROLS.slice(0, 4),
        ...(many ? [SWAP] : []),
        ...(mastered(quest) ? ARTS : []),
        ...(allied(quest) ? [MATE] : []),
        ...(travels(quest) ? [PORTAL] : []),
        ...CONTROLS.slice(4),
      ].map(([key, what]) => (
        <li key={key}>
          <b>{key}</b> {now[what] ?? what}
        </li>
      ))}
    </ul>
  );
}
