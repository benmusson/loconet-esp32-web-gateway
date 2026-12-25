/* SPDX-License-Identifier: GPL-3.0-or-later */
import { VILLAGE_SCENERY_LIMIT } from '@loconet-web-gateway/api'
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import { DEFAULT_TRACK_GEOMETRY as geometry } from '../../../../../src/features/track/utils/trackGeometry'
import buildingBox from '../../../../../src/features/village/utils/buildingBox'
import isHouse from '../../../../../src/features/village/utils/isHouse'
import placeZones from '../../../../../src/features/village/utils/placeZones'
import scenerySprites from '../../../../../src/features/village/utils/scenerySprites'
import seedScenery from '../../../../../src/features/village/utils/seedScenery'
import seedVillage from '../../../../../src/features/village/utils/seedVillage'
import villageSprites from '../../../../../src/features/village/utils/villageSprites'

const zones = trainConfig().zones
const buildings = seedVillage(zones, geometry)
const { taken } = placeZones(zones, geometry, 1, buildings.map(buildingBox))

const drawn = (
  sprites: { kind: string; x: number; y: number; scale: number; tint: number }[]
) =>
  sprites.map(({ kind, x, y, scale, tint }) => [
    kind,
    x,
    Number(y.toFixed(3)),
    scale,
    tint % 12,
  ])

describe('seedScenery', () => {
  it('draws the village exactly as the plan did before scenery was saved', () => {
    const before = villageSprites(geometry, taken).filter(
      ({ kind }) => !isHouse(kind)
    )
    const after = scenerySprites(seedScenery(geometry, taken), taken)
    expect(after.length).toBeGreaterThan(40)
    expect(drawn(after)).toEqual(drawn(before))
  })
  it('seeds only scenery, never houses, within the limit', () => {
    const seeded = seedScenery(geometry, [])
    expect(seeded.length).toBeLessThanOrEqual(VILLAGE_SCENERY_LIMIT)
    expect(seeded.every(({ kind }) => !isHouse(kind))).toBe(true)
  })
})
