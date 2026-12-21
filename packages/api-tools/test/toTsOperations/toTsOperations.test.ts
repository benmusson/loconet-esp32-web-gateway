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
  it('starts with the notice', () => {
    expect(text.startsWith('// Generated. Do not edit.\n\n')).toBe(true)
  })
  it('starts with the module when there is no notice', () => {
    expect(toTsOperations(testApi()).startsWith('/**')).toBe(true)
  })
})
