<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next'
import { computed } from 'vue'
import GameBoard from './components/GameBoard.vue'
import ScoreBoard from './components/ScoreBoard.vue'
import Badge from './components/ui/Badge.vue'
import Button from './components/ui/Button.vue'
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
  <main class="min-h-screen bg-[#f7f8fa] text-foreground">
    <div class="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 sm:px-8">
      <header class="flex h-16 items-center justify-between border-b border-border sm:h-20">
        <a
          class="inline-flex items-center gap-3 font-bold"
          href="#inicio"
          aria-label="Lig 4, início"
        >
          <span
            class="grid size-7 grid-cols-2 gap-[3px] rounded-lg bg-primary p-[5px]"
            aria-hidden="true"
          >
            <span class="rounded-full bg-[#ef5b55]"></span>
            <span class="rounded-full bg-amber-300"></span>
            <span class="rounded-full bg-amber-300"></span>
            <span class="rounded-full bg-[#ef5b55]"></span>
          </span>
          <span>lig<span class="text-[#ef5b55]">4</span></span>
        </a>
        <span class="hidden text-[11px] text-muted-foreground sm:block">Desafie a CPU</span>
      </header>

      <section
        id="inicio"
        class="grid flex-1 grid-cols-1 items-center gap-10 py-10 sm:py-12 lg:grid-cols-[minmax(250px,0.8fr)_minmax(420px,1.2fr)] lg:gap-20"
        aria-labelledby="game-title"
      >
        <div class="min-w-0 max-w-md lg:max-w-none">
          <p class="text-[11px] font-bold tracking-[0.14em] text-muted-foreground">
            CLÁSSICO DE ESTRATÉGIA
          </p>
          <h1 id="game-title" class="mt-2 text-6xl font-bold tracking-tight">
            Lig <span class="text-[#ef5b55]">4</span>
          </h1>
          <p class="mt-2 text-sm text-muted-foreground">
            Quatro fichas em linha. Uma jogada de cada vez.
          </p>

          <ScoreBoard :score="score" @reset="resetScore" />

          <div
            class="flex min-h-14 items-center gap-3 rounded-xl bg-card px-4 py-3 shadow-sm ring-1 ring-foreground/5"
            :class="{ 'ring-foreground/10': phase === 'finished' }"
            aria-live="polite"
          >
            <span
              v-if="phase !== 'finished'"
              class="size-2.5 rounded-full"
              :class="phase === 'cpu-turn' ? 'bg-[#4f79df]' : 'bg-[#ef5b55]'"
              aria-hidden="true"
            ></span>
            <span class="text-sm font-medium">{{ statusMessage }}</span>
          </div>

          <Button
            v-if="phase === 'finished'"
            type="button"
            class="play-again-button mt-3 h-11 w-full justify-between px-4"
            @click="restartGame"
          >
            Jogar novamente
            <ArrowUpRight aria-hidden="true" />
          </Button>
          <p v-else class="mt-3 text-[11px] text-muted-foreground">
            Dica: tente controlar as colunas do meio.
          </p>

          <div class="mt-8 flex flex-wrap gap-2" role="group" aria-label="Cores dos jogadores">
            <Badge variant="outline" class="h-7 px-2.5 text-[11px]">
              <span class="size-2 rounded-full bg-[#ef5b55]" aria-hidden="true"></span>
              Você · vermelho
            </Badge>
            <Badge variant="outline" class="h-7 px-2.5 text-[11px]">
              <span class="size-2 rounded-full bg-[#4f79df]" aria-hidden="true"></span>
              CPU · azul
            </Badge>
          </div>
        </div>

        <div class="w-full min-w-0">
          <div
            class="mb-3.5 flex items-center justify-between text-[10px] font-bold tracking-[0.14em] text-muted-foreground"
          >
            <span>{{ boardHeading }}</span>
            <span class="text-[11px] font-medium tracking-normal"
              >{{ emptySpaces }} {{ emptySpaces === 1 ? 'espaço vazio' : 'espaços vazios' }}</span
            >
          </div>
          <GameBoard
            :board="board"
            :winning-cells="winningCells"
            :disabled="phase !== 'human-turn'"
            @play="playColumn"
          />
        </div>
      </section>

      <footer
        class="flex min-h-14 flex-wrap items-center justify-between gap-3 border-t border-border py-3 text-[11px] text-muted-foreground"
      >
        <span>Um jogo de estratégia para dois — você e a CPU.</span>
        <span>Feito para jogar em qualquer tela</span>
      </footer>
    </div>
  </main>
</template>
