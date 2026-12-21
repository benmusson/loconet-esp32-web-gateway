/* SPDX-License-Identifier: GPL-3.0-or-later */
import { scheduleSummary } from '@loconet-web-gateway/common'
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import scheduleLook from '../../../../../src/features/train/utils/scheduleLook'

const { schedule } = trainConfig()

describe('scheduleLook', () => {
  it('shows the schedule and when it stops the train', () => {
    const look = scheduleLook(
      schedule,
      train({
        schedule: { enabled: true, active: true, starts: null, stops: '21:00' },
      }),
      'CST'
    )
    expect(look.detail).toMatch(/ CST · Stops at /)
    expect(look.value).toBe(scheduleSummary(schedule))
    expect(look.active).toBe(true)
  })
  it('says when no day is enabled', () => {
    const look = scheduleLook(
      schedule,
      train({
        schedule: { enabled: true, active: false, starts: null, stops: null },
      }),
      ''
    )
    expect(look.detail).toMatch(/· No days enabled$/)
    expect(look.active).toBe(false)
  })
  it('says the schedule is off', () => {
    const look = scheduleLook({ ...schedule, enabled: false }, train(), '')
    expect(look.value).toBe('Schedule off')
    expect(look.active).toBe(false)
  })
  it('says when the gateway does not know the time', () => {
    expect(scheduleLook(schedule, train({ time: null }), '').detail).toBe(
      'Time not set'
    )
  })
})
