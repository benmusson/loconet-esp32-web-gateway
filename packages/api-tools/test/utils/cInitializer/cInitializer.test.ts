/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import type { CStruct } from '../../../src/types'
import structLines from '../../../src/utils/cInitializer'
import { point, shape } from '../../structs'

const frame: CStruct = {
  kind: 'struct',
  id: 'Frame',
  encode: true,
  decode: true,
  complete: true,
  fields: [
    {
      name: 'origin',
      member: 'origin',
      value: { kind: 'object', struct: point },
      optional: false,
      nullable: false,
      defaulted: true,
    },
    {
      name: 'corners',
      member: 'corners',
      value: { kind: 'object', struct: point },
      optional: false,
      nullable: false,
      defaulted: true,
      array: { minItems: 1, maxItems: 4, counted: false },
    },
  ],
}

describe('cInitializer', () => {
  it('writes designators for the values given', () => {
    expect(
      structLines(point, { x: 4, color: 'dark_green' }, '    ', 'Point')
    ).toEqual([
      '    .x = 4,',
      '    .has_color = true,',
      '    .color = API_COLOR_DARK_GREEN,',
    ])
  })
  it('nests arrays of structs as clang-format lays them out', () => {
    const lines = structLines(
      shape,
      { points: [{ x: 1 }], label: null },
      '    ',
      'Shape'
    )
    expect(lines).toEqual([
      '    .points =',
      '        {',
      '            {',
      '                .x = 1,',
      '            },',
      '        },',
      '    .points_count = 1,',
    ])
  })
  it('leaves an empty array zero, with its count', () => {
    expect(structLines(shape, { points: [] }, '    ', 'Shape')).toEqual([
      '    .points_count = 0,',
    ])
  })
  it('opens the brace of the last member on its designator line', () => {
    const lines = structLines(
      frame,
      { origin: { x: 2 }, corners: [{ x: 3 }] },
      '    ',
      'Frame'
    )
    expect(lines).toEqual([
      '    .origin =',
      '        {',
      '            .x = 2,',
      '        },',
      '    .corners = {',
      '        {',
      '            .x = 3,',
      '        },',
      '    },',
    ])
  })
})
