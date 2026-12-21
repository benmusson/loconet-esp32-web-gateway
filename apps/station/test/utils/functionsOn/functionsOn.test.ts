/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import functionsOn from '../../../src/utils/functionsOn'

describe('functionsOn', () => {
  it('lists the functions that are on and treats unknown as off', () => {
    expect(functionsOn([true, false, null, true])).toEqual([0, 3])
  })
})
