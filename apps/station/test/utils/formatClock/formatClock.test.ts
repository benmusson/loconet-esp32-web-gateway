/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import formatClock from '../../../src/utils/formatClock'

describe('formatClock', () => {
  it('shows local time with milliseconds', () => {
    const time = new Date(2026, 0, 2, 3, 4, 5, 67).getTime()
    expect(formatClock(time)).toBe('03:04:05.067')
  })
})
