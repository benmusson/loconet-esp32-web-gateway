/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import markUsage from '../../../src/utils/markUsage'
import { point, shape } from '../../structs'

describe('markUsage', () => {
  it('marks nested types too', () => {
    const inner = { ...point, decode: false }
    const outer = {
      ...shape,
      decode: false,
      fields: [
        {
          ...shape.fields[0],
          value: { kind: 'object' as const, struct: inner },
        },
      ],
    }
    markUsage(outer, 'decode')
    expect(outer.decode && inner.decode).toBe(true)
  })
})
