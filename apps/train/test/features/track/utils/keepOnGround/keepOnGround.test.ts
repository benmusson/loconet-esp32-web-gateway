/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import keepOnGround, {
  GROUND_MARGIN,
} from '../../../../../src/features/track/utils/keepOnGround'
import { HORIZON } from '../../../../../src/features/village/utils/villagePlan'

describe('keepOnGround', () => {
  it('stops a joint in the sky at the edge of the ground', () => {
    const [joint] = keepOnGround([
      { x: -40, y: 10, heading: 0, before: 0, after: 0 },
    ])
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
})
