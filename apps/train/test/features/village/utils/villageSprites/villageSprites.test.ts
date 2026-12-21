/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import clearOfTrack from '../../../../../src/features/village/utils/clearOfTrack'
import { SPRITES } from '../../../../../src/features/village/utils/sceneryPlan'
import { VILLAGE_TRACK } from '../../../../../src/features/village/utils/trackPoint'
import villageSprites from '../../../../../src/features/village/utils/villageSprites'

describe('villageSprites', () => {
  it('stands the village on its plan, keeping every piece off the rails', () => {
    const sprites = villageSprites(VILLAGE_TRACK, [])
    expect(sprites.length).toBeGreaterThan(SPRITES.length * 0.9)
    for (const { box } of sprites) {
      expect(clearOfTrack(box, VILLAGE_TRACK, 8)).toBe(true)
    }
  })
  it('stands each piece on its base, its box rising above it', () => {
    const [first] = villageSprites(VILLAGE_TRACK, [])
    expect(first.box.y + first.box.halfHeight).toBeCloseTo(first.y)
    expect(first.box.x).toBe(first.x)
  })
  it('leaves out pieces in the way of a zone’s own scenery', () => {
    const all = villageSprites(VILLAGE_TRACK, [])
    const [first] = all
    const fewer = villageSprites(VILLAGE_TRACK, [
      { x: first.x, y: first.box.y, halfWidth: 2, halfHeight: 2 },
    ])
    expect(fewer.map(({ key }) => key)).not.toContain(first.key)
    expect(fewer.length).toBeLessThan(all.length)
  })
})
