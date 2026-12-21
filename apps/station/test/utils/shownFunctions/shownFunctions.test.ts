/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import shownFunctions, {
  BASIC_FUNCTION_COUNT,
  FUNCTION_COUNT,
} from '../../../src/utils/shownFunctions'

describe('shownFunctions', () => {
  it('shows F0 to F12 by default', () => {
    expect(shownFunctions(false)).toHaveLength(BASIC_FUNCTION_COUNT)
    expect(shownFunctions(false).at(-1)).toBe(12)
  })
  it('shows F0 to F28 on request', () => {
    expect(shownFunctions(true)).toHaveLength(FUNCTION_COUNT)
    expect(shownFunctions(true).at(-1)).toBe(28)
  })
})
