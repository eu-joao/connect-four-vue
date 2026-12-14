export const ROWS = 6
export const COLUMNS = 7

export type Player = 'human' | 'cpu'
export type Cell = Player | null
export type Board = Cell[][]
export type Position = { row: number; column: number }
export type GameResult = { winner: Player | null; winningCells: Position[] }
export type GameState = {
  board: Board
  turn: Player
  result: GameResult | null
}
export type MoveOutcome = { state: GameState; moved: boolean }

const DIRECTIONS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
] as const

export function createBoard(): Board {
  return Array.from({ length: ROWS }, () => Array<Cell>(COLUMNS).fill(null))
}

export function getValidColumns(board: Board): number[] {
  return board[0]
    .map((cell, column) => (cell === null ? column : -1))
    .filter((column) => column !== -1)
}

export function dropPiece(board: Board, column: number, player: Player): Board | null {
  if (!Number.isInteger(column) || column < 0 || column >= COLUMNS) return null

  let row = ROWS - 1
  while (row >= 0 && board[row][column] !== null) row -= 1
  if (row < 0) return null

  const nextBoard = board.map((cells) => [...cells])
  nextBoard[row][column] = player
  return nextBoard
}

export function getGameResult(board: Board): GameResult | null {
  for (let row = 0; row < ROWS; row += 1) {
    for (let column = 0; column < COLUMNS; column += 1) {
      const player = board[row][column]
      if (player === null) continue

      for (const [rowStep, columnStep] of DIRECTIONS) {
        const cells: Position[] = []

        for (let offset = 0; offset < 4; offset += 1) {
          const nextRow = row + rowStep * offset
          const nextColumn = column + columnStep * offset

          if (
            nextRow < 0 ||
            nextRow >= ROWS ||
            nextColumn < 0 ||
            nextColumn >= COLUMNS ||
            board[nextRow][nextColumn] !== player
          ) {
            break
          }

          cells.push({ row: nextRow, column: nextColumn })
        }

        if (cells.length === 4) return { winner: player, winningCells: cells }
      }
    }
  }

  if (getValidColumns(board).length === 0) {
    return { winner: null, winningCells: [] }
  }

  return null
}

export function otherPlayer(player: Player): Player {
  return player === 'human' ? 'cpu' : 'human'
}

export function createGameState(): GameState {
  return { board: createBoard(), turn: 'human', result: null }
}

export function applyMove(state: GameState, column: number, player: Player): MoveOutcome {
  if (state.result !== null || state.turn !== player) return { state, moved: false }

  const nextBoard = dropPiece(state.board, column, player)
  if (nextBoard === null) return { state, moved: false }

  const result = getGameResult(nextBoard)
  return {
    state: {
      board: nextBoard,
      turn: result?.winner === player ? player : otherPlayer(player),
      result,
    },
    moved: true,
  }
}
