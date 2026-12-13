export type Score = { human: number; cpu: number }

const SCORE_KEY = 'connect-four-vue:score'

export function readScore(): Score {
  try {
    const savedScore = localStorage.getItem(SCORE_KEY)
    if (savedScore === null) return { human: 0, cpu: 0 }

    const parsed: unknown = JSON.parse(savedScore)
    if (typeof parsed === 'object' && parsed !== null && 'human' in parsed && 'cpu' in parsed) {
      const human = parsed.human
      const cpu = parsed.cpu
      if (
        typeof human === 'number' &&
        typeof cpu === 'number' &&
        Number.isInteger(human) &&
        Number.isInteger(cpu) &&
        human >= 0 &&
        cpu >= 0
      ) {
        return { human, cpu }
      }
    }
  } catch {
    // Storage may be unavailable or contain data from an older version.
  }

  return { human: 0, cpu: 0 }
}

export function saveScore(score: Score): void {
  try {
    localStorage.setItem(SCORE_KEY, JSON.stringify(score))
  } catch {
    // The game remains playable when browser storage is disabled.
  }
}
