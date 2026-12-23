/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import placeName from '../../../../../src/features/settings/utils/placeName'

describe('placeName', () => {
  it('uses the name, or the number without one', () => {
    expect(placeName({ name: ' Upper ' }, 2)).toBe('Upper')
    expect(placeName({ name: ' ' }, 2)).toBe('Place 2')
    expect(placeName(undefined, 3)).toBe('Place 3')
  })
})
