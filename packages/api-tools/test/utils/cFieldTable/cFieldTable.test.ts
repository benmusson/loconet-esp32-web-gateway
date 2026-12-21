/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import cFieldTable from '../../../src/utils/cFieldTable'
import { point, shape } from '../../structs'

describe('cFieldTable', () => {
  it('describes each field with its rules for decoding', () => {
    const table = cFieldTable(point)
    expect(table.lines).toContain('        .rule.range = &api_range_0_9,')
    expect(table.lines).toContain(
      '        .flags = API_CODEC_OPTIONAL | API_CODEC_DEFAULTED,'
    )
    expect(table.rules.map((rule) => rule.name)).toEqual(['api_range_0_9'])
  })
  it('leaves out decoding rules from a type that is only encoded', () => {
    const table = cFieldTable(shape)
    expect(table.lines.join('\n')).not.toContain('.rule.text')
    expect(table.lines).toContain('        API_CODEC_ITEMS(ApiShape, points),')
    expect(table.rules.map((rule) => rule.name)).toEqual([
      'api_shape_points_array',
    ])
  })
})
