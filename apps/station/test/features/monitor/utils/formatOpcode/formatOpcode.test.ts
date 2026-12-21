/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import formatOpcode from '../../../../../src/features/monitor/utils/formatOpcode'

describe('formatOpcode', () => {
  it('writes opcodes as two-digit upper-case hex', () => {
    expect(formatOpcode(0xb0)).toBe('0xB0')
    expect(formatOpcode(5)).toBe('0x05')
  })
})
