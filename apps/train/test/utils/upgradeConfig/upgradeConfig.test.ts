/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import upgradeConfig from '../../../src/utils/upgradeConfig'

describe('upgradeConfig', () => {
  it('keeps a configuration that is up to date', () => {
    const config = trainConfig()
    expect(upgradeConfig(config)).toEqual(config)
  })
  it('leaves guest mode behind', () => {
    const config = trainConfig()
    expect(upgradeConfig({ ...config, guest_mode: true })).toEqual(config)
  })
  it('makes a timetable and hours from an earlier configuration', () => {
    const { timetable: _, hours: __, zones, ...rest } = trainConfig()
    const upgraded = upgradeConfig({
      ...rest,
      cruise_speed: 40,
      guest_mode: true,
      zones: zones.map((zone) => ({ ...zone, dwell_s: 20 })),
      schedule: {
        enabled: false,
        start: '16:30',
        end: '20:00',
        time_zone: 'GMT0BST,M3.5.0/1,M10.5.0',
      },
    })
    expect(upgraded?.zones).toEqual(zones)
    expect(upgraded).not.toHaveProperty('guest_mode')
    expect(upgraded?.hours).toEqual({
      enabled: false,
      open: '16:30',
      close: '20:00',
      time_zone: 'GMT0BST,M3.5.0/1,M10.5.0',
    })
    expect(upgraded?.timetable).toMatchObject({
      regular_speed: 40,
      leisurely_speed: 26,
      express_speed: 56,
      dwell_min_s: 15,
      dwell_max_s: 30,
    })
  })
  it('is null for anything else', () => {
    expect(upgradeConfig({ zones: [] })).toBeNull()
    expect(upgradeConfig(null)).toBeNull()
  })
})
