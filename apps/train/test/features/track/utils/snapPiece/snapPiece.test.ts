/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import placedPiece from '../../../../../src/features/track/utils/placedPiece'
import snapPiece from '../../../../../src/features/track/utils/snapPiece'
import trackLoop from '../../../../../src/features/track/utils/trackLoop'
import {
  curvePiece,
  straightPiece,
} from '../../../../../src/features/track/utils/trackPieces'

const first = placedPiece({ x: 200, y: 200, heading: 0 }, straightPiece(100))

describe('snapPiece', () => {
  it('turns and shifts a piece so its end meets a free end exactly', () => {
    const near = placedPiece(
      { x: 306, y: 205, heading: 10 },
      curvePiece(55, 30)
    )
    const { piece, to } = snapPiece([first, near], 1, near)
    expect(to).toMatchObject({ piece: 0, side: 1 })
    expect(piece).toMatchObject({ x: 300, y: 200, heading: 0, turn: 30 })
    expect(trackLoop([first, piece]).free).toHaveLength(2)
  })
  it('meets with its far end when that one comes nearer', () => {
    const backwards = placedPiece(
      { x: 402, y: 196, heading: 175 },
      straightPiece(100)
    )
    const { piece } = snapPiece([first, backwards], 1, backwards)
    expect(piece).toMatchObject({ x: 400, y: 200, heading: 180 })
  })
  it('stays where it is out of reach', () => {
    const far = placedPiece({ x: 340, y: 240, heading: 0 }, straightPiece(100))
    expect(snapPiece([first, far], 1, far)).toEqual({ piece: far, to: null })
  })
})
