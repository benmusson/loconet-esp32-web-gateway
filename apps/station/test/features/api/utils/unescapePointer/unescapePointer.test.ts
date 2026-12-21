/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import unescapePointer from '../../../../../src/features/api/utils/unescapePointer'

describe('unescapePointer', () => {
  it('undoes ~1, ~0 and percent escapes', () => {
    expect(unescapePointer('a~1b~0c%20d')).toBe('a/b~c d')
  })
})
