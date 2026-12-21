/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import functionChange from '../../../src/utils/functionChange'

describe('functionChange', () => {
  it('builds a drive request for one function, keyed by its number', () => {
    expect(functionChange(5, true)).toEqual({ functions: { '5': true } })
    expect(functionChange(0, false)).toEqual({ functions: { '0': false } })
  })
})
