/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import settleOptimistic from '../../../src/utils/settleOptimistic'

describe('settleOptimistic', () => {
  it('shows the server value with nothing pending', () => {
    expect(settleOptimistic(null, false, 0, 1000)).toEqual({
      value: false,
      pending: false,
    })
  })
  it('shows a change at once', () => {
    expect(
      settleOptimistic({ value: true, since: 0 }, false, 100, 1000)
    ).toEqual({ value: true, pending: true })
  })
  it('stops pending once the server agrees', () => {
    expect(
      settleOptimistic({ value: true, since: 0 }, true, 100, 1000)
    ).toEqual({
      value: true,
      pending: false,
    })
  })
  it('falls back to the server when the wait runs out', () => {
    expect(
      settleOptimistic({ value: true, since: 0 }, false, 1000, 1000)
    ).toEqual({ value: false, pending: false })
  })
})
