/*
 * O VALE DAS TERMAS, ao sul da cidade do grande shogunato, onde vive o caçador experiente.
 * Edite aqui as falas. {nome}, {o} e {a} funcionam como em smithScript.ts.
 */
import type { SceneSpeech } from './villageScript';

export const SPRINGS_NAME = 'Vale das Termas';

export const SPRINGS_TALK = {
  /** ao chegar pela primeira vez */
  chegada: [
    { quem: 'heroi', fala: 'Quanto vapor... Aqui, a água já sai quente da terra!' },
    { quem: 'heroi', fala: 'O caçador de que a Matsumai falou vive em algum lugar deste vale.' },
  ],
  /** diante do caçador */
  encontro: [
    { quem: 'veteran', fala: 'Pode chegar mais perto. Eu ouvi os seus passos desde a última ponte.' },
    { quem: 'heroi', fala: 'Você é o caçador de Yurais que vive nas termas?' },
    { quem: 'veteran', fala: 'Sou. E essa luz no seu braço... Só conheço uma pessoa que brilha assim.' },
    { quem: 'heroi', fala: 'Foi a Matsumai que me mandou aqui. Eu sou {nome}.' },
    { quem: 'heroi', fala: 'Os ataques não param de piorar, e a resposta está na Dimensão Nokori.' },
    { quem: 'heroi', fala: 'Ela me deu o poder de entrar lá. Mas eu preciso da sua ajuda.' },
    { quem: 'veteran', fala: 'Nokori...' },
    { quem: 'veteran', fala: 'Sente-se perto do fogo, {nome}. Nós temos muito o que conversar.' },
  ],
  /** depois do encontro */
  depois: [{ quem: 'veteran', fala: 'Descanse enquanto pode. A água daqui faz bem para quem vai lutar.' }],
} satisfies Record<string, SceneSpeech[]>;
