/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import zoneSpan from '../../../../../src/features/village/utils/zoneSpan'

describe('zoneSpan', () => {
  it('shares the loop equally between zones in order', () => {
    expect(zoneSpan(1, 8)).toEqual({ start: 0, end: 0.125, center: 0.0625 })
    expect(zoneSpan(8, 8)).toEqual({ start: 0.875, end: 1, center: 0.9375 })
  })
  it('gives one zone the whole loop', () => {
    expect(zoneSpan(1, 1)).toEqual({ start: 0, end: 1, center: 0.5 })
  })
})
