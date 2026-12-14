# Arquitetura

O jogo roda inteiro no navegador, sem servidor próprio. A pessoa joga com vermelho contra a CPU, que é o computador jogando pelo lado azul. Só o placar é salvo no aparelho; a partida em andamento fica na memória da página.

## Como uma jogada acontece

1. A pessoa toca na seta acima de uma coluna no `GameBoard`.
2. O `useGame` só aceita a jogada se for a vez da pessoa e se a partida ainda não tiver terminado.
3. O `applyMove`, no domínio, solta a ficha na linha livre mais baixa da coluna e procura uma vitória ou um empate.
4. Se a partida não terminou, o `useGame` espera 450 milissegundos e pede a jogada da CPU. O `chooseCpuMove` escolhe a coluna, e o `applyMove` aplica a jogada dela do mesmo jeito que aplicou a da pessoa.
5. Quando alguém vence, o `useGame` soma um ponto no placar e salva o valor novo. O empate não soma ponto.

O `App.vue` recebe o estado já atualizado e mostra o tabuleiro, o placar e a mensagem de status. Ele não aplica regra nenhuma.

## Onde fica cada parte

- `src/domain/connectFour.ts` guarda as regras puras do jogo: o tabuleiro de 6 linhas por 7 colunas, a soltura da ficha, a procura de quatro em linha e o empate. Este arquivo não depende do Vue nem sabe as cores dos jogadores.
- `src/ai/chooseCpuMove.ts` escolhe a coluna da CPU com minimax e poda alfa-beta, com profundidade 6. A busca testa primeiro as colunas do meio, e a avaliação do tabuleiro premia quem tem três fichas na mesma janela e ocupa o centro.
- `src/composables/useGame.ts` liga as partes: guarda o estado da partida, agenda a jogada da CPU, reinicia a partida e zera o placar. O temporizador da CPU é cancelado se a pessoa reiniciar a partida antes de ele disparar.
- `src/storage/score.ts` lê e salva o placar no `localStorage`. Se o valor salvo estiver inválido ou o navegador não deixar usar o armazenamento, o jogo volta ao placar zerado e continua funcionando.
- `src/components/` mostra a tela. O `GameBoard` recebe o tabuleiro e avisa a coluna escolhida; o `ScoreBoard` mostra o placar e pede confirmação antes de zerar. A pasta `ui/` guarda os componentes visuais `Button`, `Badge` e `Card`; o `Button` e o `Badge` são feitos sobre o reka-ui.
- `src/App.vue` monta a tela inteira e decide os textos de status, como “Sua vez” e “A CPU está pensando…”.
- `src/main.ts` cria o aplicativo e registra o service worker somente na versão de produção. O `public/` guarda o manifesto do PWA e o service worker que guarda os arquivos para o jogo abrir offline depois da primeira visita.
- `tests/` testa cada parte de forma separada: as regras, a escolha da CPU, o `useGame`, o placar e os componentes.

As cores só aparecem na tela. No domínio, os jogadores são `human` e `cpu`; o vermelho da pessoa e o azul da CPU estão nos componentes.

## Publicação

A CI roda em todo push e pull request para a `main`, com typecheck e o título do PR, os commits e os arquivos Markdown conferidos por fluxos reutilizáveis do repositório `eu-joao/devops`. O GitHub Pages publica o `dist/` quando uma tag `v*` chega ou quando alguém dispara o fluxo na mão. O release-please, por sua vez, roda a cada push na `main` e atualiza a versão e o `CHANGELOG.md` pelo PR de release.

## Limitações

A partida em andamento não é salva: se a pessoa recarregar a página, o tabuleiro e o turno se perdem, e só o placar continua. O placar fica apenas no navegador em que a pessoa joga, então ele não acompanha a pessoa em outro aparelho e some se os dados do site forem limpos.
