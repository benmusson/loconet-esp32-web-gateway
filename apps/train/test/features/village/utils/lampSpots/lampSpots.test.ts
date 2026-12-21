/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import lampSpots from '../../../../../src/features/village/utils/lampSpots'
import trackPoint, {
  VILLAGE_TRACK,
} from '../../../../../src/features/village/utils/trackPoint'

describe('lampSpots', () => {
  it('stands one lamp beside the track where each zone begins', () => {
    const starts = [0, 0.25, 0.5, 0.75]
    const lamps = lampSpots(starts, VILLAGE_TRACK)
    expect(lamps).toHaveLength(4)
    lamps.forEach((lamp, index) => {
      const track = trackPoint(starts[index], VILLAGE_TRACK)
      expect(Math.hypot(lamp.x - track.x, lamp.y - track.y)).toBeCloseTo(15)
    })
  })
  it('stands outside the loop in front of the front straight', () => {
    const [lamp] = lampSpots([0], VILLAGE_TRACK)
    expect(lamp.y).toBeCloseTo(185)
  })
  it('stands inside the loop where outside would be off the edge', () => {
    const short = { ...VILLAGE_TRACK, height: 190 }
    const [lamp] = lampSpots([0], short)
    expect(lamp.y).toBeCloseTo(155)
  })
})
