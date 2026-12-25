/*
 * A AUDIÊNCIA NO CASTELO E O CAMPO DE SAKURAS: o carteiro oficial, os segredos do shogun, o portal turbulento e
 * Matsumai tomada pelos males, a conversa com ela e o relato ao shogun. Edite aqui as falas. {nome}, {o} e {a} funcionam como em smithScript.ts.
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

/** o poder que Matsumai tira de si mesma */
export const NOKORI_POWER = 'Novo poder: entrar na Dimensão Nokori';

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
  acorda: [
    { quem: 'deusa', fala: '...' },
    { quem: 'deusa', fala: '{nome}? Como você veio parar aqui?' },
  ],

  /** ela vê a terra manchada e absorve a corrupção */
  corrupcao: [
    { quem: 'heroi', fala: 'Matsumai! Os males saíram da esfera e tomaram conta de você!' },
    { quem: 'deusa', fala: 'E mancharam até esta terra... Fique perto de mim, {nome}.' },
    { quem: 'deusa', fala: 'O que se espalhou, eu trago de volta.' },
  ],
  limpo: [
    { quem: 'deusa', fala: 'Pronto. A terra respira outra vez. Obrigada a você, {nome}.' },
    { quem: 'heroi', fala: 'A minha voz voltou ao normal! E a minha cabeça parou de girar.' },
    { quem: 'deusa', fala: 'Agora me conte. O que trouxe você até aqui?' },
  ],
  relato: [
    { quem: 'heroi', fala: 'Eu derrotei Kurogane. Achei que os ataques iam parar.' },
    { quem: 'heroi', fala: 'Mas eles só estão ficando mais intensos. Mais vilas foram atacadas.' },
    { quem: 'heroi', fala: 'Aí o shogun me chamou ao castelo, e me contou coisas importantes.' },
    {
      quem: 'heroi',
      fala: 'Falou dos outros caçadores, da Dimensão Nokori... e daquele que não deve ser nomeado.',
    },
    { quem: 'heroi', fala: 'Ele disse que só você pode explicar o que está acontecendo.' },
  ],
  /** depois de pensar, com um suspiro */
  suspiro: [
    { quem: 'deusa', fala: '...' },
    { quem: 'deusa', fala: 'Devemos voltar a um conflito que outrora imaginei ter acabado.' },
  ],
  como: [{ quem: 'heroi', fala: 'Voltar? Como assim? Que conflito é esse?' }],
  passado: [
    { quem: 'deusa', fala: 'A Dimensão Nokori é parecida com o seu mundo. Mas nela só existe o que restou.' },
    { quem: 'deusa', fala: 'É de lá que vêm os Yurais, e foi de lá que saíram os males.' },
    { quem: 'deusa', fala: 'Em tempos passados, não bastava lutar aqui. Eu tive que entrar em Nokori.' },
    { quem: 'heroi', fala: 'Você entrou lá?!' },
    { quem: 'deusa', fala: 'Entrei. E foi lá dentro que eu aprisionei o que aterrorizava o mundo.' },
    { quem: 'deusa', fala: 'Se os ataques voltaram de repente, a resposta está em Nokori.' },
  ],
  oferta: [
    { quem: 'heroi', fala: 'Então alguém precisa ir até lá. Mas como se entra em outra dimensão?' },
    { quem: 'deusa', fala: 'Com um poder que sempre esteve comigo. Estenda o braço, {nome}.' },
  ],
  poder: [
    { quem: 'heroi', fala: 'Eu sinto... É como se existisse uma porta dentro do meu braço.' },
    {
      quem: 'deusa',
      fala: 'É a capacidade de entrar na Dimensão Nokori. Eu a tirei de mim, e agora ela é sua.',
    },
    { quem: 'deusa', fala: 'Com ela, você pode descobrir o que está por trás destes ataques.' },
    { quem: 'heroi', fala: 'Então eu vou agora mesmo!' },
    { quem: 'deusa', fala: 'Ainda não. Para entrar lá, você precisa de reforços.' },
  ],
  termas: [
    { quem: 'deusa', fala: 'Ao sul da cidade do grande shogunato ficam as termas.' },
    { quem: 'deusa', fala: 'Lá vive um caçador experiente de Yurais. Ele pode ajudar você em Nokori.' },
    { quem: 'heroi', fala: 'Certo. Vou contar tudo ao shogun e sair pelo portão sul da cidade.' },
    { quem: 'deusa', fala: 'Vá, {nome}. Eu cuido da esfera.' },
  ],

  /** de volta ao salão */
  volteiShogun: [
    { quem: 'shogun', fala: 'Você voltou! Encontrou Matsumai?' },
    {
      quem: 'heroi',
      fala: 'Encontrei. Os males da esfera tinham tomado conta dela, mas agora ela está bem.',
    },
    { quem: 'shogun', fala: 'Os males, tomando a própria Matsumai... E o que ela disse?' },
    { quem: 'heroi', fala: 'Que devemos voltar a um conflito que ela imaginava ter acabado.' },
    { quem: 'heroi', fala: 'A resposta está na Dimensão Nokori. E ela me deu o poder de entrar lá.' },
    { quem: 'shogun', fala: 'Entrar em Nokori... Ninguém do Shogunato jamais conseguiu isso.' },
    {
      quem: 'heroi',
      fala: 'Mas eu preciso de reforços. Ela falou de um caçador experiente, que vive nas termas.',
    },
    { quem: 'shogun', fala: 'As termas ficam ao sul da cidade. Vou mandar abrir o portão para você.' },
    { quem: 'shogun', fala: 'Encontre esse caçador, {nome}. O Shogunato conta com vocês.' },
  ],
  /** se falar com ele outra vez */
  vaShogun: [{ quem: 'shogun', fala: 'As termas ficam ao sul. Saia pelo portão sul da cidade.' }],
  /** os guardas do portão sul, depois da ordem do shogun */
  portaoSul: [
    { quem: 'guard', fala: 'Ordem do shogun: o portão sul está aberto para você.' },
    { quem: 'guard', fala: 'Siga a estrada. Quando sentir o vapor no rosto, chegou às termas.' },
  ],
} satisfies Record<string, SceneSpeech[]>;
