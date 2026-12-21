/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'

import isMoving from '../../../../../src/features/village/utils/isMoving'

describe('isMoving', () => {
  it('is true while running the timetable', () => {
    expect(isMoving(train({ state: 'running' }))).toBe(true)
    expect(isMoving(train({ state: 'arriving' }))).toBe(true)
  })
  it('is false while waiting, stopped or stalled', () => {
    expect(isMoving(train({ state: 'boarding' }))).toBe(false)
    expect(isMoving(train({ state: 'stopped' }))).toBe(false)
    expect(isMoving(train({ state: 'stalled', speed: 30 }))).toBe(false)
  })
  it('follows the speed when driven by hand', () => {
    expect(
      isMoving(train({ mode: 'manual', state: 'running', speed: 20 }))
    ).toBe(true)
    expect(
      isMoving(train({ mode: 'manual', state: 'stopped', speed: 0 }))
    ).toBe(false)
  })
})
