/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import schemaChecker from '../../src/schemaChecker'
import { testApi } from '../testApi'

describe('schemaChecker', () => {
  const check = schemaChecker(testApi())

  it('passes a value that matches, following references', () => {
    expect(
      check('Item', { id: 1, name: 'A', kind: 'small', parent: null })
    ).toBe(null)
  })
  it('names the schema in a problem', () => {
    expect(check('Kind', 'medium')).toMatch(/^Kind: /)
  })
  it('says when no schema has the name', () => {
    expect(check('Missing', {})).toBe('Missing: no such schema')
  })
})
