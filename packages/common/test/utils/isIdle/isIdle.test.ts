/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import isIdle from '../../../src/utils/isIdle'
import { train } from '../../fixtures'

describe('isIdle', () => {
  it('is true while stopped or stalled', () => {
    expect(isIdle(train({ state: 'stopped' }))).toBe(true)
    expect(isIdle(train({ state: 'stalled' }))).toBe(true)
  })
  it('is false while running or boarding', () => {
    expect(isIdle(train({ state: 'running' }))).toBe(false)
    expect(isIdle(train({ state: 'boarding' }))).toBe(false)
  })
})
