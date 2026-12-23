/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import rangeAt from '../../../src/utils/rangeAt'

describe('rangeAt', () => {
  it('reads the ranges from the API schema', () => {
    expect(rangeAt('zones.*.sensor')).toEqual({ min: 1, max: 2048 })
    expect(rangeAt('zones.*.timeout_s')).toEqual({ min: 5, max: 600 })
    expect(rangeAt('timetable.regular_speed')).toEqual({ min: 1, max: 126 })
    expect(rangeAt('timetable.extra_laps_max')).toEqual({ min: 1, max: 3 })
  })
})
