/*
 * O ENCONTRO COM MATSUMAI NO BOSQUE. Edite aqui as falas.
 * quem: 'heroi', 'deusa' ou 'voz' (a deusa, antes de dizer o nome).
 */
import type { SceneSpeech } from './villageScript';

export const SPIRIT_NAME = 'Matsumai';
/** como ela aparece antes de se apresentar */
export const UNKNOWN = '???';

/** pensamentos que aparecem embaixo da tela enquanto a visão fica turva: [quanto já perdeu de sangue, frase] */
export const DAZE: [number, string][] = [
  [0.34, 'Está tudo ficando embaçado...'],
  [0.6, 'Não posso parar... Ela me mandou fugir...'],
  [0.82, 'Está tão frio...'],
];

export const SPIRIT_TALK = {
  /** as pernas não aguentam mais */
  joelhos: [{ quem: 'heroi', fala: 'Eu não... consigo mais...' }],
  monstros: [{ quem: 'heroi', fala: 'Não... Eles me acharam...' }],
  /** ela aparece */
  chegada: [
    { quem: 'voz', fala: 'Eles não vão mais tocar em você.' },
    { quem: 'heroi', fala: 'Quem é você? Não chega perto! Eu... eu ainda tenho um braço!' },
    {
      quem: 'voz',
      fala: 'Abaixe o braço. Você ainda vai precisar dele. Eu sou Matsumai.',
    },
    { quem: 'heroi', fala: 'Dá para ver as árvores através de você... Eu estou morrendo, não estou?' },
    { quem: 'deusa', fala: 'Está. E eu não vou deixar. Não se mexa. O que faltar em você, eu tiro de mim.' },
  ],
  /** a ferida se fecha, mas a energia não vai embora */
  estranho: [
    { quem: 'heroi', fala: 'A dor... está passando... Mas você está ficando mais apagada.' },
    { quem: 'deusa', fala: 'Ninguém precisa se preocupar comigo. ...Espere. A energia não está voltando.' },
  ],
  /** o braço de luz */
  braco: [
    { quem: 'heroi', fala: 'O meu braço...! O que você fez comigo?! Tira isso de mim!' },
    {
      quem: 'deusa',
      fala: 'Eu não consigo. Eu só queria fechar a sua ferida. Eu nunca vi isso acontecer com ninguém.',
    },
    {
      quem: 'heroi',
      fala: 'Nem você sabe o que é? ...É quente. Eu consigo sentir os dedos.',
    },
    { quem: 'deusa', fala: 'Vá até a vila dos ferreiros, nas montanhas. Lá você vai estar em segurança.' },
    { quem: 'heroi', fala: 'Por que eu devia confiar em você?' },
    { quem: 'deusa', fala: 'Não precisa confiar. Só continue andando.' },
  ],
  /** ela começa a sumir */
  adeus: [
    { quem: 'deusa', fala: 'Não consigo ficar mais. Dei mais do que devia... Não importa. Siga a trilha.' },
    { quem: 'heroi', fala: 'Espera! E a minha mãe?! Você salvou a mim. Por que não salvou ela?!' },
  ],
  sozinho: [
    { quem: 'heroi', fala: 'Ela não respondeu.' },
    {
      quem: 'heroi',
      fala: 'A vila dos ferreiros. É para cima, então. Vamos.',
      atsu: 'A vila dos ferreiros. A trilha sobe para aquele lado.',
    },
  ],
  /** se quem joga tentar voltar, já com o braço de luz */
  volta: [{ quem: 'heroi', fala: 'As montanhas ficam para o outro lado. Eu preciso seguir a trilha.' }],
} satisfies Record<string, SceneSpeech[]>;

/** NA LUTA: quando a vida acaba, ela dá uma pétala dela em troca de mais um fôlego */
export const PETALS = {
  name: 'Pétalas de Matsumai',
  first: [
    { quem: 'deusa', fala: 'Fique comigo. Essa dor, eu levo.' },
    { quem: 'heroi', fala: 'Para! Você está sumindo!' },
  ],
  empty: 'A flor de Matsumai está sem pétalas. Ela não tem mais o que dar.',
  back: 'Você respirou por vocês dois. Uma pétala voltou para Matsumai.',
} satisfies { first: SceneSpeech[]; [key: string]: SceneSpeech[] | string };
