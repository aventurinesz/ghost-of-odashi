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
      fala: 'E o ergueu contra mim. Bom. Quem ainda desconfia ainda quer viver. Eu sou Matsumai.',
    },
    {
      quem: 'heroi',
      fala: 'Matsumai é uma história que a minha mãe conta. Histórias não aparecem no bosque.',
    },
    { quem: 'deusa', fala: 'Eu senti os monstros se aproximando. Vim atrás deles e encontrei você.' },
    { quem: 'heroi', fala: 'Dá para ver as árvores através de você... Eu estou morrendo, não estou?' },
    {
      quem: 'deusa',
      fala: 'Está. E eu não vou deixar. Só o meu espírito consegue vir até aqui, mas ele basta.',
    },
    { quem: 'deusa', fala: 'Não se mexa agora. O que faltar em você, eu tiro de mim.' },
  ],
  /** a ferida se fecha, mas a energia não vai embora */
  estranho: [
    { quem: 'heroi', fala: 'A dor... está passando... Mas você está ficando mais apagada.' },
    {
      quem: 'deusa',
      fala: 'Não se preocupe comigo. Ninguém precisa. Agora a energia vai voltar para mim e...',
    },
    { quem: 'deusa', fala: '...Espere. Ela não está voltando.' },
  ],
  /** o braço de luz */
  braco: [
    { quem: 'heroi', fala: 'O meu braço...! O que você fez comigo?!' },
    { quem: 'deusa', fala: 'Isso... não devia ser possível.' },
    { quem: 'heroi', fala: 'Tira isso de mim! Eu não pedi isso!' },
    {
      quem: 'deusa',
      fala: 'Eu não consigo. Eu só queria fechar a sua ferida. A minha energia ficou dentro de você.',
    },
    { quem: 'deusa', fala: 'Eu nunca vi isso acontecer com ninguém.' },
    { quem: 'heroi', fala: 'Então nem você sabe o que é. Que ótimo.' },
    { quem: 'heroi', fala: '...É quente. Eu consigo sentir os dedos.' },
    {
      quem: 'deusa',
      fala: 'Escute. Vá até a vila dos ferreiros, nas montanhas. Lá você vai estar em segurança.',
    },
    { quem: 'heroi', fala: 'Por que eu devia confiar em você?' },
    { quem: 'deusa', fala: 'Não precisa. Só precisa continuar andando. A confiança pode vir depois.' },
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
      fala: 'Eu não tenho casa, não tenho braço, e estou seguindo o conselho de um fantasma.',
    },
    { quem: 'heroi', fala: '...A vila dos ferreiros. Se for mentira, pelo menos é longe daqui.' },
  ],
  /** se quem joga tentar voltar, já com o braço de luz */
  volta: [{ quem: 'heroi', fala: 'As montanhas ficam para o outro lado. Eu preciso seguir a trilha.' }],
} satisfies Record<string, SceneSpeech[]>;
