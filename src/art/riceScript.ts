/*
 * MISSÃO DO ARROZ. Edite aqui as falas e as plantações.
 * quem: 'morador' (a mãe ou o agricultor) ou 'heroi'. {nome} vira o nome de quem foi escolhido.
 */
import type { Speech } from './villageScript';

export const MOTHER_TALK = {
  /** no caminho da cozinha */
  pedido: [
    { quem: 'morador', fala: 'Ah, {nome}! O nosso arroz acabou.' },
    {
      quem: 'heroi',
      fala: 'De novo? A gente não come tanto assim!',
      atsu: 'De novo? Ontem ainda tinha meia sacola.',
    },
    { quem: 'morador', fala: 'Eu dei metade para a vizinha. Ela tem três bocas em casa.' },
    { quem: 'heroi', fala: 'Mãe, um dia vai faltar para nós.' },
    {
      quem: 'morador',
      fala: 'Nesse dia, alguém vai nos dar metade. Agora vá ajudar o agricultor com a colheita, sim?',
    },
  ],
  lembrete: [
    { quem: 'morador', fala: 'A plantação fica descendo o caminho da nossa casa. Traga o arroz para mim.' },
  ],
  entrega: [
    {
      quem: 'heroi',
      fala: 'Pronto! Vim correndo o caminho todo!',
      atsu: 'Pronto. O agricultor estava quase sorrindo. Quase.',
    },
    { quem: 'morador', fala: 'Que sacola cheia! Obrigada, {nome}.' },
    { quem: 'morador', fala: 'Agora vá conversar com o Ancião. Ele está perto do poço, no meio da vila.' },
    { quem: 'heroi', fala: 'O que ele quer comigo? Ele nunca quer coisa boa.' },
    { quem: 'morador', fala: 'Vá e descubra. E não faça essa cara para ele.' },
  ],
  /** depois da entrega */
  depois: [{ quem: 'morador', fala: 'Vá conversar com o Ancião, {nome}. Ele está perto do poço.' }],
  treino: [{ quem: 'morador', fala: 'Bom treino, {nome}! E se ele gritar, é porque gosta de você.' }],
} satisfies Record<string, Speech[]>;

export const FARMER_TALK = {
  pedido: [
    { quem: 'heroi', fala: 'Minha mãe me mandou ajudar na colheita.' },
    {
      quem: 'morador',
      fala: 'Hmpf. Os sapos não cantaram esta noite, {nome}. Sapo calado é desgraça chegando.',
    },
    { quem: 'heroi', fala: 'O senhor disse isso na semana passada.' },
    { quem: 'morador', fala: 'E na semana passada eu perdi uma bota! Agora escute, antes que chova.' },
    {
      quem: 'morador',
      fala: 'Onde você já colheu, a lama afunda e não dá para voltar. Ela engole gente. Quase.',
    },
    {
      quem: 'morador',
      fala: 'Passe uma vez só em cada lugar e desvie das pedras. Vai dar errado, mas tente.',
    },
  ],
  metade: [
    { quem: 'morador', fala: 'Não sobrou um pé... Estranho. Quando dá tudo certo, eu fico com medo.' },
    { quem: 'morador', fala: 'A outra plantação é pior. Tudo sempre pode ser pior.' },
  ],
  fim: [
    {
      quem: 'morador',
      fala: 'Quarenta anos plantando, e é a primeira colheita sem praga. Isso não é bom sinal, {nome}.',
    },
    { quem: 'heroi', fala: 'O senhor não consegue ficar feliz nem um pouquinho?' },
    { quem: 'morador', fala: 'Estou feliz. Esta é a minha cara de feliz.' },
    {
      quem: 'morador',
      fala: 'Leve esta sacola para a sua mãe. Ponha nas costas. E não passe embaixo do varal, que dá azar!',
    },
  ],
  lembrete: [
    { quem: 'morador', fala: 'Leve o arroz logo, {nome}. Arroz parado chama rato, e rato chama coisa pior.' },
  ],
  /** depois da entrega */
  depois: [
    { quem: 'morador', fala: 'Os sapos continuam calados, {nome}. Ria, pode rir. Um dia vocês me escutam.' },
  ],
} satisfies Record<string, Speech[]>;

/**
 * AS DUAS PLANTAÇÕES. S: onde se começa · #: pedra · ponto: arroz.
 * As duas têm solução conferida: a primeira tem 6 caminhos possíveis e a segunda, 2.
 * Ao mudar as pedras, é preciso conferir de novo se ainda dá para colher tudo.
 */
export const FIELDS = [
  ['.....S', '..#...', '..#.#.', '......'],
  ['.....S', '.#....', '....##', '..#...'],
];
