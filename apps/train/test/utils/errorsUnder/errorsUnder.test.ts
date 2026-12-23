/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import errorsUnder, { needsFixing } from '../../../src/utils/errorsUnder'

const errors = {
  'zones.1.name': 'Name.',
  'zones.10.sensor': 'Spot.',
  zones: 'Few.',
}

describe('errorsUnder', () => {
  it('keeps the errors under a path', () => {
    expect(errorsUnder(errors, 'zones.1.')).toEqual({ 'zones.1.name': 'Name.' })
  })
  it('says a page needs fixing while it has errors', () => {
    expect(needsFixing(errorsUnder(errors, 'zones.1.'))).toBe(
      'Something here needs fixing.'
    )
    expect(needsFixing(errorsUnder(errors, 'train.'))).toBeUndefined()
  })
})
