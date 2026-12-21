/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import constraintsText from '../../../../../src/features/api/utils/constraintsText'

describe('constraintsText', () => {
  it('describes ranges, lengths and item counts', () => {
    expect(constraintsText({ minimum: 0, maximum: 126 })).toEqual(['0 to 126'])
    expect(constraintsText({ minLength: 1, maxLength: 32 })).toEqual([
      '1 to 32 characters',
    ])
    expect(constraintsText({ minItems: 13, maxItems: 13 })).toEqual([
      '13 items',
    ])
    expect(constraintsText({ minimum: 1 })).toEqual(['at least 1'])
  })
  it('describes formats, patterns and defaults', () => {
    expect(
      constraintsText({ format: 'binary', pattern: '^a$', default: false })
    ).toEqual(['format binary', 'pattern ^a$', 'default false'])
  })
})
