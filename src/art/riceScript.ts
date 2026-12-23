/*
 * MISSÃO DO ARROZ. Edite aqui as falas e as plantações.
 * quem: 'morador' (a mãe ou o agricultor) ou 'heroi'. {nome} vira o nome de quem foi escolhido.
 */
import type { Speech } from './villageScript';

export const MOTHER_TALK = {
  /** no caminho da cozinha */
  pedido: [
    { quem: 'morador', fala: 'Ah, {nome}! O nosso arroz acabou.' },
    { quem: 'morador', fala: 'Vá até a plantação da vila e ajude o agricultor com a colheita, sim?' },
    { quem: 'heroi', fala: 'Pode deixar, mãe!' },
  ],
  lembrete: [
    { quem: 'morador', fala: 'A plantação fica descendo o caminho da nossa casa. Traga o arroz para mim.' },
  ],
  entrega: [
    { quem: 'heroi', fala: 'Mãe, cheguei! Aqui está o arroz.' },
    { quem: 'morador', fala: 'Que sacola cheia! Obrigada, {nome}.' },
    { quem: 'heroi', fala: 'O agricultor me contou que vai ter um festival na vila!' },
    { quem: 'morador', fala: 'Então este arroz chegou em boa hora.' },
  ],
} satisfies Record<string, Speech[]>;

export const FARMER_TALK = {
  pedido: [
    { quem: 'heroi', fala: 'Bom dia! Minha mãe pediu para eu ajudar na colheita.' },
    { quem: 'morador', fala: 'Chegou em boa hora, {nome}! O arroz está no ponto.' },
    { quem: 'morador', fala: 'Mas cuidado: onde você já colheu, a lama afunda e não dá para voltar.' },
    { quem: 'morador', fala: 'Colha tudo passando uma vez só em cada lugar, e desvie das pedras.' },
  ],
  metade: [
    { quem: 'morador', fala: 'Muito bem! Não sobrou um pé de arroz.' },
    { quem: 'morador', fala: 'Agora a outra plantação. Essa é mais difícil!' },
  ],
  festival: [
    { quem: 'morador', fala: 'Que colheita! E veio na hora certa, sabia?' },
    { quem: 'heroi', fala: 'Na hora certa para quê?' },
    {
      quem: 'morador',
      fala: 'Para o festival! Ele vai acontecer aqui na vila, e todo mundo vai participar.',
    },
    { quem: 'heroi', fala: 'Um festival? Preciso contar para a minha mãe!' },
    { quem: 'morador', fala: 'Então leve esta sacola de arroz para ela. Ponha nas costas, que é pesada!' },
  ],
  lembrete: [{ quem: 'morador', fala: 'Leve o arroz para a sua mãe, {nome}. Ela está esperando.' }],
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
