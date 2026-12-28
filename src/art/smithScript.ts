/*
 * A VILA DOS FERREIROS. Edite aqui os nomes, as falas e os textos das missões.
 * {nome} vira o nome de quem foi escolhido; {meu jovem}, "meu rapaz" ou "minha menina"; {Obrigado},
 * "Obrigado" ou "Obrigada"; {o}, "o" ou "a"; {a}, um "a" no fim só para a menina.
 */
import type { TaskId } from '../state/tasks';
import { CITY_TASKS } from './cityScript';
import type { SceneSpeech } from './villageScript';

/** quem conversa na vila; a chave é a mesma do desenho da pessoa */
export const FOLK = {
  smith: 'Ferreiro desastrado',
  master: 'Mestre ferreiro',
  hunter: 'Chefe dos caçadores',
  healer: 'Curandeira',
  miner: 'Mineiro',
  girl: 'Menina',
  refugee: 'Viajante',
  trader: 'Vendedora de lâminas',
} as const;
export type FolkId = keyof typeof FOLK;

/** pensamentos na subida: [altura do mapa em que aparecem, frase] */
export const PASS: [number, string][] = [
  [1538, 'Uma fenda... Dá para passar com um salto.'],
  [1436, 'A ponte caiu! Salte e, no ar, aperte o salto outra vez para usar a força do braço.'],
  [1306, 'O braço me empurrou para cima! Eu consegui!'],
];
export const CRASH = 'CRÁS! POU! TLIM, TLIM, TLIM...';
export const PLACE_NAME = 'Vila dos Ferreiros';
export const PEAK_NAME = 'Montanha dos Caçadores';
export const NEXT_MORNING = 'Na manhã seguinte...';

export const SMITH_TALK = {
  /** caído no meio dos baldes */
  encontro: [
    { quem: 'smith', fala: 'Ai, ai, ai... Meu pé! Minha cabeça! Meu balde favorito!' },
    { quem: 'heroi', fala: 'O senhor está bem? Eu ouvi um barulho e achei que eram elas.' },
    { quem: 'smith', fala: 'Elas quem? Aqui só tem eu e a gravidade. Hoje ela já ganhou três vezes.' },
    { quem: 'smith', fala: 'Me dá uma mão aqui? Pode ser essa que brilha mesmo.' },
  ],
  /** já de pé */
  braco: [
    { quem: 'heroi', fala: 'O senhor viu o braço e nem piscou. O que o senhor quer de mim?' },
    { quem: 'smith', fala: 'Que você não conte para o Mestre que eu caí de novo.' },
    { quem: 'heroi', fala: 'Me disseram para vir até esta vila. Eu não conheço ninguém aqui.' },
    {
      quem: 'smith',
      fala: 'Agora conhece! E precisa de um teto. O meu tem um furo, mas ainda é um teto. Venha!',
    },
  ],
  /** dentro de casa, à noite, junto do fogo */
  abrigo: [
    { quem: 'heroi', fala: 'Tem tranca na porta?' },
    { quem: 'smith', fala: 'Tem. Eu que fiz. ...Então, na verdade, não tem.' },
  ],
  historia: [
    { quem: 'heroi', fala: 'Como o senhor virou ferreiro?' },
    {
      quem: 'smith',
      fala: 'Tropeçando! Eu carregava carvão. Um dia, tropecei no gato e virei o cesto inteiro dentro do fogo.',
    },
    { quem: 'smith', fala: 'A chama subiu até o telhado! E saiu dali a melhor lâmina daquele ano.' },
    {
      quem: 'smith',
      fala: 'Aí o Mestre me disse: "Ou eu expulso você, ou eu ensino você." Ele fez os dois. Quatro vezes.',
    },
  ],
  /** depois da risada */
  ataque: [
    { quem: 'heroi', fala: 'Ha ha! ...Desculpa.' },
    {
      quem: 'smith',
      fala: 'Pode rir! Eu conto para rirem mesmo. Sabe por que eu derrubo tudo? Falam dessas criaturas e a minha mão treme.',
    },
    {
      quem: 'heroi',
      fala: 'A minha também. Olha.',
      atsu: 'Eu reparei. Começou quando eu falei da minha vila.',
    },
    {
      quem: 'smith',
      fala: 'Bom, a cama é sua, {nome}. O furo do telhado fica do meu lado.',
    },
  ],
  /** de manhã */
  katana: [
    { quem: 'smith', fala: 'Bom dia! Eu fiz uma coisa para você. E só queimei uma sobrancelha!' },
    { quem: 'heroi', fala: 'Uma katana? Por que o senhor faria isso por alguém que chegou ontem?' },
    { quem: 'smith', fala: 'Porque eu ouvi você gritar dormindo. E eu não sei fazer chá.' },
    { quem: 'smith', fala: 'O nome dela é Acaso. Combina com nós dois. Venha testar nos meus bonecos!' },
  ],
  treino: [
    { quem: 'smith', fala: 'Corte, corte e soco com a luz! Ataque três vezes seguidas, sem parar.' },
    {
      quem: 'smith',
      fala: 'Mostre isso três vezes nos troncos de treino. Eu fico aqui, a uma distância segura.',
    },
  ],
  lembrete: [{ quem: 'smith', fala: 'Corte, corte e soco com a luz, sem parar. Três vezes nos troncos!' }],
  aprovado: [
    {
      quem: 'smith',
      fala: 'Que beleza! E tem mais: segure o ataque até a lâmina brilhar e depois solte. Mas não em mim!',
    },
    {
      quem: 'smith',
      fala: 'A chefe dos caçadores está sem gente. Ela fica perto do portão da montanha, ao norte.',
    },
    { quem: 'smith', fala: 'Diga que fui eu que mandei. Ou melhor... não diga.' },
  ],
  viagem: [
    {
      quem: 'smith',
      fala: 'Eu acordei e a sua cama estava vazia! Procurei no poço, no telhado e dentro da forja.',
    },
    { quem: 'heroi', fala: 'Eu fui até a minha vila. Não sobrou ninguém.' },
    { quem: 'smith', fala: 'Ah. ...Eu fiz arroz. Queimou, mas eu fiz.' },
    { quem: 'smith', fala: 'Fique com a chave, {nome}. A tranca não funciona, mas a chave é sua.' },
  ],
  depois: [{ quem: 'smith', fala: 'A casa é sua, {nome}. Só olhe onde pisa. Eu nunca olho.' }],
  cacador: [
    { quem: 'smith', fala: 'Caçador{a} da montanha! E com uma lâmina minha! Vou chorar em cima da bigorna.' },
    { quem: 'smith', fala: 'Não, espera. Enferruja.' },
  ],
  martelos: [
    {
      quem: 'smith',
      fala: 'Eu devo três lâminas até amanhã, e o martelo já voou da minha mão quatro vezes hoje.',
    },
    { quem: 'heroi', fala: 'Voou para onde?', atsu: 'Tem um no seu telhado. Dá para ver da rua.' },
    {
      quem: 'smith',
      fala: 'Um caiu dentro da sopa. Sozinho eu me perco no meio da lâmina. Com mais alguém batendo, eu consigo seguir.',
    },
    {
      quem: 'smith',
      fala: 'Eu bato, você bate. Quando quiser começar, é só chegar na bigorna, aqui do lado.',
    },
  ],
  martelosEspera: [{ quem: 'smith', fala: 'A bigorna está quente. Eu bato, você bate.' }],
  martelosFim: [
    { quem: 'smith', fala: 'Três! E o martelo ficou na minha mão!' },
    {
      quem: 'heroi',
      fala: 'Mas esta aqui saiu torta.',
      atsu: 'A sua mão parou de tremer na segunda. E esta aqui saiu torta.',
    },
    { quem: 'smith', fala: 'Torta? Ah. ...Então essa fica na nossa parede. As outras duas vão para o vale.' },
  ],

  mestre: [
    { quem: 'master', fala: 'Você está na minha luz.' },
    { quem: 'heroi', fala: 'Eu só queria...' },
    {
      quem: 'master',
      fala: 'Um passo para a esquerda. Assim. ...Que luz é essa? Para dar esse azul, eu gasto o dobro do carvão.',
    },
    { quem: 'heroi', fala: 'Ele não foi feito numa forja.' },
    {
      quem: 'master',
      fala: 'Então como ela aguenta o calor? Abra a mão. Feche. De novo, mais devagar.',
    },
    {
      quem: 'master',
      fala: 'Está na casa do desastrado, não está? Diga a ele que a têmpera do último lote ficou boa. Em mim ele não acredita.',
    },
  ],
  mestreAtaques: [
    {
      quem: 'master',
      fala: 'As vilas do vale pedem lâminas todos os dias. Antes eu levava um mês em cada uma.',
    },
    { quem: 'heroi', fala: 'E agora?' },
    {
      quem: 'master',
      fala: 'Agora são três por dia. Saem tortas na ponta. Eu escrevo em cada bilhete: torta na ponta.',
    },
  ],

  chefeCedo: [
    { quem: 'hunter', fala: 'Aposto cinco moedas que você veio pedir para subir. Ganhei. A resposta é não.' },
    {
      quem: 'hunter',
      fala: 'Lá em cima, só passa quem é caçador. E caçador tem lâmina. Volte quando tiver uma.',
    },
  ],
  chefe: [
    { quem: 'heroi', fala: 'Eu quero trabalhar como caçador{a}.' },
    { quem: 'hunter', fala: 'Com esse braço aceso? Dez moedas que você não dura até o almoço.' },
    { quem: 'heroi', fala: 'Eu já durei uma noite inteira. A minha vila, não.' },
    {
      quem: 'hunter',
      fala: '...Hm. Retiro a aposta. Mandei onze caçadores para a cidade. Ainda não voltou nenhum.',
    },
    {
      quem: 'hunter',
      fala: 'Cace três javalis e o trabalho é seu. Quando ele raspar o chão, saia da frente. E volte. É ordem.',
    },
  ],
  chefeEspera: [
    {
      quem: 'hunter',
      fala: 'Três javalis. Suba pelo portão. Eles raspam o chão antes de avançar: salte ou role.',
    },
  ],
  contratado: [
    { quem: 'hunter', fala: 'Três javalis, e voltou inteir{o}. O Mestre me deve vinte moedas.' },
    { quem: 'hunter', fala: 'Eu sempre aposto que voltam. Bem-vind{o}, caçador{a}.' },
    { quem: 'heroi', fala: 'E os onze?' },
    { quem: 'hunter', fala: 'Dessa aposta eu não falo. Está escurecendo. Para casa, dormir. É uma ordem.' },
  ],
  descanse: [
    { quem: 'hunter', fala: 'Ainda de pé? Duas moedas que você dorme em cima do arroz. Para casa!' },
  ],
  caçada: [
    {
      quem: 'hunter',
      fala: 'Quatro javalis na trilha de cima. Aposto que você faz em meia hora. Não me faça perder.',
    },
  ],
  caçadaFim: [
    {
      quem: 'hunter',
      fala: 'Quatro. Ganhei de novo. Hoje tem ensopado para a vila toda, e o Mestre é quem paga.',
    },
  ],
  /** depois da caçada do cais, quando a cidade conta os mortos */
  onze: [
    { quem: 'hunter', fala: 'Chegou um recado do comandante. Onze nomes na madeira do cais.' },
    {
      quem: 'heroi',
      fala: 'Eu lutei lá. Mas cheguei tarde para eles.',
      atsu: 'Eu vi os nomes. Alguém escreveu com muito cuidado.',
    },
    { quem: 'hunter', fala: 'Eu apostei que os onze voltavam. O Mestre não quis receber.' },
    { quem: 'hunter', fala: 'O mais novo pediu para ir porque a cidade pagava melhor. Eu assinei.' },
    { quem: 'hunter', fala: 'Se for caçar hoje, volte antes de escurecer. Isso não é aposta.' },
  ],

  menina: [
    { quem: 'girl', fala: 'Ei! Você do braço! Eu sou a chefe desta rua, e você agora trabalha para mim!' },
    { quem: 'heroi', fala: 'Trabalho?' },
    {
      quem: 'girl',
      fala: 'O meu gato lutou com um dragão, ganhou e subiu na pedra mais alta para comemorar.',
    },
    { quem: 'girl', fala: 'Só que ele não sabe descer. É segredo. Vá buscar. É uma ordem da chefe!' },
  ],
  meninaEspera: [
    {
      quem: 'girl',
      fala: 'Você ainda está aqui? Que funcionário lento! Suba primeiro no caixote, depois na pedra alta!',
    },
  ],
  meninaFim: [
    { quem: 'girl', fala: 'Bolinho! O herói da guerra dos dragões! Se fizer isso outra vez, está demitido!' },
    { quem: 'heroi', fala: 'Ele estava tremendo de medo.' },
    { quem: 'girl', fala: 'Estava nada! ...Estava? Então hoje ele dorme comigo. Ordem da chefe!' },
    { quem: 'heroi', fala: 'Sim, chefe!', atsu: 'Sim, chefe. Ele gosta de carinho atrás da orelha.' },
  ],
  meninaDepois: [
    { quem: 'girl', fala: 'Eu promovi você a subchefe. O Bolinho é o vice. Não discuta com ele.' },
  ],

  curandeira: [
    {
      quem: 'healer',
      fala: 'Sente. Não, aí não, aí tem sangue. Mostre o braço. Três noites sem dormir, seja rápid{o}.',
    },
    { quem: 'healer', fala: 'Sem ferida, sem cicatriz, sem osso. Quem fez isto?' },
    { quem: 'heroi', fala: 'A Matsumai. A deusa.' },
    {
      quem: 'healer',
      fala: 'A Matsumai. Está bem. Eu tenho nove feridos ali dentro e... O que eu ia dizer? Nove feridos.',
    },
    { quem: 'healer', fala: 'Um deles também perdeu o braço. Se ela aparecer de novo, você pede por ele?' },
    {
      quem: 'heroi',
      fala: 'Peço. Se eu achar ela, eu peço.',
      atsu: 'Peço. É o que está perto da janela? Ele não para de olhar para cá.',
    },
    {
      quem: 'healer',
      fala: 'Isso. Obrigada. ...Flores! Era isso. Preciso de três flores-da-neve, das pedras altas da montanha.',
    },
  ],
  curandeiraEspera: [
    {
      quem: 'healer',
      fala: 'Três flores. Brilham de leve, nas pedras altas depois do portão. Eu já falei isso? Desculpe.',
    },
  ],
  curandeiraFim: [
    {
      quem: 'healer',
      fala: 'Três, e com raiz! Dá para fazer chá para todos eles.',
    },
    {
      quem: 'healer',
      fala: 'Escute. Ele parou de gritar. Foi só o cheiro.',
    },
    { quem: 'heroi', fala: 'A senhora devia dormir.' },
    {
      quem: 'healer',
      fala: 'Eu sei. Você fica cinco minutos com eles? Eu fecho os olhos aqui mesmo, em pé.',
    },
  ],
  curandeiraDepois: [
    {
      quem: 'healer',
      fala: 'Dormi quatro horas! Oito deles já andam. O nono queria ver a montanha, então eu virei a cama.',
    },
  ],

  mineiro: [
    { quem: 'miner', fala: '♪ Não tem nada no escuro, não tem nada no... AAAH! Ah. É gente. É gente?' },
    { quem: 'heroi', fala: 'É gente. Por que está cantando?' },
    { quem: 'miner', fala: 'Porque eu sou covarde! Cantando, eu não escuto os barulhos. E havia barulhos!' },
    {
      quem: 'miner',
      fala: 'Vermelhas, com garras, saindo do chão, bem na trilha da mina! Eu larguei tudo e corri.',
    },
    { quem: 'heroi', fala: 'Eu conheço essas coisas. Elas queimaram a minha vila.' },
    {
      quem: 'miner',
      fala: 'E você não correu? ...Correu. Dá para ver. Então vá você, a leste da trilha, depois da fenda!',
    },
  ],
  mineiroEspera: [
    {
      quem: 'miner',
      fala: '♪ A leste da trilha, do outro lado da fenda... ♪ É a letra nova. Fala da mina. Eu não vou.',
    },
  ],
  mineiroFim: [
    { quem: 'miner', fala: 'Você acabou com todas? Todas mesmo? Contou direito?' },
    { quem: 'heroi', fala: 'Contei. Pode voltar.' },
    {
      quem: 'miner',
      fala: 'Então eu volto amanhã. Ou depois de amanhã. Depois de amanhã com certeza!',
    },
    { quem: 'heroi', fala: 'Eu passo lá amanhã para ver.' },
  ],
  mineiroDepois: [
    { quem: 'miner', fala: '♪ Não tem nada no escuro, porque {nome} já passou... ♪ Gostou? Fiz para você.' },
  ],

  viajante: [
    { quem: 'refugee', fala: 'Você também veio de uma das vilas, não veio?' },
    { quem: 'heroi', fala: 'Como a senhora sabe?' },
    {
      quem: 'refugee',
      fala: 'Você conta as pessoas na rua. Eu também conto. A minha vila ficava na beira do lago.',
    },
    {
      quem: 'refugee',
      fala: 'Elas saíram do chão. Eu me escondi debaixo de um barco e fiquei ouvindo. Só ouvindo.',
    },
    { quem: 'heroi', fala: 'A senhora não podia fazer nada.' },
    {
      quem: 'refugee',
      fala: 'Todos me dizem isso. De manhã, não havia mais ninguém. Nem os barcos estavam lá.',
    },
    { quem: 'heroi', fala: 'Levaram os barcos? Para quê?' },
    {
      quem: 'refugee',
      fala: 'Se descobrir, não me conte. ...Procura alguém? Também não vi, {meu jovem}. Sinto muito.',
    },
  ],
  viajanteDepois: [{ quem: 'refugee', fala: 'Aqui martelam até de noite. Eu durmo melhor com barulho.' }],

  vendedora: [
    {
      quem: 'trader',
      fala: 'Que braço lindo! Nunca vi um desses à venda. Trezentas moedas, e eu levo hoje!',
    },
    { quem: 'heroi', fala: 'Não está à venda.' },
    { quem: 'trader', fala: 'Trezentas e dez! E um pente de brinde!' },
    { quem: 'heroi', fala: 'Eu já disse que não.' },
    {
      quem: 'trader',
      fala: 'Que pena! Se mudar de ideia, eu abro cedo.',
    },
  ],
  vendedoraDepois: [
    {
      quem: 'trader',
      fala: 'Essa katana é do ferreiro desastrado? Conheço pelo cabo torto. Já vendi seis dele este ano!',
    },
  ],
  /** a loja: na primeira vez, com só uma arma nova na bolsa e com as duas */
  loja: [
    {
      quem: 'trader',
      fala: 'Virou caçador{a}! Parabéns! Caçador{a} tem desconto!',
    },
    {
      quem: 'trader',
      fala: 'O desconto já está no preço. Pode pegar, pode girar! Só não gire para o meu lado.',
    },
  ],
  lojaVolta: [{ quem: 'trader', fala: 'Voltou! Eu sabia! Pode olhar à vontade.' }],
  lojaVazia: [
    {
      quem: 'trader',
      fala: 'Você levou as duas! É a minha melhor semana desde que abri. Vou até pintar a placa.',
    },
  ],
  vendedoraCedo: [
    {
      quem: 'trader',
      fala: 'Ainda sem lâmina? Fale com os ferreiros primeiro e depois volte aqui. Eu espero!',
    },
  ],

  portao: [
    { quem: 'heroi', fala: 'O portão da montanha está fechado. Preciso falar com a chefe dos caçadores.' },
  ],
  sul: [{ quem: 'heroi', fala: 'Agora não. Lá embaixo só tem o que queimou.' }],
  mina: [{ quem: 'heroi', fala: 'O chão está tremendo... São elas!' }],
  minaFim: [{ quem: 'heroi', fala: 'Acabou. O mineiro já pode voltar.' }],
} satisfies Record<string, SceneSpeech[]>;

/** AS MISSÕES SECUNDÁRIAS: o que fazer, com quem falar no fim, quantas partes, a experiência e as moedas ganhas */
export const TASKS: Record<
  TaskId,
  { name: string; todo: string; back: string; total: number; xp: number; coins: number }
> = {
  cat: {
    name: 'O gato na pedra',
    todo: 'Salve o gato na pedra alta',
    back: 'Leve o gato para a menina',
    total: 1,
    xp: 40,
    coins: 30,
  },
  hammers: {
    name: 'Três lâminas',
    todo: 'Forje três lâminas com o ferreiro',
    back: 'Fale com o ferreiro',
    total: 3,
    xp: 60,
    coins: 50,
  },
  herbs: {
    name: 'Flor-da-neve',
    todo: 'Colha flores-da-neve na montanha',
    back: 'Leve as flores para a curandeira',
    total: 3,
    xp: 60,
    coins: 50,
  },
  beasts: {
    name: 'Sombras na mina',
    todo: 'Derrote as criaturas perto da mina',
    back: 'Conte ao mineiro que acabou',
    total: 6,
    xp: 80,
    coins: 80,
  },
  bounty: {
    name: 'Caçada',
    todo: 'Cace javalis na montanha',
    back: 'Fale com a chefe dos caçadores',
    total: 4,
    xp: 30,
    coins: 40,
  },
  /* as da cidade grande ficam em cityScript.ts */
  ...CITY_TASKS,
};
export const TASK_DONE = 'Missão cumprida';
