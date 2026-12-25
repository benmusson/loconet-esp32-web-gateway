/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import formatMicroseconds from '../../../../../src/features/performance/utils/formatMicroseconds'

describe('formatMicroseconds', () => {
  it('picks µs, ms or s', () => {
    expect(formatMicroseconds(31.4)).toBe('31 µs')
    expect(formatMicroseconds(2400)).toBe('2.4 ms')
    expect(formatMicroseconds(1_250_000)).toBe('1.25 s')
  })
})
