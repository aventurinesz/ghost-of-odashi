/* ROTEIRO: tempos em segundos. Edite aqui os textos e o ritmo da narração. */
export const FILM_END = 64.5;

export interface Caption {
  from: number;
  to: number;
  text: string;
}

export const CAPTIONS: readonly Caption[] = [
  { from: 1.2, to: 5.6, text: 'Feito um devaneio onírico...' },
  {
    from: 8,
    to: 15.6,
    text: 'num infindável horizonte onde miríades e miríades de sakuras floresciam eternas,',
  },
  { from: 19.5, to: 26, text: 'manifestou-se uma divindade de semblante feminino.' },
  { from: 28, to: 33, text: 'Madeixas cerúleas como o firmamento' },
  { from: 34.4, to: 39.4, text: 'e indumentárias ancestrais.' },
  { from: 41.6, to: 47.4, text: 'Ao seu redor, uma esfera de trevas carmesins,' },
  { from: 50, to: 56.4, text: 'onde ela enclausurava os males do mundo.' },
  { from: 59, to: 63.4, text: 'O nome dela era...' },
];

export const captionAt = (t: number): Caption | undefined => CAPTIONS.find((c) => t >= c.from && t < c.to);
