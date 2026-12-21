/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import settingsProblems from '../../../../../src/features/settings/utils/settingsProblems'

describe('settingsProblems', () => {
  const config = trainConfig()

  it('names a place and sends you to it', () => {
    expect(
      settingsProblems({ 'zones.2.timeout_s': 'Too short.' }, config)
    ).toEqual([
      {
        path: 'zones.2.timeout_s',
        title: 'Bridge: time to cross',
        message: 'Too short.',
        hash: '#/settings/places/3',
      },
    ])
  })
  it('numbers a place or button without a name', () => {
    const unnamed = trainConfig()
    unnamed.zones[0] = { ...unnamed.zones[0], name: ' ' }
    unnamed.train.functions[0] = { ...unnamed.train.functions[0], label: '' }
    const problems = settingsProblems(
      {
        'zones.0.name': 'Enter a name.',
        'train.functions.0.label': 'Enter a name.',
      },
      unnamed
    )
    expect(problems.map((problem) => problem.title)).toEqual([
      'Place 1: name',
      'Button 1: label',
    ])
    expect(problems[1].hash).toBe('#/settings/buttons/1')
  })
  it('sends speeds and chances to their page and keeps the rest on the first', () => {
    const problems = settingsProblems(
      {
        'timetable.express_speed': 'Keep it at or below the top speed.',
        'timetable.dwell_max_s': 'Make it at least the shortest wait.',
        'hours.time_zone': 'Pick a time zone.',
        zones: 'Pick at least one station.',
      },
      config
    )
    expect(problems.map(({ title, hash }) => ({ title, hash }))).toEqual([
      { title: 'Express speed', hash: '#/settings/timetable' },
      { title: 'Longest wait', hash: null },
      { title: 'Time zone', hash: null },
      { title: 'Places', hash: null },
    ])
  })
  it('names the day of an opening time to fix', () => {
    expect(
      settingsProblems({ 'hours.days.4.close': 'Pick a closing time.' }, config)
    ).toEqual([
      {
        path: 'hours.days.4.close',
        title: 'Friday: closes',
        message: 'Pick a closing time.',
        hash: null,
      },
    ])
  })
})
