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
      { quem: 'morador', fala: 'Bom dia, {nome}. Já de pé tão cedo?' },
      { quem: 'heroi', fala: 'Minha mãe me acordou contando a história da deusa.' },
      { quem: 'morador', fala: 'Ha! Ninguém conta histórias como a sua mãe.' },
      { quem: 'morador', fala: 'Aproveite a manhã. A vila fica bonita com as sakuras em flor.' },
    ],
    depois: [{ quem: 'morador', fala: 'Ande com calma, {nome}. O dia está só começando.' }],
  },
  /* as falas do agricultor mudam com a missão e ficam em riceScript.ts */
  farmer: { name: 'Agricultor', primeira: [], depois: [] },
  hostess: {
    name: 'Dona da casa de chá',
    primeira: [
      { quem: 'morador', fala: 'Olá, {nome}! Que bom ver você por aqui.' },
      { quem: 'heroi', fala: 'Bom dia! Que cheiro bom.' },
      { quem: 'morador', fala: 'É chá fresco, acabei de fazer. O banco lá fora é seu quando quiser.' },
      { quem: 'morador', fala: 'Só não acorde o gato. E mande um abraço para a sua mãe!' },
    ],
    depois: [{ quem: 'morador', fala: 'Volte sempre, {nome}. Aqui nunca falta chá quente.' }],
  },
};
