/*
 * A CASINHA AO PÉ DA MONTANHA. Edite aqui as falas.
 * quem: 'heroi' ou 'senhora'. {meu jovem} vira "meu rapaz" ou "minha menina" e {Obrigado}, "Obrigado" ou
 * "Obrigada", conforme quem foi escolhido.
 */
import type { SceneSpeech } from './villageScript';

export const HERMIT_NAME = 'Velha senhora';

/** aparece na tela escura entre o bosque e a montanha */
export const HOURS_LATER = 'Algumas horas depois...';

/** pensamentos no caminho: [altura do mapa em que aparecem, frase] */
export const WEARY: [number, string][] = [
  [885, 'Que fome... E que sede...'],
  [745, 'Melhor deixar este braço coberto. A luz pode assustar alguém.'],
  [585, 'Uma casinha... Tem fumaça saindo dela! Tem alguém ali!'],
];

export const HERMIT_TALK = {
  /** batendo na porta */
  bater: [{ quem: 'heroi', fala: 'Por favor... Tem alguém aí?' }],
  dentro: [{ quem: 'senhora', fala: 'Se for para vender, não quero! Se for para rezar, já rezei!' }],
  /** a porta se abre */
  porta: [
    { quem: 'senhora', fala: 'Hm. Você está horrível, {meu jovem}.' },
    { quem: 'heroi', fala: 'Por favor... Eu andei a noite toda. Não comi nem bebi nada...' },
  ],
  /** as pernas falham */
  queda: [
    { quem: 'senhora', fala: 'Não caia na minha soleira, que eu acabei de varrer! Se apoie em mim.' },
    { quem: 'senhora', fala: 'Pronto, pronto. Eu reclamo, mas eu seguro. Venha para perto do fogo.' },
  ],
  agua: [{ quem: 'senhora', fala: 'Água. Goles pequenos. Se vomitar no meu chão, você limpa.' }],
  sopa: [
    { quem: 'heroi', fala: 'Tem duas tigelas na mesa. A senhora estava esperando alguém?' },
    { quem: 'senhora', fala: 'Eu sempre ponho duas. Coma. É de nabo com cogumelos da montanha.' },
    { quem: 'heroi', fala: '...A senhora prova primeiro?' },
    { quem: 'senhora', fala: 'Ha! Desconfiad{o}. Gostei. Olhe: hmm. Viu? Viva. Agora coma.' },
  ],
  elogio: [
    { quem: 'heroi', fala: 'Está muito boa.' },
    {
      quem: 'senhora',
      fala: 'Eu sei que está. O meu filho foi embora por causa dela. Queria pôr macarrão. Macarrão!',
    },
  ],
  /** o pano escorrega e a luz aparece */
  susto: [
    { quem: 'senhora', fala: 'Que diabo é isso no seu braço?' },
    { quem: 'heroi', fala: 'Não grita! Eu vou embora, eu não vou machucar a senhora!' },
    {
      quem: 'senhora',
      fala: 'Quem está gritando é você. Já enterrei marido, três cachorros e um telhado. Sente-se.',
    },
  ],
  /** ela segura a mão de luz */
  toque: [
    { quem: 'senhora', fala: 'É quente. É como segurar a mão de alguém. Fazia tempo. ...Dói?' },
    { quem: 'heroi', fala: 'O braço, não.' },
    { quem: 'senhora', fala: 'Hm. E o que é que dói?' },
    {
      quem: 'heroi',
      fala: 'Queimaram a minha vila. A minha mãe me carregou até o bosque e voltou para lá. E eu deixei.',
    },
    { quem: 'senhora', fala: 'Deixou nada. Mãe não pede licença. Eu sei, eu sou uma.' },
    { quem: 'heroi', fala: 'Depois a Matsumai me curou, e sobrou isto. A senhora acredita em mim?' },
    { quem: 'senhora', fala: 'Acredito em quem come com fome. Mentiroso come devagar.' },
  ],
  /** ela apanha o pano do chão */
  pano: [
    { quem: 'heroi', fala: 'Esse pano é do quimono da minha mãe. É só o que eu tenho dela.' },
    {
      quem: 'senhora',
      fala: 'Então não use para esconder nada. Guarde junto do peito, que é lugar de coisa importante.',
    },
  ],
  caminho: [
    { quem: 'heroi', fala: 'Me mandaram ir até a vila dos ferreiros. A senhora acha que eu devo?' },
    {
      quem: 'senhora',
      fala: 'Os degraus começam ao lado da minha casa. Mas termine a sopa. Ninguém decide bem com fome.',
    },
  ],
  /** do lado de fora, já de dia */
  despedida: [
    { quem: 'heroi', fala: '{Obrigado}. Eu não tenho como pagar.' },
    {
      quem: 'senhora',
      fala: 'Tem. Volte e me conte o fim dessa história. O último que prometeu voltar não voltou.',
    },
    { quem: 'heroi', fala: 'Eu volto. ...Vou tentar.' },
  ],
  /** se quem joga falar com ela outra vez */
  depois: [
    { quem: 'senhora', fala: 'Os degraus são ali, à direita. Vai criar raiz na minha porta, {meu jovem}?' },
  ],
  /** se tentar voltar para o bosque: com fome e já alimentado */
  fraco: [{ quem: 'heroi', fala: 'Não... Eu não aguento andar tudo de volta. Preciso achar ajuda.' }],
  volta: [{ quem: 'heroi', fala: 'A vila dos ferreiros fica lá em cima. Não posso voltar agora.' }],
} satisfies Record<string, SceneSpeech[]>;
