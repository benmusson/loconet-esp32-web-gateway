/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import parseJson from '../../../src/utils/parseJson'

describe('parseJson', () => {
  it('parses JSON and returns other text unchanged', () => {
    expect(parseJson('{"a":1}')).toEqual({ a: 1 })
    expect(parseJson('Not found')).toBe('Not found')
  })
})
