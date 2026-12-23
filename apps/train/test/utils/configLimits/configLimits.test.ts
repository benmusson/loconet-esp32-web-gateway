/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import { FUNCTION_NUMBERS } from '../../../src/utils/configLimits'

describe('configLimits', () => {
  it('reads the function numbers from the API schema', () => {
    expect(FUNCTION_NUMBERS).toHaveLength(29)
    expect(FUNCTION_NUMBERS.at(-1)).toBe(28)
  })
})
