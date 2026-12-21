/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Type } from '@sinclair/typebox'
import { describe, expect, it } from 'vitest'
import referenceSchemas from '../../../src/utils/referenceSchemas'

const Item = Type.Object({ id: Type.Integer() }, { $id: 'Item' })
const named = new Set(['Item'])

describe('referenceSchemas', () => {
  it('replaces a nested named schema with a $ref', () => {
    const list = referenceSchemas(Type.Array(Item), named)
    expect(list).toMatchObject({ items: { $ref: '#/components/schemas/Item' } })
  })
  it('keeps the root inline and drops its $id', () => {
    const root = referenceSchemas(Item, named, true) as Record<string, unknown>
    expect(root.$id).toBeUndefined()
    expect(root.properties).toBeDefined()
  })
})
