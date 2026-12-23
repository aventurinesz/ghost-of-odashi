import { MOTHER_NAME } from './homeScript';
import type { Villager } from './villageScript';

/*
 * NOITE DO FESTIVAL. Edite aqui o aviso da passagem do tempo e as falas.
 * quem: 'morador' ou 'heroi'. {nome} vira o nome de quem foi escolhido.
 */
export const DAYS_LATER = 'Três dias depois...';

export const FESTIVAL_TALK = {
  mae: {
    name: MOTHER_NAME,
    primeira: [
      { quem: 'morador', fala: 'Veja só, {nome}! A vila inteira está iluminada.' },
      { quem: 'heroi', fala: 'Nunca vi tantas lanternas juntas!' },
      { quem: 'morador', fala: 'Vá se divertir. Eu fico por aqui, vendo a dança.' },
    ],
    depois: [{ quem: 'morador', fala: 'Já viu as barracas? Aproveite bem a noite, {nome}.' }],
  },
  anciao: {
    name: 'Ancião',
    primeira: [
      { quem: 'morador', fala: 'Ah, {nome}! Está ouvindo o tambor?' },
      { quem: 'heroi', fala: 'Dá para sentir no peito!' },
      { quem: 'morador', fala: 'Ha! É assim que se sabe que o festival começou.' },
    ],
    depois: [{ quem: 'morador', fala: 'Olhe para o alto, {nome}. Lá vem mais um!' }],
  },
  cha: {
    name: 'Dona da casa de chá',
    primeira: [
      { quem: 'morador', fala: 'Boa noite, {nome}! Hoje a casa de chá não para.' },
      { quem: 'morador', fala: 'E o gato... nem com os fogos ele acorda.' },
    ],
    depois: [{ quem: 'morador', fala: 'Quando cansar de andar, venha tomar um chá.' }],
  },
  agricultor: {
    name: 'Agricultor',
    primeira: [
      { quem: 'morador', fala: '{nome}! Reconhece este arroz?' },
      { quem: 'heroi', fala: 'É o que nós colhemos!' },
      { quem: 'morador', fala: 'Esse mesmo. Virou bolinho para o festival inteiro!' },
    ],
    depois: [{ quem: 'morador', fala: 'Sem a sua ajuda, não teria bolinho para todo mundo.' }],
  },
  crianca: {
    name: 'Criança',
    primeira: [
      { quem: 'morador', fala: '{nome}, olha! A minha estrelinha não apaga!' },
      { quem: 'heroi', fala: 'Que bonita! Cuidado com os dedos.' },
    ],
    depois: [{ quem: 'morador', fala: 'Vou correr até o rio para ver as luzes na água!' }],
  },
} satisfies Record<string, Villager>;
