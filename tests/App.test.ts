import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App.vue'

vi.mock('../src/ai/chooseCpuMove', () => ({
  chooseCpuMove: vi.fn(() => 6),
}))

describe('App', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('limita a coluna do jogo à largura da tela', () => {
    const wrapper = mount(App)

    expect(wrapper.find('#inicio').classes()).toContain('grid-cols-1')
  })

  it('anuncia a vitória, muda o título do tabuleiro e reinicia na revanche', async () => {
    const wrapper = mount(App)
    const dropButtons = wrapper.findAll('.drop-button')

    for (const column of [0, 1, 2]) {
      await dropButtons[column].trigger('click')
      vi.advanceTimersByTime(450)
      await nextTick()
    }
    await dropButtons[3].trigger('click')

    expect(wrapper.text()).toContain('Você venceu! Boa partida.')
    expect(wrapper.text()).toContain('PARTIDA ENCERRADA')
    expect(wrapper.text()).not.toContain('PARTIDA EM ANDAMENTO\n')

    await wrapper.find('.play-again-button').trigger('click')

    expect(wrapper.text()).toContain('Sua vez — você joga com vermelho.')
    expect(wrapper.text()).toContain('PARTIDA EM ANDAMENTO')
    expect(wrapper.text()).toContain('42 espaços vazios')
  })
})
