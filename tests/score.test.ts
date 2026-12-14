import { beforeEach, describe, expect, it } from 'vitest'
import { readScore, saveScore } from '../src/storage/score'

describe('placar salvo no aparelho', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('começa zerado, salva e restaura o placar', () => {
    expect(readScore()).toEqual({ human: 0, cpu: 0 })

    saveScore({ human: 3, cpu: 2 })

    expect(readScore()).toEqual({ human: 3, cpu: 2 })
  })

  it('ignora dados inválidos salvos por outra versão ou por outra origem', () => {
    const invalidValues = [
      '{"human":-1,"cpu":"2"}',
      '{"human":1.5,"cpu":2}',
      '{"human":1}',
      'null',
      'não é json',
    ]

    for (const value of invalidValues) {
      localStorage.setItem('connect-four-vue:score', value)
      expect(readScore()).toEqual({ human: 0, cpu: 0 })
    }
  })
})
