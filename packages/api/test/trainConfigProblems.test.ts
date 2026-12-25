/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'

import { TrainConfig, trainConfigProblem, trainConfigProblems } from '../src'

const config = (): TrainConfig => Value.Create(TrainConfig)

describe('trainConfigProblems', () => {
  it('passes the default configuration', () => {
    expect(trainConfigProblems(config())).toEqual([])
  })

  it('wants a station, speeds within the limit and days that run', () => {
    const broken = config()
    broken.zones = broken.zones.map((zone) => ({ ...zone, station: false }))
    broken.train.speed_limit = 30
    broken.schedule.enabled = true
    broken.schedule.days[2] = { enabled: true, start: '18:00', stop: '18:00' }
    expect(trainConfigProblems(broken)).toEqual([
      { path: 'zones', rule: 'noStation' },
      { path: 'timetable.regular_speed', rule: 'speedOverLimit' },
      { path: 'timetable.express_speed', rule: 'speedOverLimit' },
      { path: 'schedule.days.2.stop', rule: 'dayStartsAtStop' },
    ])
    expect(trainConfigProblem(broken)).toBe('No zone is a station')
  })

  it('words a speed over the limit by its field', () => {
    const fast = config()
    fast.timetable.leisurely_speed = 90
    expect(trainConfigProblem(fast)).toBe(
      'leisurely_speed is more than speed_limit'
    )
  })

  it('lets a day start at its stop while the schedule or the day is off', () => {
    const idle = config()
    idle.schedule.days[0] = { enabled: true, start: '18:00', stop: '18:00' }
    idle.schedule.enabled = false
    expect(trainConfigProblem(idle)).toBeNull()
    idle.schedule.enabled = true
    idle.schedule.days[0].enabled = false
    expect(trainConfigProblem(idle)).toBeNull()
  })
})
