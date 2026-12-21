/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import missingZones from '../../../../../src/features/testLap/utils/missingZones'

describe('missingZones', () => {
  it('lists the zones that have not answered', () => {
    const zones = trainConfig().zones.slice(0, 3)
    expect(missingZones(zones, [true, false, true])).toEqual([
      { number: 2, name: 'Eastgate', sensor: 2 },
    ])
  })
  it('is empty when every zone answered', () => {
    expect(missingZones(trainConfig().zones.slice(0, 2), [true, true])).toEqual(
      []
    )
  })
})
