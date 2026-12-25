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
  /** a luz chegou ao nível máximo: se quem joga meditou na clareira, ou na cachoeira */
  chamado: [
    { quem: 'veteran', fala: 'Ei, {nome}. Nem as folhas se mexem perto de você agora.' },
    { quem: 'veteran', fala: 'O treino acabou. Pegue a sua arma: quero lutar mais uma vez.' },
  ],
  chamado_longe: [{ quem: 'heroi', fala: 'A luz está inteira. Eu quero que o caçador veja isso!' }],
  /** antes do último combate */
  desafio: [
    { quem: 'veteran', fala: 'Desta vez eu começo com a espada. E não vou parar no meio.' },
    { quem: 'heroi', fala: 'Eu também não!' },
  ],
  /** caiu no último combate */
  de_pe: [{ quem: 'veteran', fala: 'Levante. Você ainda não terminou, e nem eu.' }],
  /** aguentou a técnica final */
  resiste: [
    { quem: 'veteran', fala: 'Você... continua de pé?' },
    { quem: 'heroi', fala: 'Da outra vez, a luz tremia. Agora ela me protege!' },
  ],
  /** a vida dele chegou a 10% */
  basta: [
    { quem: 'veteran', fala: 'Chega! Pode baixar a arma.' },
    { quem: 'veteran', fala: 'Eu passei a vida inteira caçando Yurais, e quase não consegui segurar você.' },
    { quem: 'veteran', fala: 'A luz não treme mais. Ela luta junto com você.' },
    { quem: 'heroi', fala: 'Então você vai comigo para Nokori?' },
  ],
  nome: [
    { quem: 'veteran', fala: 'Vou. E pode me chamar de Arashi.' },
    { quem: 'heroi', fala: 'Arashi... Obrigad{o}. De verdade.' },
  ],
  /** Yurais aparecem: a primeira luta em grupo */
  cercados: [
    { quem: 'veteran', fala: 'Agradeça depois. A nossa luta acordou os Yurais do bambuzal.' },
    { quem: 'veteran', fala: 'Me chame quando precisar: eu entro, corto e devolvo o lugar para você.' },
  ],
  dupla: [
    { quem: 'heroi', fala: 'Nós dois lutamos bem juntos!' },
    { quem: 'veteran', fala: 'Nada mau para o primeiro dia. Me encontre na frente da minha casa, {nome}.' },
    { quem: 'veteran', fala: 'Antes de Nokori, nós precisamos conversar.' },
  ],
  /** lutar outra vez, sem mudar a história */
  revanche: [{ quem: 'veteran', fala: 'Outra vez? Gosto disso. Mostre o que a luz aprendeu.' }],
  revanche_fim: [
    { quem: 'veteran', fala: 'Você durou mais do que da última vez. Descanse, e volte quando quiser.' },
  ],
} satisfies Record<string, SceneSpeech[]>;
