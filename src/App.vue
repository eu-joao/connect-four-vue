<script setup lang="ts">
import { computed } from 'vue'
import GameBoard from './components/GameBoard.vue'
import ScoreBoard from './components/ScoreBoard.vue'
import { useGame } from './composables/useGame'

const { board, phase, winner, isDraw, winningCells, score, playColumn, restartGame, resetScore } =
  useGame()

const statusMessage = computed(() => {
  if (winner.value === 'human') return 'Você venceu! Boa partida.'
  if (winner.value === 'cpu') return 'A CPU venceu. Tente outra vez!'
  if (isDraw.value) return 'Empate! O tabuleiro ficou cheio.'
  if (phase.value === 'cpu-turn') return 'A CPU está pensando…'
  return 'Sua vez — você joga com vermelho.'
})

const boardHeading = computed(() =>
  phase.value === 'finished' ? 'PARTIDA ENCERRADA' : 'PARTIDA EM ANDAMENTO',
)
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

        <div
          class="turn-card"
          :class="{ 'turn-card-over': phase === 'finished' }"
          aria-live="polite"
        >
          <span
            v-if="phase !== 'finished'"
            class="turn-dot"
            :class="phase === 'cpu-turn' ? 'cpu-dot' : 'human-dot'"
            aria-hidden="true"
          ></span>
          <span class="turn-message">{{ statusMessage }}</span>
        </div>

        <button
          v-if="phase === 'finished'"
          class="play-again-button"
          type="button"
          @click="restartGame"
        >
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
          <span>{{ boardHeading }}</span>
          <span class="move-count">{{ emptySpaces }} espaços vazios</span>
        </div>
        <GameBoard
          :board="board"
          :winning-cells="winningCells"
          :disabled="phase !== 'human-turn'"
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
