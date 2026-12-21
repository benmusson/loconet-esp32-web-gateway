/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import refName from '../../../../../src/features/api/utils/refName'

describe('refName', () => {
  it('uses the last segment of the reference', () => {
    expect(refName('#/components/schemas/Slot')).toBe('Slot')
    expect(refName('#/components/schemas/a~1b')).toBe('a/b')
  })
})
