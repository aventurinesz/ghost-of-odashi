/*
 * A VOLTA À VILA NATAL, depois do ataque. Edite aqui as falas. {nome} vira o nome de quem foi escolhido.
 */
import type { SceneSpeech } from './villageScript';

/** uma frase para quem se olha de perto; não contam para a história seguir */
export const FALLEN_TALK = {
  hostess: [
    { quem: 'heroi', fala: 'A dona da casa de chá. Ela sabia o segredo de todo mundo.' },
    { quem: 'heroi', fala: 'Agora sou só eu que sei os dela.' },
  ],
  farmer: [
    { quem: 'heroi', fala: 'O senhor avisou. Os sapos estavam calados.' },
    { quem: 'heroi', fala: 'E eu ri.' },
  ],
  couple: [
    { quem: 'heroi', fala: 'O carpinteiro e a tecelã. De mãos dadas.' },
    { quem: 'heroi', fala: 'A dona do chá tinha razão sobre eles.' },
  ],
  merchant: [
    {
      quem: 'heroi',
      fala: 'O vendedor da feira. Ele cobrava caro por tudo, e deixava as crianças levarem doce de graça.',
    },
  ],
} satisfies Record<string, SceneSpeech[]>;

export const RUINS_TALK = {
  chegada: [
    { quem: 'heroi', fala: 'Ainda cheira a fumaça.' },
    {
      quem: 'heroi',
      fala: 'O chão está doente. Vermelho por dentro. Como se alguma coisa ainda respirasse aqui.',
    },
    { quem: 'heroi', fala: 'Mãe? ...Mãe!' },
    { quem: 'heroi', fala: 'Nem os pássaros respondem.' },
  ],
  casa: [
    { quem: 'heroi', fala: 'A nossa porta. Eu saí por aqui e prometi que voltava.' },
    { quem: 'heroi', fala: 'O fogão dela. A panela ainda está no lugar. Ela ia fazer arroz.' },
    { quem: 'heroi', fala: 'Mas não tem nada dela. Nem um pente, nem um pedaço de quimono. Nada.' },
    { quem: 'heroi', fala: 'O fogo não leva só as coisas de uma pessoa e deixa a panela.' },
  ],
  anciao: [
    { quem: 'heroi', fala: 'Ancião...' },
    { quem: 'heroi', fala: 'O cajado quebrou no meio. Todas as marcas estão na frente. Nenhuma nas costas.' },
    { quem: 'heroi', fala: 'O senhor me contou que correu uma vez. Desta vez, não correu.' },
    { quem: 'heroi', fala: 'Costas retas. Eu lembro. Pode descansar agora.' },
  ],
  bosque: [
    { quem: 'heroi', fala: 'Foi por aqui que ela me carregou. E foi por aqui que ela voltou para o fogo.' },
    { quem: 'heroi', fala: 'Procurei pegadas, sangue, um pedaço de pano. Qualquer coisa.' },
    { quem: 'heroi', fala: 'Não tem nada. É como se ela nunca tivesse passado.' },
  ],
  /** depois de olhar os três lugares */
  fim: [
    { quem: 'heroi', fala: 'Eu olhei cada rosto. Eu conheço todos.' },
    { quem: 'heroi', fala: 'Só falta ela.' },
    { quem: 'heroi', fala: 'Se ela morreu, onde está? Se ela fugiu, por que não deixou nem um sinal?' },
    { quem: 'heroi', fala: 'Cheguei tarde para salvar qualquer coisa. Não sobrou nada aqui.' },
    { quem: 'heroi', fala: '...Só uma pergunta. E alguém vai ter que me responder.' },
  ],
  /** se tentar sair a pé */
  volta: [{ quem: 'heroi', fala: 'Eu já fugi por esta estrada uma vez. Desta vez, não.' }],
} satisfies Record<string, SceneSpeech[]>;

export const RUINS_LABEL = {
  casa: 'Entrar no que sobrou de casa',
  anciao: 'Ajoelhar ao lado do Ancião',
  bosque: 'Procurar pegadas no caminho do bosque',
} as const;
/** no lugar do nome da vila dos ferreiros, na primeira vez em que se escolhe para onde voltar */
export const BACK_TO_MINE = { name: 'Mina de Carvão', about: 'De volta à frente da mina, na mesma noite.' };
export const ONLY_HOME = 'Agora não. O braço só puxa para casa.';
export const NOT_NOW = 'Agora não.';
