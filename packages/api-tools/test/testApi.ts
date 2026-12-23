/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Type } from '@sinclair/typebox'

import type { ApiDefinition } from '../src/types'

export const Kind = Type.Union([Type.Literal('small'), Type.Literal('large')], {
  $id: 'Kind',
})

export const Item = Type.Object(
  {
    id: Type.Integer({ minimum: 1, maximum: 1000 }),
    name: Type.String({ minLength: 1, maxLength: 31, default: 'Item' }),
    kind: Kind,
    note: Type.Optional(Type.String({ maxLength: 15 })),
    parent: Type.Union([
      Type.Integer({ minimum: 1, maximum: 1000 }),
      Type.Null(),
    ]),
  },
  { $id: 'Item' }
)

export const ErrorCode = Type.Union(
  [Type.Literal('bad_request'), Type.Literal('internal')],
  { $id: 'ErrorCode' }
)

export const ErrorBody = Type.Object(
  { error: Type.Object({ code: ErrorCode, message: Type.String() }) },
  { $id: 'Error' }
)

export function testApi(overrides: Partial<ApiDefinition> = {}): ApiDefinition {
  return {
    title: 'Test',
    version: '1.0.0',
    summary: 'A test API',
    description: 'Used by the api-tools tests.',
    license: 'MIT',
    tags: [{ name: 'items', description: 'Items' }],
    schemas: [Kind, Item, ErrorBody],
    routes: [
      {
        method: 'get',
        path: '/api/items/{id}',
        operationId: 'getItem',
        tag: 'items',
        summary: 'One item',
        params: { id: Type.Integer({ minimum: 1, maximum: 1000 }) },
        responses: {
          200: { description: 'Item', schema: Item },
          400: { description: 'Bad', schema: ErrorBody },
        },
      },
      {
        method: 'post',
        path: '/api/items',
        operationId: 'createItem',
        tag: 'items',
        summary: 'Create an item',
        body: Item,
        responses: {
          201: { description: 'Created', schema: Type.Array(Item) },
          400: { description: 'Bad', schema: ErrorBody },
        },
      },
      {
        method: 'get',
        path: '/api/events',
        operationId: 'events',
        tag: 'items',
        summary: 'Events',
        websocket: true,
        responses: { 101: { description: 'Switching protocols' } },
      },
    ],
    errors: { body: ErrorBody, statuses: { bad_request: 400, internal: 500 } },
    ...overrides,
  }
}
