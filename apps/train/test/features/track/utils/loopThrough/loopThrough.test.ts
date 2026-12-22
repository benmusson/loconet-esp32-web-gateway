/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import jointsTrack from '../../../../../src/features/track/utils/jointsTrack'
import loopThrough from '../../../../../src/features/track/utils/loopThrough'
import trackGeometry from '../../../../../src/features/track/utils/trackGeometry'
import trackPoint from '../../../../../src/features/village/utils/trackPoint'

const square = [
  { x: 200, y: 100 },
  { x: 400, y: 100 },
  { x: 400, y: 300 },
  { x: 200, y: 300 },
]

describe('loopThrough', () => {
  it('puts a joint on every point, running on round the loop', () => {
    const joints = loopThrough(square)
    expect(joints.map(({ x, y }) => ({ x, y }))).toEqual(square)
    expect(joints[0].heading).toBeCloseTo(315)
    expect(joints[1].heading).toBeCloseTo(45)
  })
  it('gives handles a third of the way to the neighbouring points', () => {
    const [joint] = loopThrough(square)
    expect(joint.before).toBeCloseTo(joint.after)
    expect(joint.after).toBeGreaterThan(40)
    expect(joint.after).toBeLessThan(120)
  })
  it('makes a loop that passes through every point', () => {
    const geometry = trackGeometry(jointsTrack(loopThrough(square)))
    geometry.marks.forEach((mark, index) => {
      const point = trackPoint(mark, geometry)
      expect(point.x).toBeCloseTo(square[index].x, 0)
      expect(point.y).toBeCloseTo(square[index].y, 0)
    })
  })
})
