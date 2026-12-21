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
  it('needs between 1 and 8 zones and a station', () => {
    expect(validateConfig(trainConfig({ zones: [] })).zones).toBe(
      'Add at least one place.'
    )
    const config = trainConfig()
    config.zones = config.zones.map((zone) => ({ ...zone, station: false }))
    expect(validateConfig(config).zones).toBe('Pick at least one station.')
  })
  it('keeps the timetable speeds within the speed limit', () => {
    expect(validateConfig(trainConfig({ speed_limit: 45 }))).toEqual({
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
    expect(validateConfig(trainConfig({ address: Number.NaN })).address).toBe(
      'Enter a whole number from 0 to 9999.'
    )
  })
  it('checks button labels and function numbers', () => {
    const config = trainConfig({
      functions: [
        { number: 1, label: 'Bell', momentary: true },
        { number: 1, label: 'A very long label here', momentary: false },
      ],
    })
    expect(validateConfig(config)).toEqual({
      'functions.1.label': 'Use 15 characters or fewer.',
      'functions.1.number': 'Another button uses this button on the train.',
    })
  })
  it('checks the opening hours', () => {
    const config = trainConfig()
    config.hours = {
      enabled: true,
      open: '18:00',
      close: '18:00',
      time_zone: '',
    }
    expect(validateConfig(config)).toEqual({
      'hours.close': 'Pick a closing time after the opening time.',
      'hours.time_zone': 'Pick a time zone.',
    })
  })
})
