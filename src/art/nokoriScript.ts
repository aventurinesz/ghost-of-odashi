/*
 * A NOITE SEM LUA, na frente da casa do Arashi, e a DIMENSÃO NOKORI.
 * Edite aqui as falas. {nome}, {o} e {a} funcionam como em smithScript.ts; 'veteran' é o Arashi, e 'captain', o
 * comandante da guarda.
 */
import type { SceneSpeech } from './villageScript';

export const NOKORI_NAME = 'Dimensão Nokori';
export const NOKORI_MOTTO = 'Nokori: onde tudo restou';

export const DREAD_TALK = {
  /** na frente da casa dele */
  aviso: [
    {
      quem: 'veteran',
      fala: 'Chegou na hora certa. Antes de qualquer passo, você precisa saber de uma coisa.',
    },
    { quem: 'veteran', fala: 'Nokori se parece com o nosso mundo. É assim que ela engana quem entra.' },
    {
      quem: 'veteran',
      fala: 'Lá os caminhos mudam, e o silêncio escuta. Já vi caçadores melhores do que eu não voltarem.',
    },
    { quem: 'heroi', fala: 'A Matsumai entrou lá sozinha, e me pediu para ir também.' },
    { quem: 'heroi', fala: 'Eu prometi a ela, Arashi. Vou abrir o portal agora.' },
    { quem: 'veteran', fala: 'Então fique perto de mim. E não solte a luz por nada.' },
  ],
  /** a noite escurece enquanto o portal tenta se abrir */
  escurece: [
    { quem: 'heroi', fala: 'As lanternas... Por que está tão escuro?' },
    { quem: 'veteran', fala: 'Isso não é a noite. Alguma coisa está cobrindo o céu.' },
  ],
  atraidos: [
    { quem: 'veteran', fala: 'Pare o portal! A sua luz está chamando todos eles!', estrondo: true },
    { quem: 'heroi', fala: 'Yurais! São muitos!' },
  ],
  /** o jogo foi fechado no meio da batalha */
  retoma: [{ quem: 'veteran', fala: 'Eles estão voltando. Fique de pé!' }],
  /** os Yurais caíram, e o chão se mexe */
  silencio: [
    { quem: 'heroi', fala: 'Acabou?' },
    { quem: 'veteran', fala: 'Não. O chão... o chão está respirando.', estrondo: true },
  ],
  olhos: [
    { quem: 'heroi', fala: 'Aquilo não é a floresta. São olhos!' },
    { quem: 'veteran', fala: 'Eu nunca vi nada assim. {nome}, não deixe que ele toque em você!' },
  ],
  /** quase no fim */
  caido: [
    { quem: 'veteran', fala: 'Fique atrás de mim, {nome}!' },
    { quem: 'heroi', fala: 'Eu não consigo... me levantar...' },
  ],
  /** a guarda chega */
  guarda: [
    { quem: 'captain', fala: 'Lanceiros, à frente! Ninguém passa desta linha!' },
    { quem: 'heroi', fala: 'Comandante! Como você nos encontrou?' },
    {
      quem: 'captain',
      fala: 'O céu do vale ficou preto. Dava para ver do quartel. Eu trouxe todos os que tinha.',
    },
  ],
  ordem: [
    { quem: 'captain', fala: 'Primeiro as vilas, depois a cidade, agora isto. Já são ataques demais.' },
    { quem: 'captain', fala: 'Lutar contra o que sai não basta. Alguém precisa descobrir de onde vem.' },
    { quem: 'captain', fala: 'Vá para a Dimensão Nokori, {nome}, e encontre uma explicação. É uma ordem!' },
    { quem: 'heroi', fala: 'E vocês?' },
    {
      quem: 'captain',
      fala: 'Nós somos a guarda do Shogunato. Segurar a linha é o nosso trabalho. Agora vá!',
    },
    { quem: 'veteran', fala: 'Você ouviu. Abra o portal, {nome}!' },
  ],
  /** de volta ao vale, com os guardas que ficaram */
  vigia: [
    { quem: 'guard', fala: 'Assim que vocês atravessaram, aquela coisa afundou de volta na terra.' },
    { quem: 'guard', fala: 'O comandante voltou para a cidade. Nós dois ficamos de olho na passagem.' },
  ],
} satisfies Record<string, SceneSpeech[]>;

export const NOKORI_TALK = {
  chegada: [
    { quem: 'heroi', fala: 'Então isto é Nokori... O céu está se mexendo como tinta na água.' },
    { quem: 'veteran', fala: 'Fale baixo. Está tudo calmo demais.' },
    { quem: 'heroi', fala: 'São ruínas. Alguém morou aqui?' },
    {
      quem: 'veteran',
      fala: 'Ou alguma coisa trouxe tudo para cá. Olhe em volta, {nome}. Eu fico por perto.',
    },
  ],
  sino: [
    { quem: 'heroi', fala: 'Um sino de templo. Não tem vento, mas ele está vibrando.' },
    { quem: 'veteran', fala: 'Ele ainda repete a última batida que deu. Não encoste.' },
  ],
  barco: [
    { quem: 'heroi', fala: 'Um barco de pesca, e nenhuma água em volta.' },
    { quem: 'veteran', fala: 'As redes ainda estão molhadas. Ele não está aqui há muito tempo.' },
  ],
  pedra: [
    { quem: 'heroi', fala: 'Tinha um nome escrito nesta pedra. Riscaram até não sobrar nada.' },
    { quem: 'veteran', fala: 'Certos nomes não foram feitos para ser lidos. Vamos sair de perto dela.' },
  ],
  fim: [
    { quem: 'heroi', fala: 'Sino, barco, pedra... São restos do nosso mundo.' },
    { quem: 'veteran', fala: 'E chegaram faz pouco tempo. Alguém está trazendo as coisas para cá.' },
    { quem: 'heroi', fala: 'Ou está mandando outras de volta. É de lá que vêm os ataques!' },
  ],
} satisfies Record<string, SceneSpeech[]>;
