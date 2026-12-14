import {
  COLUMNS,
  DIRECTIONS,
  ROWS,
  dropPiece,
  getGameResult,
  getValidColumns,
  otherPlayer,
  type Board,
  type Player,
} from '../domain/connectFour'

const CENTER_COLUMN = Math.floor(COLUMNS / 2)
const CENTER_FIRST = Array.from({ length: COLUMNS }, (_, column) => column).sort(
  (left, right) => Math.abs(left - CENTER_COLUMN) - Math.abs(right - CENTER_COLUMN) || left - right,
)
const MAX_DEPTH = 6
const WIN_SCORE = 100_000

function orderedColumns(board: Board): number[] {
  const valid = getValidColumns(board)
  return CENTER_FIRST.filter((column) => valid.includes(column))
}

function evaluateWindow(cpuCount: number, humanCount: number): number {
  if (cpuCount > 0 && humanCount > 0) return 0
  if (cpuCount === 3) return 50
  if (humanCount === 3) return -55
  if (cpuCount === 2) return 10
  if (humanCount === 2) return -10
  if (cpuCount === 1) return 1
  if (humanCount === 1) return -1
  return 0
}

function evaluateBoard(board: Board): number {
  let score = 0

  for (let row = 0; row < ROWS; row += 1) {
    if (board[row][CENTER_COLUMN] === 'cpu') score += 6
    if (board[row][CENTER_COLUMN] === 'human') score -= 5
  }

  for (let row = 0; row < ROWS; row += 1) {
    for (let column = 0; column < COLUMNS; column += 1) {
      for (const [rowStep, columnStep] of DIRECTIONS) {
        const endRow = row + rowStep * 3
        const endColumn = column + columnStep * 3
        if (endRow < 0 || endRow >= ROWS) continue
        if (endColumn < 0 || endColumn >= COLUMNS) continue

        let cpuCount = 0
        let humanCount = 0
        for (let offset = 0; offset < 4; offset += 1) {
          const cell = board[row + rowStep * offset][column + columnStep * offset]
          if (cell === 'cpu') cpuCount += 1
          if (cell === 'human') humanCount += 1
        }
        score += evaluateWindow(cpuCount, humanCount)
      }
    }
  }

  return score
}

function minimax(
  board: Board,
  depthRemaining: number,
  alpha: number,
  beta: number,
  player: Player,
): number {
  const result = getGameResult(board)
  if (result !== null) {
    if (result.winner === 'cpu') return WIN_SCORE + depthRemaining
    if (result.winner === 'human') return -WIN_SCORE - depthRemaining
    return 0
  }
  if (depthRemaining === 0) return evaluateBoard(board)

  const maximizing = player === 'cpu'
  let best = maximizing ? -Infinity : Infinity

  for (const column of orderedColumns(board)) {
    const nextBoard = dropPiece(board, column, player)
    if (nextBoard === null) continue

    const score = minimax(nextBoard, depthRemaining - 1, alpha, beta, otherPlayer(player))
    best = maximizing ? Math.max(best, score) : Math.min(best, score)
    alpha = maximizing ? Math.max(alpha, best) : alpha
    beta = maximizing ? beta : Math.min(beta, best)
    if (alpha >= beta) break
  }

  return best
}

export function chooseCpuMove(board: Board): number | null {
  const columns = orderedColumns(board)
  if (columns.length === 0) return null

  let bestColumn = columns[0]
  let bestScore = -Infinity
  let alpha = -Infinity

  for (const column of columns) {
    const nextBoard = dropPiece(board, column, 'cpu')
    if (nextBoard === null) continue
    const score = minimax(nextBoard, MAX_DEPTH - 1, alpha, Infinity, 'human')
    if (score > bestScore) {
      bestScore = score
      bestColumn = column
    }
    alpha = Math.max(alpha, bestScore)
  }

  return bestColumn
}
