/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import nextStation from '../../../src/utils/nextStation'

const config = trainConfig()

describe('nextStation', () => {
  it('finds the next station going forward', () => {
    expect(nextStation(config, 2)).toBe(4)
    expect(nextStation(config, 5)).toBe(2)
  })
  it('finds the next station in reverse', () => {
    expect(nextStation(config, 3, 'reverse')).toBe(2)
    expect(nextStation(config, 1, 'reverse')).toBe(4)
  })
  it('comes back to the only station a lap later', () => {
    const one = trainConfig()
    one.zones = one.zones.map((zone, index) => ({
      ...zone,
      station: index === 2,
    }))
    expect(nextStation(one, 3)).toBe(3)
    expect(nextStation(one, 3, 'reverse')).toBe(3)
  })
  it('is null with no stations or no position', () => {
    const none = trainConfig()
    none.zones = none.zones.map((zone) => ({ ...zone, station: false }))
    expect(nextStation(none, 1)).toBeNull()
    expect(nextStation(config, null)).toBeNull()
  })
})
