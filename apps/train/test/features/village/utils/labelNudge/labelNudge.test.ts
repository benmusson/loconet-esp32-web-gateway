/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import labelNudge from '../../../../../src/features/village/utils/labelNudge'

const rig = {
  screenWidth: 400,
  scale: 0.5,
  view: { x: 0, y: 0 },
  zoom: 2,
  centerX: 200,
  lowestX: -400,
  highestX: 0,
  y: 0,
}
const pose = { x: 0, y: 0, zoom: 2 }
const box = (x: number) => ({ x, y: 100, halfWidth: 40, halfHeight: 8 })

describe('labelNudge', () => {
  it('leaves a name that fits on screen where it is', () => {
    expect(labelNudge(box(200), pose, rig)).toEqual({ x: 0, shown: true })
  })
  it('slides a name in from the left edge', () => {
    const nudge = labelNudge(box(20), pose, rig)
    expect(nudge.shown).toBe(true)
    expect(nudge.x).toBeCloseTo(28)
  })
  it('slides a name in from the right edge', () => {
    const nudge = labelNudge(box(380), pose, rig)
    expect(nudge.x).toBeCloseTo(-28)
  })
  it('hides a name whose middle has left the screen', () => {
    expect(labelNudge(box(-10), pose, rig)).toEqual({ x: 0, shown: false })
    expect(labelNudge(box(410), pose, rig).shown).toBe(false)
  })
  it('follows the camera as it pans', () => {
    const panned = { ...pose, x: -200 }
    expect(labelNudge(box(220), panned, rig).x).toBeCloseTo(28)
  })
})
