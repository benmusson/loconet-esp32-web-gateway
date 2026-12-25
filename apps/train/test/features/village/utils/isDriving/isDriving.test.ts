/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import isDriving from '../../../../../src/features/village/utils/isDriving'

describe('isDriving', () => {
  it('is true while running the timetable', () => {
    expect(isDriving(train({ state: 'running' }))).toBe(true)
    expect(isDriving(train({ state: 'arriving' }))).toBe(true)
  })
  it('is false while waiting, stopped or stalled', () => {
    expect(isDriving(train({ state: 'boarding' }))).toBe(false)
    expect(isDriving(train({ state: 'stopped' }))).toBe(false)
    expect(isDriving(train({ state: 'stalled', speed: 30 }))).toBe(false)
  })
  it('follows the speed when driven by hand', () => {
    expect(
      isDriving(train({ mode: 'manual', state: 'running', speed: 20 }))
    ).toBe(true)
    expect(
      isDriving(train({ mode: 'manual', state: 'stopped', speed: 0 }))
    ).toBe(false)
  })
})
