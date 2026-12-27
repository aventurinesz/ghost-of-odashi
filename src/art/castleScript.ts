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
    {
      quem: 'courier',
      fala: 'Alto! Identifique-se! Você é {nome}, caçador{a} de Yurais, um braço comum e um luminoso?',
    },
    { quem: 'heroi', fala: 'Quem quer saber?' },
    {
      quem: 'courier',
      fala: 'O Correio Oficial! Vinte e dois anos, nenhuma carta perdida, dois cachorros vencidos.',
    },
    {
      quem: 'courier',
      fala: 'O shogun convoca você para uma audiência no grande castelo. Imediatamente. Assine aqui.',
    },
    { quem: 'heroi', fala: 'E se eu não quiser ir?' },
    { quem: 'courier', fala: 'Não existe um formulário para isso.' },
    { quem: 'courier', fala: 'Siga a avenida até o norte. Os portões vão se abrir. E limpe os pés!' },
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
    { quem: 'heroi', fala: 'O senhor me mandou chamar.' },
    {
      quem: 'shogun',
      fala: 'Você derrubou Kurogane em uma noite. Eu tentei por dois anos. Isso é útil. E preocupante.',
    },
    { quem: 'heroi', fala: 'Preocupante?' },
    {
      quem: 'shogun',
      fala: 'Toda arma que eu não controlo me preocupa. Vou contar a você o que guardamos em segredo.',
    },
  ],
  matsumai: [
    {
      quem: 'shogun',
      fala: 'O povo acha que Matsumai só existe nos contos. É conveniente que continue achando.',
    },
    { quem: 'shogun', fala: 'Ela existe. E há gerações ajuda o Shogunato a caçar os Yurais.' },
    { quem: 'heroi', fala: 'O senhor sabia. Sabia dos Yurais esse tempo todo e não avisou as vilas?' },
    { quem: 'shogun', fala: 'Avisar gera pânico. Pânico mata mais do que garras. Fiz a conta.' },
    { quem: 'heroi', fala: 'A minha vila entrou nessa conta?' },
    {
      quem: 'shogun',
      fala: 'Todas entraram. ...Existem outros caçadores. Perto deles, você ainda é apenas iniciante.',
    },
    {
      quem: 'shogun',
      fala: 'Mas nenhum carrega o poder dela no próprio corpo. Nem ela sabe explicar. Isso me intriga.',
    },
    { quem: 'heroi', fala: 'Eu não sou uma arma sua.' },
    { quem: 'shogun', fala: 'Ainda bem que disse "sua". Significa que já percebeu que é uma.' },
  ],
  nokori: [
    { quem: 'heroi', fala: 'De onde vêm os Yurais? A verdade, desta vez.' },
    { quem: 'shogun', fala: 'De uma dimensão semelhante à nossa. Nós a chamamos de Dimensão Nokori.' },
    { quem: 'shogun', fala: '"Nokori: onde tudo restou."' },
    { quem: 'shogun', fala: 'Foi de lá que, na antiguidade, os males saíram para assolar o mundo.' },
    { quem: 'shogun', fala: 'E foi de lá que Matsumai aprisionou... aquele que não deve ser nomeado.' },
    { quem: 'heroi', fala: 'O senhor tem medo até de dizer o nome.' },
    { quem: 'shogun', fala: 'Tenho. É por isso que ainda estou vivo.' },
  ],
  /** o mensageiro entra correndo */
  mensagem: [
    { quem: 'herald', fala: 'S-senhor shogun! P-perdão! Eu bati, mas a mão tremia, e ninguém ouviu!' },
    { quem: 'shogun', fala: 'Respire. Depois fale. Nessa ordem.' },
    {
      quem: 'herald',
      fala: 'Mais vilas foram atacadas esta noite! Eu... eu contei a fumaça da estrada. Eram cinco!',
    },
    { quem: 'herald', fala: 'Os Yurais não param de sair do chão. Eu não parei para ajudar. Eu só corri...' },
    { quem: 'heroi', fala: 'Você correu para avisar. Isso também é ajudar.' },
  ],
  pedido: [
    {
      quem: 'shogun',
      fala: 'Só há alguém que pode responder a isso. {nome}, entre em contato com Matsumai.',
    },
    {
      quem: 'heroi',
      fala: 'Eu não sei como. É sempre ela que me encontra. E eu também tenho uma pergunta para ela.',
    },
    { quem: 'shogun', fala: 'Então temos o mesmo interesse. Pense. A luz dela está em você.' },
  ],
  /** depois da lembrança */
  lembranca: [
    { quem: 'heroi', fala: 'Foi o que ela me disse na montanha...' },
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
      fala: 'Sakuras sem fim. Então o lugar da história existe. E é aqui que ela fica. Sozinha.',
    },
  ],
  encontra: [
    { quem: 'heroi', fala: 'Matsumai!' },
    { quem: 'males', fala: '...' },
    { quem: 'heroi', fala: 'Os males... Eles estão saindo da esfera e tomando conta dela!' },
  ],
  /** ao tentar passar dela, ou voltar */
  volta: [{ quem: 'heroi', fala: 'Não posso ir embora. Ela está aqui em algum lugar. Eu sinto.' }],
  absorve: [
    { quem: 'heroi', fala: 'Ela aguentou isso tudo sem dizer uma palavra...' },
    { quem: 'heroi', fala: 'Me dá um pedaço! Venham... para mim!' },
  ],
  aguenta: [{ quem: 'heroi', fala: 'Aaargh! É isso que você sente... todos os dias?! Matsumai, acorde!' }],
  acorda: [
    { quem: 'deusa', fala: '...' },
    { quem: 'deusa', fala: '{nome}? Solte isso. Não é seu. É meu. Me devolva.' },
  ],

  /** ela vê a terra manchada e absorve a corrupção */
  corrupcao: [
    {
      quem: 'heroi',
      fala: 'Eles saíram da esfera e tomaram conta de você! E a primeira coisa que você diz é "me devolva"?',
    },
    {
      quem: 'deusa',
      fala: 'Porque dói, e você é jovem demais para doer assim. Veja, mancharam até a terra.',
    },
    { quem: 'heroi', fala: 'Espera. Descansa primeiro. Você mal consegue ficar de pé.' },
    { quem: 'deusa', fala: 'Depois. Fique atrás de mim. O que se espalhou, eu trago de volta para dentro.' },
  ],
  limpo: [
    { quem: 'deusa', fala: 'Pronto. A terra respira outra vez.' },
    { quem: 'heroi', fala: 'E você? As suas mãos estão tremendo.' },
    {
      quem: 'deusa',
      fala: 'Isso passa. Sempre passa. ...Obrigada por ter vindo. Ninguém nunca tinha vindo.',
    },
    { quem: 'heroi', fala: 'Nunca? Em todo esse tempo?' },
    { quem: 'deusa', fala: 'Agora me conte. O que trouxe você até aqui?' },
  ],
  relato: [
    {
      quem: 'heroi',
      fala: 'Eu derrotei Kurogane, e os ataques pioraram. O shogun disse que só você pode explicar.',
    },
    {
      quem: 'heroi',
      fala: 'Mas antes eu tenho uma pergunta minha. Kurogane mandou eu perguntar a você da minha mãe.',
    },
    { quem: 'deusa', fala: '...' },
    { quem: 'heroi', fala: 'Ele disse para eu contar quanto tempo você ia demorar.' },
    {
      quem: 'deusa',
      fala: 'Eu procurei por ela, {nome}. Em cada lugar que a minha luz alcança. Eu não a encontrei.',
    },
    { quem: 'heroi', fala: 'E por que não me contou?!' },
    { quem: 'deusa', fala: 'Porque você já carregava tanto. Achei que esse peso devia ficar comigo.' },
    { quem: 'heroi', fala: 'Para de decidir sozinha o que eu aguento! Eu preciso saber. Mesmo quando dói.' },
    { quem: 'deusa', fala: '...Está bem. Ninguém nunca me pediu para dividir. Vou precisar aprender.' },
  ],
  /** depois de pensar, com um suspiro */
  suspiro: [
    { quem: 'deusa', fala: '...' },
    { quem: 'deusa', fala: 'Devemos voltar a um conflito que outrora imaginei ter acabado.' },
  ],
  como: [{ quem: 'heroi', fala: 'Voltar? Que conflito é esse? E sem esconder nada, desta vez.' }],
  passado: [
    { quem: 'deusa', fala: 'A Dimensão Nokori é parecida com o seu mundo. Mas nela só existe o que restou.' },
    { quem: 'deusa', fala: 'É de lá que vêm os Yurais, e foi de lá que saíram os males.' },
    { quem: 'deusa', fala: 'Em tempos passados, não bastava lutar aqui. Eu tive que entrar em Nokori.' },
    { quem: 'heroi', fala: 'Quem foi com você?' },
    {
      quem: 'deusa',
      fala: 'Ninguém. Eu não pedi. Alguém precisava ir, e se fosse eu, não seria mais ninguém.',
    },
    { quem: 'heroi', fala: 'Você sempre diz isso como se fosse uma coisa boa.' },
    { quem: 'deusa', fala: 'Não é? ...Se os ataques voltaram, a resposta está em Nokori.' },
  ],
  oferta: [
    { quem: 'deusa', fala: 'Eu iria no seu lugar, se ainda pudesse. Não me peça para gostar disto.' },
    { quem: 'heroi', fala: 'Eu também não gosto. Mas a resposta sobre a minha mãe pode estar lá.' },
    { quem: 'deusa', fala: 'Então estenda o braço, {nome}. Vou tirar de mim o poder de entrar.' },
  ],
  poder: [
    {
      quem: 'heroi',
      fala: 'É como se existisse uma porta dentro do meu braço. ...E você está mais apagada de novo.',
    },
    { quem: 'deusa', fala: 'Uma chama serve para acender outra.' },
    { quem: 'heroi', fala: 'E quando você acabar?' },
    { quem: 'deusa', fala: 'Então vou ter servido para alguma coisa.' },
    { quem: 'heroi', fala: 'Não fala assim. Eu vou agora, e resolvo isso logo.' },
    { quem: 'deusa', fala: 'Sozinh{o}, não. Esse erro foi meu. Não quero que seja seu.' },
  ],
  termas: [
    { quem: 'deusa', fala: 'Ao sul da cidade do grande shogunato ficam as termas.' },
    {
      quem: 'deusa',
      fala: 'Lá vive um caçador experiente. Ele também sabe o que é perder alguém. Escute o que ele diz.',
    },
    { quem: 'heroi', fala: 'Certo. E você, descansa. Pelo menos hoje.' },
    { quem: 'deusa', fala: 'Vá, {nome}. Eu cuido da esfera.' },
    { quem: 'heroi', fala: 'Isso não foi um sim.' },
  ],

  /** de volta ao salão */
  volteiShogun: [
    { quem: 'shogun', fala: 'Você voltou. Encontrou Matsumai?' },
    {
      quem: 'heroi',
      fala: 'Encontrei. Os males da esfera tinham tomado conta dela. Ela estava sozinha. O senhor sabia?',
    },
    { quem: 'shogun', fala: 'Que ela está no limite? Suspeitava. E o que ela disse?' },
    { quem: 'heroi', fala: 'Que a resposta está na Dimensão Nokori. E me deu o poder de entrar lá.' },
    { quem: 'shogun', fala: 'Ninguém do Shogunato jamais conseguiu isso. O que mais ela disse?' },
    { quem: 'heroi', fala: '...Só isso.' },
    { quem: 'shogun', fala: 'Você mente mal. Mas aprende rápido.' },
    {
      quem: 'heroi',
      fala: 'Ela falou de um caçador, nas termas, ao sul da cidade. Preciso do portão aberto.',
    },
    {
      quem: 'shogun',
      fala: 'Vai estar. Encontre-o e volte com respostas, {nome}. Volte viv{o}, de preferência.',
    },
  ],
  /** se falar com ele outra vez */
  vaShogun: [{ quem: 'shogun', fala: 'O portão sul está aberto. Portas abertas me custam caro. Use-a.' }],
  /** os guardas do portão sul, depois da ordem do shogun */
  portaoSul: [
    { quem: 'guard', fala: 'Ordem do shogun: o portão sul está aberto para você.' },
    {
      quem: 'guard',
      fala: 'Siga a estrada até sentir o vapor. Dizem que lá cozinham ovos na água. Traga um. Ou seis.',
    },
  ],
} satisfies Record<string, SceneSpeech[]>;
