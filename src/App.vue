<script setup lang="ts">
import { computed } from 'vue'
import GameBoard from './components/GameBoard.vue'
import ScoreBoard from './components/ScoreBoard.vue'
import { getValidColumns } from './domain/connectFour'
import { useGame } from './composables/useGame'

const {
  board,
  currentPlayer,
  winner,
  isDraw,
  isCpuThinking,
  isGameOver,
  winningCells,
  score,
  playColumn,
  restartGame,
  resetScore,
} = useGame()

const statusMessage = computed(() => {
  if (winner.value === 'human') return 'Você venceu! Boa partida.'
  if (winner.value === 'cpu') return 'A CPU venceu. Tente outra vez!'
  if (isDraw.value) return 'Empate! O tabuleiro ficou cheio.'
  if (isCpuThinking.value) return 'A CPU está pensando…'
  return currentPlayer.value === 'human' ? 'Sua vez — você joga com vermelho.' : 'Vez da CPU.'
})

const allColumnsFull = computed(() => getValidColumns(board.value).length === 0)
const emptySpaces = computed(() => board.value.flat().filter((cell) => cell === null).length)
</script>

<template>
  <main class="page-shell">
    <header class="topbar">
      <a class="brand" href="#inicio" aria-label="Lig 4, início">
        <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <span>lig<span class="brand-four">4</span></span>
      </a>
      <span class="topbar-note">Desafie a CPU</span>
    </header>

    <section id="inicio" class="game-layout" aria-labelledby="game-title">
      <div class="intro-column">
        <p class="eyebrow">CLÁSSICO DE ESTRATÉGIA</p>
        <h1 id="game-title">Lig <span>4</span></h1>
        <p class="intro-copy">Quatro fichas em linha. Uma jogada de cada vez.</p>

        <ScoreBoard :score="score" @reset="resetScore" />

        <div class="turn-card" :class="{ 'turn-card-over': isGameOver }" aria-live="polite">
          <span
            v-if="!isGameOver"
            class="turn-dot"
            :class="isCpuThinking || currentPlayer === 'cpu' ? 'cpu-dot' : 'human-dot'"
            aria-hidden="true"
          ></span>
          <span class="turn-message">{{ statusMessage }}</span>
        </div>

        <button v-if="isGameOver" class="play-again-button" type="button" @click="restartGame">
          Jogar novamente <span aria-hidden="true">↗</span>
        </button>
        <p v-else class="game-tip">Dica: tente controlar as colunas do meio.</p>

        <div class="player-legend" aria-label="Cores dos jogadores">
          <span><i class="legend-dot human-dot"></i> Você <small>vermelho</small></span>
          <span><i class="legend-dot cpu-dot"></i> CPU <small>azul</small></span>
        </div>
      </div>

      <div class="board-column">
        <div class="board-heading">
          <span>PARTIDA EM ANDAMENTO</span>
          <span class="move-count">{{ emptySpaces }} espaços vazios</span>
        </div>
        <GameBoard
          :board="board"
          :winning-cells="winningCells"
          :disabled="isGameOver || isCpuThinking || currentPlayer !== 'human' || allColumnsFull"
          @play="playColumn"
        />
      </div>
    </section>

    <footer class="footer">
      <span>Um jogo de estratégia para dois — você e a CPU.</span>
      <span>Feito para jogar em qualquer tela</span>
    </footer>
  </main>
</template>
