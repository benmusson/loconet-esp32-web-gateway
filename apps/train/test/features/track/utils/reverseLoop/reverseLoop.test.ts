/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import chainPieces from '../../../../../src/features/track/utils/chainPieces'
import reverseLoop from '../../../../../src/features/track/utils/reverseLoop'
import trackPath from '../../../../../src/features/track/utils/trackPath'
import {
  curvePiece,
  straightPiece,
} from '../../../../../src/features/track/utils/trackPieces'

describe('reverseLoop', () => {
  it('runs the loop the other way from the same start', () => {
    const pieces = chainPieces({
      start: { x: 300, y: 260, heading: 0 },
      segments: [
        straightPiece(200),
        curvePiece(50, 180),
        straightPiece(200),
        curvePiece(50, 180),
      ],
    })
    const before = trackPath({ pieces, zones: [] }).points
    const after = trackPath({ pieces: reverseLoop(pieces), zones: [] }).points
    expect(after[0].x).toBeCloseTo(before[0].x, 0)
    expect(after[0].y).toBeCloseTo(before[0].y, 0)
    expect(after[5].x).toBeLessThan(after[0].x)
  })
})
