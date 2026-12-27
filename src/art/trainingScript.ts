/*
 * TREINO COM O ANCIÃO. Edite aqui as falas, os objetivos da aula e os nomes dos atributos.
 * quem: 'morador' (o Ancião) ou 'heroi'. {nome} vira o nome de quem foi escolhido.
 */
import type { Stat } from '../state/stats';
import type { Speech } from './villageScript';

export const ELDER_TALK = {
  /** quando a mãe manda falar com ele */
  convite: [
    { quem: 'heroi', fala: 'Minha mãe disse que o senhor queria falar comigo.' },
    {
      quem: 'morador',
      fala: 'Querer, eu não queria. Mas alguém nesta vila precisa aprender a bater, {nome}.',
    },
    { quem: 'heroi', fala: 'Bater em quem? Aqui nunca acontece nada.' },
    { quem: 'morador', fala: 'Toda vila diz isso. Na véspera.' },
    {
      quem: 'morador',
      fala: 'Venha comigo até os troncos. E ande direito, que você parece um saco de arroz.',
    },
  ],
  fim: [
    { quem: 'morador', fala: 'Hmpf. Já vi piores. Não muitos.' },
    { quem: 'heroi', fala: 'Isso foi um elogio?' },
    { quem: 'morador', fala: 'Não se acostume. Agora escute, porque eu só conto isto uma vez.' },
    { quem: 'morador', fala: 'Na sua idade eu tive uma batalha na minha frente. E eu corri.' },
    { quem: 'morador', fala: 'Quem ficou para trás não voltou. Eu acordo com isso todos os dias, {nome}.' },
    { quem: 'morador', fala: 'Por isso eu ensino. Para que, na sua vez, as suas pernas saibam o que fazer.' },
    {
      quem: 'morador',
      fala: 'Continue nestes troncos. Cada golpe traz experiência: use-a para melhorar os seus atributos.',
    },
  ],
  /** enquanto a missão do treino não acaba */
  depois: [{ quem: 'morador', fala: 'Eu mandei parar? Não ouvi ninguém mandar parar. Continue, {nome}.' }],
  /** com a missão cumprida, de volta ao poço */
  livre: [
    { quem: 'morador', fala: 'Os troncos não fogem, {nome}. Gente é que foge. Treine sempre que quiser.' },
  ],
} satisfies Record<string, Speech[]>;

/** AS TRÊS PARTES DA AULA: o que ele diz e o que aparece no quadro do objetivo */
export const LESSONS: { fala: Speech[]; objetivo: string }[] = [
  {
    fala: [{ quem: 'morador', fala: 'Três socos seguidos no tronco. Ele não vai revidar. Os outros vão.' }],
    objetivo: 'Acerte três socos seguidos no tronco',
  },
  {
    fala: [
      {
        quem: 'morador',
        fala: 'Passável. Agora um ataque forte, como se o tronco tivesse ofendido a sua mãe.',
      },
    ],
    objetivo: 'Acerte um ataque forte no tronco',
  },
  {
    fala: [
      {
        quem: 'morador',
        fala: 'Por último: role na direção do tronco e ataque em seguida. Rolar não é fugir. Fugir é outra coisa.',
      },
    ],
    objetivo: 'Role e ataque o tronco em seguida',
  },
];

export const STAT_TEXT: Record<Stat, { name: string; about: string }> = {
  strength: { name: 'Força', about: 'Aumenta o dano dos golpes' },
  life: { name: 'Vida', about: 'Aumenta a vida máxima' },
  stamina: { name: 'Estamina', about: 'Aumenta a estamina máxima' },
};
