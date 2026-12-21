/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import hoursText, {
  hoursNowText,
  nextShowText,
  opensText,
} from '../../../src/utils/hoursText'

const { hours } = trainConfig()

const closed = (
  day: 'friday' | 'saturday' | 'monday',
  time: string,
  opensDay: 'friday' | 'saturday' | 'monday' | null
) =>
  train({
    day,
    time,
    hours: {
      scheduled: true,
      open: false,
      opens: opensDay === null ? null : { day: opensDay, time: '17:00' },
      closes: null,
    },
  })

describe('hoursText', () => {
  it('gives the week’s opening hours', () => {
    expect(hoursText(hours, 'en-US')).toBe('5:00 pm to 9:00 pm every day')
    expect(hoursText({ ...hours, enabled: false })).toBe('No opening hours')
  })
  it('says when it opens, today, tomorrow or later in the week', () => {
    expect(opensText(closed('friday', '09:00', 'friday'), 'en-GB')).toBe(
      'Opens 17:00'
    )
    expect(opensText(closed('friday', '22:00', 'saturday'), 'en-GB')).toBe(
      'Opens tomorrow at 17:00'
    )
    expect(opensText(closed('saturday', '10:00', 'monday'), 'en-US')).toBe(
      'Opens Monday at 5:00 pm'
    )
    expect(opensText(closed('friday', '22:00', 'friday'), 'en-US')).toBe(
      'Opens next Friday at 5:00 pm'
    )
    expect(opensText(closed('friday', '22:00', null))).toBe('Closed every day')
  })
  it('gives what matters now', () => {
    const open = train({
      hours: { scheduled: true, open: true, opens: null, closes: '21:00' },
    })
    expect(hoursNowText(hours, open, 'en-GB')).toBe('Closes 21:00')
    expect(
      hoursNowText(hours, closed('friday', '10:00', 'friday'), 'en-GB')
    ).toBe('Opens 17:00')
    expect(hoursNowText(hours, train(), 'en-GB')).toBe('Clock not set')
    expect(hoursNowText({ ...hours, enabled: false }, train())).toBeNull()
  })
  it('says when the next show starts', () => {
    expect(nextShowText(closed('friday', '09:00', 'friday'), 'en-US')).toBe(
      'Next show 5:00 pm'
    )
    expect(nextShowText(closed('saturday', '22:00', 'monday'), 'en-US')).toBe(
      'Next show Monday at 5:00 pm'
    )
    expect(nextShowText(closed('friday', '22:00', null))).toBe(
      'No shows planned'
    )
  })
})
