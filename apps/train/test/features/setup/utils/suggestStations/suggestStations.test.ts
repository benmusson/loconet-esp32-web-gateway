/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import suggestStations from '../../../../../src/features/setup/utils/suggestStations'

describe('suggestStations', () => {
  it('picks the second and fourth zones when none are stations', () => {
    const zones = trainConfig().zones.map((zone) => ({
      ...zone,
      station: false,
    }))
    expect(suggestStations(zones).map((zone) => zone.station)).toEqual([
      false,
      true,
      false,
      true,
      false,
      false,
      false,
      false,
    ])
  })
  it('keeps stations already picked', () => {
    const zones = trainConfig().zones.map((zone, index) => ({
      ...zone,
      station: index === 6,
    }))
    expect(suggestStations(zones)).toEqual(zones)
  })
})
