/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import jointsTrack from '../../../../../src/features/track/utils/jointsTrack'
import loopThrough from '../../../../../src/features/track/utils/loopThrough'
import splitSpan from '../../../../../src/features/track/utils/splitSpan'
import trackGeometry from '../../../../../src/features/track/utils/trackGeometry'
import trackPoint from '../../../../../src/features/village/utils/trackPoint'

const joints = loopThrough([
  { x: 200, y: 100 },
  { x: 500, y: 120 },
  { x: 520, y: 280 },
  { x: 180, y: 260 },
])

describe('splitSpan', () => {
  it('adds a joint halfway along the piece without changing the loop', () => {
    const split = splitSpan(joints, 1)
    expect(split).toHaveLength(5)
    const before = trackGeometry(jointsTrack(joints))
    const after = trackGeometry(jointsTrack(split))
    expect(after.length).toBeCloseTo(before.length, -1)
    for (let step = 0; step < 50; step++) {
      const a = trackPoint(step / 50, before)
      const b = trackPoint(step / 50, after)
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(2)
    }
  })
  it('splits the piece back to the first joint after the last', () => {
    expect(splitSpan(joints, 3)[4].x).toBeLessThan(200)
  })
})
