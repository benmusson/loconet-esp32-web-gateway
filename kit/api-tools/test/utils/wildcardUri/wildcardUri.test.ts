/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import wildcardUri from '../../../src/utils/wildcardUri'

describe('wildcardUri', () => {
  it('turns a trailing parameter into a wildcard', () => {
    expect(wildcardUri('/api/items/{id}')).toBe('/api/items/*')
  })
  it('leaves a plain path alone', () => {
    expect(wildcardUri('/api/items')).toBe('/api/items')
  })
  it('rejects a parameter before the last segment', () => {
    expect(() => wildcardUri('/api/{id}/parts')).toThrow('last path segment')
  })
})
