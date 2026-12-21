/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import speedPercent from '../../../../../src/features/throttles/utils/speedPercent'

describe('speedPercent', () => {
  it('gives whole percentages of full speed', () => {
    expect(speedPercent(0)).toBe(0)
    expect(speedPercent(63)).toBe(50)
    expect(speedPercent(126)).toBe(100)
  })
})
