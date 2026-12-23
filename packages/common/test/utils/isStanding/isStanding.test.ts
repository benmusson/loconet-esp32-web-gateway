/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import isStanding from '../../../src/utils/isStanding'

describe('isStanding', () => {
  it('is true while boarding, stopped or stalled', () => {
    expect(isStanding('boarding')).toBe(true)
    expect(isStanding('stopped')).toBe(true)
    expect(isStanding('stalled')).toBe(true)
  })
  it('is false while on the move', () => {
    expect(isStanding('running')).toBe(false)
    expect(isStanding('arriving')).toBe(false)
  })
})
