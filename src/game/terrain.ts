/*
 * CHÃO COM ALTURAS: fendas que só se atravessam saltando e pedras em que só se sobe saltando.
 * Uma pedra é vista de cima e de frente: o topo, onde se pisa, e logo abaixo dele a face, que se
 * escala no ar. O salto simples sobe um nível; com a onda do braço de luz, dois.
 */
export interface Rise {
  /** o topo, onde se pisa */
  x: number;
  y: number;
  w: number;
  h: number;
  /** altura da face, em pontos */
  high: number;
  /** nível: 0 é o chão comum */
  lv: number;
  look?: 'rock' | 'crate';
}
/** terra firme, vazio ou parede de pedra */
export type Ground = 'land' | 'gap' | 'wall';
export interface Land {
  w: number;
  h: number;
  ground: (x: number, y: number) => Ground;
  /** as mais altas primeiro: uma pedra pode ficar em cima de outra */
  rises: readonly Rise[];
}
export interface Footing {
  kind: Ground | 'top' | 'face';
  lv: number;
  rise?: Rise;
}

export function footing({ ground, rises }: Land, x: number, y: number): Footing {
  for (const r of rises)
    if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h + r.high)
      return { kind: y < r.y + r.h ? 'top' : 'face', lv: r.lv, rise: r };
  return { kind: ground(x, y), lv: 0 };
}

/** dá para ir a este ponto? from: nível de onde se saiu; tier: 0 com os pés no chão, 1 no salto, 2 no salto duplo */
export function passes(land: Land, x: number, y: number, from: number, tier: number): boolean {
  if (x < 6 || y < 6 || x > land.w - 6 || y > land.h - 4) return false;
  const { kind, lv } = footing(land, x, y);
  if (kind === 'wall') return false;
  if (tier) return lv - from <= tier;
  return lv === from && (kind === 'land' || kind === 'top');
}
