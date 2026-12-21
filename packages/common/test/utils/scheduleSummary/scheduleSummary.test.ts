/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import scheduleSummary from '../../../src/utils/scheduleSummary'
import { trainConfig } from '../../fixtures'

const LOCALE = 'en-US'

describe('scheduleSummary', () => {
  it('says the times once when every day is the same', () => {
    expect(scheduleSummary(trainConfig().schedule, LOCALE)).toBe(
      '5:00 pm to 9:00 pm every day'
    )
  })
  it('names the days when some are disabled', () => {
    const { schedule } = trainConfig()
    schedule.days = schedule.days.map((day, index) => ({
      ...day,
      enabled: index >= 4,
    }))
    expect(scheduleSummary(schedule, LOCALE)).toBe(
      'Fri, Sat, Sun 5:00 pm to 9:00 pm'
    )
  })
  it('says the times vary when the days differ', () => {
    const { schedule } = trainConfig()
    schedule.days[5] = { enabled: true, start: '10:00', stop: '21:00' }
    expect(scheduleSummary(schedule, LOCALE)).toBe('Times vary by day')
  })
  it('says when no day is enabled', () => {
    const { schedule } = trainConfig()
    schedule.days = schedule.days.map((day) => ({ ...day, enabled: false }))
    expect(scheduleSummary(schedule, LOCALE)).toBe('No days enabled')
  })
})
