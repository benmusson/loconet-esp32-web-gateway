/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import tripClock from '../../../../../src/features/board/utils/tripClock'

describe('tripClock', () => {
  it('adds the estimate to when it arrived', () => {
    expect(tripClock(30_000, 1_000)?.getTime()).toBe(31_000)
  })
  it('is null without an estimate', () => {
    expect(tripClock(null, 1_000)).toBeNull()
    expect(tripClock(5, null)).toBeNull()
  })
})
