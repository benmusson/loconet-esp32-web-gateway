/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import structLines from '../../../src/utils/cInitializer'
import { point, shape } from '../../structs'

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
})
