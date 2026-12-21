/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import integerType from '../../../src/utils/integerType'

describe('integerType', () => {
  it('picks the smallest type that holds the range', () => {
    expect(integerType(0, 126)).toBe('uint8_t')
    expect(integerType(1, 2048)).toBe('uint16_t')
    expect(integerType(-5, 5)).toBe('int32_t')
    expect(integerType(0, undefined)).toBe('int64_t')
  })
})
