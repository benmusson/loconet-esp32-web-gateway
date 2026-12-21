/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import {
  scaleMs,
  stationAhead,
  zoneAhead,
  zoneDistance,
} from '../../../src/train/core/index.ts'
import { villageConfig } from '../../../src/train/settings.ts'

const config = villageConfig(() => false)

describe('route', () => {
  it('goes round the loop either way', () => {
    expect(zoneAhead(config, 8, 'forward')).toBe(1)
    expect(zoneAhead(config, 1, 'reverse')).toBe(8)
    expect(zoneAhead(config, null, 'forward')).toBeNull()
  })

  it('counts a full lap between a zone and itself', () => {
    expect(zoneDistance(config, 2, 4, 'forward')).toBe(2)
    expect(zoneDistance(config, 2, 4, 'reverse')).toBe(6)
    expect(zoneDistance(config, 4, 4, 'forward')).toBe(8)
  })

  it('finds the next station, or the same one after a lap', () => {
    expect(stationAhead(config, 3, 'forward')).toBe(4)
    expect(stationAhead(config, 3, 'reverse')).toBe(2)
    const one = {
      ...config,
      zones: config.zones.map((zone, index) => ({
        ...zone,
        station: index === 1,
      })),
    }
    expect(stationAhead(one, 2, 'forward')).toBe(2)
  })

  it('scales times by speed in whole milliseconds', () => {
    expect(scaleMs(10_000, 40, 25)).toBe(16_000)
    expect(scaleMs(1000, 40, 0)).toBe(1000)
  })
})
