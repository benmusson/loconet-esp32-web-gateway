/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import moveFlexNode, {
  flexNodePoint,
} from '../../../../../src/features/track/utils/flexNodes'
import newPiece from '../../../../../src/features/track/utils/newPiece'
import placedPiece from '../../../../../src/features/track/utils/placedPiece'
import snapFlexEnd from '../../../../../src/features/track/utils/snapFlexEnd'
import { straightPiece } from '../../../../../src/features/track/utils/trackPieces'

describe('flexNodes', () => {
  it('turns the track at an end towards its dragged handle', () => {
    const flex = newPiece('flex', { x: 400, y: 200 })
    const moved = moveFlexNode(flex, 'start_handle', {
      x: flex.x,
      y: flex.y + 30,
    })
    expect(moved).toMatchObject({ heading: 90, start_handle: 30 })
    expect(flexNodePoint(moved, 'start_handle')).toEqual({
      x: flex.x,
      y: flex.y + 30,
    })
  })
  it('snaps a dragged end onto a free end, facing it', () => {
    const straight = placedPiece(
      { x: 200, y: 200, heading: 0 },
      straightPiece(100)
    )
    const flex = newPiece('flex', { x: 400, y: 260 })
    const snapped = snapFlexEnd([straight, flex], 1, 'start', {
      x: 305,
      y: 196,
    })
    expect(snapped).toMatchObject({ x: 300, y: 200, heading: 0 })
  })
})
