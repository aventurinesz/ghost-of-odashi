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
    { quem: 'heroi', fala: 'O senhor está bem?' },
    { quem: 'smith', fala: 'Estou ótimo! Hoje eu só caí três vezes. É quase um recorde.' },
    { quem: 'smith', fala: 'Me dá uma mão aqui? Pode ser essa que brilha mesmo.' },
  ],
  /** já de pé */
  braco: [
    { quem: 'heroi', fala: 'O senhor não se assusta com o meu braço?' },
    { quem: 'smith', fala: 'Com uma luzinha? Eu ponho fogo na minha própria manga toda semana!' },
    { quem: 'smith', fala: 'E o seu nem queima. Pense no tanto de vela que você vai economizar.' },
    { quem: 'heroi', fala: '...Todo mundo faz mil perguntas quando vê.' },
    { quem: 'smith', fala: 'Eu tenho uma só: você já comeu?' },
    {
      quem: 'heroi',
      fala: 'Eu venho de longe. A Matsumai me pediu para me preparar aqui, com os ferreiros.',
    },
    { quem: 'smith', fala: 'Então você precisa de um teto! O meu tem um furo, mas ainda é um teto. Venha!' },
  ],
  /** dentro de casa, à noite, junto do fogo */
  abrigo: [
    { quem: 'smith', fala: 'Fique à vontade. Só não encoste naquela parede. Nem naquela outra.' },
    { quem: 'heroi', fala: 'O senhor fez todas essas espadas?' },
    { quem: 'smith', fala: 'Fiz! As retas saíram tortas e as tortas saíram retas. Eu chamo de estilo.' },
    { quem: 'heroi', fala: 'E como o senhor virou ferreiro?' },
  ],
  historia: [
    { quem: 'smith', fala: 'Tropeçando. É sério! Eu era só o carregador de carvão da Grande Forja.' },
    { quem: 'smith', fala: 'Um dia, tropecei no gato e derrubei o cesto inteiro de carvão dentro do fogo.' },
    { quem: 'smith', fala: 'A chama subiu até o telhado! O Mestre ficou da cor de um tomate.' },
    {
      quem: 'smith',
      fala: 'Só que o ferro nunca tinha ficado tão quente. Saiu dali a melhor lâmina daquele ano.',
    },
    { quem: 'smith', fala: 'Aí o Mestre me disse: "Ou eu expulso você, ou eu ensino você."' },
    { quem: 'heroi', fala: 'E ele ensinou!' },
    {
      quem: 'smith',
      fala: 'Ele fez os dois. Me expulsou umas quatro vezes. Mas eu sempre tropeço de volta para dentro.',
    },
    { quem: 'smith', fala: 'A minha primeira espada virou uma foice. Na segunda, martelei o meu dedo.' },
    { quem: 'smith', fala: 'Na terceira eu já tinha mais prática... e martelei o dedo do Mestre.' },
  ],
  /** depois da risada */
  ataque: [
    { quem: 'heroi', fala: 'Ha ha! ...Nossa. Eu não ria desde que atacaram a minha vila.' },
    { quem: 'smith', fala: '...' },
    { quem: 'smith', fala: 'Ouvi falar dessas criaturas. Você não precisa me contar nada hoje.' },
    {
      quem: 'smith',
      fala: 'Cair, todo mundo cai, {nome}. Eu sou especialista. O segredo é ter onde levantar.',
    },
    { quem: 'smith', fala: 'Fique o tempo que quiser. A casa é sua. O furo no teto também.' },
    { quem: 'heroi', fala: '{Obrigado}... De verdade.' },
  ],
  /** de manhã */
  katana: [
    { quem: 'smith', fala: 'Bom dia! Eu fiz uma coisa para você. E só queimei uma sobrancelha!' },
    { quem: 'heroi', fala: 'Uma katana! Ela é... curtinha.' },
    { quem: 'smith', fala: 'Era para ser comprida. Eu medi errado. Depois, cortei errado.' },
    { quem: 'smith', fala: 'Dois erros, e ela ficou perfeita: leve, rápida e do tamanho certo para caçar.' },
    { quem: 'smith', fala: 'Dei a ela o nome de Acaso. Combina com nós dois.' },
    {
      quem: 'smith',
      fala: 'A chefe dos caçadores está sem gente. É um bom trabalho para quem quer ficar forte.',
    },
    { quem: 'heroi', fala: 'Caçar na montanha... Eu aceito!' },
    {
      quem: 'smith',
      fala: 'Então vamos lá fora. Quero ver você bater nos meus bonecos antes que eu tropece neles.',
    },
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
    { quem: 'smith', fala: 'Que beleza! A lâmina abre o caminho e a luz termina o serviço!' },
    {
      quem: 'smith',
      fala: 'E tem mais: segure o ataque até a lâmina brilhar e depois solte. Mas não aponte para mim!',
    },
    {
      quem: 'smith',
      fala: 'Agora fale com a chefe dos caçadores. Ela fica perto do portão da montanha, ao norte.',
    },
    { quem: 'smith', fala: 'Diga que fui eu que mandei. Ou melhor... não diga.' },
  ],
  viagem: [
    { quem: 'smith', fala: 'Você sumiu de noite e apareceu num clarão azul! Eu caí da cama. Duas vezes.' },
    { quem: 'smith', fala: 'Uma cidade grande, é? Leve um casaco. E traga um balde novo, se achar.' },
  ],
  depois: [{ quem: 'smith', fala: 'A casa é sua, {nome}. Só olhe onde pisa. Eu nunca olho.' }],
  cacador: [
    { quem: 'smith', fala: 'Caçador{a} da montanha! E com uma lâmina minha! Vou chorar em cima da bigorna.' },
    { quem: 'smith', fala: 'Não, espera. Enferruja.' },
  ],
  martelos: [
    { quem: 'smith', fala: 'Já que você salta tão alto... Eu perdi quatro martelos.' },
    { quem: 'heroi', fala: 'Perdeu? Onde?' },
    {
      quem: 'smith',
      fala: 'Eles escapam da minha mão quando eu bato com força. Um foi para as pedras altas.',
    },
    { quem: 'smith', fala: 'Os outros... também. Traga de volta, por favor. Estou usando uma frigideira.' },
  ],
  martelosFim: [
    { quem: 'smith', fala: 'Os meus quatro martelos! Senti tanta falta deles. A frigideira também.' },
    { quem: 'smith', fala: 'Desta vez vou amarrar todos no pulso. O que poderia dar errado?' },
  ],

  mestre: [
    { quem: 'master', fala: 'Hm. Um braço de luz. Em cinquenta anos de forja, nunca vi um fogo dessa cor.' },
    { quem: 'heroi', fala: 'Foi a energia da Matsumai. Ela me salvou no bosque.' },
    {
      quem: 'master',
      fala: 'Energia de uma deusa em mãos humanas... Cuide bem dela. Todo fogo precisa de quem o vigie.',
    },
    { quem: 'master', fala: 'Você está com o desastrado? Bom coração. Péssima pontaria.' },
  ],
  mestreAtaques: [
    {
      quem: 'master',
      fala: 'As vilas do vale nos pedem lâminas todos os dias. As criaturas não param de aparecer.',
    },
    { quem: 'master', fala: 'Por isso a Grande Forja não apaga mais. Nem de noite.' },
  ],

  chefeCedo: [
    { quem: 'hunter', fala: 'O portão da montanha fica fechado. Lá em cima, só passa quem é caçador.' },
    { quem: 'hunter', fala: 'E caçador precisa de uma lâmina. Volte quando tiver uma.' },
  ],
  chefe: [
    { quem: 'hunter', fala: 'Você é o hóspede do ferreiro desastrado? Meus sentimentos.' },
    { quem: 'heroi', fala: 'Eu quero trabalhar como caçador{a}.' },
    { quem: 'hunter', fala: 'Com esse braço aceso? A caça vai ver você chegando de longe.' },
    { quem: 'heroi', fala: 'Ele também me faz saltar mais alto do que qualquer um.' },
    { quem: 'hunter', fala: 'Hm. Isso é útil na montanha. E eu preciso mesmo de gente.' },
    {
      quem: 'hunter',
      fala: 'As criaturas vermelhas atacaram outras vilas do vale. Mandei os meus caçadores para ajudar.',
    },
    {
      quem: 'hunter',
      fala: 'Enquanto isso, os javalis bravos tomaram a trilha e ninguém mais traz minério.',
    },
    {
      quem: 'hunter',
      fala: 'Cace três javalis e o trabalho é seu. Quando ele raspar o chão, saia da frente.',
    },
  ],
  chefeEspera: [
    {
      quem: 'hunter',
      fala: 'Três javalis. Suba pelo portão. Eles raspam o chão antes de avançar: salte ou role.',
    },
  ],
  contratado: [
    { quem: 'hunter', fala: 'Três javalis, e você voltou inteir{o}. Ganhei uma aposta com o Mestre.' },
    { quem: 'heroi', fala: 'Então o trabalho é meu?' },
    { quem: 'hunter', fala: 'É seu. Bem-vind{o}, caçador{a} da montanha.' },
    {
      quem: 'hunter',
      fala: 'Quando quiser outra caçada, fale comigo. Mas hoje, não.',
    },
    { quem: 'hunter', fala: 'Olhe o céu: já está escurecendo. Vá para casa e durma.' },
    { quem: 'hunter', fala: 'Caçador cansado vira caça. Isso é uma ordem.' },
  ],
  descanse: [{ quem: 'hunter', fala: 'Ainda de pé? Para casa! A caçada fica para amanhã.' }],
  caçada: [{ quem: 'hunter', fala: 'Tenho uma caçada nova: quatro javalis na trilha de cima. Pode ir.' }],
  caçadaFim: [
    { quem: 'hunter', fala: 'Quatro javalis. Trabalho limpo. Hoje tem ensopado para a vila toda.' },
  ],

  menina: [
    { quem: 'girl', fala: 'Moç{o}! Moç{o} do braço que brilha! Me ajuda!' },
    { quem: 'girl', fala: 'O meu gatinho subiu na pedra mais alta e agora está com medo de descer!' },
    { quem: 'girl', fala: 'Ninguém alcança ele. Você consegue pular bem alto?' },
    { quem: 'heroi', fala: 'Consigo. Pode deixar comigo!' },
  ],
  meninaEspera: [{ quem: 'girl', fala: 'Ele está ali do lado, na pedra alta! Suba primeiro no caixote.' }],
  meninaFim: [
    { quem: 'girl', fala: 'Bolinho! Você voltou! Nunca mais faça isso!' },
    { quem: 'girl', fala: 'Ele gostou do seu braço, sabia? Acha que é um sol pequenininho.' },
    { quem: 'heroi', fala: 'Ha ha! Ele ronronou o caminho todo.' },
  ],
  meninaDepois: [{ quem: 'girl', fala: 'O Bolinho dormiu. Ele sonha que também tem uma patinha de luz.' }],

  curandeira: [
    { quem: 'healer', fala: 'Espere. Deixe eu ver esse braço... Não há ferida. Não há cicatriz. Só luz.' },
    { quem: 'heroi', fala: 'Ele esquenta quando eu fico com medo.' },
    { quem: 'healer', fala: 'Então ele sente com você. Não é uma ferramenta. É parte de quem você é.' },
    { quem: 'healer', fala: 'Eu trato dos feridos que chegam das vilas atacadas, e os remédios acabaram.' },
    { quem: 'healer', fala: 'A flor-da-neve nasce nas pedras altas da montanha. Pode me trazer três?' },
  ],
  curandeiraEspera: [
    {
      quem: 'healer',
      fala: 'A flor-da-neve brilha de leve, nas pedras altas depois do portão. Preciso de três.',
    },
  ],
  curandeiraFim: [
    { quem: 'healer', fala: 'Três flores perfeitas! Com elas, muita gente vai dormir sem dor hoje.' },
    { quem: 'healer', fala: 'Você perdeu tanto e ainda assim ajuda os outros. Não deixe essa luz apagar.' },
  ],
  curandeiraDepois: [{ quem: 'healer', fala: 'Os feridos estão melhorando. Eles perguntam de você.' }],

  mineiro: [
    { quem: 'miner', fala: 'Eu vi! Eram vermelhas, com garras, e saíram do chão! Bem na trilha da mina!' },
    { quem: 'heroi', fala: 'As criaturas... Aqui também?' },
    { quem: 'miner', fala: 'Larguei o carrinho e corri. Ninguém acredita em mim. Você acredita?' },
    { quem: 'heroi', fala: 'Acredito. Elas destruíram a minha vila.' },
    {
      quem: 'miner',
      fala: 'Sinto muito... A mina fica a leste da trilha, do outro lado da fenda. Tenha cuidado!',
    },
  ],
  mineiroEspera: [
    { quem: 'miner', fala: 'A mina fica a leste da trilha da montanha, do outro lado da fenda.' },
  ],
  mineiroFim: [
    { quem: 'miner', fala: 'Você acabou com todas? Eu sabia que não estava louco!' },
    { quem: 'heroi', fala: 'Se aparecerem mais, me chame.' },
    { quem: 'miner', fala: 'Com você e esse braço por perto, eu volto até a cantar na mina.' },
  ],
  mineiroDepois: [
    { quem: 'miner', fala: 'A mina está em paz. Só se escuta a minha cantoria. Coitados dos morcegos.' },
  ],

  viajante: [
    { quem: 'refugee', fala: 'Você também veio de longe, não é? Dá para ver nos seus olhos.' },
    { quem: 'refugee', fala: 'A minha vila ficava na beira do lago. Elas vieram de noite, saindo do chão.' },
    { quem: 'heroi', fala: 'Na minha também. Teve um estrondo... e depois só fogo.' },
    {
      quem: 'refugee',
      fala: 'O mesmo estrondo... Já são três vilas, com a sua. Parece que elas procuram alguma coisa.',
    },
    { quem: 'heroi', fala: 'A senhora viu a minha mãe no caminho? Ela ficou para ajudar as pessoas.' },
    { quem: 'refugee', fala: 'Não vi, {meu jovem}. Mas muita gente fugiu a tempo. Não perca a esperança.' },
  ],
  viajanteDepois: [
    { quem: 'refugee', fala: 'Aqui em cima eu consegui dormir de novo. O barulho dos martelos me acalma.' },
  ],

  vendedora: [
    { quem: 'trader', fala: 'Lâminas! Facas! Panelas que já foram espadas! Epa, que braço é esse?' },
    { quem: 'trader', fala: 'Aço eu conheço. Prata eu conheço. Isso aí, nem eu sei quanto custa.' },
    { quem: 'heroi', fala: 'Não está à venda!' },
    {
      quem: 'trader',
      fala: 'Ha! Ainda bem. Eu viajo pelo vale, e as estradas estão vazias. Todos têm medo das criaturas.',
    },
    { quem: 'trader', fala: 'Só vendo lâminas agora. Preferia estar vendendo panelas.' },
  ],
  vendedoraDepois: [
    {
      quem: 'trader',
      fala: 'Essa katana curta é do desastrado? Olha só... É a única que ele fez sem querer e ficou boa.',
    },
  ],
  /** a loja: na primeira vez, com só uma arma nova na bolsa e com as duas */
  loja: [
    { quem: 'trader', fala: 'Agora você caça, é? Então pode olhar o que eu escondo dos curiosos.' },
    { quem: 'trader', fala: 'São duas armas com história. E história custa moedas.' },
  ],
  lojaVolta: [{ quem: 'trader', fala: 'Voltou! Pode olhar à vontade. Só não corte a barraca.' }],
  lojaVazia: [
    { quem: 'trader', fala: 'Você levou as duas! Cuide bem delas. Elas já cuidaram de muita gente.' },
  ],
  vendedoraCedo: [{ quem: 'trader', fala: 'Volte sempre! E se achar um martelo voando, já sabe de quem é.' }],

  portao: [
    { quem: 'heroi', fala: 'O portão da montanha está fechado. Preciso falar com a chefe dos caçadores.' },
  ],
  sul: [{ quem: 'heroi', fala: 'A Matsumai me pediu para me preparar aqui. Ainda não é hora de descer.' }],
  mina: [{ quem: 'heroi', fala: 'O chão está tremendo... São elas!' }],
  minaFim: [{ quem: 'heroi', fala: 'Acabou. O mineiro pode voltar a trabalhar.' }],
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
    name: 'Martelos voadores',
    todo: 'Ache os martelos do ferreiro',
    back: 'Devolva os martelos ao ferreiro',
    total: 4,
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
