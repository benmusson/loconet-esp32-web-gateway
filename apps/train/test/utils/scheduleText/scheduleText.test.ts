/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import scheduleText, {
  scheduleNowText,
  startsText,
} from '../../../src/utils/scheduleText'

const { schedule } = trainConfig()

const waiting = (
  day: 'friday' | 'saturday' | 'monday',
  time: string,
  startsDay: 'friday' | 'saturday' | 'monday' | null
) =>
  train({
    day,
    time,
    schedule: {
      enabled: true,
      active: false,
      starts: startsDay === null ? null : { day: startsDay, time: '17:00' },
      stops: null,
    },
  })

describe('scheduleText', () => {
  it('gives the week’s schedule', () => {
    expect(scheduleText(schedule, 'en-US')).toBe('5:00 pm to 9:00 pm every day')
    expect(scheduleText({ ...schedule, enabled: false })).toBe('Schedule off')
  })
  it('says when it starts, today, tomorrow or later in the week', () => {
    expect(startsText(waiting('friday', '09:00', 'friday'), 'en-GB')).toBe(
      'Starts at 17:00'
    )
    expect(startsText(waiting('friday', '22:00', 'saturday'), 'en-GB')).toBe(
      'Starts tomorrow at 17:00'
    )
    expect(startsText(waiting('saturday', '10:00', 'monday'), 'en-US')).toBe(
      'Starts Monday at 5:00 pm'
    )
    expect(startsText(waiting('friday', '22:00', 'friday'), 'en-US')).toBe(
      'Starts next Friday at 5:00 pm'
    )
    expect(startsText(waiting('friday', '22:00', null))).toBe('No days enabled')
  })
  it('gives what matters now', () => {
    const active = train({
      schedule: { enabled: true, active: true, starts: null, stops: '21:00' },
    })
    expect(scheduleNowText(schedule, active, 'en-GB')).toBe('Stops at 21:00')
    expect(
      scheduleNowText(schedule, waiting('friday', '10:00', 'friday'), 'en-GB')
    ).toBe('Starts at 17:00')
    expect(scheduleNowText(schedule, train(), 'en-GB')).toBe('Clock not set')
    expect(scheduleNowText({ ...schedule, enabled: false }, train())).toBeNull()
  })
})
