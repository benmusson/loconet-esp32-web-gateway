/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import rubberBand from '../../../src/utils/rubberBand'

describe('rubberBand', () => {
  it('does nothing without overshoot', () => {
    expect(rubberBand(0, 80)).toBe(0)
  })
  it('moves less than the finger and never past the range', () => {
    expect(rubberBand(40, 80)).toBeLessThan(40)
    expect(rubberBand(10_000, 80)).toBeLessThan(80)
  })
  it('keeps the direction', () => {
    expect(rubberBand(-40, 80)).toBeCloseTo(-rubberBand(40, 80))
  })
})
