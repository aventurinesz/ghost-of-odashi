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
    { quem: 'courier', fala: 'Alto! Você é {nome}, caçador{a} de Yurais, um braço comum e um luminoso?' },
    { quem: 'courier', fala: 'O shogun convoca você ao grande castelo. Imediatamente. Assine aqui.' },
    { quem: 'heroi', fala: 'E se eu não quiser ir?' },
    {
      quem: 'courier',
      fala: 'Não existe um formulário para isso. Siga a avenida até o norte. E limpe os pés!',
    },
  ],
  /** o guarda do portão */
  portao: [
    {
      quem: 'guard',
      fala: 'O shogun espera por você. Se tiver banquete lá dentro... guarde um pedaço no bolso.',
    },
  ],
  /** o guarda, depois de tudo */
  portaoDepois: [
    { quem: 'guard', fala: 'O shogun está reunido com os generais por causa dos ataques. Ninguém entra.' },
  ],

  /** no salão */
  audiencia: [
    { quem: 'shogun', fala: 'Aproxime-se. Não tanto. Então é este o braço de que toda a cidade fala.' },
    {
      quem: 'shogun',
      fala: 'Você derrubou Kurogane em uma noite. Eu tentei por dois anos. Isso é útil. E preocupante.',
    },
  ],
  matsumai: [
    { quem: 'shogun', fala: 'Matsumai existe. Há gerações ela ajuda o Shogunato a caçar os Yurais.' },
    { quem: 'heroi', fala: 'O senhor sabia dos Yurais esse tempo todo e não avisou as vilas?' },
    { quem: 'shogun', fala: 'Avisar gera pânico. Pânico mata mais do que garras. Fiz a conta.' },
    { quem: 'heroi', fala: 'A minha vila entrou nessa conta?' },
    {
      quem: 'shogun',
      fala: 'Todas entraram. ...Existem outros caçadores. Mas nenhum carrega o poder dela no próprio corpo.',
    },
  ],
  nokori: [
    { quem: 'heroi', fala: 'De onde vêm os Yurais? A verdade, desta vez.' },
    {
      quem: 'shogun',
      fala: 'Da Dimensão Nokori. "Onde tudo restou." Foi de lá que os males saíram para assolar o mundo.',
    },
    { quem: 'shogun', fala: 'E foi de lá que Matsumai aprisionou... aquele que não deve ser nomeado.' },
  ],
  /** o mensageiro entra correndo */
  mensagem: [
    { quem: 'herald', fala: 'S-senhor shogun! P-perdão! Eu bati, mas a mão tremia, e ninguém ouviu!' },
    { quem: 'herald', fala: 'Mais vilas foram atacadas! Eu contei a fumaça da estrada. Eram cinco!' },
    {
      quem: 'heroi',
      fala: 'Que vilas? Para que lado?',
      atsu: 'Respira. Você veio correndo desde a estrada.',
    },
  ],
  pedido: [
    {
      quem: 'shogun',
      fala: 'Só há alguém que pode responder a isso. {nome}, encontre Matsumai. A luz dela está em você.',
    },
  ],
  /** depois da lembrança */
  lembranca: [
    { quem: 'heroi', fala: 'O portal me leva até o lugar em que eu penso. E se eu pensar nela?' },
    {
      quem: 'shogun',
      fala: 'Faça isso. E me traga a resposta inteira, mesmo a parte que ela pedir para esconder.',
    },
  ],
  /** se falar com ele outra vez antes de abrir o portal */
  espera: [{ quem: 'shogun', fala: 'Imagine Matsumai e estenda o braço. Eu não gosto de esperar.' }],
  /** se tentar sair do salão */
  fica: [{ quem: 'heroi', fala: 'Agora não. Eu preciso encontrar a Matsumai.' }],
  guardas: [{ quem: 'guard', fala: 'Silêncio no salão. O shogun está à sua frente.' }],

  /** no campo, com a visão turva */
  acordar: [
    { quem: 'heroi', fala: 'Ugh... A minha cabeça... Está tudo girando...' },
    { quem: 'heroi', fala: 'A minha voz... Por que ela está saindo assim?' },
    {
      quem: 'heroi',
      fala: 'Sakuras sem fim. É o lugar da história! Matsumai!',
      atsu: 'Sakuras sem fim. O lugar da história existe. Não tem casa, não tem nem onde sentar.',
    },
  ],
  encontra: [
    { quem: 'heroi', fala: 'Matsumai!' },
    { quem: 'males', fala: '...' },
    { quem: 'heroi', fala: 'Os males... Eles estão saindo da esfera e tomando conta dela!' },
  ],
  /** ao tentar passar dela, ou voltar */
  volta: [{ quem: 'heroi', fala: 'Não posso ir embora. Ela está aqui em algum lugar. Eu sinto.' }],
  absorve: [{ quem: 'heroi', fala: 'Isso tudo estava dentro dela?' }],
  aguenta: [{ quem: 'heroi', fala: 'Aaargh! É isso que você sente... todos os dias?! Matsumai, acorde!' }],
  acorda: [
    { quem: 'deusa', fala: '...' },
    { quem: 'deusa', fala: '{nome}? Solte isso. Não é seu. É meu. Me devolva.' },
  ],

  /** ela vê a terra manchada e absorve a corrupção */
  corrupcao: [
    { quem: 'heroi', fala: 'Eles tomaram conta de você! E a primeira coisa que você diz é "me devolva"?' },
    { quem: 'deusa', fala: 'Porque dói, e você é jovem demais para doer assim. Fique atrás de mim.' },
  ],
  limpo: [
    { quem: 'heroi', fala: 'As suas mãos estão tremendo.' },
    { quem: 'deusa', fala: 'Isso passa. ...Obrigada por ter vindo. Ninguém nunca tinha vindo.' },
  ],
  relato: [
    {
      quem: 'heroi',
      fala: 'Kurogane mandou eu perguntar a você da minha mãe. E contar quanto tempo você ia demorar.',
    },
    { quem: 'deusa', fala: '...' },
    {
      quem: 'deusa',
      fala: 'Eu procurei por ela em cada lugar que a minha luz alcança. Eu não a encontrei. Eu devia ter contado.',
    },
    { quem: 'heroi', fala: 'Ele disse que você escondia alguma coisa. Eu quase acreditei no resto.' },
    { quem: 'heroi', fala: 'Da próxima vez, me conta.' },
    { quem: 'deusa', fala: '...Está bem. Eu conto.' },
  ],
  /** depois de pensar, com um suspiro */
  suspiro: [
    { quem: 'deusa', fala: '...' },
    { quem: 'deusa', fala: 'Devemos voltar a um conflito que outrora imaginei ter acabado.' },
  ],
  como: [{ quem: 'heroi', fala: 'Que conflito é esse? E sem esconder nada, desta vez.' }],
  passado: [
    {
      quem: 'deusa',
      fala: 'Os Yurais vêm da Dimensão Nokori. Em tempos passados, eu tive que entrar lá para prender os males.',
    },
    { quem: 'heroi', fala: 'Quem foi com você?' },
    { quem: 'deusa', fala: 'Ninguém. Alguém precisava ir, e se fosse eu, não seria mais ninguém.' },
    { quem: 'heroi', fala: 'Você sempre diz isso como se fosse uma coisa boa.' },
  ],
  oferta: [
    {
      quem: 'deusa',
      fala: 'Eu iria no seu lugar, se ainda pudesse. Estenda o braço. Vou tirar de mim o poder de entrar.',
    },
  ],
  poder: [
    { quem: 'heroi', fala: 'Você ficou mais apagada. O que você fez?' },
    { quem: 'deusa', fala: 'Uma chama serve para acender outra.' },
    { quem: 'heroi', fala: 'E quando você acabar?' },
    { quem: 'deusa', fala: 'Então vou ter servido para alguma coisa.' },
  ],
  termas: [
    {
      quem: 'deusa',
      fala: 'Ao sul da cidade ficam as termas. Lá vive um caçador que sabe o que é perder alguém. Não vá sozinh{o}.',
    },
    { quem: 'heroi', fala: 'E você, descansa. Pelo menos hoje.' },
    { quem: 'deusa', fala: 'Eu cuido da esfera.' },
    { quem: 'heroi', fala: 'Isso não foi um sim.' },
  ],

  /** de volta ao salão */
  volteiShogun: [
    { quem: 'shogun', fala: 'Você voltou. O que Matsumai disse?' },
    { quem: 'heroi', fala: 'Que a resposta está em Nokori. E me deu o poder de entrar lá. ...Só isso.' },
    { quem: 'shogun', fala: 'Está faltando uma parte. Eu espero o resto quando você voltar de lá.' },
    { quem: 'heroi', fala: 'Preciso do portão sul aberto. Tem um caçador nas termas.' },
    { quem: 'shogun', fala: 'Vai estar. Volte com respostas, {nome}. Volte viv{o}, de preferência.' },
  ],
  /** se falar com ele outra vez */
  vaShogun: [{ quem: 'shogun', fala: 'O portão sul está aberto. Não perca tempo aqui.' }],
  /** os guardas do portão sul, depois da ordem do shogun */
  portaoSul: [
    { quem: 'guard', fala: 'Ordem do shogun: o portão sul está aberto para você.' },
    {
      quem: 'guard',
      fala: 'Siga a estrada até sentir o vapor. Dizem que lá cozinham ovos na água. Traga um. Ou seis.',
    },
  ],
  /** o braço para no meio do caminho: a dúvida que Kurogane plantou */
  recusa: [
    { quem: 'heroi', fala: 'O braço... não me obedece...' },
    { quem: 'heroi', fala: 'Cala a boca, Kurogane! Olha para ela! Quem está mentindo não sangra assim!' },
  ],
} satisfies Record<string, SceneSpeech[]>;
