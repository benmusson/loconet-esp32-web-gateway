/* SPDX-License-Identifier: GPL-3.0-or-later */
import { rules } from '@loconet-web-gateway/api/rules'
import { describe, expect, it } from 'vitest'

import ruleAt from '../../../src/utils/ruleAt'

describe('ruleAt', () => {
  it('finds a field in each of the settings', () => {
    expect(ruleAt('zones.2.sensor')).toBe(rules.TrainZone.properties.sensor)
    expect(ruleAt('moments.dusk.gap_s')).toBe(rules.LightsDusk.properties.gap_s)
    expect(ruleAt('buildings.*.lights.first_led')).toBe(
      rules.VillageLights.properties.first_led
    )
  })
  it('finds nothing for a path no settings have', () => {
    expect(ruleAt('nowhere.at.all')).toBeUndefined()
    expect(ruleAt('zones.0.nothing')).toBeUndefined()
  })
})
