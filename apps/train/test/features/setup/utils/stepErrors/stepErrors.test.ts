/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import stepErrors from '../../../../../src/features/setup/utils/stepErrors'

describe('stepErrors', () => {
  const config = trainConfig()
  config.train.speed_limit = 50
  config.zones[0] = { ...config.zones[0], name: '' }
  config.schedule.days[2] = { ...config.schedule.days[2], start: '' }

  it('checks the train and its speeds on the track step', () => {
    expect(stepErrors('track', config)).toEqual({
      'timetable.express_speed': 'Keep it at or below the top speed.',
    })
  })
  it('checks names, track spots and stations on the stops step', () => {
    expect(stepErrors('stops', config)).toEqual({
      'zones.0.name': 'Enter a name.',
    })
    const noStations = trainConfig()
    noStations.zones = noStations.zones.map((zone) => ({
      ...zone,
      station: false,
    }))
    expect(stepErrors('stops', noStations)).toEqual({
      zones: 'Pick at least one station.',
    })
  })
  it('checks the schedule on the schedule step', () => {
    expect(stepErrors('schedule', config)).toEqual({
      'schedule.days.2.start': 'Pick a time.',
    })
  })
  it('lets the welcome and lap steps through', () => {
    expect(stepErrors('welcome', config)).toEqual({})
    expect(stepErrors('lap', config)).toEqual({})
  })
  it('checks everything before saving', () => {
    expect(Object.keys(stepErrors('done', config))).toEqual([
      'zones.0.name',
      'timetable.express_speed',
      'schedule.days.2.start',
    ])
  })
})
