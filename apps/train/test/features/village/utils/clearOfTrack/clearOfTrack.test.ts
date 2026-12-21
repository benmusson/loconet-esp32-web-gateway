/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import clearOfTrack from '../../../../../src/features/village/utils/clearOfTrack'
import { VILLAGE_TRACK } from '../../../../../src/features/village/utils/trackPoint'

const box = { halfWidth: 10, halfHeight: 10 }

describe('clearOfTrack', () => {
  it('is false for a box on the rails', () => {
    expect(clearOfTrack({ ...box, x: 400, y: 170 }, VILLAGE_TRACK, 0)).toBe(
      false
    )
  })
  it('is true for a box between the straights', () => {
    expect(clearOfTrack({ ...box, x: 400, y: 131 }, VILLAGE_TRACK, 8)).toBe(
      true
    )
  })
  it('keeps the margin from the middle of the track', () => {
    expect(clearOfTrack({ ...box, x: 400, y: 190 }, VILLAGE_TRACK, 8)).toBe(
      true
    )
    expect(clearOfTrack({ ...box, x: 400, y: 185 }, VILLAGE_TRACK, 8)).toBe(
      false
    )
  })
})
