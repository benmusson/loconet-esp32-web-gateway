/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import formatKilobytes from '../../../../../src/features/performance/utils/formatKilobytes'
import usageText from '../../../../../src/features/performance/utils/usageText'

describe('usageText', () => {
  it('reads kilobytes and the share used', () => {
    expect(usageText(1024, 4096)).toBe(
      `${formatKilobytes(1024)} of ${formatKilobytes(4096)} · 25%`
    )
  })

  it('takes other amounts and a word after the total', () => {
    expect(usageText(3, 12, { format: String, unit: ' entries' })).toBe(
      '3 of 12 entries · 25%'
    )
  })
})
