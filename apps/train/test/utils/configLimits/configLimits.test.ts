/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import {
  BUTTON_LABEL_LENGTH,
  BUTTON_LIMIT,
  FUNCTION_NUMBERS,
  RANGES,
  ZONE_LIMIT,
  ZONE_NAME_LENGTH,
} from '../../../src/utils/configLimits'

describe('configLimits', () => {
  it('reads the ranges from the API schema', () => {
    expect(RANGES.sensor).toEqual({ min: 1, max: 2048 })
    expect(RANGES.zoneTimeout).toEqual({ min: 5, max: 600 })
    expect(RANGES.tripSpeed).toEqual({ min: 1, max: 126 })
    expect(RANGES.extraLaps).toEqual({ min: 1, max: 3 })
  })
  it('reads the counts and lengths from the API schema', () => {
    expect(ZONE_LIMIT).toBe(16)
    expect(BUTTON_LIMIT).toBe(8)
    expect(ZONE_NAME_LENGTH).toBe(23)
    expect(BUTTON_LABEL_LENGTH).toBe(15)
    expect(FUNCTION_NUMBERS).toHaveLength(29)
  })
})
