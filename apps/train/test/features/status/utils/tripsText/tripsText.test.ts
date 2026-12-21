/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import tripsText from '../../../../../src/features/status/utils/tripsText'

describe('tripsText', () => {
  it('counts the trips', () => {
    expect(tripsText(0)).toBe('No trips yet')
    expect(tripsText(1)).toBe('1 trip so far')
    expect(tripsText(12)).toBe('12 trips so far')
  })
})
