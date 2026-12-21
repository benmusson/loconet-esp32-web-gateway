/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import loopGap from '../../../../../src/features/village/utils/loopGap'

describe('loopGap', () => {
  it('measures ahead in the way the train runs', () => {
    expect(loopGap(0.1, 0.2)).toBeCloseTo(0.1)
    expect(loopGap(0.2, 0.1)).toBeCloseTo(-0.1)
  })
  it('wraps past the end of the loop', () => {
    expect(loopGap(0.95, 0.05)).toBeCloseTo(0.1)
    expect(loopGap(0.05, 0.95)).toBeCloseTo(-0.1)
  })
  it('turns round in reverse', () => {
    expect(loopGap(0.2, 0.1, 'reverse')).toBeCloseTo(0.1)
    expect(loopGap(0.05, 0.95, 'reverse')).toBeCloseTo(0.1)
  })
  it('counts half way round as ahead', () => {
    expect(loopGap(0, 0.5)).toBe(0.5)
  })
})
