import { describe, expect, it } from 'vitest'

import lapTimeText from '../../../src/utils/lapTimeText'

describe('lapTimeText', () => {
  it('gives short laps in seconds', () => {
    expect(lapTimeText(42_400)).toBe('last lap 42 s')
  })
  it('gives longer laps in minutes and seconds', () => {
    expect(lapTimeText(65_000)).toBe('last lap 1 min 5 s')
    expect(lapTimeText(120_000)).toBe('last lap 2 min')
  })
  it('is null before a full lap', () => {
    expect(lapTimeText(null)).toBeNull()
  })
})
