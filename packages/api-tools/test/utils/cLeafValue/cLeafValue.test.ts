/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import {
  constValue,
  integerValue,
  recordValue,
  stringValue,
} from '../../../src/utils/cLeafValue'

describe('cLeafValue', () => {
  it('fits an integer in the smallest type', () => {
    expect(integerValue({ minimum: 0, maximum: 300 })).toEqual({
      kind: 'integer',
      type: 'uint16_t',
      minimum: 0,
      maximum: 300,
    })
  })
  it('holds a bounded string in an array and points to any other', () => {
    expect(stringValue({ maxLength: 4 }, 'x')).toMatchObject({
      kind: 'text',
      maxLength: 4,
    })
    expect(stringValue({}, 'x')).toEqual({ kind: 'textPointer' })
  })
  it('accepts only string and true literals', () => {
    expect(constValue({ const: 'on' }, 'x')).toEqual({
      kind: 'literal',
      value: 'on',
    })
    expect(() => constValue({ const: 3 }, 'x')).toThrow('the literal 3')
  })
  it('turns a record of numbered booleans into flags', () => {
    const record = {
      patternProperties: { '^([0-9])$': { type: 'boolean' } },
    }
    expect(recordValue(record, 'x')).toEqual({
      kind: 'flags',
      minimum: 0,
      maximum: 9,
    })
  })
})
