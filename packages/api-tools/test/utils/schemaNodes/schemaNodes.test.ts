/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Type } from '@sinclair/typebox'
import { describe, expect, it } from 'vitest'
import {
  allowsNull,
  flattenUnion,
  isLiteralUnion,
  node,
  withoutNull,
} from '../../../src/utils/schemaNodes'

describe('schemaNodes', () => {
  it('finds the value of a nullable schema', () => {
    const nullable = node(Type.Union([Type.Integer(), Type.Null()]))
    expect(allowsNull(nullable)).toBe(true)
    expect(withoutNull(nullable).type).toBe('integer')
  })
  it('keeps a nullable enum whole', () => {
    const nullable = node(
      Type.Union([Type.Literal('a'), Type.Literal('b'), Type.Null()])
    )
    expect(withoutNull(nullable)).toBe(nullable)
    expect(isLiteralUnion(nullable)).toBe(true)
  })
  it('flattens nested unions of objects', () => {
    const a = Type.Object({ type: Type.Literal('a') })
    const b = Type.Object({ type: Type.Literal('b') })
    expect(flattenUnion(node(Type.Union([a, Type.Union([b])])))).toHaveLength(2)
  })
})
