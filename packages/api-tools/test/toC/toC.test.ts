import { describe, expect, it } from 'vitest'
import toC from '../../src/toC'
import { testApi } from '../testApi'

describe('toC', () => {
  it('writes the types and the routes, each a header and a source', () => {
    expect(Object.keys(toC(testApi()))).toEqual([
      'api_types.h',
      'api_types.c',
      'api_routes.h',
      'api_routes.c',
    ])
  })
  it('starts every file with the license, then the notice', () => {
    const start = '/* SPDX-License-Identifier: MIT */\n/* Generated. */\n\n'
    for (const text of Object.values(toC(testApi(), ['Generated.']))) {
      expect(text.startsWith(start)).toBe(true)
    }
  })
})
