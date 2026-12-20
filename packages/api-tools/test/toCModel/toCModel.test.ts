import { Type } from '@sinclair/typebox'
import { describe, expect, it } from 'vitest'
import toCModel from '../../src/toCModel'
import type { CNamed } from '../../src/types'
import { testApi } from '../testApi'

function find(types: CNamed[], id: string): CNamed | undefined {
  return types.find((type) => type.id === id)
}

describe('toCModel', () => {
  const model = toCModel(testApi())

  it('makes a type for each named schema and route type', () => {
    expect(find(model.types, 'Kind')?.kind).toBe('enum')
    expect(find(model.types, 'Item')).toMatchObject({
      encode: true,
      decode: true,
    })
    expect(find(model.types, 'ItemList')).toMatchObject({
      kind: 'list',
      encode: true,
    })
  })
  it('leaves out schemas only error responses use', () => {
    expect(find(model.types, 'Error')).toBeUndefined()
  })
  it('declares each type after the types it uses', () => {
    const ids = model.types.map((type) => type.id)
    expect(ids.indexOf('Kind')).toBeLessThan(ids.indexOf('Item'))
    expect(ids.indexOf('Item')).toBeLessThan(ids.indexOf('ItemList'))
  })
  it('types path parameters and bounds bodies', () => {
    const [getItem, createItem] = model.routes
    expect(getItem.params).toEqual([
      { name: 'id', type: 'uint16_t', minimum: 1, maximum: 1000 },
    ])
    expect(createItem.bodyLimit).toBeGreaterThan(100)
    expect(createItem.replies[0]).toMatchObject({
      status: 201,
      function: 'api_create_item_created',
    })
  })
  it('takes a route body limit over the computed one', () => {
    const api = testApi()
    api.routes[1].bodyLimit = 64
    expect(toCModel(api).routes[1].bodyLimit).toBe(64)
  })
  it('needs a 400 response on routes that parse input', () => {
    const api = testApi()
    api.routes[0].responses = { 200: { description: 'Item' } }
    expect(() => toCModel(api)).toThrow('needs a 400 response')
  })
  it('needs bounds on every string a route receives', () => {
    const api = testApi()
    api.routes[1].body = Type.Object({ name: Type.String() })
    expect(() => toCModel(api)).toThrow('needs bounds')
  })
  it('rejects a pattern the codec cannot check', () => {
    const api = testApi()
    api.routes[1].body = Type.Object({
      code: Type.String({ maxLength: 4, pattern: '^[A-Z]+$' }),
    })
    expect(() => toCModel(api)).toThrow("can't check the pattern")
  })
})
