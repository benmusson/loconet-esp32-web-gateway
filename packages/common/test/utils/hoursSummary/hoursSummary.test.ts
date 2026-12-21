/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import hoursSummary from '../../../src/utils/hoursSummary'
import { trainConfig } from '../../fixtures'

const LOCALE = 'en-US'

describe('hoursSummary', () => {
  it('says the hours once when every day is the same', () => {
    expect(hoursSummary(trainConfig().hours, LOCALE)).toBe(
      '5:00 pm to 9:00 pm every day'
    )
  })
  it('names the days when some are off', () => {
    const { hours } = trainConfig()
    hours.days = hours.days.map((day, index) => ({
      ...day,
      enabled: index >= 4,
    }))
    expect(hoursSummary(hours, LOCALE)).toBe('Fri, Sat, Sun 5:00 pm to 9:00 pm')
  })
  it('says the hours vary when the days differ', () => {
    const { hours } = trainConfig()
    hours.days[5] = { enabled: true, open: '10:00', close: '21:00' }
    expect(hoursSummary(hours, LOCALE)).toBe('Hours vary by day')
  })
  it('says when no day is on', () => {
    const { hours } = trainConfig()
    hours.days = hours.days.map((day) => ({ ...day, enabled: false }))
    expect(hoursSummary(hours, LOCALE)).toBe('No days on')
  })
})
