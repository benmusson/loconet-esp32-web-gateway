/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import WEEKDAYS, { weekdayName } from '../../../src/utils/weekdays'

describe('weekdays', () => {
  it('starts on Monday', () => {
    expect(WEEKDAYS[0]).toBe('monday')
    expect(WEEKDAYS).toHaveLength(7)
  })
  it('names a day in full or short', () => {
    expect(weekdayName('friday')).toBe('Friday')
    expect(weekdayName('wednesday', true)).toBe('Wed')
  })
})
