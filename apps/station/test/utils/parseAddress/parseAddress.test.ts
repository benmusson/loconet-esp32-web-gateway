import { describe, expect, it } from 'vitest'

import parseAddress from '../../../src/utils/parseAddress'

describe('parseAddress', () => {
  it('reads whole numbers in range', () => {
    expect(parseAddress('3', 0, 9999)).toBe(3)
    expect(parseAddress(' 0 ', 0, 9999)).toBe(0)
  })
  it('rejects empty, fractional, negative and out-of-range text', () => {
    expect(parseAddress('', 0, 9999)).toBeNull()
    expect(parseAddress('2.5', 0, 9999)).toBeNull()
    expect(parseAddress('-1', 0, 9999)).toBeNull()
    expect(parseAddress('0', 1, 2048)).toBeNull()
    expect(parseAddress('10000', 0, 9999)).toBeNull()
  })
})
