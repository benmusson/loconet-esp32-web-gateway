/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import type { CUnion } from '../../../src/types'
import {
  enumDefinitions,
  structDefinitions,
  unionDefinitions,
} from '../../../src/utils/cDefinitions'
import { color, point } from '../../structs'

describe('cDefinitions', () => {
  it('defines an enum name table', () => {
    expect(enumDefinitions(color)).toContain(
      '    [API_COLOR_DARK_GREEN] = "dark_green",'
    )
  })
  it('defines the defaults and the codec of a struct', () => {
    const lines = structDefinitions(point).join('\n')
    expect(lines).toContain('const ApiPoint api_point_default = {\n    .x = 1,')
    expect(lines).toContain('    .defaults = &api_point_default,')
  })
  it('zeroes defaults that are all null', () => {
    const lines = structDefinitions({ ...point, defaults: { x: null } })
    expect(lines).toContain('const ApiPoint api_point_default = {0};')
  })
  it('writes a union by its tag', () => {
    const union: CUnion = {
      kind: 'union',
      id: 'Event',
      tag: 'type',
      encode: true,
      decode: false,
      members: [{ value: 'switch', struct: point }],
    }
    const lines = unionDefinitions(union)
    expect(lines).toContain('    case API_EVENT_SWITCH:')
    expect(lines).toContain(
      '        return api_codec_write(&api_point_codec, &union_value->as.switch_, writer, NULL);'
    )
  })
})
