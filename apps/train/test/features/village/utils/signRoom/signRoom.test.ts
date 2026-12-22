/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import { overlaps } from '../../../../../src/features/village/utils/mapBox'
import signRoom, {
  growPoint,
  MOST_SIGN_BOOST,
} from '../../../../../src/features/village/utils/signRoom'

const board = (x: number, y: number, grow = '50% 100%') => ({
  box: { x, y, halfWidth: 40, halfHeight: 15 },
  grow: growPoint(grow),
})

const grownBox = ({ box, grow }: ReturnType<typeof board>, scale: number) => {
  const fx = box.x - box.halfWidth + grow.x * box.halfWidth * 2
  const fy = box.y - box.halfHeight + grow.y * box.halfHeight * 2
  return {
    x: fx + (box.x - fx) * scale,
    y: fy + (box.y - fy) * scale,
    halfWidth: box.halfWidth * scale,
    halfHeight: box.halfHeight * scale,
  }
}

describe('signRoom', () => {
  it('lets boards far apart grow all the way', () => {
    expect(signRoom([board(100, 200), board(600, 200)])).toEqual([
      MOST_SIGN_BOOST,
      MOST_SIGN_BOOST,
    ])
  })
  it('keeps boards close together from growing onto each other', () => {
    const boards = [board(300, 200), board(400, 200)]
    const rooms = signRoom(boards)
    expect(rooms[0]).toBeLessThan(MOST_SIGN_BOOST)
    expect(rooms[0]).toBeGreaterThanOrEqual(1)
    expect(
      overlaps(grownBox(boards[0], rooms[0]), grownBox(boards[1], rooms[1]))
    ).toBe(false)
  })
  it('shrinks boards that already touch', () => {
    const rooms = signRoom([board(300, 200), board(330, 200)])
    expect(rooms[0]).toBeLessThan(1)
  })
  it('reads where a board grows from', () => {
    expect(growPoint('0% 50%')).toEqual({ x: 0, y: 0.5 })
  })
})
