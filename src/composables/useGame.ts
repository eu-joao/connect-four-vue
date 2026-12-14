import { computed, onBeforeUnmount, ref } from 'vue'
import { chooseCpuMove } from '../ai/chooseCpuMove'
import { applyMove, createGameState, type GameState, type Player } from '../domain/connectFour'
import { readScore, saveScore } from '../storage/score'

export type GamePhase = 'human-turn' | 'cpu-turn' | 'finished'

export function useGame() {
  const state = ref<GameState>(createGameState())
  const score = ref(readScore())
  let cpuTimer: ReturnType<typeof setTimeout> | undefined

  const board = computed(() => state.value.board)
  const phase = computed<GamePhase>(() => {
    if (state.value.result !== null) return 'finished'
    return state.value.turn === 'human' ? 'human-turn' : 'cpu-turn'
  })
  const winner = computed<Player | null>(() => state.value.result?.winner ?? null)
  const isDraw = computed(() => state.value.result !== null && winner.value === null)
  const isGameOver = computed(() => phase.value === 'finished')
  const winningCells = computed(() => state.value.result?.winningCells ?? [])

  function commit(nextState: GameState): void {
    const winningPlayer = nextState.result?.winner
    state.value = nextState
    if (winningPlayer !== undefined && winningPlayer !== null) {
      score.value = { ...score.value, [winningPlayer]: score.value[winningPlayer] + 1 }
      saveScore(score.value)
    }
  }

  function playColumn(column: number): void {
    if (phase.value !== 'human-turn') return

    const outcome = applyMove(state.value, column, 'human')
    if (!outcome.moved) return

    commit(outcome.state)
    if (outcome.state.result !== null) return

    cpuTimer = setTimeout(() => {
      cpuTimer = undefined
      const cpuColumn = chooseCpuMove(state.value.board)
      if (cpuColumn === null) return

      const cpuOutcome = applyMove(state.value, cpuColumn, 'cpu')
      if (cpuOutcome.moved) commit(cpuOutcome.state)
    }, 450)
  }

  function restartGame(): void {
    if (cpuTimer !== undefined) clearTimeout(cpuTimer)
    cpuTimer = undefined
    state.value = createGameState()
  }

  function resetScore(): void {
    score.value = { human: 0, cpu: 0 }
    saveScore(score.value)
  }

  onBeforeUnmount(() => {
    if (cpuTimer !== undefined) clearTimeout(cpuTimer)
  })

  return {
    board,
    phase,
    winner,
    isDraw,
    isGameOver,
    winningCells,
    score,
    playColumn,
    restartGame,
    resetScore,
  }
}
