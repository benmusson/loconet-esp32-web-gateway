/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import messageFamily from '../../../src/utils/messageFamily'

describe('messageFamily', () => {
  it('groups opcodes by what they are about', () => {
    expect(messageFamily(0x83)).toBe('power')
    expect(messageFamily(0xa0)).toBe('loco')
    expect(messageFamily(0xe7)).toBe('slot')
    expect(messageFamily(0xb0)).toBe('switch')
    expect(messageFamily(0xb2)).toBe('sensor')
    expect(messageFamily(0xb4)).toBe('reply')
  })
  it('calls anything else other', () => {
    expect(messageFamily(0xe5)).toBe('other')
  })
})
