import { describe, expect, it } from 'vitest'

import { trainConfig } from '../../../../common/test/fixtures'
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
      'zones.1.sensor': 'Another stop uses this track spot.',
      'zones.2.sensor': 'Enter a whole number from 1 to 2048.',
    })
  })
  it('checks zone timings', () => {
    const config = trainConfig()
    config.zones[0] = { ...config.zones[0], timeout_s: 2, dwell_s: 1.5 }
    expect(validateConfig(config)).toMatchObject({
      'zones.0.timeout_s': 'Enter a whole number from 5 to 600.',
      'zones.0.dwell_s': 'Enter a whole number from 0 to 3600.',
    })
  })
  it('needs between 1 and 8 zones', () => {
    expect(validateConfig(trainConfig({ zones: [] })).zones).toBe(
      'Add at least one stop.'
    )
  })
  it('keeps cruise speed within the speed limit', () => {
    expect(
      validateConfig(trainConfig({ cruise_speed: 90, speed_limit: 60 }))
    ).toEqual({
      cruise_speed: 'Keep the running speed at or below the top speed.',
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
  it('checks the schedule', () => {
    const config = trainConfig()
    config.schedule = {
      enabled: true,
      start: '18:00',
      end: '18:00',
      time_zone: '',
    }
    expect(validateConfig(config)).toEqual({
      'schedule.end': 'Pick an end time after the start time.',
      'schedule.time_zone': 'Pick a time zone.',
    })
  })
})
