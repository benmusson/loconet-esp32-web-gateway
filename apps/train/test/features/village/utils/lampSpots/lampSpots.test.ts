/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import chainPieces from '../../../../../src/features/track/utils/chainPieces'
import trackGeometry, {
  DEFAULT_TRACK_GEOMETRY,
} from '../../../../../src/features/track/utils/trackGeometry'
import {
  curvePiece,
  straightPiece,
} from '../../../../../src/features/track/utils/trackPieces'
import clearOfTrack from '../../../../../src/features/village/utils/clearOfTrack'
import lampSpots from '../../../../../src/features/village/utils/lampSpots'
import sceneryBox from '../../../../../src/features/village/utils/sceneryBox'
import trackPoint from '../../../../../src/features/village/utils/trackPoint'

describe('lampSpots', () => {
  it('stands one lamp beside the track where each zone begins', () => {
    const starts = [0, 0.25, 0.5, 0.75]
    const lamps = lampSpots(starts, DEFAULT_TRACK_GEOMETRY)
    expect(lamps).toHaveLength(4)
    lamps.forEach((lamp, index) => {
      const track = trackPoint(starts[index], DEFAULT_TRACK_GEOMETRY)
      expect([15, 27]).toContain(
        Math.round(Math.hypot(lamp.x - track.x, lamp.y - track.y))
      )
      expect(
        clearOfTrack(
          sceneryBox({ kind: 'lamp', ...lamp, size: 100 }),
          DEFAULT_TRACK_GEOMETRY,
          9
        )
      ).toBe(true)
    })
  })
  it('stands outside the loop in front of the front straight, its head below the rails', () => {
    const [lamp] = lampSpots([0], DEFAULT_TRACK_GEOMETRY)
    expect(lamp.y).toBeCloseTo(197)
  })
  it('keeps every lamp clear of the other side of a tight loop, leaving out one that fits nowhere', () => {
    const narrow = trackGeometry({
      pieces: chainPieces({
        start: { x: 300, y: 58, heading: 0 },
        segments: [
          straightPiece(200),
          curvePiece(10, -180),
          straightPiece(200),
          curvePiece(10, -180),
        ],
      }),
      zones: [],
    })
    const starts = [0.1, 0.2, 0.6, 0.7]
    const lamps = lampSpots(starts, narrow)
    for (const lamp of lamps) {
      const box = sceneryBox({ kind: 'lamp', ...lamp, size: 100 })
      expect(clearOfTrack(box, narrow, 9)).toBe(true)
      expect(lamp.y).toBeGreaterThan(narrow.horizon)
    }
    expect(lamps.length).toBeGreaterThan(0)
    expect(lamps.length).toBeLessThan(starts.length)
  })
  it('stands inside the loop where outside would be off the edge', () => {
    const short = { ...DEFAULT_TRACK_GEOMETRY, height: 190 }
    const [lamp] = lampSpots([0], short)
    expect(lamp.y).toBeCloseTo(155)
  })
})
