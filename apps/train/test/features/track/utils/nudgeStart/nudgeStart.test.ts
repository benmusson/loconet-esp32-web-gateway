/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import nudgeStart from '../../../../../src/features/track/utils/nudgeStart'

const zones = [
  { sensor: 1, start: 9500 },
  { sensor: 2, start: 2000 },
  { sensor: 3, start: 6000 },
]

describe('nudgeStart', () => {
  it('moves a zone start along the loop', () => {
    expect(nudgeStart(zones, 1, 0.3)[1].start).toBe(3000)
  })
  it('keeps it between the starts either side, across the loop start', () => {
    expect(nudgeStart(zones, 1, 0.7)[1].start).toBe(5900)
    expect(nudgeStart(zones, 1, 0.9)[1].start).toBe(9600)
    expect(nudgeStart(zones, 0, 0.05)[0].start).toBe(500)
  })
})
