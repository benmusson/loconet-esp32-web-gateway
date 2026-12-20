import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
import nextStation from '../../../src/utils/nextStation'

const config = trainConfig()

describe('nextStation', () => {
  it('finds the next station going round in order', () => {
    expect(nextStation(config, 1)).toBe(4)
    expect(nextStation(config, 5)).toBe(1)
  })
  it('comes back to the only station a lap later', () => {
    const one = trainConfig()
    one.zones = one.zones.map((zone, index) => ({
      ...zone,
      station: index === 2,
    }))
    expect(nextStation(one, 3)).toBe(3)
  })
  it('is null with no stations or no position', () => {
    const none = trainConfig()
    none.zones = none.zones.map((zone) => ({ ...zone, station: false }))
    expect(nextStation(none, 1)).toBeNull()
    expect(nextStation(config, null)).toBeNull()
  })
})
