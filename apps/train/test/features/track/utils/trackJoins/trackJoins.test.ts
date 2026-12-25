/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import pieceEnds from '../../../../../src/features/track/utils/pieceEnds'
import placedPiece from '../../../../../src/features/track/utils/placedPiece'
import trackJoins from '../../../../../src/features/track/utils/trackJoins'
import { straightPiece } from '../../../../../src/features/track/utils/trackPieces'

const straight = (x: number, y: number, heading: number) =>
  placedPiece({ x, y, heading }, straightPiece(100))

const joins = (...pieces: ReturnType<typeof straight>[]) =>
  trackJoins(pieceEnds(pieces))

describe('trackJoins', () => {
  it('joins ends that meet facing each other', () => {
    expect(joins(straight(100, 200, 0), straight(201, 200, 0))).toEqual([
      null,
      2,
      1,
      null,
    ])
  })
  it('leaves ends apart, or meeting the same way, free', () => {
    const free = [null, null, null, null]
    expect(joins(straight(100, 200, 0), straight(210, 200, 0))).toEqual(free)
    expect(joins(straight(100, 200, 0), straight(200, 200, 180))).toEqual(free)
  })
  it('joins end to end when one piece runs the other way', () => {
    expect(joins(straight(100, 200, 0), straight(300, 200, 180))[1]).toBe(3)
  })
})
