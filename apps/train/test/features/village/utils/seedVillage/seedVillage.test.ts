/* SPDX-License-Identifier: GPL-3.0-or-later */
import { DEFAULT_TRACK, VillageConfig } from '@loconet-web-gateway/api'
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'
import { DEFAULT_TRACK_GEOMETRY } from '../../../../../src/features/track/utils/trackGeometry'
import placeable from '../../../../../src/features/village/utils/placeable'
import seedVillage from '../../../../../src/features/village/utils/seedVillage'

describe('seedVillage', () => {
  it('starts from the plan’s houses, numbered from 1, without lights', () => {
    const seed = seedVillage([], DEFAULT_TRACK_GEOMETRY)
    expect(seed.length).toBeGreaterThan(40)
    expect(seed.map(({ id }) => id)).toEqual(seed.map((_, index) => index + 1))
    expect(seed[0]).toMatchObject({
      style: 'timbered',
      x: 108,
      y: 76,
      lights: null,
    })
    expect(
      Value.Check(VillageConfig, {
        buildings: seed,
        track: DEFAULT_TRACK,
        scenery: [],
        scenery_saved: true,
      })
    ).toBe(true)
  })
  it('keeps every house clear of the track', () => {
    expect(
      seedVillage([], DEFAULT_TRACK_GEOMETRY).every((house) =>
        placeable(house, DEFAULT_TRACK_GEOMETRY)
      )
    ).toBe(true)
  })
  it('leaves out houses where the zones’ own scenery stands', () => {
    expect(
      seedVillage(trainConfig().zones, DEFAULT_TRACK_GEOMETRY).length
    ).toBeLessThan(seedVillage([], DEFAULT_TRACK_GEOMETRY).length)
  })
})
