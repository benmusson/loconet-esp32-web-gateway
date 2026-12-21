/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import formatLocalTime from '../../../src/utils/formatLocalTime'

describe('formatLocalTime', () => {
  it('uses a 12-hour clock in the US', () => {
    expect(formatLocalTime('17:00', 'en-US')).toBe('5:00 pm')
    expect(formatLocalTime('17:30', 'en-US')).toBe('5:30 pm')
  })
  it('uses a 24-hour clock in the UK', () => {
    expect(formatLocalTime('17:00', 'en-GB')).toBe('17:00')
  })
  it('takes dates', () => {
    expect(formatLocalTime(new Date(2026, 11, 24, 18, 42), 'en-US')).toBe(
      '6:42 pm'
    )
  })
  it('leaves other text alone', () => {
    expect(formatLocalTime('soon', 'en-GB')).toBe('soon')
  })
})
