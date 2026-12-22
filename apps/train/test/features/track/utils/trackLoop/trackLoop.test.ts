/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DEFAULT_TRACK } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import chainPath from '../../../../../src/features/track/utils/chainPath'
import chainPieces from '../../../../../src/features/track/utils/chainPieces'
import flipPiece from '../../../../../src/features/track/utils/flipPiece'
import { shiftPiece } from '../../../../../src/features/track/utils/movePiece'
import trackLoop, {
  GAP,
} from '../../../../../src/features/track/utils/trackLoop'
import trackPath from '../../../../../src/features/track/utils/trackPath'
import {
  curvePiece,
  straightPiece,
} from '../../../../../src/features/track/utils/trackPieces'

const oval = {
  start: { x: 300, y: 260, heading: 0 },
  segments: [
    straightPiece(100),
    straightPiece(100),
    curvePiece(50, 90),
    curvePiece(50, 90),
    straightPiece(100),
    straightPiece(100),
    curvePiece(50, 90),
    curvePiece(50, 90),
  ],
}

function nearest(
  point: { x: number; y: number },
  line: readonly { x: number; y: number }[]
) {
  return Math.min(
    ...line.map((other) => Math.hypot(other.x - point.x, other.y - point.y))
  )
}

describe('trackLoop', () => {
  it('finds the default loop closed, every piece in order', () => {
    const loop = trackLoop(DEFAULT_TRACK.pieces)
    expect(loop.closed).toBe(true)
    expect(loop.extras).toEqual([])
    expect(loop.free).toEqual([])
    expect(loop.runs.map(({ piece }) => piece)).toEqual(
      DEFAULT_TRACK.pieces.map((_, index) => index)
    )
  })
  it('closes an eight piece oval on its own, the same shape as laid from its start', () => {
    const pieces = chainPieces(oval)
    expect(pieces).toHaveLength(8)
    const loop = trackLoop(pieces)
    expect(loop.closed).toBe(true)
    expect(loop.runs.every(({ reversed }) => !reversed)).toBe(true)
    const laid = trackPath({ pieces, zones: [] }).points
    const before = chainPath(oval).points
    for (const point of laid) expect(nearest(point, before)).toBeLessThan(1.5)
    for (const point of before) expect(nearest(point, laid)).toBeLessThan(1.5)
  })
  it('follows pieces laid the other way round', () => {
    const pieces = chainPieces(oval)
    pieces[3] = flipPiece(pieces[3])
    const loop = trackLoop(pieces)
    expect(loop.closed).toBe(true)
    expect(loop.runs[3]).toEqual({ piece: 3, reversed: true })
  })
  it('closes the longest run with a gap when the pieces don’t meet', () => {
    const pieces = chainPieces(oval)
    pieces[5] = shiftPiece(pieces[5], { x: 0, y: -40 })
    const loop = trackLoop(pieces)
    expect(loop.closed).toBe(false)
    expect(loop.extras).toEqual([5])
    expect(loop.runs.filter(({ piece }) => piece === GAP)).toHaveLength(1)
    expect(loop.free).toHaveLength(4)
    expect(trackPath({ pieces, zones: [] }).points.length).toBeGreaterThan(100)
  })
  it('starts at the first piece of the loop in the list', () => {
    const pieces = chainPieces(oval)
    const moved = [pieces[4], ...pieces.slice(0, 4), ...pieces.slice(5)]
    expect(trackLoop(moved).runs[0]).toEqual({ piece: 0, reversed: false })
  })
})
