/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrackSegment, VillageTrack } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import appendPiece from '../../../../../src/features/track/utils/appendPiece'
import buildStart from '../../../../../src/features/track/utils/buildStart'
import closeOpen from '../../../../../src/features/track/utils/closeOpen'
import mergePieces from '../../../../../src/features/track/utils/mergePieces'
import trackGeometry from '../../../../../src/features/track/utils/trackGeometry'
import {
  curvePiece,
  straightPiece,
} from '../../../../../src/features/track/utils/trackPieces'

const times = (count: number, piece: TrackSegment) =>
  Array.from({ length: count }, () => piece)

describe('mergePieces', () => {
  it('builds an oval of four pieces from twenty taps', () => {
    const half = times(6, curvePiece(55, 30))
    const run = times(4, straightPiece(40))
    let track: VillageTrack | null = buildStart()
    for (const piece of [...run, ...half, ...run, ...half]) {
      track = track && appendPiece(track, piece)
    }
    const closed = closeOpen(track as VillageTrack) as VillageTrack
    expect(closed.segments.map(({ kind, turn }) => [kind, turn])).toEqual([
      ['straight', 0],
      ['curve', 180],
      ['straight', 0],
      ['curve', 180],
    ])
  })
  it('joins the last piece round to the first without changing the shape', () => {
    const corner = curvePiece(55, 90)
    const track: VillageTrack = {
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
      zones: [],
    }
    const merged = mergePieces(track)
    expect(merged.segments).toHaveLength(8)
    expect(merged.segments[0]).toMatchObject({ kind: 'straight', length: 200 })
    expect(merged.start).toEqual({ x: 160, y: 290, heading: 0 })
    expect(trackGeometry(merged).length).toBeCloseTo(
      trackGeometry(track).length,
      0
    )
  })
  it('keeps curves of different radii or ways apart', () => {
    const track: VillageTrack = {
      start: { x: 300, y: 290, heading: 0 },
      segments: [curvePiece(55, 90), curvePiece(80, 90), curvePiece(80, -90)],
      zones: [],
    }
    expect(mergePieces(track).segments).toHaveLength(3)
  })
})
