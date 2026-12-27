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
    name: 'A canção perdida',
    todo: 'Ache as folhas de música pela cidade',
    back: 'Volte à musicista, na praça',
    total: 5,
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
      fala: 'Que cidade enorme. Muros, guardas, lanternas... e ninguém olha ninguém nos olhos.',
    },
    { quem: 'heroi', fala: 'Eles também têm medo. Vou procurar a guarda. E ficar de olho nas saídas.' },
  ],
  /** o comandante, no quartel */
  comandante: [
    { quem: 'captain', fala: 'Pare aí. Mãos onde eu possa ver. As... as duas.' },
    { quem: 'heroi', fala: 'É a luz da Matsumai. Eu sou {nome}, caçador{a} de Yurais.' },
    { quem: 'captain', fala: 'Título não consta em nenhum registro meu. Quem mandou você?' },
    { quem: 'heroi', fala: 'Ninguém manda em mim. Eu procuro o que queimou a minha vila.' },
    {
      quem: 'captain',
      fala: 'Yurais, você disse. Saem do chão à noite e já queimaram um bairro. Cento e doze mortos.',
    },
    {
      quem: 'captain',
      fala: 'Aiko, a padeira. Daisuke, o barqueiro. Sei os cento e doze de cor. Alguém tem que saber.',
    },
    { quem: 'heroi', fala: 'As suas lâminas cortam, e eles voltam, não é? O meu braço prende. Para sempre.' },
    { quem: 'captain', fala: 'Palavras não entram em relatório. Provas, sim.' },
    { quem: 'captain', fala: 'Há sombras no cemitério do templo, a oeste. Ao cair da noite, cace todas.' },
  ],
  gravesEspera: [
    {
      quem: 'captain',
      fala: 'O cemitério fica atrás do templo, a oeste. Procure a torre de cinco telhados.',
    },
  ],
  gravesFim: [
    { quem: 'captain', fala: 'Mandei três homens conferirem. Depois fui eu mesmo. Nenhuma voltou.' },
    { quem: 'heroi', fala: 'O senhor não confia em ninguém?' },
    {
      quem: 'captain',
      fala: 'Confiei uma vez. Está na lista, é o número quarenta e um. Mas o seu relatório está aceito.',
    },
  ],
  docks: [
    { quem: 'captain', fala: 'O cais, do outro lado do canal. São mais, e há algumas grandes entre elas.' },
    {
      quem: 'captain',
      fala: 'Uma chefe das montanhas me mandou onze caçadores. Seguraram o cais por três noites.',
    },
    { quem: 'heroi', fala: '...Eu conheço a chefe. Ela ainda aposta que eles voltam.' },
    { quem: 'captain', fala: 'Eu escrevi a ela. Onze cartas. Nenhuma teve resposta. Faça valer, {nome}.' },
  ],
  docksEspera: [{ quem: 'captain', fala: 'O cais fica a leste. Atravesse qualquer ponte do canal.' }],
  docksFim: [
    { quem: 'captain', fala: 'Os barcos descarregaram hoje cedo. Mandei pôr onze nomes na madeira do cais.' },
    { quem: 'captain', fala: 'Descanse um pouco. O que eu tenho para pedir agora é bem pior.' },
  ],
  giant: [
    { quem: 'captain', fala: 'No bairro queimado, a sudeste, mora o que começou o incêndio.' },
    {
      quem: 'captain',
      fala: 'Kurogane, o General das Cinzas. Ele faz os homens duvidarem uns dos outros antes de matar.',
    },
    { quem: 'heroi', fala: 'Armadura vermelha e chifres de ouro?' },
    { quem: 'captain', fala: 'Você já o viu.' },
    { quem: 'heroi', fala: 'Foi ele que levou o meu braço. E a minha casa.' },
    { quem: 'captain', fala: 'Então a regra manda tirar você do caso. Raiva não é estratégia.' },
    { quem: 'heroi', fala: 'Eu não estou com raiva. Estou com medo. E vou mesmo assim.' },
    { quem: 'captain', fala: '...Isso a regra não proíbe.' },
  ],
  giantEspera: [
    {
      quem: 'captain',
      fala: 'Ele demora para armar o golpe, e se o chão brilhar, saia de cima. E não escute o que ele diz!',
    },
  ],
  giantFim: [
    { quem: 'captain', fala: 'A cidade inteira ouviu ele cair. Relatório.' },
    { quem: 'heroi', fala: 'Ele disse que não queimou a minha mãe. E mandou eu perguntar dela à Matsumai.' },
    {
      quem: 'captain',
      fala: 'Ele disse a um soldado meu que a esposa o traía. O homem largou o posto. Era mentira.',
    },
    { quem: 'heroi', fala: 'E se desta vez não for?' },
    { quem: 'captain', fala: 'Então pergunte. Mas pergunte a ela com os seus olhos, não com os dele.' },
    {
      quem: 'captain',
      fala: 'Cento e doze nomes, e esta noite nenhum novo. O quartel é seu também, {nome}.',
    },
  ],
  patrol: [
    {
      quem: 'captain',
      fala: 'Alguns ainda aparecem no cemitério, no cais e no bairro queimado. Faça uma ronda.',
    },
  ],
  patrolEspera: [{ quem: 'captain', fala: 'Cemitério, cais ou bairro queimado. Comece por onde quiser.' }],
  patrolFim: [{ quem: 'captain', fala: 'Nenhum nome novo na lista. É a melhor frase que existe.' }],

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
    { quem: 'heroi', fala: '...Desculpa?' },
    {
      quem: 'bard',
      fala: 'A maior canção já composta! Cinco folhas! E o vento, esse invejoso, levou todas.',
    },
    { quem: 'heroi', fala: 'Tem gente morrendo nesta cidade, e você está preocupada com papel?' },
    {
      quem: 'bard',
      fala: 'Eu sei que tem. Toquei em quarenta enterros este mês. A quinta folha é para eles.',
    },
    { quem: 'heroi', fala: '...Eu procuro para você.' },
  ],
  musicistaEspera: [
    {
      quem: 'bard',
      fala: 'Cinco folhas! No alto dos caixotes, no templo, no jardim... O gênio nunca cai perto.',
    },
  ],
  musicistaFim: [
    {
      quem: 'bard',
      fala: 'As cinco! Agora cale-se e escute. É sobre uma luz que volta para casa e não encontra ninguém.',
    },
    { quem: 'heroi', fala: '...Quem contou isso para você?' },
    { quem: 'bard', fala: 'Ninguém. Toda canção boa é a vida de um desconhecido. A sua, pelo visto.' },
    { quem: 'heroi', fala: 'Toca de novo.' },
  ],
  musicistaDepois: [
    { quem: 'bard', fala: 'Cantam a nossa canção pela rua. Desafinados, todos. Eu sofro. Mas sofro famosa.' },
  ],

  jardineira: [
    { quem: 'gardener', fala: 'Você pisou na Hanako.' },
    { quem: 'heroi', fala: 'Em quem?' },
    {
      quem: 'gardener',
      fala: 'A grama. Peça desculpas. ...Pessoas são sempre assim. Barulhentas e cheias de pés.',
    },
    {
      quem: 'gardener',
      fala: 'Onde os Yurais saem, nascem raízes vermelhas. Estão sufocando todo mundo. As plantas, digo.',
    },
    { quem: 'heroi', fala: 'E as pessoas?' },
    {
      quem: 'gardener',
      fala: 'Pessoas podem correr. São quatro raízes, em volta do lago. E cuidado com as azaleias!',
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
      fala: 'Escute. Está ouvindo? A terra soltou o ar. Ela prendia a respiração havia meses.',
    },
    { quem: 'heroi', fala: 'Onde eu nasci o chão também ficou assim. Vermelho por dentro.' },
    { quem: 'gardener', fala: 'Então leve isto na cabeça: raiz ruim morre. Terra, não. Terra espera.' },
    {
      quem: 'gardener',
      fala: 'Vou dar o seu nome a uma cerejeira. É o maior elogio que eu faço. Não se acostume, {nome}.',
    },
  ],
  jardineiraDepois: [
    { quem: 'gardener', fala: 'A cerejeira {nome} já tem duas folhas. É mais educada do que você.' },
  ],

  /** quando os Yurais surgem, e quando acabam */
  surgem: [{ quem: 'heroi', fala: 'O chão está tremendo... Yurais!' }],
  /** Kurogane, o chefe dos Yurais: ao surgir, e nas outras vezes em que se volta a enfrentá-lo */
  chefeSurge: [
    { quem: 'chefe', fala: 'Ajoelhe-se. Ah... é você. A criança que eu deixei pela metade.' },
    { quem: 'heroi', fala: 'Você destruiu a minha vila.' },
    { quem: 'chefe', fala: 'Eu a escolhi. Devia me agradecer: antes de mim, ninguém sabia que ela existia.' },
    { quem: 'heroi', fala: 'Cala a boca!' },
    { quem: 'chefe', fala: 'Que luz bonita. Ela contou por que só aparece depois que todos já morreram?' },
    { quem: 'heroi', fala: '...Você está mentindo.' },
    {
      quem: 'chefe',
      fala: 'Eu sou Kurogane. Não preciso mentir para insetos. Eu só escolho a ordem das verdades.',
    },
    { quem: 'heroi', fala: 'Então escolhe a última. Porque você vai cair hoje.' },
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
    { quem: 'heroi', fala: 'Por que a minha vila?' },
    { quem: 'chefeFerido', fala: 'Porque de longe ela parecia feliz. E eu não tinha dado permissão.' },
    {
      quem: 'heroi',
      fala: 'Uma mulher voltou para o fogo naquela noite. A minha mãe. O que você fez com ela?',
    },
    { quem: 'chefeFerido', fala: 'Ah... Então é isso que você veio buscar. E eu achando que era justiça.' },
    { quem: 'heroi', fala: 'RESPONDE!' },
    { quem: 'chefeFerido', fala: 'Eu me lembro de cada rosto que queimei. O dela, eu não queimei.' },
    { quem: 'heroi', fala: 'Então onde ela está?!' },
    { quem: 'chefeFerido', fala: 'Pergunte à sua deusa. E conte quanto tempo ela demora para responder.' },
    {
      quem: 'chefeFerido',
      fala: 'Agora leve o meu poder. Cada vitória sua vai ser minha também. Isso me diverte.',
    },
  ],
  /** enquanto ele se desfaz */
  chefeAdeus: [{ quem: 'chefeFerido', fala: 'Um dia você vai me agradecer, criança. Todos agradecem.' }],
  acabou: [{ quem: 'heroi', fala: 'Todos aprisionados. O comandante precisa saber.' }],
  giganteFim: [
    { quem: 'heroi', fala: 'O braço... O poder dele está aqui dentro. Eu não queria nada que fosse dele.' },
    { quem: 'heroi', fala: 'Eu ganhei. Por que não parece que eu ganhei?' },
    {
      quem: 'heroi',
      fala: '"Pergunte à sua deusa." ...Não. É isso que ele quer. Eu preciso falar com o comandante.',
    },
  ],
  saida: [{ quem: 'heroi', fala: 'A estrada para fora da cidade... Ainda tenho trabalho por aqui.' }],
} satisfies Record<string, SceneSpeech[]>;
