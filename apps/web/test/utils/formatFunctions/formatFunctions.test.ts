import { describe, expect, it } from 'vitest'

import formatFunctions from '../../../src/utils/formatFunctions'

describe('formatFunctions', () => {
  it('names the functions that are on', () => {
    expect(formatFunctions([true, false, true])).toBe('F0 F2')
  })
  it('says none when all are off', () => {
    expect(formatFunctions([false, null])).toBe('none')
  })
})
