/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'
import chainPath from '../../../../../src/features/track/utils/chainPath'
import mergePieces from '../../../../../src/features/track/utils/mergePieces'
import type { TrackChain } from '../../../../../src/features/track/utils/trackChain'
import {
  curvePiece,
  straightPiece,
} from '../../../../../src/features/track/utils/trackPieces'

describe('mergePieces', () => {
  it('joins the last piece round to the first without changing the shape', () => {
    const corner = curvePiece(55, 90)
    const track: TrackChain = {
      start: { x: 300, y: 290, heading: 0 },
      segments: [
        straightPiece(60),
        corner,
        straightPiece(100),
        corner,
        straightPiece(200),
        corner,
        straightPiece(100),
        corner,
        straightPiece(140),
      ],
    }
    const merged = mergePieces(track)
    expect(merged.segments).toHaveLength(8)
    expect(merged.segments[0]).toMatchObject({ kind: 'straight', length: 200 })
    expect(merged.start).toEqual({ x: 160, y: 290, heading: 0 })
    expect(chainPath(merged).points.length).toBeCloseTo(
      chainPath(track).points.length,
      -1
    )
  })
  it('keeps curves of different radii or ways apart', () => {
    const track: TrackChain = {
      start: { x: 300, y: 290, heading: 0 },
      segments: [curvePiece(55, 90), curvePiece(80, 90), curvePiece(80, -90)],
    }
    expect(mergePieces(track).segments).toHaveLength(3)
  })
})
