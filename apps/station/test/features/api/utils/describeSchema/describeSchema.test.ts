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

import describeSchema from '../../../../../src/features/api/utils/describeSchema'

describe('describeSchema', () => {
  it('resolves references and keeps their names', () => {
    const node = describeSchema(document, {
      $ref: '#/components/schemas/Direction',
    })
    expect(node).toMatchObject({
      kind: 'ref',
      name: 'Direction',
      target: { kind: 'enum', values: ['forward', 'reverse'] },
    })
  })
  it('stops expanding a reference inside itself', () => {
    const node = describeSchema(document, { $ref: '#/components/schemas/Node' })
    if (node.kind !== 'ref' || node.target?.kind !== 'object') {
      throw new Error('expected a resolved object')
    }
    const next = node.target.properties[1]
    expect(next).toMatchObject({ name: 'next', required: false })
    expect(next.schema).toMatchObject({
      kind: 'ref',
      name: 'Node',
      target: null,
    })
  })
  it('folds a nullable union into its type', () => {
    const node = describeSchema(document, {
      anyOf: [{ type: 'integer', minimum: 1 }, { type: 'null' }],
    })
    expect(node).toMatchObject({
      kind: 'scalar',
      type: 'integer',
      nullable: true,
      constraints: ['at least 1'],
    })
  })
  it('describes arrays and maps', () => {
    expect(
      describeSchema(document, { type: 'array', items: { type: 'boolean' } })
    ).toMatchObject({
      kind: 'array',
      items: { kind: 'scalar', type: 'boolean' },
    })
    expect(
      describeSchema(document, {
        type: 'object',
        patternProperties: { '^[0-9]$': { type: 'boolean' } },
      })
    ).toMatchObject({
      kind: 'object',
      keys: { pattern: '^[0-9]$', value: { kind: 'scalar' } },
    })
  })
  it('keeps unions of different types', () => {
    expect(
      describeSchema(document, {
        anyOf: [{ type: 'string' }, { type: 'integer' }],
      })
    ).toMatchObject({
      kind: 'union',
      options: [{ type: 'string' }, { type: 'integer' }],
    })
  })
})
