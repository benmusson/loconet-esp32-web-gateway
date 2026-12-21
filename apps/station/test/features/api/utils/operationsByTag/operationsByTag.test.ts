/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import operationsByTag from '../../../../../src/features/api/utils/operationsByTag'
import type { OpenApiDocument } from '../../../../../src/types/openApi'

const document: OpenApiDocument = {
  openapi: '3.1.0',
  info: { title: 'Test', version: '1' },
  tags: [
    { name: 'layout', description: 'Layout' },
    { name: 'status', description: 'Status' },
  ],
  paths: {
    '/api/status': {
      get: { tags: ['status'], summary: 'Status', responses: {} },
    },
    '/api/switches/{address}': {
      put: {
        tags: ['layout'],
        summary: 'Set a switch',
        operationId: 'setSwitch',
        parameters: [{ name: 'address', in: 'path', required: true }],
        requestBody: {
          content: { 'application/json': { schema: { type: 'object' } } },
        },
        responses: {
          '202': { description: 'Queued' },
          '400': {
            description: 'Bad',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Error' },
              },
            },
          },
        },
      },
      get: { tags: ['layout'], summary: 'One switch', responses: {} },
    },
    '/misc': { get: { summary: 'Untagged', responses: {} } },
  },
}

describe('operationsByTag', () => {
  const groups = operationsByTag(document)

  it('groups operations in the document tag order', () => {
    expect(groups.map((group) => group.name)).toEqual([
      'layout',
      'status',
      'other',
    ])
  })
  it('orders methods within a path', () => {
    expect(groups[0].operations.map((operation) => operation.method)).toEqual([
      'get',
      'put',
    ])
  })
  it('collects parameters, request body and responses', () => {
    const put = groups[0].operations[1]
    expect(put.id).toBe('setSwitch')
    expect(put.parameters[0].name).toBe('address')
    expect(put.requestBody).toEqual({
      contentType: 'application/json',
      schema: { type: 'object' },
    })
    expect(put.responses).toEqual([
      { status: '202', description: 'Queued', body: null },
      {
        status: '400',
        description: 'Bad',
        body: {
          contentType: 'application/json',
          schema: { $ref: '#/components/schemas/Error' },
        },
      },
    ])
  })
})
