import { describe, expect, it } from 'vitest'
import {
  codecKind,
  enumConstant,
  memberType,
} from '../../../src/utils/cSymbols'
import { color } from '../../structs'

describe('cSymbols', () => {
  it('names enum constants', () => {
    expect(enumConstant(color, 'dark_green')).toBe('API_COLOR_DARK_GREEN')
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
