/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import { frameReader, TEXT_OPCODE, textFrame } from '../../src/socket/frames.ts'

function maskedFrame(text: string): Buffer {
  const data = Buffer.from(text)
  const mask = Buffer.from([1, 2, 3, 4])
  const masked = data.map((byte, index) => byte ^ mask[index % 4])
  const length =
    data.length < 126
      ? Buffer.from([0x80 | data.length])
      : Buffer.from([0x80 | 126, data.length >> 8, data.length & 255])
  return Buffer.concat([Buffer.from([0x81]), length, mask, masked])
}

describe('frames', () => {
  it('reads masked client frames however the bytes arrive', () => {
    const read = frameReader()
    const long = 'y'.repeat(300)
    const bytes = Buffer.concat([maskedFrame('hello'), maskedFrame(long)])
    const frames = [...read(bytes.subarray(0, 9)), ...read(bytes.subarray(9))]
    expect(frames.map((frame) => frame.opcode)).toEqual([
      TEXT_OPCODE,
      TEXT_OPCODE,
    ])
    expect(frames.map((frame) => frame.payload.toString())).toEqual([
      'hello',
      long,
    ])
  })

  it('writes server frames unmasked with the right length', () => {
    expect([...textFrame('hi')]).toEqual([0x81, 2, 104, 105])
    expect(textFrame('z'.repeat(200)).subarray(0, 4)).toEqual(
      Buffer.from([0x81, 126, 0, 200])
    )
  })
})
