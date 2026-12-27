/*
 * O VALE DAS TERMAS, ao sul da cidade do grande shogunato, onde vive o caçador experiente.
 * Edite aqui as falas. {nome}, {o} e {a} funcionam como em smithScript.ts.
 */
import type { SceneSpeech } from './villageScript';

export const SPRINGS_NAME = 'Vale das Termas';

export const SPRINGS_TALK = {
  /** ao chegar pela primeira vez */
  chegada: [
    {
      quem: 'heroi',
      fala: 'A água já sai quente da terra. Parece um lugar bom demais. Eu não confio em lugares bons.',
    },
    { quem: 'heroi', fala: 'O caçador de que a Matsumai falou vive em algum lugar deste vale.' },
  ],
  /** diante do caçador */
  encontro: [
    {
      quem: 'veteran',
      fala: 'Pode chegar mais perto. Você pisa leve do lado direito e pesado do esquerdo. Perdeu o braço.',
    },
    { quem: 'heroi', fala: 'Você é o caçador das termas? Tem duas xícaras aí. Espera alguém?' },
    { quem: 'veteran', fala: 'Não. É costume. O que você quer?' },
    { quem: 'heroi', fala: 'Entrar em Nokori. Disseram que você ajuda. Eu não sei se acredito.' },
    { quem: 'veteran', fala: 'Nokori...' },
    { quem: 'veteran', fala: 'Sente-se. Use a outra xícara. Ou fique de pé, se preferir vigiar a porta.' },
  ],
  /** depois de horas de conversa ao lado do fogo */
  convite: [
    { quem: 'veteran', fala: 'Já falamos bastante. Agora eu quero ver.' },
    { quem: 'heroi', fala: 'Ver o quê?' },
    {
      quem: 'veteran',
      fala: 'Se você luta para viver ou para se machucar. Tem uma clareira no bambuzal. Venha.',
    },
  ],
  /** na clareira, antes da luta */
  antes: [
    { quem: 'veteran', fala: 'Lute para valer. Eu começo sem a espada.' },
    { quem: 'heroi', fala: 'Está com pena de mim?' },
    { quem: 'veteran', fala: 'Estou com pena da espada.' },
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
    { quem: 'heroi', fala: 'Eu... nem consegui encostar em você. Eu não sirvo para nada.' },
    { quem: 'veteran', fala: 'Conheço essa frase. Morei dentro dela por um ano. Não monte casa aí, {nome}.' },
    { quem: 'veteran', fala: 'O seu corpo sabe lutar. É a luz que se espalha quando você se assusta.' },
    { quem: 'veteran', fala: 'Sente-se naquela pedra e preste atenção na sua respiração.' },
  ],
  /** se falar com ele antes de meditar */
  espera: [{ quem: 'veteran', fala: 'A pedra está logo ali. Sente-se e respire. Só isso.' }],
  /** depois da primeira meditação */
  desperta: [
    { quem: 'heroi', fala: 'A luz ficou quieta... Mas eu lembrei de tudo. Da vila. Dela.' },
    { quem: 'veteran', fala: 'Meditar não é esquecer. É olhar sem fugir.' },
    {
      quem: 'veteran',
      fala: 'Volte à pedra sempre que quiser. Dói menos a cada vez. Nunca nada, mas menos.',
    },
  ],
  /** a luz chegou ao nível máximo: se quem joga meditou na clareira, ou na cachoeira */
  chamado: [
    { quem: 'veteran', fala: 'Ei, {nome}. Nem as folhas se mexem perto de você agora.' },
    { quem: 'veteran', fala: 'O treino acabou. Pegue a sua arma: quero lutar mais uma vez.' },
  ],
  chamado_longe: [
    {
      quem: 'heroi',
      fala: 'A luz está inteira. Quero que o caçador veja. ...Faz tempo que eu não quero mostrar nada a ninguém.',
    },
  ],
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
    { quem: 'heroi', fala: 'Eu ainda estou com medo. Só que agora a luz não treme junto.' },
  ],
  /** a vida dele chegou a 10% */
  basta: [
    {
      quem: 'veteran',
      fala: 'Chega! Pode baixar a arma. A luz não treme mais, {nome}. Ela luta junto com você.',
    },
    { quem: 'heroi', fala: 'Vem comigo para Nokori. ...Eu não peço isso a ninguém. Estou pedindo a você.' },
  ],
  nome: [
    { quem: 'veteran', fala: 'Vou. E pode me chamar de Arashi.' },
    { quem: 'heroi', fala: 'Arashi... {Obrigado}.' },
  ],
  /** Yurais aparecem: a primeira luta em grupo */
  cercados: [
    { quem: 'veteran', fala: 'Agradeça depois. A nossa luta acordou os Yurais do bambuzal.' },
    { quem: 'veteran', fala: 'Me chame quando precisar: eu entro, corto e devolvo o lugar para você.' },
  ],
  dupla: [
    { quem: 'heroi', fala: 'Você ficou o tempo todo do meu lado esquerdo. Eu nem olhei para trás.' },
    { quem: 'veteran', fala: 'Eu vi. Era o lado do meu irmão.' },
    { quem: 'heroi', fala: '"Era"?' },
    { quem: 'veteran', fala: 'Me encontre na frente da minha casa. Ainda tem chá para dois.' },
  ],
  /** lutar outra vez, sem mudar a história */
  revanche: [
    { quem: 'veteran', fala: 'Outra vez? O meu irmão também não sabia perder. Mostre o que a luz aprendeu.' },
  ],
  revanche_fim: [
    { quem: 'veteran', fala: 'Você durou mais do que da última vez. Descanse, e volte quando quiser.' },
  ],
} satisfies Record<string, SceneSpeech[]>;
