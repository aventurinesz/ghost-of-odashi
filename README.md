# Ghost Of Odashi

**[Jogar agora](https://aventurinesz.github.io/ghost-of-odashi/)**

Jogo de navegador feito com **Phaser 4**, **React**, **TypeScript** e **Vite**.

## Rodar

Precisa do Node.js 22 ou mais novo.

```bash
npm install
npm run dev      # abre em http://localhost:5173
npm run build    # confere os tipos e gera a pasta dist
```

## Onde fica cada coisa

| Pasta | O que tem |
| --- | --- |
| `src/art/script.ts` | Textos e tempos da narração |
| `src/art/film.ts` | As seis partes da cutscene |
| `src/art/title.ts` | Portão da pétala e tela de entrada |
| `src/art/homeScript.ts` | Nomes, descrições e falas do despertar |
| `src/art/villageScript.ts` | Nomes e falas dos moradores que conversam |
| `src/art/riceScript.ts` | Missão do arroz: falas e desenho das duas plantações |
| `src/game/blows.ts` | Tempo, alcance, dano e bônus de cada golpe |
| `src/game/posts.ts` | Troncos de treino, com o número do dano |
| `src/game/hens.ts` | As galinhas da vila, a paciência delas e o ataque |
| `src/ui/Goal.tsx` | O objetivo na tela; os textos ficam em `src/art/goals.ts` |
| `src/art/goddessScript.ts` | A história de Matsumai, contada pela mãe à noite |
| `src/art/attackScript.ts` | O ataque à vila e a despedida no bosque: todas as falas |
| `src/art/spiritScript.ts` | O encontro com Matsumai no bosque: todas as falas |
| `src/art/hermitScript.ts` | A casinha ao pé da montanha: todas as falas com a velha senhora |
| `src/game/siege.ts` | O ataque, passo a passo: a luta, o golpe e o resgate |
| `src/game/horde.ts` | As criaturas vermelhas: vida, velocidade e dano de cada uma |
| `src/game/stage.ts` | Cenas dirigidas: esperar, falar e passar adiante |
| `src/game/scenes/GroveScene.ts` | O bosque: a despedida da mãe, a fuga e o encontro com Matsumai |
| `src/game/scenes/FootScene.ts` | O pé da montanha: a chegada, a refeição e a conversa sobre o braço |
| `src/pixel/beasts.ts` | Desenho das criaturas |
| `src/pixel/ruin.ts`, `wrecks.ts` | Fogo, fumaça e o que o ataque destrói |
| `src/pixel/grove.ts` | Desenho do bosque |
| `src/pixel/foothill.ts` | Desenho do pé da montanha e da casinha |
| `src/pixel/hut.ts` | Desenho do interior da casinha |
| `src/pixel/matsumai.ts` | Desenho de Matsumai em espírito, da energia azul e dos clarões |
| `src/pixel/swoon.ts` | A visão turva de quem perde sangue |
| `src/art/trainingScript.ts` | Treino com o Ancião: falas, partes da aula e nomes dos atributos |
| `src/state/stats.ts` | Atributos: experiência, preço e ganho de cada nível |
| `src/ui/StatsPanel.tsx` | Tela de atributos |
| `src/state/vitals.ts` | Vida, estamina e quanto cada ação gasta |
| `src/pixel/portrait.ts` | Retratos detalhados de quem conversa |
| `src/pixel/people.ts` | Odashi, Atsu e a mãe, em pixel |
| `src/pixel/house.ts` | A casa vista de cima, móveis e colisões |
| `src/art/goals.ts` | Lembrete do que fazer em cada parte da história |
| `src/state/save.ts` | O jogo salvo, guardado no navegador |
| `src/game/warm.ts` | Pinta a casa e a vila aos poucos, antes da hora |
| `src/game/crowd.ts` | Quem está na vila, onde e fazendo o quê |
| `src/pixel/rice.ts` | Arroz maduro, pedras, lama e a sacola |
| `src/pixel/night.ts` | A noite na vila: cor do céu, demora do anoitecer e luzes |
| `src/pixel/village.ts` | A vila vista de cima, construções e colisões |
| `src/game/Player.ts` | Movimentos e golpes de quem joga, iguais na casa e na vila |
| `src/pixel/dream.ts` | Tela de escolha de personagem |
| `arte-guardada/` | Versão pintada da casa e dos personagens; o jogo não usa |
| `src/art/goddess.ts`, `orb.ts` | Desenho da divindade e da esfera |
| `src/art/world.ts`, `forest.ts`, `ground.ts` | Céu, montanhas, sakuras e chão |
| `src/game/` | Phaser: cenas, pétalas, poeira de luz e brilho |
| `src/audio/` | Instrumentos sintetizados, músicas e efeitos |
| `src/ui/` | React: menu, opções, legendas e controles |
| `src/state/` | Estado que o Phaser e o React compartilham |

Não há arquivos de imagem nem de som: tudo é desenhado e tocado pelo código.

## Criar uma cena nova

1. Faça uma classe em `src/game/scenes/` que estenda `StageScene` e implemente `paint(segundos)`.
2. Registre a classe na lista `scene` de `src/game/Director.ts`.
3. Para abri-la, use `this.scene.start('nome-da-cena')` e acrescente o modo em `src/state/game.ts`.
