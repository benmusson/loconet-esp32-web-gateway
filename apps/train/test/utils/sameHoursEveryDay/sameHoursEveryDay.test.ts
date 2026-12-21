/* SPDX-License-Identifier: GPL-3.0-or-later */
import { trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import sameHoursEveryDay from '../../../src/utils/sameHoursEveryDay'

describe('sameHoursEveryDay', () => {
  it('gives every day the hours of the first day that is on', () => {
    const { hours } = trainConfig()
    hours.days[0] = { enabled: false, open: '09:00', close: '10:00' }
    hours.days[1] = { enabled: true, open: '16:00', close: '20:30' }
    const same = sameHoursEveryDay(hours)
    expect(same.days).toHaveLength(7)
    for (const day of same.days) {
      expect(day).toEqual({ enabled: true, open: '16:00', close: '20:30' })
    }
    expect(same.time_zone).toBe(hours.time_zone)
  })
})
