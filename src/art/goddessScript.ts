/*
 * A HISTÓRIA DE MATSUMAI, contada pela mãe quando a noite cai. Edite aqui as falas.
 * quem: 'morador' (a mãe) ou 'heroi'. {nome} vira o nome de quem foi escolhido.
 */
import type { Speech } from './villageScript';

export const GODDESS_TALK = {
  historia: [
    { quem: 'heroi', fala: 'Mãe, me conta o resto da história da deusa?' },
    { quem: 'morador', fala: 'Conto, sim. O nome dela é Matsumai.' },
    {
      quem: 'heroi',
      fala: 'Matsumai! E como ela prendeu os males do mundo?',
      atsu: 'Matsumai. Você fala o nome dela mais baixo. ...E como ela prendeu os males do mundo?',
    },
    { quem: 'morador', fala: 'Há muito tempo, os males se espalhavam por toda parte.' },
    { quem: 'morador', fala: 'Matsumai atraiu todos eles para perto de si e os prendeu naquela esfera.' },
    { quem: 'heroi', fala: 'E ela ficou com eles? Sozinha? Para sempre?' },
    { quem: 'morador', fala: 'Para sempre. Ela vive em um campo de infinitas árvores de sakura.' },
    { quem: 'heroi', fala: 'Isso não é um final feliz. Ninguém foi lá ajudar?' },
    {
      quem: 'morador',
      fala: '...Sabe que eu contei esta história a vida toda, e nunca ninguém me perguntou isso?',
    },
    { quem: 'heroi', fala: 'E onde fica esse campo?' },
    { quem: 'morador', fala: 'Isso, {nome}, ninguém sabe.' },
  ],
} satisfies Record<string, Speech[]>;
