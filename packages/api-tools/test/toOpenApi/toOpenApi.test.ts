/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import toOpenApi from '../../src/toOpenApi'
import { testApi } from '../testApi'

type Node = { [key: string]: Node }

describe('toOpenApi', () => {
  const document = toOpenApi(testApi()) as unknown as Node

  it('puts named schemas in components without their $id', () => {
    expect(document.components.schemas.Item.$id).toBeUndefined()
    expect(document.components.schemas.Item.properties.id.type).toBe('integer')
  })
  it('refers to named schemas with $ref', () => {
    const get = document.paths['/api/items/{id}'].get
    expect(get.responses['200'].content['application/json'].schema).toEqual({
      $ref: '#/components/schemas/Item',
    })
  })
  it('refers to named schemas nested in other schemas', () => {
    const post = document.paths['/api/items'].post
    expect(
      post.responses['201'].content['application/json'].schema.items
    ).toEqual({
      $ref: '#/components/schemas/Item',
    })
  })
  it('describes path parameters and request bodies', () => {
    const get = document.paths['/api/items/{id}'].get
    expect(get.parameters[0]).toMatchObject({
      name: 'id',
      in: 'path',
      required: true,
    })
    expect(document.paths['/api/items'].post.requestBody.required).toBe(true)
  })
  it('leaves out content for responses without a schema', () => {
    expect(
      document.paths['/api/events'].get.responses['101'].content
    ).toBeUndefined()
  })
  it('produces plain JSON', () => {
    expect(JSON.parse(JSON.stringify(document))).toEqual(document)
  })
})
