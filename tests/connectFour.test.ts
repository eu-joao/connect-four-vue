import { describe, expect, it } from 'vitest'
import {
  COLUMNS,
  ROWS,
  applyMove,
  createBoard,
  createGameState,
  dropPiece,
  getGameResult,
  getValidColumns,
  otherPlayer,
  type Board,
  type Player,
} from '../src/domain/connectFour'

function boardWith(cells: ReadonlyArray<readonly [number, number, Player]>): Board {
  const board = createBoard()
  for (const [row, column, player] of cells) board[row][column] = player
  return board
}

function cellsOf(board: Board, player: Player): string[] {
  const cells: string[] = []
  board.forEach((row, rowIndex) => {
    row.forEach((cell, column) => {
      if (cell === player) cells.push(`${rowIndex},${column}`)
    })
  })
  return cells
}

describe('motor de regras', () => {
  it('R1: cria um tabuleiro vazio de 6 linhas por 7 colunas', () => {
    const board = createBoard()
    expect(board).toHaveLength(ROWS)
    expect(board[0]).toHaveLength(COLUMNS)
    expect(board.flat().every((cell) => cell === null)).toBe(true)

    const state = createGameState()
    expect(state.turn).toBe('human')
    expect(state.result).toBeNull()
  })

  it('R2 e R3: solta a ficha embaixo e empilha na mesma coluna', () => {
    const firstMove = dropPiece(createBoard(), 2, 'human')
    expect(firstMove?.[5][2]).toBe('human')

    const secondMove = firstMove && dropPiece(firstMove, 2, 'cpu')
    expect(secondMove?.[4][2]).toBe('cpu')
    expect(firstMove?.[4][2]).toBeNull()
  })

  it('R4: recusa coluna cheia e coluna fora do intervalo', () => {
    const board = createBoard()
    for (let row = 0; row < ROWS; row += 1) board[row][0] = 'human'

    expect(dropPiece(board, 0, 'cpu')).toBeNull()
    expect(dropPiece(board, -1, 'cpu')).toBeNull()
    expect(dropPiece(board, COLUMNS, 'cpu')).toBeNull()
    expect(dropPiece(board, 1.5, 'cpu')).toBeNull()
    expect(getValidColumns(board)).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('R5 a R8: detecta a vitória nas quatro direções, com o vencedor certo', () => {
    const wins: ReadonlyArray<{ board: Board; winner: Player; cells: string[] }> = [
      {
        winner: 'human',
        cells: ['5,0', '5,1', '5,2', '5,3'],
        board: boardWith([
          [5, 0, 'human'],
          [5, 1, 'human'],
          [5, 2, 'human'],
          [5, 3, 'human'],
        ]),
      },
      {
        winner: 'cpu',
        cells: ['2,0', '3,0', '4,0', '5,0'],
        board: boardWith([
          [2, 0, 'cpu'],
          [3, 0, 'cpu'],
          [4, 0, 'cpu'],
          [5, 0, 'cpu'],
        ]),
      },
      {
        winner: 'human',
        cells: ['2,0', '3,1', '4,2', '5,3'],
        board: boardWith([
          [2, 0, 'human'],
          [3, 1, 'human'],
          [4, 2, 'human'],
          [5, 3, 'human'],
        ]),
      },
      {
        winner: 'cpu',
        cells: ['2,3', '3,2', '4,1', '5,0'],
        board: boardWith([
          [2, 3, 'cpu'],
          [3, 2, 'cpu'],
          [4, 1, 'cpu'],
          [5, 0, 'cpu'],
        ]),
      },
    ]

    for (const { board, winner, cells } of wins) {
      const result = getGameResult(board)
      expect(result?.winner).toBe(winner)
      expect(result?.winningCells.map((cell) => `${cell.row},${cell.column}`)).toEqual(cells)
      expect(cellsOf(board, winner)).toContain(cells[0])
    }
  })

  it('R9: três fichas alinhadas não vencem', () => {
    const board = boardWith([
      [5, 0, 'human'],
      [5, 1, 'human'],
      [5, 2, 'human'],
    ])
    expect(getGameResult(board)).toBeNull()
  })

  it('R10: tabuleiro cheio sem vencedor termina em empate', () => {
    const drawRows = ['hchhchh', 'hhhchcc', 'ccchchc', 'chchccc', 'hchcchh', 'ccchhch']
    const drawBoard = drawRows.map((row) =>
      [...row].map((cell) => (cell === 'h' ? 'human' : 'cpu')),
    ) as Board
    expect(getGameResult(drawBoard)).toEqual({ winner: null, winningCells: [] })
  })

  it('R11: vitória na última jogada vale mais que empate', () => {
    const almostFull = ['h.hhchh', 'hhhchcc', 'ccchchc', 'chchccc', 'hchcchh', 'ccchhch']
    const board = almostFull.map((row) =>
      [...row].map((cell) => (cell === 'h' ? 'human' : cell === 'c' ? 'cpu' : null)),
    ) as Board

    expect(getGameResult(board)).toBeNull()

    const finalBoard = dropPiece(board, 1, 'human')
    expect(finalBoard).not.toBeNull()
    expect(getValidColumns(finalBoard!)).toEqual([])

    const result = getGameResult(finalBoard!)
    expect(result?.winner).toBe('human')
    expect(result?.winningCells.map((cell) => `${cell.row},${cell.column}`)).toEqual([
      '0,0',
      '0,1',
      '0,2',
      '0,3',
    ])
  })

  it('R12: as jogadas alternam e só o jogador da vez pode jogar', () => {
    expect(otherPlayer('human')).toBe('cpu')
    expect(otherPlayer('cpu')).toBe('human')

    const initial = createGameState()
    const outOfTurn = applyMove(initial, 3, 'cpu')
    expect(outOfTurn.moved).toBe(false)
    expect(outOfTurn.state).toBe(initial)

    const firstMove = applyMove(initial, 3, 'human')
    expect(firstMove.moved).toBe(true)
    expect(firstMove.state.board[5][3]).toBe('human')
    expect(firstMove.state.turn).toBe('cpu')
    expect(initial.board[5][3]).toBeNull()

    const repeatedTurn = applyMove(firstMove.state, 3, 'human')
    expect(repeatedTurn.moved).toBe(false)
    expect(repeatedTurn.state).toBe(firstMove.state)
  })

  it('R12: jogada depois do fim da partida é recusada', () => {
    let outcome = applyMove(createGameState(), 0, 'human')
    outcome = applyMove(outcome.state, 0, 'cpu')
    outcome = applyMove(outcome.state, 1, 'human')
    outcome = applyMove(outcome.state, 1, 'cpu')
    outcome = applyMove(outcome.state, 2, 'human')
    outcome = applyMove(outcome.state, 2, 'cpu')
    outcome = applyMove(outcome.state, 3, 'human')

    expect(outcome.moved).toBe(true)
    expect(outcome.state.result?.winner).toBe('human')
    expect(outcome.state.result?.winningCells).toHaveLength(4)

    const afterEnd = applyMove(outcome.state, 4, 'cpu')
    expect(afterEnd.moved).toBe(false)
    expect(afterEnd.state).toBe(outcome.state)
  })
})
