/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import { FITTED } from '../../../../../src/features/village/utils/cameraKeyframes'
import closerPose from '../../../../../src/features/village/utils/closerPose'

const view = {
  point: { x: 100, y: 200 },
  spacing: 11,
  reach: 22,
  center: { x: 187, y: 300 },
  most: 5,
}

describe('closerPose', () => {
  it('zooms until neighbours stand twice the reach apart, the spot in the middle', () => {
    const pose = closerPose(FITTED, view)
    expect(pose.zoom).toBe(4)
    expect(pose.x + pose.zoom * 100).toBe(187)
    expect(pose.y + pose.zoom * 200).toBe(300)
  })
  it('goes no further than allowed, and at least a clear step', () => {
    expect(closerPose(FITTED, { ...view, spacing: 1 }).zoom).toBe(5)
    expect(closerPose(FITTED, { ...view, spacing: 40 }).zoom).toBe(1.6)
  })
  it('works from a camera that is already closer', () => {
    const from = { x: -100, y: -50, zoom: 2 }
    const pose = closerPose(from, view)
    expect(pose.zoom).toBe(5)
    expect(pose.x + pose.zoom * ((100 - from.x) / from.zoom)).toBeCloseTo(187)
  })
})
