# Arquitetura

O jogo é executado integralmente no navegador, sem servidor próprio. A pessoa joga com vermelho contra a CPU, que é o computador no papel do lado azul. Apenas o placar é armazenado no navegador; a partida em andamento permanece somente na memória da página.

## Como uma jogada acontece

O diagrama seguinte resume o fluxo. Os passos abaixo detalham cada etapa.

```mermaid
flowchart TD
    A["A pessoa seleciona uma coluna no GameBoard"] --> B{"É a vez da pessoa?"}
    B -- "Não" --> R["A jogada é recusada"]
    B -- "Sim" --> C["applyMove aplica a jogada no domínio"]
    C --> D{"A partida terminou?"}
    D -- "Sim" --> E["Se houver vencedor, o placar é atualizado e salvo"]
    D -- "Não" --> F["Após 450 ms, a CPU escolhe uma coluna"]
    F --> G["applyMove aplica a jogada da CPU"]
    G --> H{"A partida terminou?"}
    H -- "Sim" --> E
    H -- "Não" --> I["O App exibe o próximo turno"]
    E --> I
```

1. A pessoa seleciona a seta acima de uma coluna no `GameBoard`.
2. O `useGame` aceita a jogada apenas se for a vez da pessoa e se a partida ainda não tiver terminado.
3. O `applyMove`, no domínio, solta a ficha na linha livre mais baixa da coluna e procura uma vitória ou um empate.
4. Se a partida não tiver terminado, o `useGame` aguarda 450 milissegundos e solicita a jogada da CPU. O `chooseCpuMove` escolhe a coluna, e o `applyMove` aplica a jogada dela da mesma forma que aplicou a da pessoa.
5. Quando alguém vence, o `useGame` soma um ponto no placar e salva o valor novo. O empate não soma ponto.

O `App.vue` recebe o estado já atualizado e apresenta o tabuleiro, o placar e a mensagem de status. Ele não aplica nenhuma regra.

## Onde fica cada parte

- `src/domain/connectFour.ts` reúne as regras puras do jogo: o tabuleiro de 6 linhas por 7 colunas, a soltura da ficha, a busca por quatro fichas em linha e o empate. Este arquivo não depende do Vue nem contém as cores dos jogadores.
- `src/ai/chooseCpuMove.ts` seleciona a coluna da CPU com minimax e poda alfa-beta, com profundidade 6. A busca considera primeiro as colunas centrais, e a avaliação do tabuleiro atribui maior valor às configurações com três fichas de um jogador na mesma janela e à ocupação da coluna central.
- `src/composables/useGame.ts` integra as partes: mantém o estado da partida, agenda a jogada da CPU, reinicia a partida e zera o placar. O temporizador da CPU é cancelado se a pessoa reiniciar a partida antes do disparo.
- `src/storage/score.ts` lê e salva o placar no `localStorage`. Se o valor armazenado estiver inválido ou o navegador não permitir o uso do armazenamento, a leitura retorna ao placar inicial e o jogo continua em funcionamento.
- `src/components/` apresenta a tela. O `GameBoard` recebe o tabuleiro e comunica a coluna selecionada; o `ScoreBoard` apresenta o placar e solicita confirmação antes de zerá-lo. A pasta `ui/` reúne os componentes visuais `Button`, `Badge` e `Card`; o `Button` e o `Badge` são construídos sobre o reka-ui.
- `src/App.vue` monta a tela completa e define os textos de status, como “Sua vez” e “A CPU está pensando…”.
- `src/main.ts` cria o aplicativo e registra o service worker somente na versão de produção. A pasta `public/` contém o manifesto do PWA e o service worker responsável por armazenar os arquivos que permitem abrir o jogo offline após a primeira visita.
- `tests/` abrange cada parte de forma isolada: as regras, a seleção da CPU, o `useGame`, o placar e os componentes.

As cores aparecem somente na apresentação. No domínio, os jogadores são `human` e `cpu`; o vermelho da pessoa e o azul da CPU estão definidos nos componentes.

## Publicação

A CI é executada em cada push e em cada pull request destinado à `main`. O typecheck, o título do PR, os commits e os arquivos Markdown são verificados por fluxos reutilizáveis do repositório `eu-joao/devops`. O GitHub Pages publica o `dist/` quando uma tag `v*` é enviada ou quando o fluxo é acionado manualmente. O release-please é executado a cada push na `main` e atualiza a versão e o `CHANGELOG.md` por meio do PR de release.

## Limitações

A partida em andamento não é salva. Se a página for recarregada, o tabuleiro e o turno são perdidos, e apenas o placar permanece. O placar fica restrito ao navegador em que a pessoa joga; portanto, ele não é compartilhado entre navegadores ou dispositivos e é removido quando os dados do site são limpos.
