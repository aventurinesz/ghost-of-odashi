/* desenhos de 15 por 15, ponto a ponto */
const GEAR_TOP = [
  '......###......',
  '..#...###...#..',
  '.###.#####.###.',
  '..###########..',
  '...#########...',
  '..####...####..',
  '#####.....#####',
];
const GLYPHS = {
  gear: [...GEAR_TOP, GEAR_TOP[6]!, ...GEAR_TOP.toReversed()],
  /* duas setas para cima: ficar mais forte */
  level: [
    '...............',
    '.......#.......',
    '......###......',
    '.....#####.....',
    '....###.###....',
    '...###...###...',
    '..###.....###..',
    '..##...#...##..',
    '......###......',
    '.....#####.....',
    '....###.###....',
    '...###...###...',
    '..###.....###..',
    '..##.......##..',
    '...............',
  ],
  /* moeda com um furo quadrado */
  coin: [
    '.....#####.....',
    '...#########...',
    '..###.....###..',
    '.###.......###.',
    '.##.........##.',
    '##...#####...##',
    '##...#...#...##',
    '##...#...#...##',
    '##...#...#...##',
    '##...#####...##',
    '.##.........##.',
    '.###.......###.',
    '..###.....###..',
    '...#########...',
    '.....#####.....',
  ],
  /* sacola de pano amarrada */
  bag: [
    '...............',
    '....##.#.##....',
    '....#######....',
    '.....#####.....',
    '...............',
    '....#######....',
    '...#########...',
    '..###########..',
    '.#####.#.#####.',
    '.####.....####.',
    '.#####...#####.',
    '.######.######.',
    '.#############.',
    '..###########..',
    '....#######....',
  ],
};
/** faixas de luz: clara no alto, escura embaixo */
const TONES: [string, number, number][] = [
  ['#f0cf8a', 0, 4],
  ['#d9a84e', 4, 11],
  ['#a87a34', 11, 15],
];
const path = (rows: string[], from: number, to: number) =>
  rows
    .slice(from, to)
    .flatMap((row, i) =>
      [...row.matchAll(/#+/g)].map((m) => `M${m.index} ${from + i}h${m[0].length}v1H${m.index}z`),
    )
    .join('');

/** Desenho dourado: os botões redondos do canto e a moeda. */
export function Glyph({ name }: { name: keyof typeof GLYPHS }) {
  return (
    <svg className={`glyph ${name}`} viewBox="0 0 15 15" shapeRendering="crispEdges" aria-hidden="true">
      {TONES.map(([color, from, to]) => (
        <path key={color} fill={color} d={path(GLYPHS[name], from, to)} />
      ))}
    </svg>
  );
}
