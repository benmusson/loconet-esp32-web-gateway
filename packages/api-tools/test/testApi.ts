import { Type } from '@sinclair/typebox'

import type { ApiDefinition } from '../src/defineApi'

export const Item = Type.Object(
  { id: Type.Integer(), name: Type.String() },
  { $id: 'Item' }
)

export function testApi(overrides: Partial<ApiDefinition> = {}): ApiDefinition {
  return {
    title: 'Test',
    version: '1.0.0',
    summary: 'A test API',
    description: 'Used by the api-tools tests.',
    license: 'MIT',
    tags: [{ name: 'items', description: 'Items' }],
    schemas: [Item],
    routes: [
      {
        method: 'get',
        path: '/api/items/{id}',
        operationId: 'getItem',
        tag: 'items',
        summary: 'One item',
        params: { id: Type.Integer({ minimum: 1 }) },
        responses: { 200: { description: 'Item', schema: Item } },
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
    ...overrides,
  }
}
