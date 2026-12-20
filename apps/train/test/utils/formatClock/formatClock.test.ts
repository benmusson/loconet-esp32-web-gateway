import { describe, expect, it } from 'vitest'

import formatClock from '../../../src/utils/formatClock'

describe('formatClock', () => {
  it('reads times the local way', () => {
    expect(formatClock('17:00', 'en-US')).toBe('5:00 pm')
    expect(formatClock('17:30', 'en-GB')).toBe('17:30')
  })
  it('takes dates', () => {
    expect(formatClock(new Date(2026, 11, 24, 18, 42), 'en-US')).toBe('6:42 pm')
  })
  it('leaves other text alone', () => {
    expect(formatClock('soon', 'en-GB')).toBe('soon')
  })
})
