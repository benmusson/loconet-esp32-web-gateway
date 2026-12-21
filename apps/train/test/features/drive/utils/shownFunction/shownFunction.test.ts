/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import shownFunction from '../../../../../src/features/drive/utils/shownFunction'

describe('shownFunction', () => {
  it('shows the latest change on its way', () => {
    expect(shownFunction([true], false)).toBe(true)
    expect(shownFunction([true, false], true)).toBe(false)
  })
  it('shows what the gateway reports once nothing is pending', () => {
    expect(shownFunction([], true)).toBe(true)
    expect(shownFunction([], false)).toBe(false)
  })
})
