/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import { isJsonContent } from '../../../src/utils/jsonContent'

describe('isJsonContent', () => {
  it('treats a missing content type as JSON', () => {
    expect(isJsonContent(undefined)).toBe(true)
    expect(isJsonContent('application/json')).toBe(true)
    expect(isJsonContent('text/plain')).toBe(false)
  })
})
