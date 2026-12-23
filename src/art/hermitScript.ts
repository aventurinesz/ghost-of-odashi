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
  dentro: [{ quem: 'senhora', fala: 'Já vai, já vai! Quem bate tão cedo?' }],
  /** a porta se abre */
  porta: [
    { quem: 'senhora', fala: 'Minha nossa! Você mal para em pé, {meu jovem}!' },
    { quem: 'heroi', fala: 'Me ajuda... Eu andei a noite toda. Não comi nem bebi nada...' },
  ],
  /** as pernas falham */
  queda: [
    { quem: 'senhora', fala: 'Calma, calma! Se apoie em mim.' },
    { quem: 'senhora', fala: 'Ninguém passa fome na minha porta. Venha para perto do fogo.' },
  ],
  agua: [{ quem: 'senhora', fala: 'Primeiro, a água. Devagar, em goles pequenos.' }],
  sopa: [
    { quem: 'heroi', fala: '{Obrigado}... {Obrigado} mesmo.' },
    { quem: 'senhora', fala: 'Não me agradeça ainda. Prove a sopa. É de nabo com cogumelos da montanha.' },
  ],
  elogio: [
    { quem: 'heroi', fala: 'Está tão quente... É a melhor sopa que eu já tomei.' },
    { quem: 'senhora', fala: 'Ha! Isso é a fome falando. Me dê a tigela, eu coloco mais.' },
  ],
  /** o pano escorrega e a luz aparece */
  susto: [
    { quem: 'senhora', fala: '...!' },
    { quem: 'senhora', fala: 'Essa luz... O seu braço... Ele é feito de luz!' },
    { quem: 'heroi', fala: 'Não tenha medo, por favor! Eu não vou machucar a senhora!' },
    { quem: 'senhora', fala: 'Medo? Na minha idade? Não, {meu jovem}.' },
    { quem: 'senhora', fala: 'Eu só nunca vi nada igual em toda a minha vida. Posso olhar de perto?' },
    { quem: 'heroi', fala: 'Pode.' },
  ],
  /** ela segura a mão de luz */
  toque: [
    { quem: 'senhora', fala: 'É quente... É como segurar a mão de alguém.' },
    { quem: 'senhora', fala: 'Dói?' },
    { quem: 'heroi', fala: 'Não. Eu sinto tudo com ele. Às vezes até esqueço que perdi o outro.' },
    { quem: 'senhora', fala: 'E como foi que você perdeu?' },
    { quem: 'heroi', fala: 'Criaturas vermelhas atacaram a minha vila. Eu tentei lutar...' },
    {
      quem: 'heroi',
      fala: 'A minha mãe me salvou. Depois ela voltou para ajudar os outros. Eu não sei onde ela está.',
    },
    { quem: 'senhora', fala: 'Eu sinto muito, {meu jovem}...' },
    { quem: 'heroi', fala: 'Eu ia desmaiar no bosque. Foi aí que a Matsumai apareceu e me curou.' },
    { quem: 'senhora', fala: 'Matsumai? A deusa?! Eu ouvia essa história quando era criança!' },
    { quem: 'heroi', fala: 'A energia dela ficou dentro de mim e virou este braço. Nem ela sabe por quê.' },
    { quem: 'senhora', fala: 'Se nem uma deusa sabe, não vai ser esta velha que vai saber.' },
    { quem: 'senhora', fala: 'Mas de uma coisa eu sei: uma luz tão quente assim não pode ser coisa ruim.' },
  ],
  /** ela apanha o pano do chão */
  pano: [
    { quem: 'senhora', fala: 'Tome, o seu pano caiu.' },
    { quem: 'heroi', fala: 'É um pedaço do quimono da minha mãe.' },
    {
      quem: 'senhora',
      fala: 'Então guarde junto do peito. E não esconda mais esse braço. Não há vergonha nenhuma nele.',
    },
  ],
  caminho: [
    { quem: 'heroi', fala: 'A Matsumai me pediu para ir até a vila dos ferreiros. A senhora conhece?' },
    { quem: 'senhora', fala: 'Conheço. Fica lá em cima. Os degraus de pedra começam ao lado da minha casa.' },
    { quem: 'senhora', fala: 'Mas antes, termine a sopa. A montanha não vai sair do lugar.' },
  ],
  /** do lado de fora, já de dia */
  despedida: [
    { quem: 'heroi', fala: '{Obrigado} por tudo. A senhora salvou a minha vida.' },
    { quem: 'senhora', fala: 'Foi só uma tigela de sopa. Agora vá, e tome cuidado na subida.' },
    { quem: 'senhora', fala: 'E um dia volte aqui para me contar o resto dessa história.' },
    { quem: 'heroi', fala: 'Eu volto. Eu prometo.' },
  ],
  /** se quem joga falar com ela outra vez */
  depois: [{ quem: 'senhora', fala: 'Os degraus ficam ali, à direita da casa. Vá com calma, {meu jovem}.' }],
  /** se tentar voltar para o bosque: com fome e já alimentado */
  fraco: [{ quem: 'heroi', fala: 'Não... Eu não aguento andar tudo de volta. Preciso achar ajuda.' }],
  volta: [{ quem: 'heroi', fala: 'A vila dos ferreiros fica lá em cima. Não posso voltar agora.' }],
} satisfies Record<string, SceneSpeech[]>;
