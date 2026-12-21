/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import formatDateTime from '../../../../../src/features/system/utils/formatDateTime'

describe('formatDateTime', () => {
  it('writes both gateway formats the same way', () => {
    expect(formatDateTime('2026-12-20T08:00:00', 'en-GB')).toBe(
      formatDateTime('Dec 20 2026 08:00:00', 'en-GB')
    )
    expect(formatDateTime('2026-12-20T17:05:00', 'en-GB')).toBe(
      '20 Dec 2026, 17:05'
    )
  })
  it('keeps text that is not a date', () => {
    expect(formatDateTime('soon')).toBe('soon')
  })
})
