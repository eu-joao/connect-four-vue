import { computed, onBeforeUnmount, ref } from 'vue'
import { chooseCpuMove } from '../ai/chooseCpuMove'
import {
  createBoard,
  dropPiece,
  getGameResult,
  type Board,
  type Player,
  type Position,
} from '../domain/connectFour'
import { readScore, saveScore } from '../storage/score'

export function useGame() {
  const board = ref<Board>(createBoard())
  const currentPlayer = ref<Player>('human')
  const winner = ref<Player | null>(null)
  const isDraw = ref(false)
  const isCpuThinking = ref(false)
  const winningCells = ref<Position[]>([])
  const score = ref(readScore())
  let cpuTimer: ReturnType<typeof setTimeout> | undefined

  const isGameOver = computed(() => winner.value !== null || isDraw.value)

  function finishMove(nextBoard: Board): boolean {
    board.value = nextBoard
    const result = getGameResult(nextBoard)

    if (result === null) return false

    winner.value = result.winner
    winningCells.value = result.winningCells
    isDraw.value = result.winner === null

    if (result.winner !== null) {
      score.value = { ...score.value, [result.winner]: score.value[result.winner] + 1 }
      saveScore(score.value)
    }

    return true
  }

  function playColumn(column: number): void {
    if (isGameOver.value || currentPlayer.value !== 'human' || isCpuThinking.value) return

    const nextBoard = dropPiece(board.value, column, 'human')
    if (nextBoard === null || finishMove(nextBoard)) return

    currentPlayer.value = 'cpu'
    isCpuThinking.value = true
    cpuTimer = setTimeout(() => {
      const cpuColumn = chooseCpuMove(board.value)
      const cpuBoard = cpuColumn === null ? null : dropPiece(board.value, cpuColumn, 'cpu')

      if (cpuBoard !== null) finishMove(cpuBoard)
      currentPlayer.value = 'human'
      isCpuThinking.value = false
      cpuTimer = undefined
    }, 450)
  }

  function restartGame(): void {
    if (cpuTimer !== undefined) clearTimeout(cpuTimer)
    cpuTimer = undefined
    board.value = createBoard()
    currentPlayer.value = 'human'
    winner.value = null
    isDraw.value = false
    isCpuThinking.value = false
    winningCells.value = []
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
  }
}
