/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import {
  codecKind,
  constantName,
  handlerName,
  memberType,
} from '../../../src/utils/cSymbols'

describe('cSymbols', () => {
  it('names enum constants', () => {
    expect(constantName('Color', 'dark_green')).toBe('API_COLOR_DARK_GREEN')
  })
  it('names the handler of an operation', () => {
    expect(handlerName('listSlotsNow')).toBe('api_list_slots_now')
  })
  it('picks the codec kind and member type of a value', () => {
    expect(codecKind({ kind: 'integer', type: 'int64_t' })).toBe(
      'API_CODEC_SIGNED'
    )
    expect(codecKind({ kind: 'true' })).toBe('API_CODEC_TRUE')
    expect(memberType({ kind: 'textPointer' })).toBe('const char *')
    expect(memberType({ kind: 'literal', value: 'x' })).toBeUndefined()
  })
})
