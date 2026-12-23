/*
 * TREINO COM O ANCIÃO. Edite aqui as falas, os objetivos da aula e os nomes dos atributos.
 * quem: 'morador' (o Ancião) ou 'heroi'. {nome} vira o nome de quem foi escolhido.
 */
import type { Stat } from '../state/stats';
import type { Speech } from './villageScript';

export const ELDER_TALK = {
  /** quando a mãe manda falar com ele */
  convite: [
    { quem: 'heroi', fala: 'Bom dia! Minha mãe pediu para eu conversar com o senhor.' },
    { quem: 'morador', fala: 'Eu sei, {nome}. Hoje começa o seu treino.' },
    { quem: 'morador', fala: 'Venha comigo até os troncos.' },
  ],
  fim: [
    { quem: 'morador', fala: 'Muito bem, {nome}! O básico você já sabe.' },
    { quem: 'morador', fala: 'Agora continue treinando aqui, nestes troncos.' },
    {
      quem: 'morador',
      fala: 'Cada golpe traz experiência. Use essa experiência para melhorar os seus atributos.',
    },
  ],
  /** enquanto a missão do treino não acaba */
  depois: [{ quem: 'morador', fala: 'Continue treinando, {nome}. É assim que se fica mais forte.' }],
  /** com a missão cumprida, de volta ao poço */
  livre: [{ quem: 'morador', fala: 'Os troncos continuam lá, {nome}. Treine sempre que quiser.' }],
} satisfies Record<string, Speech[]>;

/** AS TRÊS PARTES DA AULA: o que ele diz e o que aparece no quadro do objetivo */
export const LESSONS: { fala: Speech[]; objetivo: string }[] = [
  {
    fala: [{ quem: 'morador', fala: 'Primeiro, a sequência: três socos seguidos no tronco.' }],
    objetivo: 'Acerte três socos seguidos no tronco',
  },
  {
    fala: [{ quem: 'morador', fala: 'Bom! Agora ponha toda a sua força em um ataque forte.' }],
    objetivo: 'Acerte um ataque forte no tronco',
  },
  {
    fala: [
      { quem: 'morador', fala: 'Por último, a esquiva. Role na direção do tronco e ataque logo em seguida.' },
    ],
    objetivo: 'Role e ataque o tronco em seguida',
  },
];

export const STAT_TEXT: Record<Stat, { name: string; about: string }> = {
  strength: { name: 'Força', about: 'Aumenta o dano dos golpes' },
  life: { name: 'Vida', about: 'Aumenta a vida máxima' },
  stamina: { name: 'Estamina', about: 'Aumenta a estamina máxima' },
};
