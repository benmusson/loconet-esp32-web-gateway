import { describe, expect, it } from 'vitest'
import toTsOperations from '../../src/toTsOperations'
import { testApi } from '../testApi'

describe('toTsOperations', () => {
  const text = toTsOperations(testApi(), ['Generated. Do not edit.'])

  it('maps each operation to its method and path', () => {
    expect(text).toContain(
      "  getItem: {\n    method: 'GET',\n    path: '/api/items/{id}',\n  },"
    )
  })
  it('leaves out WebSocket routes', () => {
    expect(text).not.toContain('events')
  })
  it('starts with the license line, then the notice', () => {
    expect(text.split('\n').slice(0, 3)).toEqual([
      `/* SPDX-License-Identifier: ${testApi().license} */`,
      '/* Generated. Do not edit. */',
      '',
    ])
  })
})
