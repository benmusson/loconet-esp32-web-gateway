import { describe, expect, it } from 'vitest'
import lapTimes from '../../../src/utils/lapTimes'

describe('lapTimes', () => {
  it('measures from one entry into zone 1 to the next', () => {
    const laps = lapTimes([
      { zone: 1, at: 1_000, gap: null },
      { zone: 2, at: 5_000, gap: 4_000 },
      { zone: 1, at: 31_000, gap: 26_000 },
      { zone: 2, at: 35_000, gap: 4_000 },
      { zone: 1, at: 62_000, gap: 27_000 },
    ])
    expect(laps).toEqual([
      { start: 1_000, duration: 30_000 },
      { start: 31_000, duration: 31_000 },
    ])
  })
  it('has no laps before the train has been round once', () => {
    expect(lapTimes([{ zone: 1, at: 1_000, gap: null }])).toEqual([])
  })
})
