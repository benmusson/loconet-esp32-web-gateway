import { describe, expect, it } from 'vitest'
import toTsOperations from '../../src/toTsOperations'
import { testApi } from '../testApi'

describe('toTsOperations', () => {
  const text = toTsOperations(testApi(), 'npm run generate')

  it('maps each operation to its method and path', () => {
    expect(text).toContain(
      "  getItem: {\n    method: 'GET',\n    path: '/api/items/{id}',\n  },"
    )
  })
  it('leaves out WebSocket routes', () => {
    expect(text).not.toContain('events')
  })
  it('names the command that regenerates it', () => {
    expect(text).toContain('`npm run generate`')
  })
})
