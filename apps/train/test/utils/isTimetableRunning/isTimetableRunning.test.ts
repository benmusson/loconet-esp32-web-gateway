/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import isTimetableRunning from '../../../src/utils/isTimetableRunning'

describe('isTimetableRunning', () => {
  it('is true while the timetable runs or waits at a station', () => {
    expect(isTimetableRunning(train({ state: 'running' }))).toBe(true)
    expect(isTimetableRunning(train({ state: 'boarding' }))).toBe(true)
  })
  it('is false once stopped or stalled', () => {
    expect(isTimetableRunning(train({ state: 'stopped' }))).toBe(false)
    expect(isTimetableRunning(train({ state: 'stalled' }))).toBe(false)
  })
  it('is false while driven by hand', () => {
    expect(
      isTimetableRunning(train({ mode: 'manual', state: 'running' }))
    ).toBe(false)
  })
})
