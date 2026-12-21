/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import sameTimesEveryDay from '../../../src/utils/sameTimesEveryDay'

describe('sameTimesEveryDay', () => {
  it('gives every day the times of the first enabled day', () => {
    const { schedule } = trainConfig()
    schedule.days[0] = { enabled: false, start: '09:00', stop: '10:00' }
    schedule.days[1] = { enabled: true, start: '16:00', stop: '20:30' }
    const same = sameTimesEveryDay(schedule)
    expect(same.days).toHaveLength(7)
    for (const day of same.days) {
      expect(day).toEqual({ enabled: true, start: '16:00', stop: '20:30' })
    }
    expect(same.time_zone).toBe(schedule.time_zone)
  })
})
