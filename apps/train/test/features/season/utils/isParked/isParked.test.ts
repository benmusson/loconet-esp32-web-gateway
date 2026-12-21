/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import isParked from '../../../../../src/features/season/utils/isParked'

const config = trainConfig()
const station = config.zones.findIndex((zone) => zone.station) + 1
const plain = config.zones.findIndex((zone) => !zone.station) + 1

describe('isParked', () => {
  it('is parked standing still at a station', () => {
    expect(isParked(train({ state: 'stopped', zone: station }), config)).toBe(
      true
    )
  })
  it('is not parked between stations, moving or on its way', () => {
    expect(isParked(train({ state: 'stopped', zone: plain }), config)).toBe(
      false
    )
    expect(isParked(train({ state: 'stopped', zone: null }), config)).toBe(
      false
    )
    expect(
      isParked(train({ state: 'running', zone: station, speed: 30 }), config)
    ).toBe(false)
    expect(
      isParked(
        train({ state: 'stopped', zone: station, finishing: true }),
        config
      )
    ).toBe(false)
  })
})
