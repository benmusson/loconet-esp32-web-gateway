/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import inlineCode from '../../../../../src/features/api/utils/inlineCode'

describe('inlineCode', () => {
  it('splits text at backticks', () => {
    expect(inlineCode('state `released` means gone')).toEqual([
      { text: 'state ', code: false, start: 0 },
      { text: 'released', code: true, start: 7 },
      { text: ' means gone', code: false, start: 16 },
    ])
  })
  it('returns plain text as one part', () => {
    expect(inlineCode('plain')).toEqual([
      { text: 'plain', code: false, start: 0 },
    ])
  })
})
