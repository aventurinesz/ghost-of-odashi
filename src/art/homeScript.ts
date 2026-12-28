/* ROTEIRO DO DESPERTAR. Edite aqui os nomes, as descrições e as falas. */
export const HEROES = {
  odashi: {
    name: 'Odashi',
    about: 'Um menino de cabelos escuros, presos no alto por uma fita vermelha.',
    details: [
      ['Veste', 'quimono azul e faixa vermelha na cintura'],
      ['Jeito', 'inquieto, pergunta antes de pensar'],
      ['Gosta de', 'correr pela vila logo cedo'],
    ],
  },
  atsu: {
    name: 'Atsu',
    about: 'Uma menina de cabelos castanhos e longos, com uma trança no alto da cabeça.',
    details: [
      ['Veste', 'quimono vermelho florido e faixa dourada'],
      ['Jeito', 'atenta, repara no que os outros não veem'],
      ['Gosta de', 'colher flores na beira do rio'],
    ],
  },
} as const;

export const MOTHER_NAME = 'Mãe';
export const WAKE_NARRATION = 'Era a sua mãe quem contava a história da deusa misteriosa.';

/** Conversa ao acordar, na ordem. quem: 'mae' ou 'heroi'. {nome} vira o nome de quem foi escolhido. */
export const WAKE_TALK: { quem: 'mae' | 'heroi'; fala: string; atsu?: string }[] = [
  { quem: 'mae', fala: 'Bom dia, {nome}!' },
  {
    quem: 'heroi',
    fala: 'Mãe! Eu sonhei com a deusa da sua história!',
    atsu: 'Mãe, eu sonhei com a deusa da sua história.',
  },
  { quem: 'mae', fala: 'É mesmo? E do que você se lembra?' },
  {
    quem: 'heroi',
    fala: 'De um monte de sakura! E do cabelo dela, todo azul!',
    atsu: 'Das sakuras, que não acabavam mais. E o cabelo dela era azul até as pontas.',
  },
  { quem: 'heroi', fala: 'Mas o que era aquela esfera vermelha em volta dela?' },
  { quem: 'mae', fala: 'São trevas. É ali que ela prende os males do mundo.' },
  { quem: 'heroi', fala: 'E qual é o nome dela?' },
  { quem: 'mae', fala: 'Você acordou bem na hora em que eu ia dizer... Essa parte fica para mais tarde.' },
  { quem: 'mae', fala: 'Agora, de pé. Vou voltar para a cozinha.' },
];
