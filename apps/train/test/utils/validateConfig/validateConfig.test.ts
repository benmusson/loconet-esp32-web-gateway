/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import validateConfig from '../../../src/utils/validateConfig'

describe('validateConfig', () => {
  it('accepts a good configuration', () => {
    expect(validateConfig(trainConfig())).toEqual({})
  })
  it('requires zone names and unique sensors in range', () => {
    const config = trainConfig()
    config.zones[1] = { ...config.zones[1], name: ' ', sensor: 1 }
    config.zones[2] = { ...config.zones[2], sensor: 5000 }
    expect(validateConfig(config)).toEqual({
      'zones.1.name': 'Enter a name.',
      'zones.1.sensor': 'Another place uses this track spot.',
      'zones.2.sensor': 'Enter a whole number from 1 to 2048.',
    })
  })
  it('checks zone timings', () => {
    const config = trainConfig()
    config.zones[0] = { ...config.zones[0], timeout_s: 2, stop_delay_s: 1.5 }
    expect(validateConfig(config)).toMatchObject({
      'zones.0.timeout_s': 'Enter a whole number from 5 to 600.',
      'zones.0.stop_delay_s': 'Enter a whole number from 0 to 600.',
    })
  })
  it('needs between 1 and 16 zones and a station', () => {
    expect(validateConfig(trainConfig({ zones: [] })).zones).toBe(
      'Add at least one place.'
    )
    const config = trainConfig()
    config.zones = config.zones.map((zone) => ({ ...zone, station: false }))
    expect(validateConfig(config).zones).toBe('Pick at least one station.')
  })
  it('keeps the timetable speeds within the speed limit', () => {
    const config = trainConfig()
    config.train.speed_limit = 45
    expect(validateConfig(config)).toEqual({
      'timetable.express_speed': 'Keep it at or below the top speed.',
    })
  })
  it('checks the waits and chances', () => {
    const config = trainConfig()
    config.timetable = {
      ...config.timetable,
      dwell_min_s: 60,
      dwell_max_s: 30,
      reverse_percent: 120,
      extra_laps_max: 0,
    }
    expect(validateConfig(config)).toEqual({
      'timetable.dwell_max_s': 'Make it at least the shortest wait.',
      'timetable.reverse_percent': 'Enter a whole number from 0 to 100.',
      'timetable.extra_laps_max': 'Enter a whole number from 1 to 3.',
    })
  })
  it('rejects empty number fields', () => {
    const config = trainConfig()
    config.train.address = Number.NaN
    expect(validateConfig(config)['train.address']).toBe(
      'Enter a whole number from 0 to 9999.'
    )
  })
  it('checks button labels and function numbers', () => {
    const config = trainConfig()
    config.train.functions = [
      { number: 1, label: 'Bell', momentary: true, lights: false },
      {
        number: 1,
        label: 'A very long label here',
        momentary: false,
        lights: false,
      },
    ]
    expect(validateConfig(config)).toEqual({
      'train.functions.1.label': 'Use 15 characters or fewer.',
      'train.functions.1.number':
        'Another button uses this button on the train.',
    })
  })
  it('allows one lights button, and not a hold one', () => {
    const config = trainConfig()
    config.train.functions = config.train.functions.map((button) => ({
      ...button,
      lights: true,
    }))
    expect(validateConfig(config)).toEqual({
      'train.functions': 'Pick one button for the lights.',
      'train.functions.1.momentary': 'The lights can’t be a hold button.',
    })
  })
  it('checks the schedule of each day', () => {
    const config = trainConfig()
    config.schedule.days[4] = { enabled: true, start: '18:00', stop: '18:00' }
    config.schedule.days[5] = { enabled: false, start: '18:00', stop: '18:00' }
    config.schedule.days[6] = { enabled: true, start: '22:00', stop: '01:00' }
    config.schedule.time_zone = ''
    expect(validateConfig(config)).toEqual({
      'schedule.days.4.stop': 'Pick a stop time other than the start time.',
      'schedule.time_zone': 'Pick a time zone.',
    })
  })
})
