import type { Art } from '../state/light';

/** O PODER DE LUZ E AS HABILIDADES: nomes e explicações que aparecem na tela. */
export const LIGHT_TEXT = {
  name: 'Poder de luz',
  about: 'Só cresce com a meditação',
};
export const ART_TEXT: Record<Art, { name: string; kind: string; about: string }> = {
  veil: {
    name: 'Véu da Lua',
    kind: 'Defensiva',
    about: 'Uma cúpula de luz segura os próximos golpes e empurra quem bater nela.',
  },
  lance: {
    name: 'Lança Celeste',
    kind: 'Ofensiva',
    about: 'Um raio que atravessa todos os inimigos em linha reta.',
  },
  tide: {
    name: 'Maré Serena',
    kind: 'Equilibrada',
    about: 'Uma onda que fere e afasta quem está em volta e devolve um pouco de vida.',
  },
};
