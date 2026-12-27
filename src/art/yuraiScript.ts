/*
 * O CHAMADO DE MATSUMAI: a noite depois da primeira caçada, a luz que leva até a mina e a conversa com a
 * deusa sobre os Yurais. Edite aqui as falas. {nome} vira o nome de quem foi escolhido.
 */
import type { SceneSpeech } from './villageScript';

/** a voz na escuridão, embaixo da tela, enquanto quem joga dorme */
export const WHISPERS = ['— {nome}...', '— Acorde, {nome}...'];
export const MIDNIGHT = 'No meio da noite...';
/** pensamentos no caminho até a mina */
export const ASLEEP = 'Os javalis estão dormindo. Melhor não fazer barulho.';
export const LEADING = 'A luz está me esperando...';
/** depois da primeira viagem, como abrir outro */
export const HOW_TO = 'Portal: aperte T ou toque no botão do portal';

export const YURAI_TALK = {
  /** acordado, ainda dentro de casa */
  acordar: [
    { quem: 'heroi', fala: 'Quem está aí? ...Eu estou armad{o}.' },
    { quem: 'heroi', fala: 'Uma luz azul. É da mesma cor do meu braço.' },
    {
      quem: 'heroi',
      fala: 'Ela quer que eu vá atrás dela. Da última vez que eu segui uma luz, perdi tudo. ...Vamos.',
    },
  ],
  /** no pátio da mina */
  encontro: [
    {
      quem: 'heroi',
      fala: 'Parou aqui, na mina. Se isso for uma armadilha, eu corto primeiro e pergunto depois.',
    },
    { quem: 'voz', fala: 'Você veio com a mão na arma. Fez bem.' },
  ],
  feliz: [
    { quem: 'heroi', fala: 'Matsumai. Você sumiu no meio da minha pergunta.' },
    { quem: 'deusa', fala: 'Eu sei. Perdoe também a hora. Eu não durmo, e esqueço que vocês precisam.' },
    { quem: 'heroi', fala: 'Você não dorme nunca?' },
    { quem: 'deusa', fala: 'Alguém precisa ficar com os olhos na esfera. É para isso que eu existo.' },
    { quem: 'heroi', fala: 'Eu perguntei da minha mãe, e você não respondeu.' },
    { quem: 'deusa', fala: 'Eu não sei onde ela está, {nome}. Eu devia ter dito isso naquela noite.' },
    { quem: 'heroi', fala: 'Devia. ...E aquelas coisas vermelhas? O que elas são?' },
  ],
  yurais: [
    { quem: 'deusa', fala: 'Chamam-se Yurais. São espíritos malignos.' },
    { quem: 'heroi', fala: 'A história diz que você prendeu todos os males. Então a história mente.' },
    {
      quem: 'deusa',
      fala: 'Prendi os que eu aguentei carregar. Os Yurais são os que ainda faltam. A falha é minha.',
    },
    { quem: 'heroi', fala: 'Eu não disse isso.' },
    { quem: 'deusa', fala: 'Mas eu digo. Todas as noites.' },
  ],
  poder: [
    { quem: 'deusa', fala: 'Eu tenho observado você. O seu braço já não brilha sem querer.' },
    { quem: 'heroi', fala: 'Você anda me vigiando?' },
    {
      quem: 'deusa',
      fala: 'Cuidando. Não sei fazer outra coisa. Hoje quero ensinar algo novo. Me dê a sua mão.',
    },
    { quem: 'heroi', fala: '...Vai doer?' },
    { quem: 'deusa', fala: 'Em você, não.' },
  ],
  /** depois que a energia corre para o braço */
  portal: [
    { quem: 'heroi', fala: 'O braço está puxando... Eu conheço esse caminho. É a minha casa.' },
    { quem: 'deusa', fala: 'A luz vai primeiro para onde o coração mais quer voltar.' },
    { quem: 'deusa', fala: 'Ela também conhece o pé da montanha, esta vila e a cidade do grande shogunato.' },
    { quem: 'deusa', fala: 'Pense no lugar e estenda o braço. Ele vai abrir um portal. É só atravessar.' },
  ],
  cacador: [
    { quem: 'deusa', fala: 'Agora, um pedido. Me ajude a aprisionar os Yurais que faltam.' },
    {
      quem: 'heroi',
      fala: 'Por que eu? Você é uma deusa. Eu tenho um braço emprestado e medo de fechar os olhos.',
    },
    {
      quem: 'deusa',
      fala: 'Porque eu só apareço em espírito. As minhas mãos não alcançam mais ninguém. As suas, sim.',
    },
    { quem: 'heroi', fala: 'E o que você ganha com isso?' },
    { quem: 'deusa', fala: 'Nada. Eu carrego para que ninguém mais precise carregar. É o meu dever.' },
    { quem: 'heroi', fala: 'Isso não parece um dever. Parece um castigo.' },
    { quem: 'deusa', fala: '...Vamos falar de você.' },
    {
      quem: 'heroi',
      fala: 'Eu não vou fazer isso pelo mundo. Vou fazer para achar quem queimou a minha vila.',
    },
    {
      quem: 'deusa',
      fala: 'Já é um motivo. Muitos começaram com menos. A partir de hoje, você é caçador{a} de Yurais.',
    },
    { quem: 'deusa', fala: 'Cada um que você derrotar, a sua luz vai trazer até a esfera. Até mim.' },
    {
      quem: 'deusa',
      fala: 'Eles aparecem todas as noites na cidade do grande shogunato. Mas não é lá que você quer ir.',
    },
    { quem: 'heroi', fala: 'Não. Primeiro, eu vou para casa.' },
  ],
  adeus: [
    { quem: 'deusa', fala: 'Eu não posso ir com você até lá. E não sei o que você vai encontrar.' },
    { quem: 'heroi', fala: 'Eu prometi à minha mãe que voltava. Eu nunca disse quando.' },
    { quem: 'deusa', fala: 'Então vá, {nome}. Sempre que esta luz brilhar, eu vou estar por perto.' },
  ],
  /** se quem joga falar com ela antes de abrir o portal */
  espera: [
    {
      quem: 'deusa',
      fala: 'Pense na sua casa e estenda o braço. Eu fico aqui até você passar. Eu sempre fico.',
    },
  ],
  /** ao anoitecer, se tentar subir a montanha em vez de dormir */
  cansado: [{ quem: 'heroi', fala: 'A montanha pode esperar. Eu mal consigo ficar de pé.' }],
  /** se tentar sair da vila ou da montanha durante o chamado */
  chamado: [{ quem: 'heroi', fala: 'A luz foi para o outro lado. Eu preciso ir atrás dela.' }],
  /** de volta à casinha da velha senhora */
  senhora: [
    { quem: 'senhora', fala: 'Pelo buraco azul?! Porta existe para quê, {meu jovem}?' },
    { quem: 'heroi', fala: 'Desculpa. Eu prometi que voltava para contar.' },
    { quem: 'senhora', fala: '...Prometeu e voltou. Sente. Eu já tinha posto a sua tigela.' },
    {
      quem: 'heroi',
      fala: 'Fui até a minha vila. Achei todos, menos a minha mãe. Não ficou nem um fio de cabelo dela.',
    },
    { quem: 'senhora', fala: 'Hm. Então ninguém pode dizer que ela morreu. Nem você.' },
    { quem: 'heroi', fala: 'A senhora acha que ela está viva?' },
    {
      quem: 'senhora',
      fala: 'Acho que quem carrega um filho pelo meio do fogo não some assim. Coma. Depois procure.',
    },
  ],
  senhoraDepois: [{ quem: 'senhora', fala: 'Duas tigelas na mesa. Uma é sua. A outra não é da sua conta.' }],
  /** ao escolher a vila natal no primeiro portal */
  casa: [
    { quem: 'heroi', fala: 'Casa... Faz tempo que eu não digo essa palavra.' },
    {
      quem: 'heroi',
      fala: 'Eu vi queimar. Eu sei o que vou encontrar. Mas tem que ter sobrado alguma coisa para salvar.',
    },
    { quem: 'heroi', fala: 'Uma parede. Uma tigela. Qualquer coisa. ...Ela.' },
    { quem: 'heroi', fala: 'Mãe, se você ainda estiver lá, me espera só mais um pouco.' },
  ],
  /** de volta à frente da mina, na mesma noite */
  volta_mina: [
    { quem: 'heroi', fala: 'A mina... É a mesma noite. Parece que passou um ano.' },
    {
      quem: 'heroi',
      fala: 'Os Yurais aparecem na cidade do grande shogunato. É lá que eu vou começar a perguntar.',
    },
  ],
  /** depois de ajudar o cozinheiro na cidade: ele é o filho dela */
  senhoraFilho: [
    {
      quem: 'senhora',
      fala: 'Apareceu aqui um homem gritando, com três panelas nas costas. Pôs macarrão na minha sopa.',
    },
    { quem: 'heroi', fala: 'E como ficou?' },
    {
      quem: 'senhora',
      fala: 'Horrível. Comi quatro tigelas. ...A segunda tigela tem dono de novo. Não conte que eu chorei.',
    },
  ],
} satisfies Record<string, SceneSpeech[]>;

/** OS PORTAIS: para onde o braço de luz sabe ir */
export type Port = 'foot' | 'smiths' | 'city' | 'ruins';
export const PORTS: Record<Port, { name: string; about: string }> = {
  foot: { name: 'Pé da Montanha', about: 'A casinha da velha senhora, onde sempre há sopa no fogo.' },
  smiths: { name: 'Vila dos Ferreiros', about: 'A sua casa, no alto das montanhas.' },
  city: { name: 'Cidade do Grande Shogunato', about: 'A maior cidade de todas, aos pés do castelo.' },
  ruins: { name: 'Vila Natal', about: 'A sua casa. O que tiver sobrado dela.' },
};
