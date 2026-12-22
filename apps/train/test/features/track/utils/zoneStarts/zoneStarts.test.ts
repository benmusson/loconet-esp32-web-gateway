/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import zoneStarts from '../../../../../src/features/track/utils/zoneStarts'

describe('zoneStarts', () => {
  it('lays zones one after another from a start, wrapping past the loop start', () => {
    expect(zoneStarts([4, 5, 6], [0.5, 0.25, 0.25], 0.9)).toEqual([
      { sensor: 4, start: 9000 },
      { sensor: 5, start: 4000 },
      { sensor: 6, start: 6500 },
    ])
  })
})
