import { describe, expect, it } from 'vitest'

import arrivalText from '../../../src/utils/arrivalText'

describe('arrivalText', () => {
  it('rounds to whole minutes', () => {
    expect(arrivalText(20_000)).toBe('soon')
    expect(arrivalText(50_000)).toBe('in 1 min')
    expect(arrivalText(250_000)).toBe('in 4 min')
  })
})
