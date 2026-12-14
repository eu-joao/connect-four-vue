# Planejamento e tarefas — Connect Four mobile

O app mobile precisa funcionar no Android e no iPhone até 14/12/2026, com uma pessoa jogando contra a CPU.

## Contexto e resultado esperado

O repositório `connect-four-vue` implementa o Lig 4 em Vue. A entrega será um PWA instalável nos dois sistemas, porque não há Mac disponível para compilar um app iOS nativo. Se sobrar tempo, o mesmo código será empacotado como APK Android com Capacitor.

Ao final, uma pessoa deve conseguir:

- instalar o app pelo navegador no Android e no iPhone;
- jogar uma partida completa contra a CPU;
- ver o vencedor ou o empate;
- manter o placar depois de fechar o app;
- jogar novamente sem perder o placar;
- usar o app offline depois da primeira carga.

## Análise do enunciado

O texto do projeto pede uma implementação para Android e/ou iOS, com o humano jogando contra a CPU. O humano usa vermelho e começa; a CPU usa azul. O app deve reconhecer o fim da partida, indicar o vencedor e manter o placar de vitórias.

O enunciado não pede multiplayer online, contas, ranking permanente, temas, sons ou publicação nas lojas. Esses itens ficam fora do escopo para proteger o prazo.

A restrição ao React Native não se aplica: o projeto usa Vue. A entrega em PWA atende Android e iPhone sem build nativo. O APK Android com Capacitor é uma melhoria opcional, não um requisito para a nota.

## Decisões fechadas

| Tema      | Decisão                                                    |
| --------- | ---------------------------------------------------------- |
| Interface | Vue 3 com Vite e TypeScript.                               |
| Estado    | Composables do Vue, sem servidor.                          |
| Entrega   | PWA instalável no Android e no iPhone.                     |
| iOS       | Safari com Adicionar à Tela de Início; sem IPA nativo.     |
| Android   | PWA primeiro; APK com Capacitor só se sobrar tempo.        |
| Cores     | Humano vermelho; CPU azul.                                 |
| Início    | Humano começa todas as partidas.                           |
| CPU       | Minimax com poda alfa-beta, um nível desafiador.           |
| Placar    | Salvo no aparelho com `localStorage` e botão para zerar.   |
| Revanche  | Reinicia o tabuleiro e mantém o placar.                    |
| Visual    | Limpo e responsivo, em português.                          |
| Testes    | Regras, CPU, armazenamento, componentes e fluxo principal. |

## Contrato de regras

As duas tasklists usam os mesmos casos de regra. O motor do projeto React deve passar pelos mesmos testes. A linha 0 é o topo do tabuleiro; a ficha ocupa a maior linha vazia da coluna escolhida.

| Caso | Regra                                                                     |
| ---- | ------------------------------------------------------------------------- |
| R1   | O tabuleiro começa vazio, com 7 colunas e 6 linhas.                       |
| R2   | Uma ficha solta na coluna vazia ocupa a linha de baixo.                   |
| R3   | Outra ficha na mesma coluna ocupa a linha livre acima.                    |
| R4   | Jogada em coluna cheia é recusada.                                        |
| R5   | Quatro fichas iguais na horizontal vencem.                                |
| R6   | Quatro fichas iguais na vertical vencem.                                  |
| R7   | Quatro fichas iguais na diagonal sobem da esquerda para a direita.        |
| R8   | Quatro fichas iguais na diagonal sobem da direita para a esquerda.        |
| R9   | Três fichas alinhadas não vencem.                                         |
| R10  | Tabuleiro cheio sem vencedor termina em empate.                           |
| R11  | Vitória na última jogada vale mais que empate.                            |
| R12  | Jogadas alternam entre vermelho e azul, e só o jogador da vez pode jogar. |

## Arquitetura

```mermaid
flowchart TD
    P[PWA em Vue] --> E[Motor de regras]
    E --> C[CPU com minimax]
    P --> L[Placar em localStorage]
    P --> W[Service worker e cache offline]
```

Não há backend. Toda a partida acontece no aparelho. O motor de regras fica separado da interface para poder ser testado sem navegador.

Estrutura sugerida:

```text
src/domain/        tabuleiro e regras
src/ai/            escolha de jogada da CPU
src/composables/   estado da partida
src/components/    tabuleiro, placar e resultado
src/storage/       leitura e gravação do placar
public/icons/      ícones do PWA
tests/             testes com Vitest
e2e/               testes com Playwright
```

## Prioridades e hierarquia de issues

As prioridades usam os labels existentes no repositório:

- `P1`: importante e urgente; fazer agora.
- `P2`: importante, mas não urgente; planejar.
- `P3`: urgente, mas não importante; delegar.
- `P4`: nem importante nem urgente; reconsiderar ou eliminar.

Não há calendário fixo. A ordem de execução segue as fases e as prioridades.

Cada fase vira uma issue pai. Cada tarefa vira uma subissue da fase. A fase só fecha quando as subissues `P1` estiverem concluídas; as `P2` e `P3` podem ficar para depois.

| Issue pai                      | Subissues       |
| ------------------------------ | --------------- |
| Fase 0 — Fundação              | MOB-01 e MOB-02 |
| Fase 1 — Motor e CPU           | MOB-03 e MOB-04 |
| Fase 2 — Partida e interface   | MOB-05 a MOB-09 |
| Fase 3 — PWA e entrega         | MOB-10 a MOB-12 |
| Fase 4 — Testes e documentação | MOB-13 a MOB-19 |

As issues pai são de acompanhamento. O trabalho executável fica nas subissues, que recebem a prioridade e os labels de tipo aplicáveis.

## Tarefas

### Fase 0 — Fundação

- [x] **MOB-01 — Criar a base Vue com Vite e TypeScript** `P1`
  - Entrega: projeto Vue com Vite, TypeScript estrito, ESLint, Prettier e scripts de desenvolvimento.
  - Aceite: `npm run dev` abre a página inicial; `npm run lint` e `npm run typecheck` passam.
  - Depende: nada.

- [x] **MOB-02 — Configurar testes automatizados** `P1`
  - Entrega: Vitest configurado para regras, CPU, armazenamento e componentes.
  - Aceite: `npm test` executa e passa com um teste de exemplo.
  - Depende: MOB-01.

### Fase 1 — Motor e CPU

- [x] **MOB-03 — Implementar o motor de regras** `P1` `enhancement`
  - Entrega: funções para criar tabuleiro, soltar ficha, listar jogadas válidas, detectar vitória e detectar empate.
  - Aceite: os casos R1 a R12 passam em testes unitários, incluindo vitória nas quatro direções e vitória na última jogada.
  - Depende: MOB-02.

- [x] **MOB-04 — Implementar a CPU com minimax** `P1` `enhancement`
  - Entrega: escolha de jogada com minimax, poda alfa-beta, prioridade para vitória imediata e bloqueio de vitória do humano.
  - Aceite: a CPU vence quando pode, bloqueia quando necessário, nunca escolhe coluna cheia e responde em menos de um segundo em um celular comum.
  - Depende: MOB-03.

### Fase 2 — Partida e interface

- [x] **MOB-05 — Criar o estado da partida** `P1` `enhancement`
  - Entrega: composable com tabuleiro, jogador da vez, estado da partida, vencedor, linha vencedora e espera da CPU.
  - Aceite: jogada humana válida atualiza o tabuleiro; a CPU joga depois de um pequeno atraso; a interface não aceita jogada durante a vez da CPU.
  - Depende: MOB-04.

- [x] **MOB-06 — Construir o tabuleiro e o indicador de turno** `P1` `enhancement`
  - Entrega: tabuleiro 7x6 responsivo, fichas vermelhas e azuis, seleção de coluna e indicador de turno.
  - Aceite: clicar ou tocar em uma coluna solta a ficha na posição correta; o tabuleiro funciona em telas pequenas e em modo retrato.
  - Estado atual: o PR #47 corrigiu a cor das fichas jogadas e o PR #51 corrigiu o corte lateral do tabuleiro em telas de 320px e 360px.
  - Depende: MOB-05.

- [x] **MOB-07 — Mostrar vitória, empate e linha vencedora** `P1` `enhancement`
  - Entrega: destaque das quatro fichas vencedoras, aviso de vitória do humano, vitória da CPU ou empate.
  - Aceite: o resultado correto aparece ao fim da partida; a vitória na última jogada não é tratada como empate.
  - Depende: MOB-06.

- [x] **MOB-08 — Salvar e zerar o placar** `P1` `enhancement`
  - Entrega: placar de vitórias do humano e da CPU salvo no aparelho, com botão para zerar.
  - Aceite: o placar sobrevive a fechar e abrir o app; o empate não incrementa; o botão de zerar pede confirmação.
  - Depende: MOB-07.

- [x] **MOB-09 — Implementar a revanche** `P1` `enhancement`
  - Entrega: botão para jogar novamente, reinício do tabuleiro e manutenção do placar.
  - Aceite: a revanche limpa o tabuleiro, mantém o placar e devolve a vez ao humano com a cor vermelha.
  - Depende: MOB-08.

### Fase 3 — PWA e entrega

- [ ] **MOB-10 — Configurar o PWA** `P1` `enhancement`
  - Entrega: manifest, ícones de 192 e 512 px, ícone para iPhone, cor de tema, modo standalone e service worker.
  - Aceite: o navegador reconhece o app como instalável; o manifest não tem erros; os ícones aparecem na tela de início.
  - Estado atual: manifest, ícones e service worker foram entregues nos PRs #40 e #44 e estão publicados. Falta validar a instalação no navegador e no aparelho, o que está no MOB-12.
  - Depende: MOB-09.

- [x] **MOB-11 — Publicar o PWA no GitHub Pages** `P1`
  - Entrega: workflow de publicação e configuração do caminho base do Vite para o repositório.
  - Aceite: a URL publicada abre no Android e no iPhone; os arquivos e ícones carregam sem erro 404.
  - Depende: MOB-10.

- [ ] **MOB-12 — Validar instalação e uso offline** `P1`
  - Entrega: teste manual de instalação no Android e no iPhone, com uma partida depois de desligar a rede.
  - Aceite: o app abre pelo ícone instalado; uma partida funciona offline; o placar continua salvo.
  - Depende: MOB-11.

### Fase 4 — Testes e documentação

- [ ] **MOB-13 — Escrever testes dos componentes principais** `P2`
  - Entrega: testes do tabuleiro, do placar e do aviso de resultado com Vue Test Utils.
  - Aceite: os testes cobrem jogada válida, coluna cheia, vez da CPU, vitória, empate e revanche.
  - Estado atual: o PR #42 adicionou testes de `GameBoard`, `ScoreBoard`, `App` e do composable `useGame`, cobrindo jogada válida, coluna cheia, vez da CPU, vitória, placar e revanche. Falta o teste de empate em nível de componente e a decisão da equipe sobre esse caso.
  - Depende: MOB-09.

- [ ] **MOB-14 — Criar o teste de ponta a ponta** `P2`
  - Entrega: teste Playwright com tela de celular, carregando o app, jogando e reiniciando a partida.
  - Aceite: o teste roda em um comando e cobre o fluxo principal sem intervenção manual.
  - Depende: MOB-12.

- [x] **MOB-15 — Adicionar a verificação do projeto ao CI** `P1`
  - Entrega: job no GitHub Actions para instalar, verificar tipos, rodar lint, testes e build.
  - Aceite: o job passa em um pull request; o markdownlint existente continua funcionando; o deploy do PWA não quebra.
  - Depende: MOB-12.

- [x] **MOB-16 — Escrever o README e as instruções de instalação** `P1` `documentation`
  - Entrega: instruções para rodar, testar, publicar, instalar no Android e adicionar à tela de início no iPhone.
  - Aceite: outra pessoa consegue instalar o PWA seguindo o README; as limitações do iOS estão explicadas.
  - Depende: MOB-15.

- [ ] **MOB-17 — Revisar acessibilidade e polimento visual** `P2` `accessibility`
  - Entrega: navegação por teclado, rótulos acessíveis, contraste adequado, foco visível e animação de queda.
  - Aceite: o jogo pode ser usado sem mouse; leitores de tela anunciam turno e resultado; não há erros no console.
  - Estado atual: o PR #43 corrigiu o contraste do texto secundário e aumentou os botões de coluna para 44px. O PR #51 corrigiu o layout em telas pequenas. Falta a revisão completa com teclado e leitor de tela.
  - Depende: MOB-09.

- [ ] **MOB-18 — Empacotar o Android com Capacitor** `P3` `enhancement`
  - Entrega: projeto Android gerado pelo Capacitor, com identificador do app e APK de depuração.
  - Aceite: o APK instala em um Android; o jogo funciona sem rede; o service worker não interfere no app nativo.
  - Depende: MOB-16.

- [ ] **MOB-19 — Validar a entrega em aparelhos reais** `P1`
  - Entrega: partida completa no Android e no iPhone, com placar, revanche e reinstalação.
  - Aceite: os dois aparelhos executam o fluxo completo; o placar persiste; o app abre offline; não há erro visível.
  - Depende: MOB-16.

## Riscos

| Risco                                          | Mitigação                                                                             |
| ---------------------------------------------- | ------------------------------------------------------------------------------------- |
| iOS não oferece instalação automática          | Explicar o caminho Adicionar à Tela de Início no README e testar no iPhone do colega. |
| Service worker cachear uma versão antiga       | Usar atualização automática e testar uma nova publicação no aparelho.                 |
| Caminho base do GitHub Pages quebrar os ícones | Testar a URL publicada, não só o servidor local.                                      |
| CPU lenta no celular                           | Limitar a profundidade, medir em aparelho real e reduzir para 4 se necessário.        |
| `localStorage` ser apagado pelo navegador      | Aceitar como limitação e documentar que limpar os dados zera o placar.                |
| Empacotamento Android consumir o prazo         | Deixar como `P3` e só começar depois de todas as tarefas `P1`.                        |
| Prazo curto                                    | Entregar todas as tarefas `P1` antes de começar qualquer `P2`.                        |

## Definition of Done

A entrega termina quando:

- todas as tarefas `P1` estiverem concluídas;
- `npm run lint`, `npm run typecheck`, `npm test` e `npm run build` passarem;
- o PWA instalar no Android e no iPhone;
- uma partida completa funcionar contra a CPU;
- vitória, empate, placar e revanche estiverem validados;
- o app abrir offline depois da primeira carga;
- o README explicar instalação, uso e limitações;
- não houver erros no console durante o fluxo principal.

## Conversão para issues

O template de issue e o template de pull request já estão iguais aos do repositório `devops`. As issues usam apenas os labels existentes:

- Prioridade: `P1`, `P2`, `P3` ou `P4`.
- Tipo: use os labels disponíveis que se aplicarem, como `enhancement`, `documentation`, `accessibility` ou `bug`.
- Também é possível usar `good first issue` ou `help wanted` quando fizer sentido.
- Quando nenhum label de tipo se aplicar, use apenas a prioridade. Não crie labels que não existam, como `feature`, `test` ou `chore`.

Crie uma issue pai para cada fase:

1. Fase 0 — Fundação.
2. Fase 1 — Motor e CPU.
3. Fase 2 — Partida e interface.
4. Fase 3 — PWA e entrega.
5. Fase 4 — Testes e documentação.

Depois, crie cada tarefa como subissue da fase correspondente. O título leva o identificador, por exemplo `MOB-03 — Implementar o motor de regras`. Use `gh issue create --parent <número da fase>` ou o botão de subissue do GitHub.

Preencha o corpo com as seções do template: Descrição, Escopo, Critérios de aceite, Validação e Anexos. Crie primeiro as issues pai e as subissues `P1`. As subissues `P2` e `P3` ficam para depois da entrega.

## Atualizações

- Em 14/12/2026, os PRs #41 a #44 foram mergeados. Eles entregam MOB-02 a MOB-09, MOB-11, MOB-15 e MOB-16. As issues correspondentes foram fechadas com menção ao PR de cada entrega.
- Em 14/12/2026, o PR #47 corrigiu a cor das fichas jogadas e o PR #51 corrigiu o layout em telas pequenas. O PR #50 documentou o projeto em `docs/` e fechou a issue #49.
- Continuam abertas MOB-10, MOB-12 e MOB-19, que dependem de validação em aparelho real. Também continuam abertas MOB-13, pelo teste de empate em nível de componente; MOB-14, porque o teste de ponta a ponta ainda não foi criado; MOB-17, pela revisão com teclado e leitor de tela; e MOB-18, porque o Capacitor ainda não foi iniciado.
