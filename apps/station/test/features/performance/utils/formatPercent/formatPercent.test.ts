/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import formatPercent from '../../../../../src/features/performance/utils/formatPercent'

describe('formatPercent', () => {
  it('keeps a decimal only below 10%', () => {
    expect(formatPercent(0.571)).toBe('57%')
    expect(formatPercent(0.0312)).toBe('3.1%')
    expect(formatPercent(-0.1)).toBe('0.0%')
  })
})
