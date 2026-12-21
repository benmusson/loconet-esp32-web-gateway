/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import type { CStruct } from '../../../src/types'
import checkDecodable from '../../../src/utils/checkDecodable'

describe('checkDecodable', () => {
  it('names a received field with no bounds', () => {
    const struct: CStruct = {
      kind: 'struct',
      id: 'Note',
      encode: false,
      decode: true,
      complete: false,
      fields: [
        {
          name: 'text',
          member: 'text',
          value: { kind: 'textPointer' },
          optional: false,
          nullable: false,
          defaulted: false,
        },
      ],
    }
    expect(() => checkDecodable([struct])).toThrow('ApiNote.text is received')
    expect(() => checkDecodable([{ ...struct, decode: false }])).not.toThrow()
  })
})
