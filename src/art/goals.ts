import type { Quest } from '../state/game';

/** O QUE FAZER AGORA: fica no quadro abaixo da vida e da estamina. */
export const GOALS: Partial<Record<Quest, string>> = {
  go: 'Ajude o agricultor na plantação',
  carry: 'Leve o arroz para a sua mãe',
  elder: 'Converse com o Ancião, perto do poço',
  /* os objetivos da aula ficam em trainingScript.ts */
  train: 'Continue treinando nos troncos',
  return: 'Volte para casa e converse com a sua mãe',
  attack: 'Ajude a vila',
  flee: 'Fuja pelo bosque',
  forge: 'Vá até a vila dos ferreiros, nas montanhas',
  starve: 'Peça ajuda na casinha',
  climb: 'Suba os degraus da montanha',
  cross: 'Salte as fendas até a vila dos ferreiros',
  smith: 'Descubra de onde veio o barulho',
  blade: 'Corte, corte e soco de luz nos troncos',
  job: 'Fale com a chefe dos caçadores, no portão',
  hunt: 'Cace javalis na montanha',
  hunter: 'Volte para casa e durma',
  called: 'Siga a luz azul',
  mourn: 'Procure a sua mãe na vila natal',
  travel: 'Abra um portal até a cidade do grande shogunato',
  city: 'Fale com o comandante da guarda, no quartel',
  summoned: 'Vá à audiência com o shogun, no grande castelo',
  seek: 'Imagine Matsumai e abra um portal',
  field: 'Encontre Matsumai entre as sakuras',
  report: 'Conte ao shogun o que Matsumai disse',
  ally: 'Converse com o caçador, ao lado do fogo',
  duel: 'Siga o caçador até a clareira de bambu',
  calm: 'Sente-se na pedra da clareira e medite',
  focus: 'Medite até a luz chegar ao nível máximo',
  trial: 'Aceite o desafio do caçador, na clareira',
  bond: 'Encontre Arashi na frente da casa dele',
  dread: 'Aguente o ataque',
  nokori: 'Entre na Dimensão Nokori',
  south: 'Saia pelo portão sul e procure o caçador nas termas',
};
/** já dentro de Nokori */
export const IN_NOKORI = 'Explore as ruínas de Nokori';
/** todas as caçadas entregues, com o carteiro ainda por chegar */
export const RECALL = 'Volte à cidade do grande shogunato';
/** depois de chegar ao vale das termas */
export const IN_VALLEY = 'Encontre o caçador experiente no Vale das Termas';
/** no treino, quando a experiência já basta para uma melhoria */
export const SPEND = 'Melhore um atributo';
/** depois do terceiro javali da primeira caçada */
export const HUNTED = 'Volte e fale com a chefe dos caçadores';
/** combos no treino da katana e javalis da primeira caçada */
export const ROUNDS = 3;
