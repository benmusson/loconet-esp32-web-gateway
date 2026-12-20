import { describe, expect, it } from 'vitest'

import forwardFraction from '../../../src/utils/forwardFraction'

describe('forwardFraction', () => {
  it('moves forward between two points', () => {
    expect(forwardFraction(0.1, 0.3, 0.5)).toBeCloseTo(0.2)
  })
  it('passes the end of the loop instead of going back', () => {
    expect(forwardFraction(0.9, 0.1, 0.5)).toBeCloseTo(0)
    expect(forwardFraction(0.9, 0.1, 0.75)).toBeCloseTo(0.05)
  })
  it('clamps the progress', () => {
    expect(forwardFraction(0.2, 0.4, 2)).toBeCloseTo(0.4)
    expect(forwardFraction(0.2, 0.4, -1)).toBeCloseTo(0.2)
  })
})
