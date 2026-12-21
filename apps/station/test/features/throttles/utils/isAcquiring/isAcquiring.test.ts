/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import isAcquiring from '../../../../../src/features/throttles/utils/isAcquiring'

describe('isAcquiring', () => {
  it('is true while requesting or claiming', () => {
    expect(isAcquiring('requesting')).toBe(true)
    expect(isAcquiring('claiming')).toBe(true)
    expect(isAcquiring('in_use')).toBe(false)
    expect(isAcquiring('failed')).toBe(false)
  })
})
