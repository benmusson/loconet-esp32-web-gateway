/* SPDX-License-Identifier: GPL-3.0-or-later */
import { defaults, rules } from '@loconet-web-gateway/api/rules'
import { describe, expect, it } from 'vitest'

import formErrors from '../../../src/utils/formErrors'

const lights = () => structuredClone(defaults.LightsConfig)

describe('formErrors', () => {
  it('finds nothing wrong with a good value', () => {
    expect(formErrors({ rule: rules.LightsConfig, value: lights() })).toEqual(
      {}
    )
  })
  it('checks texts without the spaces round them', () => {
    const value = lights()
    value.wled.address = ' wled.local '
    expect(formErrors({ rule: rules.LightsConfig, value })).toEqual({})
  })
  it('puts the schema first and keeps the rules across fields', () => {
    const value = lights()
    value.wled.address = 'no spaces inside'
    expect(
      formErrors({
        rule: rules.LightsConfig,
        value,
        extra: { 'wled.address': 'Rule.', 'moments.dusk.gap_s': 'Other.' },
        words: { 'wled.address': { pattern: 'Pattern.' } },
      })
    ).toEqual({ 'wled.address': 'Pattern.', 'moments.dusk.gap_s': 'Other.' })
  })
  it('reports the fields inside a value that may be nothing', () => {
    const value = lights()
    value.location = { name: 'Town', latitude: 10000, longitude: 0 }
    expect(formErrors({ rule: rules.LightsConfig, value })).toEqual({
      'location.latitude': 'Enter a whole number from -9000 to 9000.',
    })
  })
  it('uses the words of each field by its pattern', () => {
    const value = lights()
    value.wled.address = 'x'.repeat(70)
    expect(
      formErrors({
        rule: rules.LightsConfig,
        value,
        words: { 'wled.address': { pattern: 'Pattern.' } },
      })
    ).toEqual({ 'wled.address': 'Use 63 characters or fewer.' })
  })
})
