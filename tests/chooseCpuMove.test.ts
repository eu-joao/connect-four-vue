import { describe, expect, it } from 'vitest'
import { chooseCpuMove } from '../src/ai/chooseCpuMove'
import { COLUMNS, ROWS, createBoard, type Board, type Player } from '../src/domain/connectFour'

function boardWith(cells: ReadonlyArray<readonly [number, number, Player]>): Board {
  const board = createBoard()
  for (const [row, column, player] of cells) board[row][column] = player
  return board
}

describe('CPU com minimax e poda alfa-beta', () => {
  it('escolhe a coluna vencedora quando pode vencer agora', () => {
    const board = boardWith([
      [5, 0, 'cpu'],
      [5, 1, 'cpu'],
      [5, 2, 'cpu'],
    ])
    expect(chooseCpuMove(board)).toBe(3)
  })

  it('bloqueia a vitória imediata da pessoa', () => {
    const board = boardWith([
      [5, 0, 'human'],
      [5, 1, 'human'],
      [5, 2, 'human'],
    ])
    expect(chooseCpuMove(board)).toBe(3)
  })

  it('bloqueia a vitória vertical imediata da pessoa', () => {
    const board = boardWith([
      [5, 4, 'human'],
      [4, 4, 'human'],
      [3, 4, 'human'],
    ])
    expect(chooseCpuMove(board)).toBe(4)
  })

  it('cria uma ameaça dupla que a pessoa não consegue bloquear dos dois lados', () => {
    const board = boardWith([
      [5, 2, 'cpu'],
      [5, 3, 'cpu'],
    ])
    expect(chooseCpuMove(board)).toBe(4)
  })

  it('nunca escolhe coluna cheia e encontra uma coluna válida no fim da partida', () => {
    const board = createBoard()
    for (let row = 0; row < ROWS; row += 1) {
      board[row][3] = 'human'
      board[row][0] = 'cpu'
    }

    const move = chooseCpuMove(board)
    expect(move).not.toBeNull()
    expect(move).toBeGreaterThanOrEqual(0)
    expect(move).toBeLessThan(COLUMNS)
    expect(board[0][move!]).toBeNull()
  })

  it('retorna null quando não há coluna válida', () => {
    const board = createBoard()
    for (let row = 0; row < ROWS; row += 1) {
      for (let column = 0; column < COLUMNS; column += 1) {
        board[row][column] = column % 2 === 0 ? 'cpu' : 'human'
      }
    }
    expect(chooseCpuMove(board)).toBeNull()
  })

  it('joga no tabuleiro vazio dentro do limite de um segundo', () => {
    const startedAt = performance.now()
    const move = chooseCpuMove(createBoard())
    const elapsed = performance.now() - startedAt

    expect(move).toBe(3)
    expect(elapsed).toBeLessThan(1000)
  })
})
