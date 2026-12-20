import { describe, expect, it } from 'vitest'
import { trainConfig } from '../../../../common/test/fixtures'
import stepErrors from '../../../src/utils/stepErrors'

describe('stepErrors', () => {
  const config = trainConfig({ cruise_speed: 120, speed_limit: 60 })
  config.zones[0] = { ...config.zones[0], name: '' }
  config.schedule = { ...config.schedule, start: '' }

  it('checks the train on the train step', () => {
    expect(stepErrors('track', config)).toEqual({
      cruise_speed: 'Keep the running speed at or below the top speed.',
    })
  })
  it('checks only names and track spots on the stops step', () => {
    expect(stepErrors('stops', config)).toEqual({
      'zones.0.name': 'Enter a name.',
    })
  })
  it('checks the schedule on the times step', () => {
    expect(stepErrors('times', config)).toEqual({
      'schedule.start': 'Pick a time.',
    })
  })
  it('lets the welcome and lap steps through', () => {
    expect(stepErrors('welcome', config)).toEqual({})
    expect(stepErrors('lap', config)).toEqual({})
  })
  it('checks everything before saving', () => {
    expect(Object.keys(stepErrors('done', config))).toEqual([
      'zones.0.name',
      'cruise_speed',
      'schedule.start',
    ])
  })
})
