/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import timeText from '../../../src/utils/timeText'

describe('timeText', () => {
  it('reads a time the way the locale does', () => {
    expect(timeText('17:00', 'en-US')).toBe('5:00 PM')
    expect(timeText('00:30', 'en-US')).toBe('12:30 AM')
    expect(timeText('17:00', 'en-GB')).toBe('17:00')
  })
  it('is empty without a time', () => {
    expect(timeText('', 'en-US')).toBe('')
  })
})
