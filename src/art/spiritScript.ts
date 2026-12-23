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
    { quem: 'heroi', fala: 'Esse cabelo azul... Eu já vi você. No meu sonho...' },
    { quem: 'voz', fala: 'Não se esforce. O meu nome é Matsumai.' },
    { quem: 'heroi', fala: 'Matsumai...? A deusa da história da minha mãe?' },
    {
      quem: 'deusa',
      fala: 'Eu senti os monstros se aproximando deste bosque. Vim atrás deles e encontrei você.',
    },
    { quem: 'heroi', fala: 'Você está... brilhando. Dá para ver as árvores através de você...' },
    {
      quem: 'deusa',
      fala: 'É porque só o meu espírito está aqui. É a única forma em que eu posso aparecer.',
    },
    { quem: 'deusa', fala: 'Você perdeu muito sangue. Fique comigo, eu vou curar você.' },
  ],
  /** a ferida se fecha, mas a energia não vai embora */
  estranho: [
    { quem: 'heroi', fala: 'A dor... está passando...' },
    { quem: 'deusa', fala: 'Pronto. Agora a energia vai voltar para mim e...' },
    { quem: 'deusa', fala: '...Espere. Ela não está voltando.' },
  ],
  /** o braço de luz */
  braco: [
    { quem: 'heroi', fala: 'O meu braço...! Ele é feito de luz!' },
    { quem: 'deusa', fala: 'Isso... não devia ser possível.' },
    { quem: 'heroi', fala: 'Não foi você que fez isso?' },
    { quem: 'deusa', fala: 'Não. Eu só queria fechar a sua ferida. A minha energia ficou dentro de você.' },
    { quem: 'deusa', fala: 'Eu nunca vi isso acontecer com ninguém.' },
    { quem: 'heroi', fala: 'Eu consigo sentir os dedos... É quente.' },
    { quem: 'deusa', fala: 'Escute com atenção. Eu preciso pedir uma coisa a você.' },
    { quem: 'deusa', fala: 'Vá até a vila dos ferreiros, nas montanhas.' },
    { quem: 'heroi', fala: 'A vila dos ferreiros? Por quê?' },
    { quem: 'deusa', fala: 'É lá que você vai se preparar. Uma jornada espera por você.' },
  ],
  /** ela começa a sumir */
  adeus: [
    { quem: 'deusa', fala: 'Não consigo ficar mais. Siga a trilha e não olhe para trás.' },
    { quem: 'heroi', fala: 'Espera! E a minha mãe?!' },
  ],
  sozinho: [
    { quem: 'heroi', fala: '...' },
    { quem: 'heroi', fala: 'A vila dos ferreiros, nas montanhas... Eu vou chegar lá.' },
  ],
  /** se quem joga tentar voltar, já com o braço de luz */
  volta: [{ quem: 'heroi', fala: 'As montanhas ficam para o outro lado. Eu preciso seguir a trilha.' }],
} satisfies Record<string, SceneSpeech[]>;
