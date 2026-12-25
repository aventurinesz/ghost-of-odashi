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
    { quem: 'heroi', fala: 'Que cidade enorme! E aquele castelo... Ele encosta nas nuvens!' },
    { quem: 'heroi', fala: 'Alguém aqui deve saber dos Yurais. Vou procurar a guarda.' },
  ],
  /** o comandante, no quartel */
  comandante: [
    { quem: 'captain', fala: 'Alto lá. Esse braço... Que tipo de luz é essa?' },
    { quem: 'heroi', fala: 'É a luz da Matsumai. Eu sou {nome}, caçador{a} de Yurais.' },
    { quem: 'captain', fala: 'Yurais? Então é esse o nome daquelas coisas.' },
    { quem: 'captain', fala: 'Elas saem do chão quando a noite cai. Já queimaram um bairro inteiro.' },
    { quem: 'captain', fala: 'As nossas lâminas cortam, mas na noite seguinte elas estão de volta.' },
    { quem: 'heroi', fala: 'Porque ninguém as aprisionou. O meu braço consegue fazer isso.' },
    { quem: 'captain', fala: 'Hm. Palavras são leves. Me mostre.' },
    { quem: 'captain', fala: 'Há sombras no cemitério do templo, a oeste. Ao cair da noite, cace todas.' },
  ],
  gravesEspera: [
    {
      quem: 'captain',
      fala: 'O cemitério fica atrás do templo, a oeste. Procure a torre de cinco telhados.',
    },
  ],
  gravesFim: [
    { quem: 'captain', fala: 'Os meus homens vigiaram o cemitério. Nenhuma voltou. Nenhuma!' },
    { quem: 'heroi', fala: 'Elas estão na esfera agora. Não vão voltar.' },
    { quem: 'captain', fala: 'Eu duvidei de você. Não vou cometer esse erro outra vez.' },
  ],
  docks: [
    { quem: 'captain', fala: 'O próximo problema é o cais, do outro lado do canal.' },
    { quem: 'captain', fala: 'São mais, e há algumas grandes entre elas. Sem o cais, a cidade não come.' },
    { quem: 'heroi', fala: 'Pode deixar comigo.' },
  ],
  docksEspera: [{ quem: 'captain', fala: 'O cais fica a leste. Atravesse qualquer ponte do canal.' }],
  docksFim: [
    { quem: 'captain', fala: 'Os barcos voltaram a descarregar hoje cedo. A cidade agradece.' },
    { quem: 'captain', fala: 'Descanse um pouco. O que eu tenho para pedir agora é bem pior.' },
  ],
  giant: [
    { quem: 'captain', fala: 'No bairro queimado, a sudeste, mora o que começou o incêndio.' },
    {
      quem: 'captain',
      fala: 'Kurogane, o General das Cinzas. Os outros Yurais obedecem a ele. Perdi bons soldados ali.',
    },
    { quem: 'heroi', fala: 'Um general... De armadura vermelha e chifres de ouro?' },
    { quem: 'captain', fala: 'Você já o viu?' },
    { quem: 'heroi', fala: 'Foi ele que destruiu a minha vila. E levou o meu braço.' },
    { quem: 'captain', fala: '...Ninguém vai pensar menos de você se disser não.' },
    { quem: 'heroi', fala: 'Naquela noite eu não consegui. Agora eu consigo.' },
  ],
  giantEspera: [
    {
      quem: 'captain',
      fala: 'Ele bate forte, mas demora para armar o golpe. E se o chão brilhar, saia de cima!',
    },
  ],
  giantFim: [
    {
      quem: 'captain',
      fala: 'A cidade inteira ouviu ele cair. Depois, silêncio. Faz meses que eu não ouvia isso.',
    },
    { quem: 'heroi', fala: 'Ele falou comigo. Disse que era só uma peça no jogo de uma entidade.' },
    { quem: 'captain', fala: 'Uma entidade? Que nome ela tem?' },
    { quem: 'heroi', fala: 'Nem ele sabia.' },
    {
      quem: 'captain',
      fala: 'Isso é maior do que esta cidade... Mas esta noite, as crianças desta cidade vão dormir.',
    },
    {
      quem: 'captain',
      fala: 'O quartel é seu também, caçador{a} de Yurais. As portas estarão sempre abertas.',
    },
  ],
  patrol: [
    {
      quem: 'captain',
      fala: 'Alguns ainda aparecem no cemitério, no cais e no bairro queimado. Faça uma ronda.',
    },
  ],
  patrolEspera: [{ quem: 'captain', fala: 'Cemitério, cais ou bairro queimado. Comece por onde quiser.' }],
  patrolFim: [{ quem: 'captain', fala: 'Mais uma noite tranquila. Bom trabalho.' }],

  monge: [
    { quem: 'monk', fala: 'Seja bem-vind{o}. Você traz uma luz que eu só conhecia dos livros antigos.' },
    { quem: 'heroi', fala: 'O senhor conhece a Matsumai?' },
    { quem: 'monk', fala: 'Todos os dias eu rezo para ela. É bom saber que ela escuta.' },
    { quem: 'monk', fala: 'Os Yurais apagaram as quatro lanternas do cemitério. Nenhum fogo pega nelas.' },
    { quem: 'monk', fala: 'Talvez a sua luz consiga. Ninguém deveria descansar no escuro.' },
  ],
  mongeEspera: [{ quem: 'monk', fala: 'São quatro lanternas de pedra, uma em cada canto do cemitério.' }],
  mongeFim: [
    { quem: 'monk', fala: 'Eu vi daqui. Azul como o céu antes do sol nascer.' },
    { quem: 'monk', fala: 'Hoje eles descansam. E eu também. {Obrigado}, {nome}.' },
  ],
  mongeDepois: [{ quem: 'monk', fala: 'As lanternas não se apagaram mais. Nem com chuva. Eu testei.' }],

  cozinheiro: [
    { quem: 'cook', fala: 'Lámen! Quentinho! Epa, braço bonito! Ele esquenta sopa?' },
    { quem: 'heroi', fala: 'Eu... nunca tentei.' },
    { quem: 'cook', fala: 'Vamos tentar! Tenho três guardas com fome e nenhuma perna para chegar até eles.' },
    {
      quem: 'cook',
      fala: 'Um na ponte do castelo, um no portão sul e um no cais. Segure as tigelas com a luz!',
    },
  ],
  cozinheiroEspera: [
    { quem: 'cook', fala: 'Ponte do castelo, portão sul e cais! Corra, lámen frio é uma tristeza!' },
  ],
  cozinheiroFim: [
    { quem: 'cook', fala: 'Chegou tudo quente?! Esse braço é a melhor panela do mundo!' },
    { quem: 'cook', fala: 'Se cansar de caçar Yurais, tem um avental aqui com o seu nome.' },
  ],
  cozinheiroDepois: [
    { quem: 'cook', fala: 'Inventei um prato novo: Lámen Azul! Não tem nada azul. É só o nome.' },
  ],
  /** cada guarda ao receber a tigela: ponte, portão e cais */
  guardaPonte: [{ quem: 'guard', fala: 'Ainda está fervendo! O cozinheiro lembrou de mim!' }],
  guardaPortao: [{ quem: 'guard', fala: 'Eu ia desmaiar em pé, de lança na mão. Você salvou o portão sul.' }],
  guardaCais: [{ quem: 'guard', fala: 'Com barriga cheia, eu encaro até um Yurai. Um pequeno.' }],
  guarda: [{ quem: 'guard', fala: 'Circulando. E à noite, fique longe do cemitério e do cais.' }],
  castelo: [
    {
      quem: 'guard',
      fala: 'O castelo está fechado. O shogun não recebe ninguém enquanto a cidade não estiver segura.',
    },
  ],

  musicista: [
    { quem: 'bard', fala: 'Ah... Não, falta um pedaço. Falta um pedaço de tudo.' },
    { quem: 'heroi', fala: 'A música é linda. Por que você parou?' },
    { quem: 'bard', fala: 'O vento levou as cinco folhas da minha canção. Levei um ano para escrever.' },
    { quem: 'bard', fala: 'Vi uma voar para cima de uns caixotes. As outras, só o vento sabe.' },
    { quem: 'heroi', fala: 'Eu procuro para você.' },
  ],
  musicistaEspera: [
    { quem: 'bard', fala: 'São cinco folhas. Olhe no alto dos caixotes, no templo, no jardim...' },
  ],
  musicistaFim: [
    { quem: 'bard', fala: 'As cinco! Escute. É sobre uma luz que volta para casa.' },
    { quem: 'heroi', fala: '...Ela me lembra da minha mãe.' },
    { quem: 'bard', fala: 'Então agora a canção também é sua.' },
  ],
  musicistaDepois: [{ quem: 'bard', fala: 'As pessoas já cantam a nossa canção pela rua. Você ouviu?' }],

  jardineira: [
    { quem: 'gardener', fala: 'Não pise aí! Quer dizer... pode pisar. Já está tudo estragado mesmo.' },
    {
      quem: 'gardener',
      fala: 'Onde os Yurais saem do chão, nascem raízes vermelhas. A minha tesoura nem arranha.',
    },
    { quem: 'heroi', fala: 'Talvez a minha arma consiga.' },
    { quem: 'gardener', fala: 'São quatro, em volta do lago. Bata sem pena! Mas cuidado com as azaleias.' },
  ],
  jardineiraEspera: [
    {
      quem: 'gardener',
      fala: 'As raízes vermelhas, em volta do lago. São quatro. As azaleias não, por favor!',
    },
  ],
  jardineiraFim: [
    { quem: 'gardener', fala: 'A terra está respirando de novo! Está sentindo o cheiro?' },
    { quem: 'gardener', fala: 'Na primavera, vou plantar uma cerejeira aqui e dar a ela o nome de {nome}.' },
  ],
  jardineiraDepois: [
    { quem: 'gardener', fala: 'As carpas voltaram a subir para comer. É o melhor sinal que existe.' },
  ],

  /** quando os Yurais surgem, e quando acabam */
  surgem: [{ quem: 'heroi', fala: 'O chão está tremendo... Yurais!' }],
  /** Kurogane, o chefe dos Yurais: ao surgir, e nas outras vezes em que se volta a enfrentá-lo */
  chefeSurge: [
    { quem: 'chefe', fala: 'Luz azul... Então é você que anda apagando os meus.' },
    { quem: 'heroi', fala: 'É você... Você destruiu a minha vila!' },
    { quem: 'chefe', fala: 'Eu me lembro daquela noite. E do braço que a minha espada levou.' },
    { quem: 'heroi', fala: 'Você... fala?' },
    { quem: 'chefe', fala: 'Os pequenos só têm fome. Eu penso. E tenho um nome: Kurogane.' },
    { quem: 'heroi', fala: 'Então guarde o meu rosto, Kurogane. Desta vez, eu não vou cair.' },
  ],
  chefeVolta: [{ quem: 'chefe', fala: 'De pé outra vez? Que bom. Eu detesto lutas curtas.' }],
  /** quando a armadura se parte, e já em chamas */
  chefeParte: [{ quem: 'chefe', fala: 'A minha armadura... Ninguém nunca chegou tão longe.' }],
  chefeFogo: [{ quem: 'chefeFerido', fala: 'Então chega de me segurar. Veja o que arde aqui dentro!' }],
  /** derrotado */
  chefeCai: [
    { quem: 'chefeFerido', fala: 'Acabou... Que estranho. Pela primeira vez, está tudo em silêncio.' },
    { quem: 'heroi', fala: 'Por que a minha vila? O que nós fizemos para você?' },
    { quem: 'chefeFerido', fala: 'Você acha que eu escolhi? Eu só faço parte de um grande jogo.' },
    { quem: 'heroi', fala: 'Um jogo? De quem?' },
    { quem: 'chefeFerido', fala: 'De uma entidade. Ela nos move como peças. Eu ouço as ordens, e obedeço.' },
    { quem: 'heroi', fala: 'Qual é o nome dela?' },
    { quem: 'chefeFerido', fala: 'Nem eu sei. Eu, que comandei todos os outros... nunca soube.' },
    { quem: 'chefeFerido', fala: 'Mas hoje você derrubou uma peça importante. Ela vai notar você.' },
    { quem: 'heroi', fala: 'Que note. Eu não vou parar.' },
    { quem: 'chefeFerido', fala: 'Ha... Então leve o meu poder. Nas minhas mãos, ele só serviu a ela.' },
  ],
  /** enquanto ele se desfaz */
  chefeAdeus: [{ quem: 'chefeFerido', fala: 'Nas suas... talvez ele vença o jogo.' }],
  acabou: [{ quem: 'heroi', fala: 'Todos aprisionados. O comandante precisa saber.' }],
  giganteFim: [
    { quem: 'heroi', fala: 'O meu braço... O poder dele está aqui, dentro da luz!' },
    { quem: 'heroi', fala: 'Eu consegui. Mãe... eu consegui.' },
    { quem: 'heroi', fala: 'Um grande jogo... O comandante precisa saber disso.' },
  ],
  saida: [{ quem: 'heroi', fala: 'A estrada para fora da cidade... Ainda tenho trabalho por aqui.' }],
} satisfies Record<string, SceneSpeech[]>;
