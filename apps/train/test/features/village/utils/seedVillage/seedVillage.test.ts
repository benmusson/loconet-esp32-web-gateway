/* SPDX-License-Identifier: GPL-3.0-or-later */
import { VillageConfig } from '@loconet-web-gateway/api'
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'

import placeable from '../../../../../src/features/village/utils/placeable'
import seedVillage from '../../../../../src/features/village/utils/seedVillage'
import { VILLAGE_TRACK } from '../../../../../src/features/village/utils/trackPoint'

describe('seedVillage', () => {
  it('starts from the plan’s houses, numbered from 1, without lights', () => {
    const seed = seedVillage([], VILLAGE_TRACK)
    expect(seed.length).toBeGreaterThan(40)
    expect(seed.map(({ id }) => id)).toEqual(seed.map((_, index) => index + 1))
    expect(seed[0]).toMatchObject({
      style: 'timbered',
      x: 108,
      y: 76,
      lights: null,
    })
    expect(Value.Check(VillageConfig, { buildings: seed })).toBe(true)
  })
  it('keeps every house clear of the track', () => {
    expect(
      seedVillage([], VILLAGE_TRACK).every((house) =>
        placeable(house, VILLAGE_TRACK)
      )
    ).toBe(true)
  })
  it('leaves out houses where the zones’ own scenery stands', () => {
    expect(seedVillage(trainConfig().zones, VILLAGE_TRACK).length).toBeLessThan(
      seedVillage([], VILLAGE_TRACK).length
    )
  })
})
