import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import GameBoard from '../src/components/GameBoard.vue'
import ScoreBoard from '../src/components/ScoreBoard.vue'
import { createBoard } from '../src/domain/connectFour'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('GameBoard', () => {
  it('emite a coluna escolhida ao clicar no botão da coluna', async () => {
    const wrapper = mount(GameBoard, {
      props: { board: createBoard(), winningCells: [], disabled: false },
    })

    const buttons = wrapper.findAll('.drop-button')
    expect(buttons).toHaveLength(7)
    await buttons[2].trigger('click')

    expect(wrapper.emitted('play')).toEqual([[2]])
  })

  it('desabilita a coluna cheia e não emite jogada nela', async () => {
    const board = createBoard()
    for (let row = 0; row < board.length; row += 1) board[row][0] = 'human'

    const wrapper = mount(GameBoard, {
      props: { board, winningCells: [], disabled: false },
    })

    const buttons = wrapper.findAll('.drop-button')
    expect(buttons[0].attributes('disabled')).toBeDefined()
    await buttons[0].trigger('click')
    expect(wrapper.emitted('play')).toBeUndefined()
  })

  it('destaca as quatro fichas da linha vencedora', () => {
    const board = createBoard()
    const winningCells = [0, 1, 2, 3].map((column) => {
      board[5][column] = 'human'
      return { row: 5, column }
    })

    const wrapper = mount(GameBoard, {
      props: { board, winningCells, disabled: true },
    })

    expect(wrapper.findAll('.outline-amber-300')).toHaveLength(4)
  })
})

describe('ScoreBoard', () => {
  it('mostra o placar dos dois jogadores', () => {
    const wrapper = mount(ScoreBoard, { props: { score: { human: 3, cpu: 2 } } })

    expect(wrapper.text()).toContain('Você')
    expect(wrapper.text()).toContain('CPU')
    expect(wrapper.text()).toContain('3')
    expect(wrapper.text()).toContain('2')
  })

  it('avisa antes de zerar e só emite a confirmação', async () => {
    const confirm = vi.fn(() => true)
    vi.stubGlobal('confirm', confirm)
    const wrapper = mount(ScoreBoard, { props: { score: { human: 3, cpu: 2 } } })

    await wrapper.find('.reset-score').trigger('click')

    expect(confirm).toHaveBeenCalledOnce()
    expect(wrapper.emitted('reset')).toHaveLength(1)
  })

  it('não emite nada quando a pessoa cancela o zeramento', async () => {
    vi.stubGlobal(
      'confirm',
      vi.fn(() => false),
    )
    const wrapper = mount(ScoreBoard, { props: { score: { human: 3, cpu: 2 } } })

    await wrapper.find('.reset-score').trigger('click')

    expect(wrapper.emitted('reset')).toBeUndefined()
  })
})
