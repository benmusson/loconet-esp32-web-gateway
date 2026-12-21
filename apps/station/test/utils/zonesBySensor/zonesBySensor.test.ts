/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import zonesBySensor from '../../../src/utils/zonesBySensor'

describe('zonesBySensor', () => {
  it('numbers the zones from 1 and keys them by sensor', () => {
    const zones = zonesBySensor(trainConfig().zones)
    expect(zones.get(1)).toMatchObject({ number: 1, name: 'Church' })
    expect(zones.get(8)).toMatchObject({ number: 8, name: 'Farm' })
    expect(zones.get(9)).toBeUndefined()
  })
})
