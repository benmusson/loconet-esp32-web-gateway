/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import configRules from '../../../src/utils/configRules'

describe('configRules', () => {
  it('finds nothing wrong with a good configuration', () => {
    expect(configRules(trainConfig())).toEqual({})
  })
  it('needs a station and a different track spot for each place', () => {
    const config = trainConfig()
    config.zones = config.zones.map((zone) => ({ ...zone, station: false }))
    config.zones[1].sensor = config.zones[0].sensor
    expect(configRules(config)).toEqual({
      zones: 'Pick at least one station.',
      'zones.1.sensor': 'Another place uses this track spot.',
    })
  })
  it('keeps the waits in order and the speeds under the top speed', () => {
    const config = trainConfig()
    config.timetable.dwell_min_s = 60
    config.timetable.dwell_max_s = 30
    config.train.speed_limit = 45
    expect(configRules(config)).toEqual({
      'timetable.dwell_max_s': 'Make it at least the shortest wait.',
      'timetable.express_speed': 'Keep it at or below the top speed.',
    })
  })
  it('wants one lights button that is not a hold button, and different numbers', () => {
    const config = trainConfig()
    config.train.functions = [
      { number: 0, label: 'Lights', momentary: true, lights: true },
      { number: 0, label: 'Lamp', momentary: false, lights: true },
    ]
    expect(configRules(config)).toEqual({
      'train.functions': 'Pick one button for the lights.',
      'train.functions.0.momentary': 'The lights can’t be a hold button.',
      'train.functions.1.number':
        'Another button uses this button on the train.',
    })
  })
  it('needs a stop time apart from the start on each scheduled day', () => {
    const config = trainConfig()
    config.schedule.days[2] = { enabled: true, start: '18:00', stop: '18:00' }
    expect(configRules(config)).toEqual({
      'schedule.days.2.stop': 'Pick a stop time other than the start time.',
    })
    config.schedule.enabled = false
    expect(configRules(config)).toEqual({})
  })
})
