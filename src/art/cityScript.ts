/*
 * A CIDADE DO GRANDE SHOGUNATO. Edite aqui os nomes, as falas e os textos das missões.
 * {nome}, {o} e {a} funcionam como em smithScript.ts.
 */
import type { SceneSpeech } from './villageScript';

/** quem conversa na cidade; a chave é a mesma do desenho da pessoa */
export const CITY_FOLK = {
  captain: 'Comandante da guarda',
  monk: 'Monge do templo',
  cook: 'Cozinheiro',
  bard: 'Musicista',
  gardener: 'Jardineira do castelo',
  guard: 'Guarda',
  courier: 'Carteiro oficial',
  shogun: 'Shogun',
  herald: 'Mensageiro',
  veteran: 'Caçador experiente',
} as const;
export type CityId = keyof typeof CITY_FOLK;

/** O CHEFE do bairro queimado, e o que o poder dele faz */
export const OVERLORD_NAME = 'Kurogane';
export const EMBER_WON = 'O seu braço ficou mais forte! Golpes de luz: +25% de dano';
export const EMBER_TEXT = 'Poder de Kurogane: golpes de luz com +25% de dano';

export const CITY_NAME = 'Cidade do Grande Shogunato';

/** AS CAÇADAS, na ordem em que o comandante as entrega; a última se repete */
export type HuntId = 'graves' | 'docks' | 'giant' | 'patrol';
export const HUNTS: readonly HuntId[] = ['graves', 'docks', 'giant'];
export type CityTask = HuntId | 'lamps' | 'meals' | 'sheets' | 'thorns';

export const CITY_TASKS: Record<
  CityTask,
  { name: string; todo: string; back: string; total: number; xp: number; coins: number }
> = {
  graves: {
    name: 'Sombras no cemitério',
    todo: 'Derrote os Yurais no cemitério, a oeste',
    back: 'Volte ao comandante, no quartel',
    total: 6,
    xp: 80,
    coins: 60,
  },
  docks: {
    name: 'Terror no cais',
    todo: 'Derrote os Yurais no cais, a leste do canal',
    back: 'Volte ao comandante, no quartel',
    total: 8,
    xp: 110,
    coins: 90,
  },
  giant: {
    name: 'Kurogane, o General das Cinzas',
    todo: 'Derrote Kurogane no bairro queimado, a sudeste',
    back: 'Volte ao comandante, no quartel',
    total: 1,
    xp: 200,
    coins: 200,
  },
  patrol: {
    name: 'Ronda da noite',
    todo: 'Derrote Yurais no cemitério, no cais ou no bairro queimado',
    back: 'Volte ao comandante, no quartel',
    total: 6,
    xp: 50,
    coins: 50,
  },
  lamps: {
    name: 'Luz para os que partiram',
    todo: 'Acenda as lanternas do cemitério',
    back: 'Volte ao monge, no templo',
    total: 4,
    xp: 60,
    coins: 50,
  },
  meals: {
    name: 'Entrega quente',
    todo: 'Leve lámen aos guardas: ponte do castelo, portão sul e cais',
    back: 'Volte ao cozinheiro',
    total: 3,
    xp: 60,
    coins: 60,
  },
  sheets: {
    name: 'O outro alaúde',
    todo: 'Aprenda a canção com a musicista, na praça',
    back: 'Fale com a musicista, na praça',
    total: 3,
    xp: 80,
    coins: 70,
  },
  thorns: {
    name: 'Raízes vermelhas',
    todo: 'Destrua as raízes vermelhas do jardim',
    back: 'Volte à jardineira',
    total: 4,
    xp: 60,
    coins: 50,
  },
};

export const CITY_TALK = {
  /** ao chegar pela primeira vez */
  chegada: [
    {
      quem: 'heroi',
      fala: 'Que cidade enorme! Alguém aqui tem que ter visto a minha mãe.',
      atsu: 'Que cidade enorme. Todo mundo anda olhando para o chão.',
    },
    {
      quem: 'heroi',
      fala: 'Vou procurar a guarda. Eles devem saber de alguma coisa.',
      atsu: 'Vou procurar a guarda. O portão do castelo está fechado, e o do sul também.',
    },
  ],
  /** o comandante, no quartel */
  comandante: [
    { quem: 'captain', fala: 'Pare aí. Mãos onde eu possa ver. As... as duas.' },
    { quem: 'heroi', fala: 'Eu sou {nome}. Procuro o que queimou a minha vila.' },
    {
      quem: 'captain',
      fala: 'Yurais. Já queimaram um bairro daqui. Cento e doze mortos. Estou escrevendo às famílias. Faltam quarenta.',
    },
    { quem: 'heroi', fala: 'As suas lâminas cortam, e eles voltam, não é? O meu braço prende. Para sempre.' },
    { quem: 'captain', fala: 'Preciso ver isso antes de acreditar.' },
    { quem: 'captain', fala: 'Há sombras no cemitério do templo, a oeste. Ao cair da noite, cace todas.' },
  ],
  gravesEspera: [
    {
      quem: 'captain',
      fala: 'O cemitério fica atrás do templo, a oeste. Procure a torre de cinco telhados.',
    },
  ],
  gravesFim: [
    {
      quem: 'captain',
      fala: 'Mandei três homens conferirem. Depois fui eu mesmo. Nenhuma voltou. Relatório aceito.',
    },
  ],
  docks: [
    {
      quem: 'captain',
      fala: 'O cais, do outro lado do canal. Uma chefe das montanhas me mandou onze caçadores para lá.',
    },
    {
      quem: 'captain',
      fala: 'Seguraram por três noites. Escrevi onze cartas a ela. Nenhuma teve resposta.',
    },
  ],
  docksEspera: [{ quem: 'captain', fala: 'O cais fica a leste. Atravesse qualquer ponte do canal.' }],
  docksFim: [
    { quem: 'captain', fala: 'Os barcos descarregaram hoje cedo. Mandei pôr onze nomes na madeira do cais.' },
    { quem: 'captain', fala: 'Descanse um pouco. O que eu tenho para pedir agora é bem pior.' },
  ],
  giant: [
    {
      quem: 'captain',
      fala: 'No bairro queimado, a sudeste, mora o que começou o incêndio. Kurogane, o General das Cinzas.',
    },
    { quem: 'heroi', fala: 'Armadura vermelha e chifres de ouro. Foi ele que levou o meu braço.' },
    {
      quem: 'captain',
      fala: 'Cuidado com o que ele fala. Perdi seis homens assim: ele falou, e eles brigaram entre si.',
    },
    {
      quem: 'heroi',
      fala: 'Sudeste, não é? Então eu já vou.',
      atsu: 'O senhor apertou a mão quando disse isso. Ele falou com o senhor também?',
    },
  ],
  giantEspera: [
    {
      quem: 'captain',
      fala: 'Ele demora para armar o golpe, e se o chão brilhar, saia de cima. E não responda ao que ele diz!',
    },
  ],
  giantFim: [
    {
      quem: 'captain',
      fala: 'A cidade inteira ouviu ele cair. E ouviu o que ele gritou: que o fogo dele agora mora no seu braço.',
    },
    { quem: 'heroi', fala: 'O senhor acredita nisso?' },
    {
      quem: 'captain',
      fala: 'Me dê a mão. Essa. ...Quente. Só isso. Mas os meus homens não vão esquecer tão cedo.',
    },
    { quem: 'heroi', fala: 'Ele também mandou eu perguntar da minha mãe à Matsumai.' },
    {
      quem: 'captain',
      fala: 'Ele disse a um soldado meu que a esposa o traía. Era mentira. Pergunte a ela, mas não vá com a resposta pronta.',
    },
  ],
  patrol: [
    {
      quem: 'captain',
      fala: 'Alguns ainda aparecem no cemitério, no cais e no bairro queimado. Faça uma ronda.',
    },
  ],
  patrolEspera: [{ quem: 'captain', fala: 'Cemitério, cais ou bairro queimado. Comece por onde quiser.' }],
  patrolFim: [{ quem: 'captain', fala: 'Ninguém morreu esta noite. Pode ir descansar, {nome}.' }],

  monge: [
    {
      quem: 'monk',
      fala: 'Bem-vind{o}, bem-vind{o}! Cuidado com o degrau, com o gato e com a minha fé, que está frouxa.',
    },
    { quem: 'heroi', fala: 'O senhor é monge e perdeu a fé?' },
    { quem: 'monk', fala: 'Perdi junto com o sino. Um sino deste tamanho! Dormimos com ele, acordamos sem.' },
    { quem: 'heroi', fala: 'Quem rouba um sino?' },
    {
      quem: 'monk',
      fala: 'Pois é! Nem marcas no chão deixaram. Perguntei à Matsumai. Ela não respondeu. Eu ri. Que mais?',
    },
    { quem: 'monk', fala: 'Mas rezo todo dia assim mesmo. Vai que ela só está ocupada!' },
    {
      quem: 'monk',
      fala: 'Os Yurais apagaram as quatro lanternas do cemitério. Quem sabe a sua luz pega nelas?',
    },
  ],
  mongeEspera: [{ quem: 'monk', fala: 'São quatro lanternas de pedra, uma em cada canto do cemitério.' }],
  mongeFim: [
    { quem: 'monk', fala: 'Eu vi daqui! Azul! Chorei e ri ao mesmo tempo, engasguei, foi um vexame.' },
    { quem: 'heroi', fala: 'Ela existe, sabia? A Matsumai. Eu falei com ela.' },
    { quem: 'monk', fala: 'Existe? E como ela é?' },
    { quem: 'heroi', fala: '...Cansada.' },
    { quem: 'monk', fala: 'Ah. Então esta noite eu não vou pedir nada. Vou só perguntar se ela está bem.' },
  ],
  mongeDepois: [
    {
      quem: 'monk',
      fala: 'Continuo sem sino. Agora eu bato numa panela. Os mortos nunca reclamaram do som!',
    },
  ],

  cozinheiro: [
    { quem: 'cook', fala: 'LÁMEN! O melhor do mundo! Quem disser o contrário mente, ou não tem língua!' },
    { quem: 'heroi', fala: 'Não precisa gritar.' },
    {
      quem: 'cook',
      fala: 'ISTO NÃO É GRITAR! Isto é tempero! Você cheira a quem não come há dias. É uma ofensa!',
    },
    {
      quem: 'cook',
      fala: 'Três guardas estão com fome, e eu tenho duas pernas e nove panelas. Uma tragédia!',
    },
    {
      quem: 'cook',
      fala: 'Ponte do castelo, portão sul e cais! E se esfriar no caminho, eu morro. Morro mesmo!',
    },
  ],
  cozinheiroEspera: [
    {
      quem: 'cook',
      fala: 'Ponte do castelo, portão sul e cais! Lámen frio é o fim do mundo, e já temos um em andamento!',
    },
  ],
  cozinheiroFim: [
    {
      quem: 'cook',
      fala: 'CHEGOU QUENTE?! Venha cá! Prove o segredo do caldo. Só eu no mundo inteiro sei fazer!',
    },
    { quem: 'heroi', fala: '...Nabo com cogumelos da montanha. Eu já tomei esta sopa.' },
    { quem: 'cook', fala: 'Impossível! Essa receita só quem tem é a minha...' },
    { quem: 'heroi', fala: 'Uma casinha, ao pé da montanha. Ela sempre põe duas tigelas na mesa.' },
    { quem: 'cook', fala: '...' },
    { quem: 'cook', fala: 'Duas? Ainda? ...É a cebola. Não olhe para mim. Hoje a cebola está muito forte.' },
  ],
  cozinheiroDepois: [
    {
      quem: 'cook',
      fala: 'Fechei por um dia e fui até o pé da montanha. Ela disse que o meu lámen é horrível! COMEU QUATRO!',
    },
  ],
  /** cada guarda ao receber a tigela: ponte, portão e cais */
  guardaPonte: [
    { quem: 'guard', fala: 'Comida! Eu largaria a lança por isto. Não conte ao comandante. Ele anota tudo.' },
  ],
  guardaPortao: [
    {
      quem: 'guard',
      fala: 'Entrei para a guarda pela comida. Ninguém me avisou que era preciso guardar alguma coisa.',
    },
  ],
  guardaCais: [{ quem: 'guard', fala: 'De barriga cheia, eu encaro até um Yurai. Um pequeno. Dormindo.' }],
  guarda: [
    {
      quem: 'guard',
      fala: 'Circulando, circulando. Se vir um Yurai, grite. Eu vou... grito também, para ajudar.',
    },
  ],
  castelo: [
    {
      quem: 'guard',
      fala: 'O castelo está fechado. O shogun não recebe ninguém enquanto a cidade não estiver segura.',
    },
  ],

  musicista: [
    { quem: 'bard', fala: 'Pare! Não fale! Você acaba de pisar no silêncio mais bonito da minha carreira.' },
    { quem: 'heroi', fala: 'Desculpa?' },
    {
      quem: 'bard',
      fala: 'Toquei em quarenta enterros este mês. Sempre a mesma música! Então eu compus outra. A maior de todas!',
    },
    { quem: 'heroi', fala: 'Então toca!', atsu: 'Tem dois alaúdes no carpete. Quem toca o outro?' },
    {
      quem: 'bard',
      fala: 'Ela pede dois alaúdes, e os meus alunos fugiram da cidade. Sente-se. Eu toco, você repete.',
    },
    { quem: 'heroi', fala: 'Eu nunca toquei nada.' },
    { quem: 'bard', fala: 'Eu sei. Você está segurando de cabeça para baixo. São três partes!' },
  ],
  musicistaEspera: [{ quem: 'bard', fala: 'O outro alaúde está bem ali. Eu toco, você repete!' }],
  musicistaFim: [
    { quem: 'bard', fala: 'Três partes! E só doeu no meu ouvido duas vezes. Um recorde.' },
    {
      quem: 'heroi',
      fala: 'Eu posso tocar no enterro também?',
      atsu: 'Na última parte você fechou os olhos.',
    },
    {
      quem: 'bard',
      fala: 'Amanhã enterram mais quatro. Vai ser esta. Você toca do meu lado, e não erra a segunda parte!',
    },
  ],
  musicistaDepois: [
    {
      quem: 'bard',
      fala: 'A viúva do padeiro pediu a nossa música de novo. Toquei cinco vezes seguidas. Os meus dedos estão péssimos.',
    },
  ],

  jardineira: [
    { quem: 'gardener', fala: 'Ah, desculpe... É que você está em cima da Hanako.' },
    { quem: 'heroi', fala: 'Em quem?' },
    {
      quem: 'gardener',
      fala: 'A grama. Ela não liga. Eu é que... Pode dar um passinho para o lado? Obrigada.',
    },
    {
      quem: 'gardener',
      fala: 'Nasceram raízes vermelhas em volta do lago, onde os Yurais saem. Eu puxo todo dia, e elas não soltam.',
    },
    { quem: 'heroi', fala: 'Eu arranco para você.' },
    {
      quem: 'gardener',
      fala: 'De verdade? São quatro. E, se der, sem pisar nas azaleias. Só se der!',
    },
  ],
  jardineiraEspera: [
    {
      quem: 'gardener',
      fala: 'As raízes vermelhas, em volta do lago. São quatro. As azaleias não, por favor!',
    },
  ],
  jardineiraFim: [
    {
      quem: 'gardener',
      fala: 'Saíram inteiras! Eu nunca consegui arrancar uma até o fim.',
    },
    { quem: 'heroi', fala: 'Onde eu nasci o chão também ficou assim.' },
    {
      quem: 'gardener',
      fala: 'Ah. ...Quando voltar lá, jogue semente de capim. Capim pega em qualquer lugar.',
    },
    {
      quem: 'gardener',
      fala: 'Tem uma cerejeira nova que ainda não tem nome. Eu queria saber se pode ser {nome}.',
    },
  ],
  jardineiraDepois: [
    {
      quem: 'gardener',
      fala: '{nome} já tem duas folhas! A cerejeira, eu digo. A cerejeira {nome}. Desculpe.',
    },
  ],

  /** quando os Yurais surgem, e quando acabam */
  surgem: [{ quem: 'heroi', fala: 'O chão está tremendo... Yurais!' }],
  /** Kurogane, o chefe dos Yurais: ao surgir, e nas outras vezes em que se volta a enfrentá-lo */
  chefeSurge: [
    { quem: 'chefe', fala: 'Ajoelhe-se. Ah... é você. A criança que eu deixei pela metade.' },
    { quem: 'heroi', fala: 'Você destruiu a minha vila.' },
    { quem: 'chefe', fala: 'Eu a escolhi. Devia me agradecer: antes de mim, ninguém sabia que ela existia.' },
    { quem: 'chefe', fala: 'Que luz bonita. Ela contou por que só aparece depois que todos já morreram?' },
    { quem: 'heroi', fala: 'Cala a boca!' },
  ],
  chefeVolta: [
    {
      quem: 'chefe',
      fala: 'Voltou. É claro que voltou. Eu sou a coisa mais importante que já aconteceu na sua vida.',
    },
  ],
  /** quando a armadura se parte, e já em chamas */
  chefeParte: [
    { quem: 'chefe', fala: 'Você riscou a minha armadura? Ela vale mais do que a sua vila inteira!' },
  ],
  chefeFogo: [
    {
      quem: 'chefeFerido',
      fala: 'Basta de gentileza. Você vai ver por que até o fogo se curva diante de mim!',
    },
  ],
  /** derrotado */
  chefeCai: [
    { quem: 'chefeFerido', fala: 'Não sorria. Eu não caí. Eu me sentei para ver você melhor.' },
    {
      quem: 'heroi',
      fala: 'Uma mulher voltou para o fogo naquela noite. A minha mãe. O que você fez com ela?',
    },
    { quem: 'chefeFerido', fala: 'Eu me lembro de cada rosto que queimei. O dela, eu não queimei.' },
    { quem: 'heroi', fala: 'Então onde ela está?!' },
    { quem: 'chefeFerido', fala: 'Pergunte à sua deusa. E conte quanto tempo ela demora para responder.' },
    { quem: 'chefeFerido', fala: 'Agora leve o meu poder. Onde ele for, a minha voz vai junto.' },
  ],
  /** enquanto ele se desfaz */
  chefeAdeus: [{ quem: 'chefeFerido', fala: 'Um dia você vai me agradecer, criança. Todos agradecem.' }],
  acabou: [{ quem: 'heroi', fala: 'Todos aprisionados. O comandante precisa saber.' }],
  giganteFim: [
    {
      quem: 'heroi',
      fala: 'O poder dele está aqui dentro. Tira isso de mim...',
      atsu: 'O poder dele está aqui dentro. O braço ficou mais pesado.',
    },
  ],
  saida: [{ quem: 'heroi', fala: 'A estrada para fora da cidade... Ainda tenho trabalho por aqui.' }],
  /** depois que Kurogane cai: a mentira dele corre entre os guardas */
  guardaMedo: [
    {
      quem: 'guard',
      fala: 'N-não chegue perto! O fogo dele mora nesse braço. Ele gritou, todo mundo ouviu!',
    },
    { quem: 'heroi', fala: 'Ele queria que vocês tivessem medo de mim.' },
    { quem: 'guard', fala: 'E está funcionando!' },
  ],
  /** depois da noite sem lua */
  guardaDepois: [
    {
      quem: 'guard',
      fala: 'Eu tinha medo do seu braço. Naquela noite, ele era a única luz do vale. ...Desculpe.',
    },
  ],
} satisfies Record<string, SceneSpeech[]>;

/** A VOZ DE KUROGANE, que ficou no braço junto com o poder dele. Aparece embaixo da tela, sem parar o jogo */
export const WHISPERED = {
  /** quem joga cai em uma luta, Matsumai tenta ajudar, e a dúvida não deixa */
  refused: [
    'Kurogane: "Olhe só. Agora ela aparece."',
    'Kurogane: "Pergunte a ela da sua mãe. Vamos, pergunte."',
    'Kurogane: "Ela chega sempre depois. Já reparou?"',
  ],
  why: 'A dúvida fechou o braço. A luz de Matsumai não alcança você.',
  /** no campo das sakuras, quando o braço devia salvá-la */
  field: 'Kurogane: "Deixe-a aí. Foi ela que deixou a sua mãe."',
  /** contra a criatura da noite sem lua: [segundos de luta, frase] */
  dread: [
    [8, 'Kurogane: "Ele deixou o irmão em uma porta. Você é só a próxima."'],
    [21, 'Kurogane: "Procure por ele. Viu? Já foi embora."'],
  ] as [number, string][],
};
