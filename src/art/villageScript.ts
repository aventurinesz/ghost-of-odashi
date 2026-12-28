import type { Who } from '../pixel/people';
import type { CityId } from './cityScript';
import type { FolkId } from './smithScript';

/*
 * MORADORES QUE CONVERSAM. Edite aqui os nomes e as falas.
 * quem: 'morador' ou 'heroi'. {nome} vira o nome de quem foi escolhido.
 */
export interface Speech {
  quem: 'morador' | 'heroi';
  fala: string;
  /** a mesma fala na voz de Atsu, quando ela diria de outro jeito */
  atsu?: string;
  /** a terra treme quando esta fala aparece */
  estrondo?: boolean;
}
/** nas cenas do bosque também fala a deusa; 'voz' é ela antes de dizer o nome; 'senhora' é quem mora ao pé da montanha; os da vila dos ferreiros estão em smithScript.ts, e os da cidade, em cityScript.ts */
export interface SceneSpeech extends Omit<Speech, 'quem'> {
  quem: Speech['quem'] | 'deusa' | 'males' | 'voz' | 'senhora' | 'chefe' | 'chefeFerido' | FolkId | CityId;
}
export interface Villager {
  name: string;
  /** a primeira conversa, na ordem */
  primeira: Speech[];
  /** o que diz quando se volta a falar com a pessoa */
  depois: Speech[];
}

export const VILLAGERS: Partial<Record<Who, Villager>> = {
  elder: {
    name: 'Ancião',
    primeira: [
      { quem: 'morador', fala: 'Olhe só. {nome} de pé antes do almoço. Vai chover.' },
      { quem: 'heroi', fala: 'Minha mãe me acordou contando a história da deusa.' },
      { quem: 'morador', fala: 'Histórias não param um lobo na porta. Costas retas quando falar comigo!' },
      { quem: 'morador', fala: 'Hmpf. ...As sakuras estão bonitas. Se contar que eu disse isso, eu nego.' },
    ],
    depois: [
      { quem: 'morador', fala: 'Ainda aqui? Um poço não precisa de dois velhos encostados nele, {nome}.' },
    ],
  },
  /* as falas do agricultor mudam com a missão e ficam em riceScript.ts */
  farmer: { name: 'Agricultor', primeira: [], depois: [] },
  hostess: {
    name: 'Dona da casa de chá',
    primeira: [
      { quem: 'morador', fala: '{nome}! Chegue aqui. Você não ouviu isto de mim.' },
      {
        quem: 'heroi',
        fala: 'Eu só vim pelo cheiro do chá.',
        atsu: 'A senhora já tinha servido a minha xícara. Sabia que eu vinha?',
      },
      {
        quem: 'morador',
        fala: 'O carpinteiro e a tecelã. Todo dia, na mesma hora, na mesma esquina. Tire as suas conclusões.',
      },
      {
        quem: 'morador',
        fala: 'E o Ancião fala dormindo. Pede desculpas a alguém. A quem, eu ainda vou descobrir!',
      },
    ],
    depois: [{ quem: 'morador', fala: 'Volte amanhã, {nome}. Até lá eu já sei de quem é o gato novo.' }],
  },
};
