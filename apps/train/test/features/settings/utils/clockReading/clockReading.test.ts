/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import clockReading from '../../../../../src/features/settings/utils/clockReading'

describe('clockReading', () => {
  it('gives the day and time and how the clock was set', () => {
    expect(
      clockReading({ time: '2026-12-25T17:42:09', source: 'manual' }, 'en-US')
    ).toEqual({ time: 'Fri 5:42 pm', source: 'A phone' })
  })
  it('says when the clock is not set', () => {
    expect(clockReading({ time: null, source: 'unset' })).toEqual({
      time: 'Not set',
      source: 'Not set',
    })
  })
})
