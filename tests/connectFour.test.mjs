import assert from 'node:assert/strict'
import test from 'node:test'
import {
  COLUMNS,
  ROWS,
  createBoard,
  dropPiece,
  getGameResult,
  getValidColumns,
} from '../src/domain/connectFour.ts'
import { chooseCpuMove } from '../src/ai/chooseCpuMove.ts'
import { readScore, saveScore } from '../src/storage/score.ts'

function boardWith(cells) {
  const board = createBoard()
  for (const [row, column, player] of cells) board[row][column] = player
  return board
}

test('creates an empty 6 by 7 board', () => {
  const board = createBoard()
  assert.equal(board.length, ROWS)
  assert.equal(board[0].length, COLUMNS)
  assert.ok(board.flat().every((cell) => cell === null))
})

test('drops pieces at the bottom and stacks them', () => {
  const firstMove = dropPiece(createBoard(), 2, 'human')
  assert.equal(firstMove?.[5][2], 'human')

  const secondMove = firstMove && dropPiece(firstMove, 2, 'cpu')
  assert.equal(secondMove?.[4][2], 'cpu')
})

test('rejects full or out-of-range columns', () => {
  const board = createBoard()
  for (let row = 0; row < ROWS; row += 1) board[row][0] = 'human'
  assert.equal(dropPiece(board, 0, 'cpu'), null)
  assert.equal(dropPiece(board, -1, 'cpu'), null)
  assert.equal(dropPiece(board, COLUMNS, 'cpu'), null)
  assert.deepEqual(getValidColumns(board), [1, 2, 3, 4, 5, 6])
})

test('detects horizontal, vertical, and both diagonal wins', () => {
  const wins = [
    boardWith([
      [5, 0, 'human'],
      [5, 1, 'human'],
      [5, 2, 'human'],
      [5, 3, 'human'],
    ]),
    boardWith([
      [2, 0, 'cpu'],
      [3, 0, 'cpu'],
      [4, 0, 'cpu'],
      [5, 0, 'cpu'],
    ]),
    boardWith([
      [2, 0, 'human'],
      [3, 1, 'human'],
      [4, 2, 'human'],
      [5, 3, 'human'],
    ]),
    boardWith([
      [2, 3, 'cpu'],
      [3, 2, 'cpu'],
      [4, 1, 'cpu'],
      [5, 0, 'cpu'],
    ]),
  ]

  for (const board of wins) {
    assert.equal(getGameResult(board)?.winningCells.length, 4)
  }
})

test('does not call three aligned pieces a win', () => {
  const board = boardWith([
    [5, 0, 'human'],
    [5, 1, 'human'],
    [5, 2, 'human'],
  ])
  assert.equal(getGameResult(board), null)
})

test('recognizes a full board without a winner as a draw', () => {
  const drawRows = ['hchhchh', 'hhhchcc', 'ccchchc', 'chchccc', 'hchcchh', 'ccchhch']
  const drawBoard = drawRows.map((row) => [...row].map((cell) => (cell === 'h' ? 'human' : 'cpu')))
  assert.deepEqual(getGameResult(drawBoard), { winner: null, winningCells: [] })
})

test('prefers a win, then a block, then the center column', () => {
  const cpuCanWin = boardWith([
    [5, 0, 'cpu'],
    [5, 1, 'cpu'],
    [5, 2, 'cpu'],
  ])
  assert.equal(chooseCpuMove(cpuCanWin), 3)

  const humanCanWin = boardWith([
    [5, 1, 'human'],
    [5, 2, 'human'],
    [5, 3, 'human'],
  ])
  assert.equal(chooseCpuMove(humanCanWin), 4)

  assert.equal(chooseCpuMove(createBoard()), 3)
})

test('does not choose a full column', () => {
  const board = createBoard()
  for (let row = 0; row < ROWS; row += 1) board[row][3] = 'human'
  assert.notEqual(chooseCpuMove(board), 3)
})

test('saves and restores a valid score, and ignores invalid saved data', () => {
  const originalStorage = globalThis.localStorage
  const values = new Map()
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }

  try {
    assert.deepEqual(readScore(), { human: 0, cpu: 0 })
    saveScore({ human: 3, cpu: 2 })
    assert.deepEqual(readScore(), { human: 3, cpu: 2 })

    values.set('connect-four-vue:score', '{"human":-1,"cpu":"2"}')
    assert.deepEqual(readScore(), { human: 0, cpu: 0 })
  } finally {
    if (originalStorage === undefined) delete globalThis.localStorage
    else globalThis.localStorage = originalStorage
  }
})
