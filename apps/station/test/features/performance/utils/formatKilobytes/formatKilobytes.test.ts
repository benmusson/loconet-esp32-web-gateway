/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import formatKilobytes from '../../../../../src/features/performance/utils/formatKilobytes'

describe('formatKilobytes', () => {
  it('reads in KB with one decimal', () => {
    expect(formatKilobytes(119_296)).toBe('116.5 KB')
    expect(formatKilobytes(8)).toBe('0.0 KB')
  })
})
