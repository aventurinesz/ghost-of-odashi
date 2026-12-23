/* metade de cima da engrenagem, ponto a ponto; a de baixo é o espelho dela */
const HALF = [
  '......###......',
  '..#...###...#..',
  '.###.#####.###.',
  '..###########..',
  '...#########...',
  '..####...####..',
  '#####.....#####',
];
const ROWS = [...HALF, HALF[6]!, ...HALF.toReversed()];
/** faixas de luz: clara no alto, escura embaixo */
const TONES: [string, number, number][] = [
  ['#f0cf8a', 0, 4],
  ['#d9a84e', 4, 11],
  ['#a87a34', 11, 15],
];
const path = (from: number, to: number) =>
  ROWS.slice(from, to)
    .flatMap((row, i) =>
      [...row.matchAll(/#+/g)].map((m) => `M${m.index} ${from + i}h${m[0].length}v1H${m.index}z`),
    )
    .join('');

/** Engrenagem em pontos, para o botão de pausa e configurações. */
export function Gear() {
  return (
    <svg className="gear" viewBox="0 0 15 15" shapeRendering="crispEdges" aria-hidden="true">
      {TONES.map(([color, from, to]) => (
        <path key={color} fill={color} d={path(from, to)} />
      ))}
    </svg>
  );
}
