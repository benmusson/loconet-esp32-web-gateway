/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import sliderFraction from '../../../src/utils/sliderFraction'

describe('sliderFraction', () => {
  it('maps the range to 0..1', () => {
    expect(sliderFraction(0, 0, 126)).toBe(0)
    expect(sliderFraction(63, 0, 126)).toBe(0.5)
    expect(sliderFraction(126, 0, 126)).toBe(1)
  })
  it('clamps values outside the range', () => {
    expect(sliderFraction(-5, 0, 10)).toBe(0)
    expect(sliderFraction(50, 0, 10)).toBe(1)
  })
  it('returns 0 for an empty range', () => {
    expect(sliderFraction(3, 5, 5)).toBe(0)
  })
})
