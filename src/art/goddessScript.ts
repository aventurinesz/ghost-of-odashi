/*
 * A HISTÓRIA DE MATSUMAI, contada pela mãe quando a noite cai. Edite aqui as falas.
 * quem: 'morador' (a mãe) ou 'heroi'. {nome} vira o nome de quem foi escolhido.
 */
import type { Speech } from './villageScript';

export const GODDESS_TALK = {
  historia: [
    { quem: 'heroi', fala: 'Mãe, me conta mais sobre a deusa da história?' },
    { quem: 'morador', fala: 'Conto, sim. O nome dela é Matsumai.' },
    { quem: 'heroi', fala: 'Matsumai... E como ela prendeu os males do mundo?' },
    { quem: 'morador', fala: 'Há muito tempo, os males se espalhavam por toda parte.' },
    { quem: 'morador', fala: 'Matsumai atraiu todos eles para perto de si e os prendeu naquela esfera.' },
    { quem: 'heroi', fala: 'A esfera vermelha do meu sonho!' },
    { quem: 'morador', fala: 'Essa mesma. Os males continuam presos lá dentro.' },
    { quem: 'heroi', fala: 'E onde ela está agora?' },
    { quem: 'morador', fala: 'Ela vive em um campo de infinitas árvores de sakura.' },
    { quem: 'heroi', fala: 'E onde fica esse campo?' },
    { quem: 'morador', fala: 'Isso, {nome}, ninguém sabe.' },
  ],
  /** quando se volta a falar com ela depois da história */
  depois: [{ quem: 'morador', fala: 'Ninguém sabe onde fica o campo de Matsumai, {nome}.' }],
} satisfies Record<string, Speech[]>;
