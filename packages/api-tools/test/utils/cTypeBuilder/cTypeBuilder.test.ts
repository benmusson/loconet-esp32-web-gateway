/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Type } from '@sinclair/typebox'
import { describe, expect, it } from 'vitest'
import cTypeBuilder from '../../../src/utils/cTypeBuilder'
import { node } from '../../../src/utils/schemaNodes'

describe('cTypeBuilder', () => {
  it('makes one type per named schema, even when wrapped as optional', () => {
    const Side = Type.Union([Type.Literal('left'), Type.Literal('right')], {
      $id: 'Side',
    })
    const builder = cTypeBuilder()
    const value = builder.value(
      node(Type.Object({ a: Side, b: Type.Optional(Side) })),
      'Pair',
      'Pair'
    )
    expect(value.kind).toBe('object')
    expect(builder.types.filter((type) => type.id === 'Side')).toHaveLength(1)
  })
  it('turns a record of numbered booleans into flags', () => {
    const value = cTypeBuilder().value(
      node(
        Type.Record(
          Type.String({ pattern: '^([0-9]|1[0-9])$' }),
          Type.Boolean()
        )
      ),
      'Flags',
      'Flags'
    )
    expect(value).toEqual({ kind: 'flags', minimum: 0, maximum: 19 })
  })
  it('names an anonymous object after where it is used', () => {
    const builder = cTypeBuilder()
    builder.value(
      node(Type.Object({ inner: Type.Object({ x: Type.Boolean() }) })),
      'Outer',
      'Outer'
    )
    expect(builder.types.map((type) => type.id)).toEqual([
      'Outer',
      'OuterInner',
    ])
  })
  it('refuses what C can not hold', () => {
    const builder = cTypeBuilder()
    expect(() => builder.value(node(Type.Number()), 'N', 'N')).toThrow(
      'type number'
    )
    expect(() =>
      builder.value(
        node(
          Type.Object({
            a: Type.Optional(Type.Union([Type.Integer(), Type.Null()])),
          })
        ),
        'O',
        'O'
      )
    ).toThrow('both optional and nullable')
  })
})
