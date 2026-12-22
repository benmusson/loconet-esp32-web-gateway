/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import loopThrough from '../../../../../src/features/track/utils/loopThrough'
import removeJoint from '../../../../../src/features/track/utils/removeJoint'

const four = loopThrough([
  { x: 200, y: 100 },
  { x: 500, y: 100 },
  { x: 500, y: 280 },
  { x: 200, y: 280 },
])

describe('removeJoint', () => {
  it('joins the pieces either side with handles a third of the way across', () => {
    const three = removeJoint(four, 1)
    expect(three.map(({ x, y }) => [x, y])).toEqual([
      [200, 100],
      [500, 280],
      [200, 280],
    ])
    const across = Math.hypot(300, 180) / 3
    expect(three[0].after).toBeCloseTo(across)
    expect(three[1].before).toBeCloseTo(across)
  })
  it('keeps a loop of three joints', () => {
    const three = removeJoint(four, 0)
    expect(removeJoint(three, 0)).toEqual(three)
  })
})
