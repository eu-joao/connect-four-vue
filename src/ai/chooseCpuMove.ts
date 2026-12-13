import { dropPiece, getGameResult, getValidColumns, type Board } from '../domain/connectFour.ts'

const CENTER_FIRST = [3, 2, 4, 1, 5, 0, 6]

export function chooseCpuMove(board: Board): number | null {
  const validColumns = getValidColumns(board)
  if (validColumns.length === 0) return null

  const preferredColumns = CENTER_FIRST.filter((column) => validColumns.includes(column))

  const winningColumn = preferredColumns.find((column) => {
    const nextBoard = dropPiece(board, column, 'cpu')
    return nextBoard !== null && getGameResult(nextBoard)?.winner === 'cpu'
  })
  if (winningColumn !== undefined) return winningColumn

  const blockingColumn = preferredColumns.find((column) => {
    const nextBoard = dropPiece(board, column, 'human')
    return nextBoard !== null && getGameResult(nextBoard)?.winner === 'human'
  })
  if (blockingColumn !== undefined) return blockingColumn

  return preferredColumns[0]
}
