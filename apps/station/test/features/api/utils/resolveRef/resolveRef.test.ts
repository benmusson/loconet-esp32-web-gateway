/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import type { OpenApiDocument } from '../../../../../src/types/openApi'

const document: OpenApiDocument = {
  openapi: '3.1.0',
  info: { title: 'Test', version: '1' },
  paths: {},
  components: {
    schemas: {
      Direction: {
        anyOf: [
          { const: 'forward', type: 'string' },
          { const: 'reverse', type: 'string' },
        ],
      },
      Node: {
        type: 'object',
        required: ['name'],
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 32 },
          next: { $ref: '#/components/schemas/Node' },
        },
      },
      'a/b': { type: 'integer' },
    },
  },
}

import resolveRef from '../../../../../src/features/api/utils/resolveRef'

describe('resolveRef', () => {
  it('finds component schemas', () => {
    expect(resolveRef(document, '#/components/schemas/Node')?.type).toBe(
      'object'
    )
  })
  it('decodes escaped pointer segments', () => {
    expect(resolveRef(document, '#/components/schemas/a~1b')?.type).toBe(
      'integer'
    )
  })
  it('returns undefined for missing and non-local references', () => {
    expect(resolveRef(document, '#/components/schemas/Nope')).toBeUndefined()
    expect(resolveRef(document, 'other.json#/Node')).toBeUndefined()
  })
})
