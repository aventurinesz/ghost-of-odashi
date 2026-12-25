/*
 * A AUDIÊNCIA NO CASTELO E O CAMPO DE SAKURAS: o carteiro oficial, os segredos do shogun, o portal turbulento e
 * Matsumai tomada pelos males. Edite aqui as falas. {nome}, {o} e {a} funcionam como em smithScript.ts.
 */
import type { SceneSpeech } from './villageScript';

export const CASTLE_NAME = 'Castelo do Grande Shogunato';
export const FIELD_NAME = 'Campo das Sakuras Infinitas';

/** avisos embaixo da tela */
export const DOORS = 'Os portões do castelo se abrem...';
/** lembrança do que ela disse na mina, na montanha */
export const MEMORY = '"Sempre que esta luz brilhar, eu vou estar por perto."';
/** dentro do túnel: [quanto já se atravessou, frase] */
export const TURMOIL: [number, string][] = [
  [0.06, 'Matsumai... Matsumai...'],
  [0.36, 'O portal está me puxando! Não consigo segurar!'],
  [0.7, 'Uma luz... rosa...?'],
];
/** pensamentos no campo: [quanto do caminho já se andou, frase] */
export const DRIFTING: [number, string][] = [
  [0.12, 'São sakuras... até onde a vista alcança.'],
  [0.34, 'Matsumai...? Você está aí...?'],
  [0.55, 'O chão está ficando escuro...'],
  [0.78, 'Tem uma luz vermelha ali na frente...'],
];

export const CASTLE_TALK = {
  /** o carteiro oficial encontra quem joga na cidade */
  carteiro: [
    { quem: 'courier', fala: 'Com licença! Você é {nome}, caçador{a} de Yurais?' },
    { quem: 'heroi', fala: 'Sou eu. Aconteceu alguma coisa?' },
    { quem: 'courier', fala: 'Sou o carteiro oficial da cidade. Trago uma carta com o selo do Shogunato.' },
    {
      quem: 'courier',
      fala: 'O shogun convoca você para uma audiência no grande castelo. Imediatamente.',
    },
    { quem: 'heroi', fala: 'O shogun... quer falar comigo?' },
    {
      quem: 'courier',
      fala: 'Os Yurais aparecem cada vez mais, e isso já tirava o sono dele. Aí surgiu você.',
    },
    { quem: 'courier', fala: 'Siga a avenida até o norte. Os portões vão se abrir para você.' },
  ],
  /** o guarda do portão */
  portao: [{ quem: 'guard', fala: 'O shogun espera por você. Pode entrar.' }],
  /** o guarda, depois de tudo */
  portaoDepois: [
    { quem: 'guard', fala: 'O shogun está reunido com os generais por causa dos ataques. Ninguém entra.' },
  ],

  /** no salão */
  audiencia: [
    { quem: 'shogun', fala: 'Aproxime-se. Então é este o braço de luz de que toda a cidade fala.' },
    { quem: 'heroi', fala: 'Senhor shogun. Eu sou {nome}.' },
    { quem: 'shogun', fala: 'Eu sei quem você é. Você derrubou Kurogane e defendeu a minha cidade.' },
    { quem: 'shogun', fala: 'Por isso vou contar a você o que o Shogunato guarda em segredo.' },
  ],
  matsumai: [
    { quem: 'shogun', fala: 'O povo acha que Matsumai só existe nas histórias e nos contos.' },
    { quem: 'shogun', fala: 'Mas ela existe. E ajuda o Shogunato a caçar os Yurais.' },
    { quem: 'heroi', fala: 'Eu conheço a Matsumai. Foi ela que salvou a minha vida.' },
    { quem: 'shogun', fala: 'Então você também precisa saber disto: existem outros caçadores de Yurais.' },
    { quem: 'heroi', fala: 'Outros? Eu não sou {o} únic{o}?' },
    { quem: 'shogun', fala: 'Longe disso. Perto deles, você ainda é apenas iniciante.' },
    {
      quem: 'shogun',
      fala: 'Mas nenhum deles carrega o poder de Matsumai no próprio corpo. Isso faz de você alguém muito promissor{a}.',
    },
    { quem: 'heroi', fala: 'Ela me disse que nunca tinha visto isso acontecer com ninguém.' },
    { quem: 'shogun', fala: 'Nem mesmo Matsumai conhece esta capacidade. É o que mais me intriga em você.' },
  ],
  nokori: [
    { quem: 'heroi', fala: 'Senhor... De onde vêm os Yurais?' },
    { quem: 'shogun', fala: 'De uma dimensão semelhante à nossa. Nós a chamamos de Dimensão Nokori.' },
    { quem: 'shogun', fala: '"Nokori: onde tudo restou."' },
    { quem: 'shogun', fala: 'Foi de lá que, na antiguidade, os males saíram para assolar o mundo.' },
    { quem: 'shogun', fala: 'E foi de lá que Matsumai aprisionou... aquele que não deve ser nomeado.' },
    { quem: 'heroi', fala: 'Aquele que não deve ser nomeado...?' },
  ],
  /** o mensageiro entra correndo */
  mensagem: [
    { quem: 'herald', fala: 'Senhor shogun! Perdão por interromper! É urgente!' },
    { quem: 'shogun', fala: 'Fale.' },
    { quem: 'herald', fala: 'Mais vilas foram atacadas esta noite! E com ainda mais intensidade!' },
    { quem: 'herald', fala: 'Os Yurais não param de sair do chão. Nunca vimos nada assim!' },
    { quem: 'heroi', fala: 'Mais vilas... O que está acontecendo?!' },
  ],
  pedido: [
    {
      quem: 'shogun',
      fala: 'Só há alguém que pode responder a isso. {nome}, entre em contato com Matsumai.',
    },
    { quem: 'heroi', fala: 'Eu... não sei como. É sempre ela que me encontra.' },
    { quem: 'shogun', fala: 'Pense. A luz dela está em você.' },
  ],
  /** depois da lembrança */
  lembranca: [
    { quem: 'heroi', fala: 'Foi o que ela me disse na montanha... É isso!' },
    { quem: 'heroi', fala: 'O portal me leva até o lugar em que eu penso. E se eu pensar nela?' },
    { quem: 'shogun', fala: 'Faça isso. Todos nós dependemos dessa resposta.' },
  ],
  /** se falar com ele outra vez antes de abrir o portal */
  espera: [{ quem: 'shogun', fala: 'Imagine Matsumai e estenda o braço. Não temos muito tempo.' }],
  /** se tentar sair do salão */
  fica: [{ quem: 'heroi', fala: 'Agora não. Eu preciso encontrar a Matsumai.' }],
  guardas: [{ quem: 'guard', fala: 'Silêncio no salão. O shogun está à sua frente.' }],

  /** no campo, com a visão turva */
  acordar: [
    { quem: 'heroi', fala: 'Ugh... A minha cabeça... Está tudo girando...' },
    { quem: 'heroi', fala: 'A minha voz... Por que ela está saindo assim?' },
    { quem: 'heroi', fala: 'Este lugar... É o campo de sakuras infinitas. O lar da Matsumai.' },
  ],
  encontra: [
    { quem: 'heroi', fala: 'Matsumai!' },
    { quem: 'males', fala: '...' },
    { quem: 'heroi', fala: 'Os males... Eles estão saindo da esfera e tomando conta dela!' },
  ],
  /** ao tentar passar dela, ou voltar */
  volta: [{ quem: 'heroi', fala: 'Não posso ir embora. Ela está aqui em algum lugar. Eu sinto.' }],
  absorve: [
    { quem: 'heroi', fala: 'O meu braço prende os Yurais. Então também pode prender isto!' },
    { quem: 'heroi', fala: 'Venham... para mim!' },
  ],
  aguenta: [{ quem: 'heroi', fala: 'Aaargh! São... muitos... Matsumai, acorde!' }],
  /** a última fala do capítulo */
  acorda: [
    { quem: 'deusa', fala: '...' },
    { quem: 'deusa', fala: '{nome}? Como você veio parar aqui?' },
  ],
} satisfies Record<string, SceneSpeech[]>;
