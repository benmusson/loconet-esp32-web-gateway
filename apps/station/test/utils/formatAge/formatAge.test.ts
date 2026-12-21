/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import formatAge from '../../../src/utils/formatAge'

describe('formatAge', () => {
  it('says never for a missing time', () => {
    expect(formatAge(null, 1_000)).toBe('never')
  })
  it('says nothing when the current time is unknown', () => {
    expect(formatAge(1_000, null)).toBe('')
  })
  it('counts seconds, minutes and hours', () => {
    expect(formatAge(1_000, 1_500)).toBe('just now')
    expect(formatAge(0, 12_000)).toBe('12 s ago')
    expect(formatAge(0, 300_000)).toBe('5 min ago')
    expect(formatAge(0, 7_200_000)).toBe('2 h ago')
  })
})
