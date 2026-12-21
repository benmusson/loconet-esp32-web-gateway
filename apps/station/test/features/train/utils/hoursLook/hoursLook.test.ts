/* SPDX-License-Identifier: GPL-3.0-or-later */
import { hoursSummary } from '@loconet-web-gateway/common'
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import hoursLook from '../../../../../src/features/train/utils/hoursLook'

const hours = trainConfig().hours

describe('hoursLook', () => {
  it('shows the hours and whether they are open', () => {
    const look = hoursLook(
      hours,
      train({
        hours: { scheduled: true, open: true, opens: null, closes: '21:00' },
      }),
      'CST'
    )
    expect(look.detail).toMatch(/ CST · open$/)
    expect(look.value).toBe(hoursSummary(hours))
    expect(look.open).toBe(true)
  })
  it('says when the hours are closed', () => {
    const look = hoursLook(
      hours,
      train({
        hours: { scheduled: true, open: false, opens: null, closes: null },
      }),
      ''
    )
    expect(look.detail).toMatch(/· closed$/)
    expect(look.open).toBe(false)
  })
  it('says the hours are not set when they are off', () => {
    const look = hoursLook({ ...hours, enabled: false }, train(), '')
    expect(look.value).toBe('Not set')
    expect(look.open).toBe(false)
  })
  it('says when the gateway does not know the time', () => {
    expect(hoursLook(hours, train({ time: null }), '').detail).toBe(
      'Time not set'
    )
  })
})
