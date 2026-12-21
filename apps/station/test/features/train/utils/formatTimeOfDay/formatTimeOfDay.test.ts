/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import formatTimeOfDay from '../../../../../src/features/train/utils/formatTimeOfDay'

describe('formatTimeOfDay', () => {
  it('pads hours and minutes', () => {
    expect(formatTimeOfDay(new Date(2026, 11, 20, 4, 7).getTime())).toBe(
      '04:07'
    )
  })
})
