/* SPDX-License-Identifier: GPL-3.0-or-later */

import { DEFAULT_TRACK } from '@loconet-web-gateway/api'
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import settingsProblems from '../../../../../src/features/settings/utils/settingsProblems'
import { building } from '../../../village/building'

describe('settingsProblems', () => {
  const config = trainConfig()

  it('names a place and sends you to it', () => {
    expect(
      settingsProblems(
        { 'zones.2.timeout_s': 'Too short.' },
        { train: config, village: null }
      )
    ).toEqual([
      {
        path: 'zones.2.timeout_s',
        title: 'Bridge: time to cross',
        message: 'Too short.',
        link: '/settings/places/3',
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
      { train: unnamed, village: null }
    )
    expect(problems.map((problem) => problem.title)).toEqual([
      'Place 1: name',
      'Button 1: label',
    ])
    expect(problems[1].link).toBe('/settings/buttons/1')
  })
  it('sends each problem to the page that fixes it', () => {
    const problems = settingsProblems(
      {
        'timetable.express_speed': 'Keep it at or below the top speed.',
        'timetable.dwell_max_s': 'Make it at least the shortest wait.',
        'schedule.time_zone': 'Pick a time zone.',
        zones: 'Pick at least one station.',
      },
      { train: config, village: null }
    )
    expect(problems.map(({ title, link }) => ({ title, link }))).toEqual([
      { title: 'Express speed', link: '/settings/timetable/speeds' },
      { title: 'Longest wait', link: '/settings/timetable' },
      { title: 'Time zone', link: '/settings/clock' },
      { title: 'Places', link: '/settings/places' },
    ])
  })
  it('names the day of a stop time to fix', () => {
    expect(
      settingsProblems(
        { 'schedule.days.4.stop': 'Pick a time.' },
        { train: config, village: null }
      )
    ).toEqual([
      {
        path: 'schedule.days.4.stop',
        title: 'Friday: stop',
        message: 'Pick a time.',
        link: '/settings/schedule',
      },
    ])
  })
  it('names the moment or building of a lights problem', () => {
    const village = {
      buildings: [building(4, { name: 'Bakery' })],
      track: DEFAULT_TRACK,
      scenery: [],
      scenery_saved: true,
    }
    const problems = settingsProblems(
      {
        'moments.dusk.gap_s': 'Too long.',
        'wled.address': 'Enter an address.',
        'buildings.0.lights.led_count': 'Too many.',
        buildings: 'Too many lit.',
      },
      { train: config, village }
    )
    expect(problems.map(({ title, link }) => ({ title, link }))).toEqual([
      { title: 'Dusk: between buildings', link: '/settings/lights/moments' },
      { title: 'Light Controller: address', link: '/settings/controller' },
      {
        title: 'Bakery: LED count',
        link: '/settings/village/layout?building=4',
      },
      { title: 'Buildings', link: '/settings/lights' },
    ])
  })
})
