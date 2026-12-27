/*
 * O ATAQUE À VILA E A DESPEDIDA NO BOSQUE. Edite aqui as falas.
 * quem: 'morador' (a mãe) ou 'heroi'. {nome} vira o nome de quem foi escolhido e {DO FILHO}, "DO MEU FILHO"
 * ou "DA MINHA FILHA". estrondo: a terra treme quando a fala aparece.
 */
import type { Speech } from './villageScript';

export const ATTACK_TALK = {
  /** em casa, logo depois do primeiro estrondo */
  estrondo: [
    { quem: 'heroi', fala: 'O que foi isso?!' },
    { quem: 'morador', fala: 'Veio lá de fora...' },
    { quem: 'morador', fala: 'São gritos. {nome}, fica atrás de mim!', estrondo: true },
    { quem: 'heroi', fala: 'Mãe, a vila está pegando fogo!' },
    { quem: 'morador', fala: 'Não abre essa porta! É perigoso demais!' },
    { quem: 'heroi', fala: 'Eu estou com medo, mãe. Mas são os nossos vizinhos. Eu conheço essas vozes.' },
    { quem: 'heroi', fala: 'O Ancião correu uma vez, e nunca mais dormiu direito. Eu não vou correr.' },
    { quem: 'morador', fala: '{nome}... Então me promete que você volta.' },
    { quem: 'heroi', fala: 'Eu prometo.' },
  ],
  /** se quem joga falar com ela antes de sair */
  cuidado: [{ quem: 'morador', fala: 'Você me prometeu, {nome}. Volta para mim.' }],
  /** ao ver a vila */
  vila: [
    { quem: 'heroi', fala: 'Não... As casas... Está tudo queimando!' },
    { quem: 'heroi', fala: 'O que são essas coisas?! De onde elas estão saindo?!' },
  ],
  /** depois de derrubar algumas */
  cercado: [
    { quem: 'heroi', fala: 'Eu derrubo uma... e aparecem mais duas...' },
    { quem: 'heroi', fala: 'Elas não param de aparecer!', estrondo: true },
  ],
  /** no chão, depois do golpe */
  queda: [{ quem: 'heroi', fala: 'Meu... braço...' }],
  grito: [{ quem: 'morador', fala: 'SAI DE PERTO {DO FILHO}!' }],
  resgate: [
    { quem: 'morador', fala: '{nome}! Olha para mim! Fica comigo!' },
    { quem: 'heroi', fala: 'Mãe... me desculpa... Eu prometi que ia voltar...' },
    { quem: 'morador', fala: 'Shhh. Não olha para o braço. Olha só para mim.' },
    { quem: 'morador', fala: 'Eu vou tirar você daqui.' },
  ],
  /** no bosque, ainda de olhos fechados */
  chamado: [
    { quem: 'morador', fala: '{nome}...' },
    { quem: 'morador', fala: '{nome}! Abre os olhos. Por favor, abre os olhos!' },
  ],
  bosque: [
    { quem: 'heroi', fala: 'Mãe...? Onde a gente está?' },
    { quem: 'morador', fala: 'No bosque. Eu carreguei você até aqui.' },
    { quem: 'heroi', fala: 'O meu braço... Eu não sinto o meu braço...' },
    { quem: 'morador', fala: 'Eu sei. Eu amarrei com um pedaço do meu quimono. Respira. Devagar.' },
    { quem: 'heroi', fala: 'Eu tentei, mãe. Eu tentei ajudar todo mundo...' },
    { quem: 'morador', fala: 'Eu vi. Eu nunca tive tanto orgulho de você.' },
    { quem: 'heroi', fala: 'Ainda tem gente gritando lá...', estrondo: true },
    { quem: 'morador', fala: 'Tem. E eu vou ajudar.' },
  ],
  /** ela já está de pé */
  adeus: [
    { quem: 'heroi', fala: 'Não! Mãe, não vai! Você viu o tamanho daquela coisa!' },
    { quem: 'morador', fala: 'Vi. E se ninguém ficar no caminho, ela vem atrás de você.' },
    { quem: 'heroi', fala: 'Então vem comigo! Por favor!' },
    { quem: 'morador', fala: '...' },
    { quem: 'heroi', fala: 'Mãe... me promete que você volta.' },
    { quem: 'morador', fala: 'Eu te amo, {nome}. Mais do que tudo neste mundo.' },
  ],
  chama: [{ quem: 'heroi', fala: 'Mãe!' }],
  /** a última fala dela */
  ultima: [{ quem: 'morador', fala: 'Fuja por este bosque.' }],
  /** se quem joga tentar voltar para a vila */
  volta: [{ quem: 'heroi', fala: 'Ela me mandou fugir. Eu... eu preciso continuar.' }],
} satisfies Record<string, Speech[]>;

/** pensamento que aparece embaixo da tela durante a luta */
export const TOO_MANY = 'Elas continuam saindo do chão...';
/** fim da história, por enquanto */
export const TO_BE_CONTINUED = 'Continua...';
