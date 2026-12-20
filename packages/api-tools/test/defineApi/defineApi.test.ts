import { Type } from '@sinclair/typebox'
import { describe, expect, it } from 'vitest'
import defineApi, { pathParameters } from '../../src/defineApi'
import { testApi } from '../testApi'

describe('defineApi', () => {
  it('returns a valid definition unchanged', () => {
    const api = testApi()
    expect(defineApi(api)).toBe(api)
  })
  it('rejects a path parameter without a schema', () => {
    const api = testApi()
    api.routes[0].params = {}
    expect(() => defineApi(api)).toThrow('no schema for path parameter {id}')
  })
  it('rejects a parameter that is not in the path', () => {
    const api = testApi()
    api.routes[1].params = { other: Type.String() }
    expect(() => defineApi(api)).toThrow(
      "declares parameter other, which isn't in the path"
    )
  })
  it('rejects a repeated operationId', () => {
    const api = testApi()
    api.routes[1].operationId = 'getItem'
    expect(() => defineApi(api)).toThrow('operationId getItem is used twice')
  })
  it('rejects an unknown tag', () => {
    const api = testApi()
    api.routes[0].tag = 'nope'
    expect(() => defineApi(api)).toThrow('uses unknown tag nope')
  })
  it('rejects a named schema without an $id', () => {
    expect(() => defineApi(testApi({ schemas: [Type.String()] }))).toThrow(
      'a named schema has no $id'
    )
  })
})

describe('pathParameters', () => {
  it('lists the parameters in order', () => {
    expect(pathParameters('/api/{a}/x/{b}')).toEqual(['a', 'b'])
  })
})
