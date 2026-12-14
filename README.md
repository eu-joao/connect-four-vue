# Lig 4

Um jogo de Lig 4 feito com Vue 3, TypeScript, Tailwind CSS e shadcn-vue. A pessoa joga com vermelho contra a CPU, que joga com azul. O placar fica salvo no aparelho.

Quem vai mexer no código encontra o mapa do projeto na [documentação em `docs/`](docs/), que também registra o uso de agentes de IA na construção do projeto.

## Rodar no computador

Requisitos: Node.js 22.12 ou mais recente e npm.

```sh
npm install
npm run dev
```

O comando de desenvolvimento mostra o endereço local no terminal. Para gerar e conferir a versão de produção:

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

## Instalar no celular

O jogo publicado está em <https://eu-joao.github.io/connect-four-vue>. Abra esse endereço no navegador do celular. Fora do endereço publicado, o PWA só é instalável em HTTPS ou em `localhost`:

- **Android:** abra o menu do Chrome e escolha **Instalar app** ou **Adicionar à tela inicial**.
- **iPhone:** abra o endereço no Safari, toque em **Compartilhar** e escolha **Adicionar à Tela de Início**.

Depois da primeira abertura com internet, o service worker guarda a aplicação para permitir jogar offline. O placar usa o armazenamento local do navegador e pode ser apagado se os dados do site forem limpos. No iPhone, a instalação é feita pelo Safari; não há um pacote nativo para a App Store.

## Como jogar

Toque na seta acima de uma coluna para soltar sua ficha. A ficha cai no espaço livre mais baixo. Você começa cada partida; vence quem alinhar quatro fichas na horizontal, vertical ou diagonal. O botão de revanche aparece ao final da partida e mantém o placar.

A CPU usa minimax com poda alfa-beta, com profundidade 6. Ela enxerga vitórias e bloqueios imediatos e jogadas que preparam ameaças para os próximos turnos.
