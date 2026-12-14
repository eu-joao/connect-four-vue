import { createBoard, type Board, type Player } from '../src/domain/connectFour'

export function boardWith(cells: ReadonlyArray<readonly [number, number, Player]>): Board {
  const board = createBoard()
  for (const [row, column, player] of cells) board[row][column] = player
  return board
}
