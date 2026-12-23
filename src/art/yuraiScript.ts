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
    { quem: 'heroi', fala: 'Hã...? Quem me chamou?' },
    { quem: 'heroi', fala: 'Essa luz azul... É da mesma cor do meu braço.' },
    { quem: 'heroi', fala: 'Ela está indo embora. Acho que quer que eu vá atrás dela.' },
  ],
  /** no pátio da mina */
  encontro: [
    { quem: 'heroi', fala: 'A luz parou aqui, na mina de carvão...' },
    { quem: 'voz', fala: 'Você veio. Eu sabia que você reconheceria esta luz.' },
  ],
  feliz: [
    { quem: 'heroi', fala: 'Matsumai! Era você!' },
    { quem: 'deusa', fala: 'Olá, {nome}. Desculpe por acordar você tão tarde.' },
    { quem: 'deusa', fala: 'Eu fico tão feliz de ver você vivendo nesta vila.' },
    { quem: 'deusa', fala: 'Você tem uma casa, um trabalho e pessoas que gostam de você.' },
    { quem: 'heroi', fala: 'Eles cuidaram de mim. Mas eu ainda penso naquela noite, na minha vila.' },
    { quem: 'heroi', fala: 'Matsumai... O que são aquelas criaturas vermelhas?' },
  ],
  yurais: [
    { quem: 'deusa', fala: 'Elas se chamam Yurais. São espíritos malignos.' },
    { quem: 'heroi', fala: 'Yurais... Mas você não prendeu todos os males do mundo naquela esfera?' },
    { quem: 'deusa', fala: 'Prendi muitos. Mas não todos. Os Yurais são os que ainda faltam.' },
    { quem: 'deusa', fala: 'Enquanto eles estiverem soltos, nenhuma vila vai estar segura.' },
  ],
  poder: [
    { quem: 'deusa', fala: 'Eu tenho observado você. O seu braço já não brilha sem querer.' },
    { quem: 'deusa', fala: 'Você aprendeu a controlar a luz, e a usar o poder que existe nela.' },
    { quem: 'heroi', fala: 'Eu treinei todos os dias.' },
    { quem: 'deusa', fala: 'Eu vi. Por isso, hoje eu vou ensinar uma coisa nova. Me dê a sua mão.' },
  ],
  /** depois que a energia corre para o braço */
  portal: [
    { quem: 'heroi', fala: 'O meu braço... Ele está puxando para longe. Para três lugares!' },
    { quem: 'deusa', fala: 'A luz conhece esses lugares. E agora ela pode levar você até eles.' },
    {
      quem: 'deusa',
      fala: 'O pé da montanha, a vila dos ferreiros e a cidade do grande shogunato.',
    },
    { quem: 'deusa', fala: 'Pense no lugar e estenda o braço. Ele vai abrir um portal. É só atravessar.' },
  ],
  cacador: [
    {
      quem: 'deusa',
      fala: 'Agora, um pedido. Eu só posso aparecer em espírito. Não consigo caçar os Yurais.',
    },
    { quem: 'deusa', fala: 'Mas você consegue. Me ajude a aprisionar os que ainda faltam.' },
    { quem: 'heroi', fala: 'Assim nenhuma outra vila vai passar pelo que a minha passou?' },
    { quem: 'deusa', fala: 'É o que eu mais desejo.' },
    { quem: 'heroi', fala: 'Então eu aceito.' },
    { quem: 'deusa', fala: 'A partir desta noite, {nome}, você é caçador{a} de Yurais.' },
    { quem: 'deusa', fala: 'Quando você derrotar um deles, a sua luz vai trazê-lo até a esfera.' },
    { quem: 'deusa', fala: 'Comece pela cidade do grande shogunato. Lá, eles aparecem todas as noites.' },
  ],
  adeus: [
    { quem: 'deusa', fala: 'Agora tente. Pense na vila, estenda o braço e abra o seu primeiro portal.' },
    { quem: 'heroi', fala: 'Eu vou ver você de novo?' },
    { quem: 'deusa', fala: 'Sempre que esta luz brilhar, eu vou estar por perto.' },
  ],
  /** se quem joga falar com ela antes de abrir o portal */
  espera: [{ quem: 'deusa', fala: 'Não tenha medo. Estenda o braço e deixe a luz abrir o caminho.' }],
  /** ao anoitecer, se tentar subir a montanha em vez de dormir */
  cansado: [{ quem: 'heroi', fala: 'A montanha pode esperar. Eu preciso dormir.' }],
  /** se tentar sair da vila ou da montanha durante o chamado */
  chamado: [{ quem: 'heroi', fala: 'A luz foi para o outro lado. Eu preciso ir atrás dela.' }],
  /** ao sair do primeiro portal */
  chegada: [
    { quem: 'heroi', fala: 'Eu atravessei... Eu estou na vila! Fui eu que abri aquele portal!' },
    { quem: 'heroi', fala: 'Agora, a cidade do grande shogunato. É só estender o braço outra vez.' },
  ],
  /** de volta à casinha da velha senhora */
  senhora: [
    { quem: 'senhora', fala: 'Ora, ora! Você voltou, {meu jovem}! E parece bem mais forte!' },
    { quem: 'heroi', fala: 'Eu prometi que ia contar o resto da história.' },
    { quem: 'heroi', fala: 'Agora eu sou caçador{a}. E a Matsumai me ensinou a abrir portais.' },
    { quem: 'senhora', fala: 'Então era você saindo daquele buraco azul no meio do ar!' },
    { quem: 'senhora', fala: 'Quase joguei a panela em você. E a sopa estava dentro!' },
    { quem: 'senhora', fala: 'A sua mãe ficaria orgulhosa de você. Volte sempre que quiser sopa.' },
  ],
  senhoraDepois: [
    { quem: 'senhora', fala: 'A panela está sempre no fogo, {meu jovem}. É só abrir o seu portal!' },
  ],
} satisfies Record<string, SceneSpeech[]>;

/** OS PORTAIS: para onde o braço de luz sabe ir */
export type Port = 'foot' | 'smiths' | 'city';
export const PORTS: Record<Port, { name: string; about: string }> = {
  foot: { name: 'Pé da Montanha', about: 'A casinha da velha senhora, onde sempre há sopa no fogo.' },
  smiths: { name: 'Vila dos Ferreiros', about: 'A sua casa, no alto das montanhas.' },
  city: { name: 'Cidade do Grande Shogunato', about: 'A maior cidade de todas, aos pés do castelo.' },
};
