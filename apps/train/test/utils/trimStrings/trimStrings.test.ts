/* SPDX-License-Identifier: GPL-3.0-or-later */
import { defaults, rules } from '@loconet-web-gateway/api/rules'
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import trimStrings from '../../../src/utils/trimStrings'

describe('trimStrings', () => {
  it('trims the texts in lists and objects', () => {
    const config = trainConfig()
    config.zones[0].name = '  Upper '
    config.schedule.time_zone = ' UTC0 '
    const trimmed = trimStrings(rules.TrainConfig, config)
    expect(trimmed.zones[0].name).toBe('Upper')
    expect(trimmed.schedule.time_zone).toBe('UTC0')
    expect(config.zones[0].name).toBe('  Upper ')
  })
  it('looks inside a value that may be nothing', () => {
    const value = structuredClone(defaults.LightsConfig)
    value.location = { name: ' Town ', latitude: 1, longitude: 2 }
    expect(trimStrings(rules.LightsConfig, value).location?.name).toBe('Town')
    expect(
      trimStrings(rules.LightsConfig, { ...value, location: null }).location
    ).toBeNull()
  })
})
