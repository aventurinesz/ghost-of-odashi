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
  /** depois de horas de conversa ao lado do fogo */
  convite: [
    { quem: 'veteran', fala: 'Já falamos bastante, {nome}. Agora eu quero ver.' },
    { quem: 'heroi', fala: 'Ver o quê?' },
    { quem: 'veteran', fala: 'Como você luta. Tem uma clareira no bambuzal, seguindo a trilha. Venha.' },
  ],
  /** na clareira, antes da luta */
  antes: [
    { quem: 'veteran', fala: 'Lute para valer. Eu começo sem a espada.' },
    { quem: 'heroi', fala: 'Então eu não vou me segurar!' },
  ],
  /** se quem joga cair ainda na primeira fase */
  denovo: [{ quem: 'veteran', fala: 'Respire. Olhe para os meus ombros, não para as minhas mãos. De novo.' }],
  /** venceu a primeira fase */
  segunda: [
    { quem: 'veteran', fala: 'Nada mau. Fazia tempo que ninguém me derrubava.' },
    { quem: 'veteran', fala: 'Agora eu vou usar a espada. Não pisque.' },
  ],
  /** depois da derrota */
  derrota: [
    { quem: 'veteran', fala: 'Chega. Acabou.' },
    { quem: 'heroi', fala: 'Eu... nem consegui encostar em você.' },
    { quem: 'veteran', fala: 'O seu corpo sabe lutar, {nome}. O problema é o braço.' },
    { quem: 'veteran', fala: 'Essa luz sai de qualquer jeito. Quando você se assusta, ela se espalha.' },
    { quem: 'veteran', fala: 'Eu conheço um treino antigo. Talvez ele ajude você a controlar isso.' },
    { quem: 'heroi', fala: 'Talvez?' },
    { quem: 'veteran', fala: 'Nunca vi um braço como o seu. Mas parada essa luz não vai ficar melhor.' },
    {
      quem: 'veteran',
      fala: 'Chama-se meditação. Sente-se naquela pedra e preste atenção na sua respiração.',
    },
  ],
  /** se falar com ele antes de meditar */
  espera: [{ quem: 'veteran', fala: 'A pedra está logo ali. Sente-se e respire. Só isso.' }],
  /** depois da primeira meditação */
  desperta: [
    { quem: 'heroi', fala: 'A luz ficou quieta... Parece que agora ela me escuta!' },
    { quem: 'veteran', fala: 'Então não era só um talvez.' },
    { quem: 'veteran', fala: 'Volte à pedra sempre que quiser. Mente calma, luz forte.' },
  ],
  /** lutar outra vez, sem mudar a história */
  revanche: [{ quem: 'veteran', fala: 'Outra vez? Gosto disso. Mostre o que a luz aprendeu.' }],
  revanche_fim: [
    { quem: 'veteran', fala: 'Você durou mais do que da última vez. Descanse, e volte quando quiser.' },
  ],
} satisfies Record<string, SceneSpeech[]>;
