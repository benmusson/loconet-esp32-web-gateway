/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import isApiError from '../../../src/utils/isApiError'

describe('isApiError', () => {
  it('recognises the gateway error body', () => {
    expect(isApiError({ error: { code: 'conflict', message: 'Busy' } })).toBe(
      true
    )
  })
  it('rejects anything else', () => {
    expect(isApiError({ error: 'Busy' })).toBe(false)
    expect(isApiError(null)).toBe(false)
    expect(isApiError('text')).toBe(false)
  })
})
