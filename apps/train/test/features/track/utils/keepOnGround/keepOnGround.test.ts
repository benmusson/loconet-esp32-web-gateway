/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import jointsTrack from '../../../../../src/features/track/utils/jointsTrack'
import keepOnGround, {
  GROUND_MARGIN,
} from '../../../../../src/features/track/utils/keepOnGround'
import loopThrough from '../../../../../src/features/track/utils/loopThrough'
import moveJoint from '../../../../../src/features/track/utils/moveJoint'
import trackGeometry from '../../../../../src/features/track/utils/trackGeometry'
import {
  HORIZON,
  PLAN_HEIGHT,
  PLAN_WIDTH,
} from '../../../../../src/features/village/utils/villagePlan'

const loop = loopThrough([
  { x: 200, y: 120 },
  { x: 600, y: 120 },
  { x: 600, y: 280 },
  { x: 200, y: 280 },
])

describe('keepOnGround', () => {
  it('stops a joint dragged into the sky at the edge of the ground', () => {
    const [joint] = keepOnGround(moveJoint(loop, 0, { x: -40, y: 10 }))
    expect(joint).toMatchObject({
      x: GROUND_MARGIN,
      y: HORIZON + GROUND_MARGIN,
    })
  })
  it('shortens a handle that would reach past the edge', () => {
    const [joint] = keepOnGround([
      { x: 400, y: 100, heading: 270, before: 20, after: 90 },
    ])
    expect(joint.after).toBeCloseTo(100 - HORIZON - GROUND_MARGIN)
    expect(joint.before).toBe(20)
  })
  it('keeps every point of the loop on the ground', () => {
    const dragged = moveJoint(loop, 1, { x: 790, y: 0 })
    const geometry = trackGeometry(jointsTrack(dragged))
    for (const point of geometry.points) {
      expect(point.y).toBeGreaterThanOrEqual(HORIZON + GROUND_MARGIN - 0.01)
      expect(point.y).toBeLessThanOrEqual(PLAN_HEIGHT - GROUND_MARGIN + 0.01)
      expect(point.x).toBeGreaterThanOrEqual(GROUND_MARGIN - 0.01)
      expect(point.x).toBeLessThanOrEqual(PLAN_WIDTH - GROUND_MARGIN + 0.01)
    }
  })
})
