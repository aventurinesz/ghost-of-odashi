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
    { quem: 'heroi', fala: '...O senhor está bem? Eu ouvi um barulho e achei que eram elas.' },
    { quem: 'smith', fala: 'Elas quem? Aqui só tem eu e a gravidade. Hoje ela já ganhou três vezes.' },
    { quem: 'smith', fala: 'Me dá uma mão aqui? Pode ser essa que brilha mesmo.' },
  ],
  /** já de pé */
  braco: [
    { quem: 'heroi', fala: 'O senhor viu o braço e nem piscou. Por quê?' },
    {
      quem: 'smith',
      fala: 'Porque se eu parar para ter medo, eu não levanto mais do chão. Então eu faço piada.',
    },
    { quem: 'smith', fala: 'Olha, e o seu nem queima! Eu ponho fogo na minha própria manga toda semana.' },
    { quem: 'heroi', fala: 'Todo mundo quer alguma coisa de mim. O que o senhor quer?' },
    { quem: 'smith', fala: 'Que você não conte para o Mestre que eu caí de novo.' },
    { quem: 'heroi', fala: '...Me disseram para vir até esta vila. Eu não conheço ninguém aqui.' },
    {
      quem: 'smith',
      fala: 'Agora conhece! E precisa de um teto. O meu tem um furo, mas ainda é um teto. Venha!',
    },
  ],
  /** dentro de casa, à noite, junto do fogo */
  abrigo: [
    { quem: 'smith', fala: 'Fique à vontade. Só não encoste naquela parede. Nem naquela outra.' },
    { quem: 'heroi', fala: 'Tem tranca na porta?' },
    { quem: 'smith', fala: 'Tem. Eu que fiz. ...Então, na verdade, não tem.' },
    { quem: 'heroi', fala: 'O senhor fez todas essas espadas?' },
    { quem: 'smith', fala: 'Fiz! As retas saíram tortas e as tortas saíram retas. Eu chamo de estilo.' },
  ],
  historia: [
    { quem: 'heroi', fala: 'E deixaram o senhor virar ferreiro mesmo assim?' },
    { quem: 'smith', fala: 'Tropeçando! Eu era só o carregador de carvão da Grande Forja.' },
    { quem: 'smith', fala: 'Um dia, tropecei no gato e derrubei o cesto inteiro de carvão dentro do fogo.' },
    { quem: 'smith', fala: 'A chama subiu até o telhado! O Mestre ficou da cor de um tomate.' },
    {
      quem: 'smith',
      fala: 'Só que o ferro nunca tinha ficado tão quente. Saiu dali a melhor lâmina daquele ano.',
    },
    { quem: 'smith', fala: 'Aí o Mestre me disse: "Ou eu expulso você, ou eu ensino você."' },
    {
      quem: 'smith',
      fala: 'Ele fez os dois. Me expulsou umas quatro vezes. Eu sempre tropeço de volta para dentro.',
    },
    { quem: 'smith', fala: 'A minha primeira espada virou uma foice. Na segunda, martelei o meu dedo.' },
    { quem: 'smith', fala: 'Na terceira eu já tinha mais prática... e martelei o dedo do Mestre.' },
  ],
  /** depois da risada */
  ataque: [
    {
      quem: 'heroi',
      fala: 'Ha ha! ...Desculpa. Eu não devia estar rindo. Tem gente que não vai rir nunca mais.',
    },
    { quem: 'smith', fala: '...' },
    {
      quem: 'smith',
      fala: 'Posso contar uma coisa sem graça? Quando falam dessas criaturas, a minha mão treme.',
    },
    {
      quem: 'smith',
      fala: 'É por isso que eu derrubo tudo. Não é azar. É medo. O Mestre sabe. Agora você sabe.',
    },
    { quem: 'heroi', fala: 'Eu também tremo. Só que o braço de luz não deixa ninguém ver.' },
    { quem: 'smith', fala: 'Então somos dois. Cair, todo mundo cai, {nome}. O segredo é ter onde levantar.' },
    { quem: 'smith', fala: 'Fique o tempo que quiser. A casa é sua. O furo no teto também.' },
    { quem: 'heroi', fala: '...{Obrigado}. De verdade.' },
  ],
  /** de manhã */
  katana: [
    { quem: 'smith', fala: 'Bom dia! Eu fiz uma coisa para você. E só queimei uma sobrancelha!' },
    { quem: 'heroi', fala: 'Uma katana? Por que o senhor faria isso por alguém que chegou ontem?' },
    { quem: 'smith', fala: 'Porque eu ouvi você gritar dormindo. E eu não sei fazer chá.' },
    { quem: 'smith', fala: 'Era para ser comprida. Eu medi errado. Depois, cortei errado. Ficou perfeita!' },
    { quem: 'smith', fala: 'Dei a ela o nome de Acaso. Combina com nós dois.' },
    { quem: 'heroi', fala: '...Acaso. Eu vou cuidar dela.' },
    {
      quem: 'smith',
      fala: 'A chefe dos caçadores está sem gente. É um bom trabalho para quem quer ficar forte.',
    },
    { quem: 'smith', fala: 'Mas antes, quero ver você bater nos meus bonecos. Vamos lá fora!' },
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
    {
      quem: 'smith',
      fala: 'Eu acordei e a sua cama estava vazia! Procurei no poço, no telhado e dentro da forja.',
    },
    { quem: 'heroi', fala: 'Eu fui até a minha vila. Não sobrou ninguém.' },
    { quem: 'smith', fala: '...' },
    { quem: 'smith', fala: 'Eu sempre tenho uma piada. Desta vez eu não tenho.' },
    { quem: 'smith', fala: 'Mas a sua tigela continua na mesa, {nome}. Vá aonde tiver que ir. E volte.' },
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
    { quem: 'smith', fala: 'Sabe por que eles voam? Porque eu bato com força para a mão parar de tremer.' },
    { quem: 'heroi', fala: 'E para?' },
    { quem: 'smith', fala: 'Por uns três segundos. São três segundos ótimos.' },
  ],

  mestre: [
    { quem: 'master', fala: 'Você está na minha luz.' },
    { quem: 'heroi', fala: 'Eu só queria...' },
    {
      quem: 'master',
      fala: 'Saia da minha luz. ...Hm. Um braço de fogo azul. Mal acabado. As bordas tremem.',
    },
    { quem: 'heroi', fala: 'Ele não foi feito numa forja.' },
    {
      quem: 'master',
      fala: 'Dá para ver. Em cinquenta anos fiz nove mil lâminas. Só três prestam. Eu lembro das outras.',
    },
    {
      quem: 'master',
      fala: 'Você está com o desastrado? É o pior aluno que eu já tive. Não deixe que ele vá embora.',
    },
  ],
  mestreAtaques: [
    { quem: 'master', fala: 'As vilas do vale pedem lâminas todos os dias. Eu mando as que têm defeito.' },
    { quem: 'heroi', fala: 'Com defeito?!' },
    {
      quem: 'master',
      fala: 'Todas têm. Mas quem espera a lâmina perfeita morre de mãos vazias. A forja não apaga mais.',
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
    {
      quem: 'hunter',
      fala: 'Você é o hóspede do ferreiro desastrado? Aposto que ele já caiu em cima de você.',
    },
    { quem: 'heroi', fala: 'Eu quero trabalhar como caçador{a}.' },
    { quem: 'hunter', fala: 'Com esse braço aceso? Dez moedas que você não dura até o almoço.' },
    { quem: 'heroi', fala: 'Eu já durei uma noite inteira. A minha vila, não.' },
    { quem: 'hunter', fala: '...Hm. Retiro a aposta.' },
    {
      quem: 'hunter',
      fala: 'Mandei onze caçadores para defender a cidade do shogunato. Eu escolhi os nomes. Eu.',
    },
    {
      quem: 'hunter',
      fala: 'Ainda não voltou nenhum. E os javalis bravos tomaram a trilha, porque não há quem cace.',
    },
    {
      quem: 'hunter',
      fala: 'Cace três e o trabalho é seu. Quando ele raspar o chão, saia da frente. E volte. É ordem.',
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
    { quem: 'heroi', fala: 'Vocês apostaram em mim?' },
    {
      quem: 'hunter',
      fala: 'Eu apostei que você voltava. Eu sempre aposto que voltam. Bem-vind{o}, caçador{a}.',
    },
    { quem: 'heroi', fala: 'E os onze?' },
    { quem: 'hunter', fala: 'Dessa aposta eu não falo.' },
    {
      quem: 'hunter',
      fala: 'Está escurecendo. Caçador cansado vira caça. Para casa, dormir. Isso é uma ordem.',
    },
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

  menina: [
    { quem: 'girl', fala: 'Ei! Você do braço! Eu sou a chefe desta rua, e você agora trabalha para mim!' },
    { quem: 'heroi', fala: '...Trabalho?' },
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
    { quem: 'girl', fala: 'Estava nada! ...Estava? Eu também tremo de noite. Mas chefe não pode contar.' },
    { quem: 'heroi', fala: 'Eu guardo o segredo, chefe.' },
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
      fala: 'Deusa. Eu tenho nove feridos ali dentro. Rezaram a noite toda. Sabe quem veio? Eu.',
    },
    { quem: 'healer', fala: 'Se ela tem poder para fazer um braço, por que fez só um?' },
    { quem: 'heroi', fala: '...Eu também queria saber.' },
    {
      quem: 'healer',
      fala: 'Então você ainda pensa. Ótimo. Me traga três flores-da-neve, das pedras altas da montanha.',
    },
  ],
  curandeiraEspera: [
    {
      quem: 'healer',
      fala: 'Três flores. Brilham de leve, nas pedras altas depois do portão. Eles não têm o dia todo.',
    },
  ],
  curandeiraFim: [
    {
      quem: 'healer',
      fala: 'Três. E com raiz. Você é a primeira pessoa que faz o que eu peço do jeito que eu peço.',
    },
    {
      quem: 'healer',
      fala: 'Um deles parou de gritar só com o cheiro. Isso vale mais do que qualquer reza.',
    },
    { quem: 'heroi', fala: 'A senhora devia dormir.' },
    { quem: 'healer', fala: 'Durmo quando parar de chegar gente. Vá embora, antes que eu agradeça.' },
  ],
  curandeiraDepois: [
    {
      quem: 'healer',
      fala: 'Dormi quatro horas. Um luxo. Oito dos nove vão andar de novo. O nono, eu ainda não aceito.',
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
      fala: 'Eu vou voltar com medo, viu? Mas vou. Isso conta como coragem ou só como burrice?',
    },
    { quem: 'heroi', fala: 'Acho que é a mesma coisa.' },
  ],
  mineiroDepois: [
    { quem: 'miner', fala: '♪ Não tem nada no escuro, porque {nome} já passou... ♪ Gostou? Fiz para você.' },
  ],

  viajante: [
    { quem: 'refugee', fala: 'Não me olhe com essa cara. Eu já vi essa cara no espelho.' },
    { quem: 'heroi', fala: 'Que cara?' },
    { quem: 'refugee', fala: 'De quem se pergunta por que sobrou. A minha vila ficava na beira do lago.' },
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
  viajanteDepois: [
    { quem: 'refugee', fala: 'Os martelos daqui não deixam ouvir o silêncio. É só por isso que eu fico.' },
  ],

  vendedora: [
    { quem: 'trader', fala: 'Braço de luz: sem marca, sem dono, sem garantia. Eu daria trezentas moedas.' },
    { quem: 'heroi', fala: 'Não está à venda.' },
    { quem: 'trader', fala: 'Tudo está. Só muda quem chora na hora de pagar. Trezentas e dez.' },
    { quem: 'heroi', fala: 'Eu já disse que não.' },
    {
      quem: 'trader',
      fala: 'Fez bem. Era para ver se você se vendia barato. Quem se vende barato morre cedo por aqui.',
    },
  ],
  vendedoraDepois: [
    {
      quem: 'trader',
      fala: 'Essa katana é do desastrado? Vale quarenta moedas. A história de quem fez, umas mil.',
    },
  ],
  /** a loja: na primeira vez, com só uma arma nova na bolsa e com as duas */
  loja: [
    {
      quem: 'trader',
      fala: 'Agora você caça, então agora você tem dinheiro. Que coincidência, viramos amig{o}s.',
    },
    { quem: 'trader', fala: 'São duas armas com história. A história eu cobro à parte.' },
  ],
  lojaVolta: [{ quem: 'trader', fala: 'Olhar é de graça. Respirar perto, também. Por enquanto.' }],
  lojaVazia: [
    {
      quem: 'trader',
      fala: 'Levou as duas. Fiz a conta três vezes: perdi dinheiro. Diga isso a alguém e eu nego.',
    },
  ],
  vendedoraCedo: [
    { quem: 'trader', fala: 'Sem lâmina, sem moedas, sem conversa. Volte quando for um cliente.' },
  ],

  portao: [
    { quem: 'heroi', fala: 'O portão da montanha está fechado. Preciso falar com a chefe dos caçadores.' },
  ],
  sul: [
    { quem: 'heroi', fala: 'Descer agora? Para onde? Não tem mais nada lá embaixo para mim. Ainda não.' },
  ],
  mina: [{ quem: 'heroi', fala: 'O chão está tremendo... São elas!' }],
  minaFim: [{ quem: 'heroi', fala: 'Acabou. As minhas mãos não param de tremer. ...A minha mão.' }],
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
