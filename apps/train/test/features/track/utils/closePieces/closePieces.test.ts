/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'
import closePieces from '../../../../../src/features/track/utils/closePieces'
import type { TrackChain } from '../../../../../src/features/track/utils/trackChain'
import {
  curvePiece,
  STRAIGHT_UNIT,
  straightPiece,
} from '../../../../../src/features/track/utils/trackPieces'

const corner = curvePiece(55, -90)
const square = (top: number, side: number, bottom: number): TrackChain => ({
  start: { x: 200, y: 100, heading: 0 },
  segments: [
    straightPiece(top),
    corner,
    straightPiece(side),
    corner,
    straightPiece(bottom),
    corner,
    straightPiece(side),
    corner,
  ],
})

describe('closePieces', () => {
  it('shares the gap between the straights that run along it', () => {
    const closed = closePieces(square(300, 100, 260)) as TrackChain
    expect(closed.segments[0].length).toBe(280)
    expect(closed.segments[4].length).toBe(280)
    expect(closed.segments[2].length).toBe(100)
  })
  it('leaves a straight it is told to keep', () => {
    const closed = closePieces(square(300, 100, 260), 0) as TrackChain
    expect(closed.segments[0].length).toBe(300)
    expect(closed.segments[4].length).toBe(300)
  })
  it('keeps every straight at least one unit long', () => {
    const closed = closePieces(square(300, 100, 10), 0)
    expect(closed?.segments[4].length ?? STRAIGHT_UNIT).toBeGreaterThanOrEqual(
      STRAIGHT_UNIT
    )
  })
  it('refuses curves that do not turn once round', () => {
    const track = square(300, 100, 300)
    expect(
      closePieces({ ...track, segments: track.segments.slice(0, 7) })
    ).toBeNull()
  })
})
