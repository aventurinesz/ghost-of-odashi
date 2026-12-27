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
      fala: 'Chegou na hora certa. Antes de entrar lá, você precisa saber com quem vai entrar.',
    },
    {
      quem: 'veteran',
      fala: 'Eu tinha um irmão mais novo. Haru. Caçava melhor do que eu e ria mais alto do que devia.',
    },
    {
      quem: 'veteran',
      fala: 'Uma noite, uma vila pediu ajuda. No caminho eu vi o rastro de um Yurai enorme. Um troféu.',
    },
    {
      quem: 'veteran',
      fala: 'Eu quis ser o homem que matou aquele. Deixei o Haru na porta, com sete famílias atrás dele.',
    },
    { quem: 'heroi', fala: 'E ele...?' },
    { quem: 'veteran', fala: 'Segurou a porta até o sol nascer. As sete famílias viveram. Ele não.' },
    {
      quem: 'veteran',
      fala: 'Eu voltei com o meu troféu e não tinha mais a quem mostrar. Este colar de presas era dele.',
    },
    { quem: 'heroi', fala: '...Como você se levantou depois disso?' },
    { quem: 'veteran', fala: 'Não me levantei. Fiquei um ano sentado nesta varanda. Com duas xícaras.' },
    {
      quem: 'veteran',
      fala: 'Até passar uma mulher daquela vila, com um bebê no colo. Ela tinha dado a ele o nome de Haru.',
    },
    { quem: 'veteran', fala: 'A dor não ficou menor, {nome}. Eu é que fui crescendo em volta dela.' },
    {
      quem: 'heroi',
      fala: 'Eu voltei à minha vila. Todos estavam lá, menos a minha mãe. Eu nem sei se posso chorar.',
    },
    { quem: 'veteran', fala: 'Pode. E pode procurar enquanto chora. Uma coisa nunca impediu a outra.' },
    { quem: 'heroi', fala: '...Então eu vou procurar. Vamos abrir o portal.' },
    {
      quem: 'veteran',
      fala: 'Nokori se parece com o nosso mundo, e é assim que ela engana. Fique perto de mim.',
    },
    { quem: 'veteran', fala: 'E desta vez, eu não saio da porta.' },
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
    { quem: 'heroi', fala: 'Acabou? Por favor, diz que acabou.' },
    { quem: 'veteran', fala: 'Não. O chão... o chão está respirando.', estrondo: true },
  ],
  olhos: [
    { quem: 'heroi', fala: 'Aquilo não é a floresta. São olhos!' },
    { quem: 'veteran', fala: 'Eu nunca vi nada assim. {nome}, não deixe que ele toque em você!' },
  ],
  /** quase no fim */
  caido: [
    { quem: 'veteran', fala: 'Atrás de mim, {nome}! Eu não vou perder mais ninguém numa porta!' },
    { quem: 'heroi', fala: 'Arashi... sai daí... Eu não consigo me levantar...' },
  ],
  /** a guarda chega */
  guarda: [
    { quem: 'captain', fala: 'Lanceiros, à frente! Ninguém passa desta linha! Ninguém entra na lista hoje!' },
    { quem: 'heroi', fala: 'Comandante! Como você nos encontrou?' },
    {
      quem: 'captain',
      fala: 'O céu do vale ficou preto. Dava para ver do quartel. Trouxe todos os que tinha.',
    },
  ],
  ordem: [
    {
      quem: 'captain',
      fala: 'Primeiro as vilas, depois a cidade, agora isto. A minha lista já não cabe em um livro.',
    },
    { quem: 'captain', fala: 'Lutar contra o que sai não basta. Alguém precisa descobrir de onde vem.' },
    { quem: 'captain', fala: 'Vá para a Dimensão Nokori, {nome}, e encontre uma explicação. É uma ordem!' },
    { quem: 'heroi', fala: 'E vocês?! Eu não vou deixar mais gente para trás!' },
    { quem: 'captain', fala: 'Você não está deixando. Eu estou ficando. É diferente. Agora vá!' },
    { quem: 'veteran', fala: 'Ele escolheu a porta dele. Honre isso. Abra o portal, {nome}!' },
  ],
  /** de volta ao vale, com os guardas que ficaram */
  vigia: [
    {
      quem: 'guard',
      fala: 'Quando vocês atravessaram, aquela coisa afundou na terra. Eu fiquei de pé! Quase o tempo todo.',
    },
    {
      quem: 'guard',
      fala: 'O comandante contou os homens três vezes. Estavam todos. Juro que ele quase sorriu.',
    },
  ],
} satisfies Record<string, SceneSpeech[]>;

export const NOKORI_TALK = {
  chegada: [
    { quem: 'heroi', fala: 'Então isto é Nokori... O céu se mexe como tinta na água. Eu quero ir embora.' },
    { quem: 'veteran', fala: 'Eu também. Continue andando. E fale baixo.' },
    { quem: 'heroi', fala: 'São ruínas. Alguém morou aqui?' },
    {
      quem: 'veteran',
      fala: 'Ou alguma coisa trouxe tudo para cá. Olhe em volta, {nome}. Eu fico por perto.',
    },
  ],
  sino: [
    {
      quem: 'heroi',
      fala: 'Um sino de templo. Tem o nome da cidade do shogunato gravado. Alguém sentiu falta disto.',
    },
    { quem: 'veteran', fala: 'Ele ainda repete a última batida que deu. Não encoste.' },
  ],
  barco: [
    {
      quem: 'heroi',
      fala: 'Um barco de pesca, e nenhuma água em volta. Parece de uma daquelas vilas do lago.',
    },
    { quem: 'veteran', fala: 'As redes ainda estão molhadas. Ele não está aqui há muito tempo.' },
  ],
  pedra: [
    { quem: 'heroi', fala: 'Tinha um nome escrito nesta pedra. Riscaram até não sobrar nada.' },
    { quem: 'veteran', fala: 'Certos nomes não foram feitos para ser lidos. Vamos sair de perto dela.' },
  ],
  fim: [
    { quem: 'heroi', fala: 'Sino, barco, pedra... Não sobrou nada nos lugares de onde vieram. Nem marcas.' },
    { quem: 'veteran', fala: 'O que foi?' },
    { quem: 'heroi', fala: 'Na minha vila também não sobrou nenhuma marca da minha mãe. Nenhuma.' },
    { quem: 'veteran', fala: '...{nome}. Isso pode não querer dizer o que você quer que diga.' },
    { quem: 'heroi', fala: 'Eu sei. Mas se este lugar leva coisas... talvez leve pessoas.' },
    { quem: 'veteran', fala: 'Então a gente procura. Os dois. Até o fim.' },
  ],
} satisfies Record<string, SceneSpeech[]>;
