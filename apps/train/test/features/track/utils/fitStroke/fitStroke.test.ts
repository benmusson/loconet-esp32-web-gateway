/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import fitStroke, {
  loopArea,
} from '../../../../../src/features/track/utils/fitStroke'
import jointsTrack from '../../../../../src/features/track/utils/jointsTrack'
import trackGeometry from '../../../../../src/features/track/utils/trackGeometry'

const wobbly = (count: number, radius: number) =>
  Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2
    const wobble = index % 2 === 0 ? 4 : -4
    return {
      x: 400 + Math.cos(angle) * (radius * 2 + wobble),
      y: 190 + Math.sin(angle) * (radius + wobble),
    }
  })

describe('fitStroke', () => {
  it('fits a few smooth joints to a rough loop', () => {
    const joints = fitStroke(wobbly(300, 100)) as NonNullable<
      ReturnType<typeof fitStroke>
    >
    expect(joints.length).toBeGreaterThanOrEqual(6)
    expect(joints.length).toBeLessThanOrEqual(14)
    for (const joint of joints) {
      const across = ((joint.x - 400) / 200) ** 2 + ((joint.y - 190) / 100) ** 2
      expect(Math.sqrt(across)).toBeCloseTo(1, 0)
    }
  })
  it('closes the loop smoothly', () => {
    const joints = fitStroke(wobbly(200, 90)) ?? []
    const geometry = trackGeometry(jointsTrack(joints))
    geometry.points.forEach((point, index) => {
      const next = geometry.points[(index + 1) % geometry.points.length]
      const turn = Math.abs(((next.angle - point.angle + 540) % 360) - 180)
      expect(turn).toBeLessThan(6)
    })
  })
  it('keeps the way the finger went round', () => {
    const stroke = wobbly(200, 90)
    expect(Math.sign(loopArea(fitStroke(stroke) ?? []))).toBe(
      Math.sign(loopArea(stroke))
    )
  })
  it('refuses a scribble too small or too thin to be a loop', () => {
    expect(fitStroke(wobbly(40, 10))).toBeNull()
    const line = Array.from({ length: 50 }, (_, index) => ({
      x: 100 + index * 10,
      y: 200,
    }))
    expect(fitStroke(line)).toBeNull()
    expect(fitStroke([])).toBeNull()
  })
})
