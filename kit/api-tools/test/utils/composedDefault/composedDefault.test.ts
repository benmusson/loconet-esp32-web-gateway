/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import composedDefault from '../../../src/utils/composedDefault'

describe('composedDefault', () => {
  it('builds an object default from its properties', () => {
    const schema = {
      type: 'object',
      required: ['a', 'b'],
      properties: {
        a: { default: 1 },
        b: { type: 'object', properties: { c: { default: 'x' } } },
      },
    }
    expect(composedDefault(schema)).toEqual({
      value: { a: 1, b: { c: 'x' } },
      complete: true,
    })
  })
  it('is incomplete when a required property has none', () => {
    const schema = {
      type: 'object',
      required: ['a', 'b'],
      properties: { a: { default: 1 }, b: {} },
    }
    expect(composedDefault(schema)).toEqual({
      value: { a: 1 },
      complete: false,
    })
  })
})
