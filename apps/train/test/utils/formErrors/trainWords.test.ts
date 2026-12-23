/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import validateConfig from '../../../src/utils/validateConfig'

describe('validateConfig words', () => {
  it('finds nothing wrong with a good configuration', () => {
    expect(validateConfig(trainConfig())).toEqual({})
  })
  it('says the range of a number from the schema', () => {
    const config = trainConfig()
    config.zones[0].timeout_s = 2
    config.train.address = Number.NaN
    expect(validateConfig(config)).toEqual({
      'zones.0.timeout_s': 'Enter a whole number from 5 to 600.',
      'train.address': 'Enter a whole number from 0 to 9999.',
    })
  })
  it('asks for names and keeps them short', () => {
    const config = trainConfig()
    config.zones[0].name = '   '
    config.train.functions[0].label = 'Far too long a label'
    expect(validateConfig(config)).toEqual({
      'zones.0.name': 'Enter a name.',
      'train.functions.0.label': 'Use 15 characters or fewer.',
    })
  })
  it('asks for times and a time zone', () => {
    const config = trainConfig()
    config.schedule.days[0].start = '25:00'
    config.schedule.time_zone = ' '
    expect(validateConfig(config)).toEqual({
      'schedule.days.0.start': 'Pick a time.',
      'schedule.time_zone': 'Pick a time zone.',
    })
  })
  it('counts places and buttons', () => {
    const config = trainConfig({ zones: [] })
    config.train.functions = Array.from({ length: 9 }, (_, number) => ({
      number,
      label: `F${number}`,
      momentary: false,
      lights: false,
    }))
    expect(validateConfig(config)).toEqual({
      zones: 'Add at least one place.',
      'train.functions': 'Use 8 buttons or fewer.',
    })
  })
})
