import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { chooseCpuMove } from '../src/ai/chooseCpuMove'
import { useGame } from '../src/composables/useGame'
import { readScore } from '../src/storage/score'

vi.mock('../src/ai/chooseCpuMove', () => ({
  chooseCpuMove: vi.fn(() => 6),
}))

type GameApi = ReturnType<typeof useGame>

function setupGame() {
  let api!: GameApi
  const wrapper = mount(
    defineComponent({
      setup() {
        api = useGame()
        return () => h('div')
      },
    }),
  )
  return { api, wrapper }
}

function pieceCount(api: GameApi, player: 'human' | 'cpu'): number {
  return api.board.value.flat().filter((cell) => cell === player).length
}

describe('useGame', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    vi.mocked(chooseCpuMove).mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('aceita a jogada da pessoa e bloqueia novas jogadas durante a vez da CPU', () => {
    const { api } = setupGame()

    api.playColumn(3)

    expect(api.board.value[5][3]).toBe('human')
    expect(api.phase.value).toBe('cpu-turn')

    api.playColumn(0)

    expect(pieceCount(api, 'human')).toBe(1)
    expect(api.board.value[5][0]).toBeNull()
  })

  it('a CPU joga depois do atraso e devolve a vez à pessoa', () => {
    const { api } = setupGame()

    api.playColumn(3)
    vi.advanceTimersByTime(449)
    expect(pieceCount(api, 'cpu')).toBe(0)

    vi.advanceTimersByTime(1)

    expect(pieceCount(api, 'cpu')).toBe(1)
    expect(api.board.value[5][6]).toBe('cpu')
    expect(api.phase.value).toBe('human-turn')
  })

  it('a vitória atualiza o placar uma única vez e encerra a partida', () => {
    const { api } = setupGame()

    for (const column of [0, 1, 2]) {
      api.playColumn(column)
      vi.advanceTimersByTime(450)
    }
    api.playColumn(3)

    expect(api.phase.value).toBe('finished')
    expect(api.winner.value).toBe('human')
    expect(api.winningCells.value).toHaveLength(4)
    expect(api.score.value).toEqual({ human: 1, cpu: 0 })
    expect(readScore()).toEqual({ human: 1, cpu: 0 })

    api.playColumn(4)
    vi.advanceTimersByTime(1000)

    expect(api.score.value).toEqual({ human: 1, cpu: 0 })
    expect(pieceCount(api, 'human')).toBe(4)
  })

  it('a revanche limpa o tabuleiro, mantém o placar e devolve a vez à pessoa', () => {
    const { api } = setupGame()

    for (const column of [0, 1, 2]) {
      api.playColumn(column)
      vi.advanceTimersByTime(450)
    }
    api.playColumn(3)
    api.restartGame()

    expect(api.board.value.flat().every((cell) => cell === null)).toBe(true)
    expect(api.phase.value).toBe('human-turn')
    expect(api.winner.value).toBeNull()
    expect(api.score.value).toEqual({ human: 1, cpu: 0 })
  })

  it('zerar o placar atualiza a tela e o armazenamento', () => {
    const { api } = setupGame()

    api.playColumn(0)
    vi.advanceTimersByTime(450)
    api.resetScore()

    expect(api.score.value).toEqual({ human: 0, cpu: 0 })
    expect(readScore()).toEqual({ human: 0, cpu: 0 })
  })

  it('cancela a jogada da CPU quando o componente é desmontado', () => {
    const { api, wrapper } = setupGame()

    api.playColumn(2)
    wrapper.unmount()
    vi.advanceTimersByTime(1000)

    expect(vi.mocked(chooseCpuMove)).not.toHaveBeenCalled()
  })
})
