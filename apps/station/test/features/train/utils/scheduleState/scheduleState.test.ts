/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import scheduleState from '../../../../../src/features/train/utils/scheduleState'

describe('scheduleState', () => {
  it('says when the schedule stops the train', () => {
    expect(
      scheduleState(
        { enabled: true, active: true, starts: null, stops: '21:00' },
        'en-US'
      )
    ).toBe('Stops at 9:00 pm')
  })
  it('says when the schedule starts the train', () => {
    expect(
      scheduleState(
        {
          enabled: true,
          active: false,
          starts: { day: 'friday', time: '17:00' },
          stops: null,
        },
        'en-GB'
      )
    ).toBe('Starts Friday at 17:00')
  })
  it('says when no day is enabled', () => {
    expect(
      scheduleState({ enabled: true, active: false, starts: null, stops: null })
    ).toBe('No days enabled')
  })
})
